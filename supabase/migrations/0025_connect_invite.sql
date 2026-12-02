-- Invite codes: allow JAM- prefix (fixes signup 500 since rebrand)
alter table public.invite_codes drop constraint if exists invite_codes_code_check;
alter table public.invite_codes add constraint invite_codes_code_check check (code ~ '^(BND|JAM)-[A-Z0-9]{4}$');

-- Opening a friend's invite link makes you friends instantly
create or replace function public.connect_invite(p_code text) returns text
language plpgsql security definer set search_path = public as $function$
declare v_me uuid := auth.uid(); v_owner uuid;
begin
  if v_me is null then raise exception 'not signed in'; end if;
  select owner into v_owner from public.invite_codes where code = upper(trim(p_code));
  if v_owner is null then raise exception 'invite link not found'; end if;
  if v_owner = v_me then return null; end if;
  if public.is_blocked_between(v_me, v_owner) then raise exception 'invite link not found'; end if;
  -- Sharing your link + opening it = both sides agreed: friends right away.
  update public.friendships set status = 'accepted', accepted_at = coalesce(accepted_at, now())
   where (requester = v_owner and addressee = v_me) or (requester = v_me and addressee = v_owner);
  if not found then
    insert into public.friendships (requester, addressee, status, accepted_at) values (v_owner, v_me, 'accepted', now()) on conflict do nothing;
  end if;
  return (select handle from public.profiles where id = v_owner);
end $function$;
grant execute on function public.connect_invite(text) to authenticated;
