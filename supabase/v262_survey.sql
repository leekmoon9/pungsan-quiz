-- v262: 설문조사 (Supabase > SQL Editor 에서 한 번 실행. 다시 실행해도 안전)
-- 학생 1명당 1번만 제출할 수 있고, 결과는 관리자만 볼 수 있어요.

create table if not exists public.survey (
  nick       text primary key,
  answers    jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.survey enable row level security;   -- 정책 없음: 아래 함수로만 접근

-- 제출했는지 확인 (true/false). 본인 인증이 안 되면 null
create or replace function public.survey_done(p_nick text, p_pin text, p_key text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare me text := public.who(p_nick, p_pin, p_key);
begin
  if me is null then return null; end if;
  return exists (select 1 from public.survey where nick = me);
end $$;

-- 제출 ('ok' 제출됨 / 'dup' 이미 제출함 / 'auth' 인증 실패 / 'bad' 형식 오류)
create or replace function public.survey_submit(p_nick text, p_pin text, p_key text, p_answers jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare me text := public.who(p_nick, p_pin, p_key);
begin
  if me is null then return 'auth'; end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 8000 then return 'bad'; end if;
  insert into public.survey(nick, answers) values (me, p_answers) on conflict (nick) do nothing;
  if found then return 'ok'; end if;
  return 'dup';
end $$;

-- 관리자: 전체 응답 (학번은 관리자만 볼 수 있어요)
create or replace function public.admin_survey(p_key text) returns setof jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.admin_ok(p_key) then return; end if;
  return query
    select jsonb_build_object('nick', s.nick, 'sid', p.data->>'_sid', 'answers', s.answers, 'created_at', s.created_at)
    from public.survey s left join public.players p on p.nick = s.nick
    order by s.created_at;
end $$;

-- 닉네임을 바꾸면 응답도 따라가게
create or replace function public.survey_nick_follow() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.nick is distinct from old.nick then update public.survey set nick = new.nick where nick = old.nick; end if;
  return new;
end $$;
drop trigger if exists survey_nick_follow on public.players;
create trigger survey_nick_follow after update of nick on public.players for each row execute function public.survey_nick_follow();

revoke all on function public.survey_done(text, text, text) from public;
revoke all on function public.survey_submit(text, text, text, jsonb) from public;
revoke all on function public.admin_survey(text) from public;
grant execute on function public.survey_done(text, text, text) to anon, authenticated;
grant execute on function public.survey_submit(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.admin_survey(text) to anon, authenticated;

-- ===== 배포(main 푸시) 직후, 한 번만 실행 =====
-- 모든 학생에게 메시지함 알림을 보내요. 폰 알림을 허용한 학생에게는 푸시도 같이 가요.
-- (이미 설문을 낸 사람은 제외돼요. 두 번 실행하면 알림이 두 번 가니 한 번만!)
-- insert into public.messages(to_nick, title, body, meta)
--   select nick, '설문조사에 참여해 주세요',
--          '1분이면 끝나요. 앱을 열면 설문이 나와요. 성실히 답해 주신 분 5명께 간식 기프티콘을 드려요.',
--          jsonb_build_object('kind', 'notice', 'to', 'all')
--   from public.players
--   where nick <> '풍산동신라면' and nick not in (select nick from public.survey);
