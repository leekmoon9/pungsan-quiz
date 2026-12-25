-- v301: 새 설문조사 (Supabase > SQL Editor 에서 배포 전에 한 번 실행. 다시 실행해도 안전)
-- 이전 설문(survey 테이블)은 그대로 둬요. 새 응답은 survey2 에 따로 쌓여서, 이전에 낸 사람도 다시 낼 수 있어요.
-- 학생 1명당 1번만 제출할 수 있고, 결과는 관리자만 볼 수 있어요.

create table if not exists public.survey2 (
  nick       text primary key,
  answers    jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.survey2 enable row level security;   -- 정책 없음: 아래 함수로만 접근

-- 제출했는지 확인 (true/false). 본인 인증이 안 되면 null
create or replace function public.survey2_done(p_nick text, p_pin text, p_key text) returns boolean
language plpgsql stable security definer set search_path = public as $$
declare me text := public.who(p_nick, p_pin, p_key);
begin
  if me is null then return null; end if;
  return exists (select 1 from public.survey2 where nick = me);
end $$;

-- 제출 ('ok' 제출됨 / 'dup' 이미 제출함 / 'auth' 인증 실패 / 'bad' 형식 오류)
create or replace function public.survey2_submit(p_nick text, p_pin text, p_key text, p_answers jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare me text := public.who(p_nick, p_pin, p_key);
begin
  if me is null then return 'auth'; end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'object' or length(p_answers::text) > 8000 then return 'bad'; end if;
  insert into public.survey2(nick, answers) values (me, p_answers) on conflict (nick) do nothing;
  if found then return 'ok'; end if;
  return 'dup';
end $$;

-- 관리자: 전체 응답 (학번은 관리자만 볼 수 있어요)
create or replace function public.admin_survey2(p_key text) returns setof jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.admin_ok(p_key) then return; end if;
  return query
    select jsonb_build_object('nick', s.nick, 'sid', p.data->>'_sid', 'answers', s.answers, 'created_at', s.created_at)
    from public.survey2 s left join public.players p on p.nick = s.nick
    order by s.created_at;
end $$;

-- 닉네임을 바꾸면 응답도 따라가게
create or replace function public.survey2_nick_follow() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.nick is distinct from old.nick then update public.survey2 set nick = new.nick where nick = old.nick; end if;
  return new;
end $$;
drop trigger if exists survey2_nick_follow on public.players;
create trigger survey2_nick_follow after update of nick on public.players for each row execute function public.survey2_nick_follow();

revoke all on function public.survey2_done(text, text, text) from public;
revoke all on function public.survey2_submit(text, text, text, jsonb) from public;
revoke all on function public.admin_survey2(text) from public;
grant execute on function public.survey2_done(text, text, text) to anon, authenticated;
grant execute on function public.survey2_submit(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.admin_survey2(text) to anon, authenticated;

-- ===== 이전 설문은 더 받지 않기 (결과와 admin_survey 는 남겨 둠) =====
revoke execute on function public.survey_submit(text, text, text, jsonb) from anon, authenticated;

-- ===== 배포 직후, 알림을 보내고 싶을 때만 한 번 실행 =====
-- insert into public.messages(to_nick, title, body, meta)
--   select nick, '설문조사에 참여해 주세요',
--          '1분이면 끝나요. 프로필에서 설문조사를 눌러 주세요.',
--          jsonb_build_object('kind', 'notice', 'to', 'all')
--   from public.players
--   where nick <> '풍산동신라면';
