-- 학습 기록 저장 한도 상향: 200,000 → 1,000,000바이트
-- 한도를 넘으면 player_save/admin_save/sub_save가 false를 돌려주고 서버 기록이 그대로 멈춘다.
-- Supabase SQL Editor에서 한 번 실행. 함수 본문은 한도 숫자만 바뀌고 권한은 그대로 유지된다.

create or replace function public.player_save(p_nick text, p_pin text, p_data jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare r public.players;
begin
  if octet_length(p_data::text) > 1000000 then return false; end if;
  select * into r from public.players where nick = btrim(p_nick);
  if not found or (r.locked_until is not null and r.locked_until > now())
     or r.pin_hash <> crypt(p_pin, r.pin_hash) then return false; end if;
  update public.players set data = p_data, updated_at = now() where nick = r.nick;
  return true;
end $$;

create or replace function public.admin_save(p_key text, p_data jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.admin_ok(p_key) or octet_length(p_data::text) > 1000000 then return false; end if;
  update public.players set data = p_data, updated_at = now() where nick = '풍산동신라면';
  return found;
end $$;

create or replace function public.sub_save(p_key text, p_data jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare n text := public.sub_nick(p_key);
begin
  if n is null or octet_length(p_data::text) > 1000000 then return false; end if;
  update public.players set data = p_data, updated_at = now() where nick = n;
  return found;
end $$;
