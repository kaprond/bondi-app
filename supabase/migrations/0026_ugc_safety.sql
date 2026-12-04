-- App Store guideline 1.2 (user-generated content):
-- terms acceptance, objectionable-content filter, flag clips, block notifies the developer,
-- and tools to remove content + eject users within 24 hours.

-- 1) Terms acceptance, stored per account
alter table public.profiles add column if not exists terms_accepted_at timestamptz;

create or replace function public.accept_terms() returns void
language sql security definer set search_path = public as $$
  update public.profiles set terms_accepted_at = coalesce(terms_accepted_at, now()) where id = auth.uid();
$$;
grant execute on function public.accept_terms() to authenticated;

-- 2) Objectionable-content filter: slurs, hate, harassment, severe profanity (EN + NL).
--    Leetspeak is normalised first (0->o, 1->i, 3->e, 4->a, 5->s, 7->t, @->a, $->s).
create or replace function public.objectionable(p text) returns boolean
language sql immutable set search_path = public as $$
  select coalesce(
    translate(lower(p), '013457@$', 'oieasta' || 's') ~ (
      '\m(n+i+g{2,}(e+r+|a+|a+h+|u+h+)[sz]?|f+a+g+(g+o+t+)?s?|r+e+t+a+r+d+(s|ed)?|k+i+k+e+s?|s+p+i+c+s?|c+h+i+n+k+s?|'
      || 'w+e+t+b+a+c+k+s?|t+r+a+n+n+(y|ie)s?|d+y+k+e+s?|c+u+n+t+s?|w+h+o+r+e+s?|s+l+u+t+s?|'
      || 'k+y+s|kill\s+(your|ur)\s*self|go\s+die|'
      || 'kanker\w*|tering\w*|mongool\w*|hoer(en)?|flikker\w*|neger(s)?|nikker\w*|kut(wijf|marokkaan\w*)|'
      || 'heil\s+hitler|sieg\s+heil|white\s+power)\M'), false)
$$;

create or replace function public.reject_objectionable() returns trigger
language plpgsql set search_path = public as $$
declare v text; o text; j jsonb := to_jsonb(new); k jsonb;
begin
  v := concat_ws(' ', j ->> 'handle', j ->> 'display_name', j ->> 'bio', j ->> 'question', j ->> 'forfeit', j ->> 'body',
                      j ->> 'name', j ->> 'title', j ->> 'label', j ->> 'label_a', j ->> 'label_b');
  if tg_op = 'UPDATE' then
    -- only check text that changed, so moderators can still void/retire old content
    k := to_jsonb(old);
    o := concat_ws(' ', k ->> 'handle', k ->> 'display_name', k ->> 'bio', k ->> 'question', k ->> 'forfeit', k ->> 'body',
                        k ->> 'name', k ->> 'title', k ->> 'label', k ->> 'label_a', k ->> 'label_b');
    if o is not distinct from v then return new; end if;
  end if;
  if public.objectionable(v) then
    raise exception 'that contains words that aren’t allowed on LetsJam.' using errcode = 'P0001';
  end if;
  return new;
end $$;

-- clean up what's already in the database (before the triggers go on)
update public.profiles set display_name = null where public.objectionable(display_name);
update public.profiles set bio = null where public.objectionable(bio);
update public.profiles set handle = 'player' || substr(replace(id::text, '-', ''), 1, 8) where public.objectionable(handle);
update public.groups set name = 'crew' where public.objectionable(name);

do $$
declare t text;
begin
  foreach t in array array['profiles','pools','pool_options','pool_comments','crew_messages','groups','polls','clips'] loop
    execute format('drop trigger if exists reject_objectionable on public.%I', t);
    execute format('create trigger reject_objectionable before insert or update on public.%I for each row execute function public.reject_objectionable()', t);
  end loop;
end $$;


-- 3) Reports: clips too, plus what the moderator did
alter table public.reports add column if not exists clip_id uuid references public.clips(id) on delete set null;
alter table public.reports add column if not exists kind text not null default 'report';
alter table public.reports add column if not exists handled_at timestamptz;
alter table public.reports add column if not exists action text;

create or replace function public.report_clip(p_clip uuid, p_reason text) returns void
language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); v_creator uuid;
begin
  if v_me is null then raise exception 'not authenticated'; end if;
  if length(trim(coalesce(p_reason, ''))) = 0 then raise exception 'pick a reason'; end if;
  select creator_id into v_creator from public.clips where id = p_clip;
  if not found then raise exception 'clip not found'; end if;
  if (select count(*) from public.reports where reporter = v_me and created_at > now() - interval '1 day') >= 20 then
    raise exception 'that’s a lot of reports today. we’re on it.'; end if;
  insert into public.reports (clip_id, reporter, reported_user, reason, kind)
    values (p_clip, v_me, v_creator, left(trim(p_reason), 300), 'clip');
  -- two different people flag it: pull it from everyone's feed until a moderator looks
  if (select count(distinct reporter) from public.reports where clip_id = p_clip and handled_at is null) >= 2 then
    update public.clips set status = 'in_review' where id = p_clip and status = 'live';
  end if;
end $$;
grant execute on function public.report_clip(uuid, text) to authenticated;

-- 4) Blocking notifies the developer (a 'block' report lands in the moderation queue)
create or replace function public.block_user(p_other uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid();
begin
  if v_me is null then raise exception 'not authenticated'; end if;
  if p_other is null or p_other = v_me then raise exception 'you can’t block yourself'; end if;
  insert into public.blocks (blocker, blocked) values (v_me, p_other) on conflict do nothing;
  delete from public.friendships
   where (requester = v_me and addressee = p_other) or (requester = p_other and addressee = v_me);
  insert into public.reports (reporter, reported_user, reason, kind) values (v_me, p_other, 'blocked by user', 'block');
end $$;

-- blocked creators' clips, and clips you flagged, disappear from your feed at once
create or replace view public.feed_clips as
  select id, title, creator, question, label_a, label_b, odds_a, odds_b, teaser_asset_id, commit_hash,
    coalesce(round(100.0 * picks_a::numeric / nullif(picks_a + picks_b, 0)::numeric), 50::numeric)::integer as crowd_a
  from public.clips c
  where c.status = 'live'::clip_status
    and c.creator_id is distinct from auth.uid()
    and not exists (select 1 from public.blocks b where b.blocker = auth.uid() and b.blocked = c.creator_id)
    and not exists (select 1 from public.reports r where r.reporter = auth.uid() and r.clip_id = c.id);

-- 5) Moderation: the open queue, and one call to remove content + eject the user
create or replace view public.moderation_queue as
  select r.id, r.created_at, r.kind, r.reason, r.status,
         rp.handle as reporter, ru.handle as reported, r.reported_user,
         r.pool_id, p.question as pool_question, r.clip_id, c.title as clip_title
  from public.reports r
  left join public.profiles rp on rp.id = r.reporter
  left join public.profiles ru on ru.id = r.reported_user
  left join public.pools p on p.id = r.pool_id
  left join public.clips c on c.id = r.clip_id
  where r.handled_at is null
  order by r.created_at;
revoke all on public.moderation_queue from anon, authenticated;

-- p_action: 'dismiss' | 'remove' (delete the content) | 'eject' (delete the content and ban the user)
create or replace function public.moderate(p_report bigint, p_action text) returns text
language plpgsql security definer set search_path = public as $$
declare r public.reports;
begin
  select * into r from public.reports where id = p_report;
  if not found then raise exception 'report not found'; end if;
  if p_action not in ('dismiss', 'remove', 'eject') then raise exception 'action must be dismiss, remove or eject'; end if;
  if p_action in ('remove', 'eject') then
    if r.pool_id is not null then update public.pools set status = 'voided' where id = r.pool_id; end if;
    if r.clip_id is not null then update public.clips set status = 'rejected', rejection_reason = 'removed after report' where id = r.clip_id; end if;
  end if;
  if p_action = 'eject' and r.reported_user is not null then
    update auth.users set banned_until = 'infinity' where id = r.reported_user;
    update public.clips set status = 'retired' where creator_id = r.reported_user and status = 'live';
    delete from public.group_members where user_id = r.reported_user;
    delete from public.friendships where requester = r.reported_user or addressee = r.reported_user;
  end if;
  update public.reports set handled_at = now(), action = p_action, status = 'closed'
   where id = p_report or (p_action <> 'dismiss' and handled_at is null and
     ((r.pool_id is not null and pool_id = r.pool_id) or (r.clip_id is not null and clip_id = r.clip_id)));
  return p_action;
end $$;
revoke all on function public.moderate(bigint, text) from public, anon, authenticated;

-- block a clip's creator straight from the clip (their clips vanish from your feed; we get a 'block' report)
create or replace function public.block_clip_creator(p_clip uuid) returns void
language plpgsql security definer set search_path = public as $$
declare v_creator uuid;
begin
  select creator_id into v_creator from public.clips where id = p_clip;
  if v_creator is null then
    insert into public.reports (clip_id, reporter, reason, kind) values (p_clip, auth.uid(), 'blocked creator', 'block');
    return;
  end if;
  perform public.block_user(v_creator);
end $$;
grant execute on function public.block_clip_creator(uuid) to authenticated;
