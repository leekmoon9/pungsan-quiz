-- v289: 리더보드 학년별 보기
-- lb_rank에 p_grade(1|2|3, 없으면 통합)를 추가한다. 학년은 players.data->>'_grade' (앱이 가입 때 저장).
-- 예전 앱(인자 6개로 호출)도 그대로 동작하도록, 기존 함수를 지우고 p_grade 기본값 null로 다시 만든다.
-- Supabase SQL Editor에서 한 번 실행.
begin;
drop function if exists public.lb_rank(text, text, text, text, text, text);
create or replace function public.lb_rank(p_nick text, p_pin text, p_key text, p_w0 text, p_w1 text, p_kind text default 'q', p_grade int default null)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public'
as $function$
declare me text := public.who(p_nick, p_pin, p_key); res jsonb;
begin
  if me is null then return '[]'::jsonb; end if;
  if p_kind = 'streak' then
    -- 최고 연속 학습일: 공부 시간 5분(300초) 이상이거나 문제를 1개 이상 푼 날이 며칠 연속됐는지 중 가장 긴 기록
    with pl as (
      select p.nick, p.data from public.players p
      where p_grade is null or p.data->>'_grade' = p_grade::text
    ), days as (
      select pl.nick, e.key::date as d
      from pl cross join lateral jsonb_each_text(case when jsonb_typeof(pl.data->'_t') = 'object' then pl.data->'_t' else '{}'::jsonb end) e
      where e.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and e.value ~ '^[0-9.]+$' and e.value::numeric >= 300
      union
      select pl.nick, e.key::date
      from pl cross join lateral jsonb_each_text(case when jsonb_typeof(pl.data->'_lbq') = 'object' then pl.data->'_lbq' else '{}'::jsonb end) e
      where e.key ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' and e.value ~ '^[0-9.]+$' and e.value::numeric > 0
    ), grp as (
      select nick, d - (row_number() over (partition by nick order by d))::int as g from days
    ), runs as (
      select nick, max(cnt)::int as n from (select nick, g, count(*) as cnt from grp group by nick, g) r group by nick
    )
    select coalesce(jsonb_agg(jsonb_build_object('nick', nick, 'n', n) order by n desc, nick), '[]'::jsonb) into res
    from (select nick, n from runs where n > 0 order by n desc, nick limit 50) t;
    return res;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('nick', nick, 'n', n) order by n desc, nick), '[]'::jsonb) into res
  from (
    select p.nick, round(sum(case when e.value ~ '^[0-9.]+$' then e.value::numeric else 0 end))::int as n
    from public.players p
    cross join lateral jsonb_each_text(case when jsonb_typeof(p.data->(case when p_kind = 'time' then '_t' else '_lbq' end)) = 'object'
                                            then p.data->(case when p_kind = 'time' then '_t' else '_lbq' end) else '{}'::jsonb end) e
    where e.key >= coalesce(p_w0, '0000-00-00') and e.key <= coalesce(p_w1, '9999-99-99')
      and (p_grade is null or p.data->>'_grade' = p_grade::text)
    group by p.nick
    having sum(case when e.value ~ '^[0-9.]+$' then e.value::numeric else 0 end) >= 1
    order by n desc, p.nick limit 50
  ) t;
  return res;
end $function$;
revoke all on function public.lb_rank(text, text, text, text, text, text, int) from public;
grant execute on function public.lb_rank(text, text, text, text, text, text, int) to anon, authenticated;
commit;
