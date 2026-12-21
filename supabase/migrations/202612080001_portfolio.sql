-- Requires Supabase auth.users, auth.uid(), anon and authenticated roles.
-- No auth users, credentials, storage buckets or owner identity are seeded here.
begin;
create schema portfolio_private;
revoke all on schema portfolio_private from public;
grant usage on schema portfolio_private to authenticated;

create table public.owner_accounts (
  singleton boolean primary key default true check (singleton),
  auth_user_id uuid not null unique references auth.users(id) on delete restrict
);
create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('profile','project','experience','achievement','result','sample')),
  latest_revision_id uuid,
  created_at timestamptz not null default now()
);
create table public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  content_item_id uuid not null references public.content_items(id),
  revision_number integer not null check (revision_number > 0),
  created_at timestamptz not null default now(),
  unique(content_item_id, revision_number),
  unique(content_item_id, id)
);
alter table public.content_items add constraint latest_revision_belongs_to_item
  foreign key(id, latest_revision_id) references public.content_revisions(content_item_id, id);
create table public.revision_localizations (
  revision_id uuid not null references public.content_revisions(id),
  locale text not null check (locale in ('vi','en')),
  title text not null check (length(title) between 1 and 200),
  summary text not null check (length(summary) <= 2000),
  body_markdown text not null check (length(body_markdown) <= 50000),
  review_state text not null check (review_state in ('draft','reviewed')),
  primary key(revision_id, locale)
);
create table public.external_assets (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('image','video','pdf','product')),
  url text not null check (length(url) <= 2048 and url ~ '^https://[^[:space:]]+$'),
  metadata jsonb not null check (jsonb_typeof(metadata) = 'object'),
  created_at timestamptz not null default now()
);
create table public.revision_assets (
  revision_id uuid not null references public.content_revisions(id),
  asset_id uuid not null references public.external_assets(id),
  position integer not null check (position >= 0),
  primary key(revision_id, position), unique(revision_id, asset_id)
);
create table public.portfolios (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug in ('overview','teaching')),
  template_key text not null check (template_key in ('overview','teaching')),
  current_release_id uuid
);
create table public.portfolio_drafts (
  portfolio_id uuid primary key references public.portfolios(id),
  version integer not null default 1 check (version > 0),
  config jsonb not null default '{"entries":[]}'::jsonb
);
create table public.portfolio_releases (
  id uuid primary key default gen_random_uuid(),
  portfolio_id uuid not null references public.portfolios(id),
  config jsonb not null,
  created_at timestamptz not null default now(),
  unique(portfolio_id, id)
);
alter table public.portfolios add constraint current_release_belongs_to_portfolio
  foreign key(id, current_release_id) references public.portfolio_releases(portfolio_id, id);
create table public.release_entries (
  release_id uuid not null references public.portfolio_releases(id),
  content_revision_id uuid not null references public.content_revisions(id),
  section_key text not null check (section_key in ('profile','projects','experience','achievements','results','samples')),
  position integer not null check (position >= 0),
  primary key(release_id, position), unique(release_id, content_revision_id)
);
create table public.translation_tasks (
  id uuid primary key default gen_random_uuid(),
  source_revision_id uuid not null references public.content_revisions(id),
  status text not null check (status in ('pending','completed','failed')),
  result jsonb,
  created_at timestamptz not null default now()
);
create table public.publish_requests (
  idempotency_key uuid primary key,
  owner_id uuid not null references auth.users(id),
  request_payload jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);
create index content_revisions_item_idx on public.content_revisions(content_item_id);
create index release_entries_revision_idx on public.release_entries(content_revision_id);

create function portfolio_private.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.owner_accounts where auth_user_id = auth.uid());
$$;
create function portfolio_private.require_owner() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not portfolio_private.is_owner() then
    raise exception 'owner_required' using errcode = '42501';
  end if;
end;
$$;
create function portfolio_private.immutable_row() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'immutable_row' using errcode = '55000';
end;
$$;

-- Validate a deliberately small common editor contract. Type-specific fields follow
-- in later migrations; unknown fields are rejected rather than silently discarded.
create function portfolio_private.validate_localization(p_value jsonb) returns void
language plpgsql set search_path = '' as $$
begin
  if p_value is null or jsonb_typeof(p_value) <> 'object'
    or not (p_value ?& array['title','summary','body'])
    or (p_value - array['title','summary','body']) <> '{}'::jsonb
    or jsonb_typeof(p_value->'title') <> 'string'
    or jsonb_typeof(p_value->'summary') <> 'string'
    or jsonb_typeof(p_value->'body') <> 'string'
    or length(btrim(p_value->>'title')) not between 1 and 200
    or length(p_value->>'summary') > 2000 or length(p_value->>'body') > 50000 then
    raise exception 'invalid_localization' using errcode = '22023';
  end if;
end;
$$;
create function portfolio_private.validate_config(p_config jsonb) returns void
language plpgsql set search_path = '' as $$
declare e jsonb; expected_kind text; actual_kind text; ids uuid[] := '{}'; item_id uuid;
begin
  if p_config is null or jsonb_typeof(p_config) <> 'object'
    or (p_config - 'entries') <> '{}'::jsonb or not (p_config ? 'entries')
    or jsonb_typeof(p_config->'entries') <> 'array' then
    raise exception 'invalid_config' using errcode = '22023';
  end if;
  if jsonb_array_length(p_config->'entries') > 100 then
    raise exception 'too_many_entries' using errcode = '22023';
  end if;
  for e in select value from jsonb_array_elements(p_config->'entries') loop
    if jsonb_typeof(e) <> 'object' or not (e ?& array['section','revision_id'])
      or (e - array['section','revision_id']) <> '{}'::jsonb then
      raise exception 'invalid_entry' using errcode = '22023';
    end if;
    expected_kind := case e->>'section'
      when 'profile' then 'profile' when 'projects' then 'project'
      when 'experience' then 'experience' when 'achievements' then 'achievement'
      when 'results' then 'result' when 'samples' then 'sample' end;
    select i.kind, i.id into actual_kind, item_id
      from public.content_revisions r join public.content_items i on i.id = r.content_item_id
      where r.id = (e->>'revision_id')::uuid;
    if expected_kind is null or actual_kind is distinct from expected_kind or item_id = any(ids) then
      raise exception 'invalid_entry_revision' using errcode = '22023';
    end if;
    ids := array_append(ids, item_id);
  end loop;
end;
$$;

create function public.save_content_revision(
  p_item_id uuid, p_expected_revision_id uuid, p_kind text,
  p_vi jsonb, p_en jsonb default null, p_assets jsonb default '[]'::jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare item public.content_items; revision_id uuid := gen_random_uuid(); n integer;
  asset jsonb; asset_id uuid; pos integer := 0;
begin
  perform portfolio_private.require_owner();
  perform portfolio_private.validate_localization(p_vi);
  if p_en is not null then perform portfolio_private.validate_localization(p_en); end if;
  if p_kind is null or p_kind not in ('profile','project','experience','achievement','result','sample') then
    raise exception 'invalid_kind' using errcode = '22023';
  end if;
  if p_assets is null or jsonb_typeof(p_assets) <> 'array' then
    raise exception 'invalid_assets' using errcode = '22023';
  end if;
  if jsonb_array_length(p_assets) > 20 then raise exception 'too_many_assets' using errcode = '22023'; end if;
  if p_item_id is null then
    if p_expected_revision_id is not null then raise exception 'revision_conflict' using errcode = '40001'; end if;
    insert into public.content_items(kind) values(p_kind) returning * into item;
  else
    select * into item from public.content_items where id = p_item_id for update;
    if not found then raise exception 'item_not_found' using errcode = 'P0002'; end if;
    if item.latest_revision_id is distinct from p_expected_revision_id then
      raise exception 'revision_conflict' using errcode = '40001';
    end if;
    if item.kind <> p_kind then raise exception 'kind_cannot_change' using errcode = '22023'; end if;
    -- A source-only edit retains the previous English wording for review.
    -- It never replaces an edited translation with an automatic translation.
    if p_en is null then
      select jsonb_build_object('title',l.title,'summary',l.summary,'body',l.body_markdown)
        into p_en from public.revision_localizations l
        where l.revision_id=item.latest_revision_id and l.locale='en';
    end if;
  end if;
  select coalesce(max(revision_number),0)+1 into n from public.content_revisions where content_item_id=item.id;
  insert into public.content_revisions(id,content_item_id,revision_number) values(revision_id,item.id,n);
  insert into public.revision_localizations values(revision_id,'vi',p_vi->>'title',p_vi->>'summary',p_vi->>'body','reviewed');
  if p_en is not null then
    insert into public.revision_localizations values(revision_id,'en',p_en->>'title',p_en->>'summary',p_en->>'body','draft');
  end if;
  for asset in select value from jsonb_array_elements(p_assets) loop
    if jsonb_typeof(asset) <> 'object' or not (asset ?& array['kind','url','label_vi','label_en','alt_vi','alt_en'])
      or (asset - array['kind','url','label_vi','label_en','alt_vi','alt_en']) <> '{}'::jsonb then
      raise exception 'invalid_asset' using errcode = '22023';
    end if;
    if exists(select 1 from jsonb_each(asset) x where jsonb_typeof(x.value) <> 'string' or length(x.value #>> '{}') > 2048)
      or length(btrim(asset->>'label_vi')) = 0 or length(btrim(asset->>'label_en')) = 0
      or (asset->>'kind'='image' and (length(btrim(asset->>'alt_vi'))=0 or length(btrim(asset->>'alt_en'))=0)) then
      raise exception 'invalid_asset_metadata' using errcode = '22023';
    end if;
    insert into public.external_assets(kind,url,metadata)
      values(asset->>'kind',asset->>'url',asset - array['kind','url']) returning id into asset_id;
    insert into public.revision_assets values(revision_id,asset_id,pos);
    pos := pos+1;
  end loop;
  update public.content_items set latest_revision_id=revision_id where id=item.id;
  return jsonb_build_object('item_id',item.id,'revision_id',revision_id,'revision_number',n);
end;
$$;

-- Approval creates a new immutable revision; it never modifies a published one.
create function public.review_english_translation(p_item_id uuid, p_expected_revision_id uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare item public.content_items; new_id uuid := gen_random_uuid(); n integer;
begin
  perform portfolio_private.require_owner();
  select * into item from public.content_items where id=p_item_id for update;
  if not found then raise exception 'item_not_found' using errcode = 'P0002'; end if;
  if item.latest_revision_id is distinct from p_expected_revision_id then
    raise exception 'revision_conflict' using errcode = '40001';
  end if;
  if (select count(*) from public.revision_localizations where revision_id=p_expected_revision_id) <> 2 then
    raise exception 'both_languages_required' using errcode = '22023';
  end if;
  select revision_number+1 into n from public.content_revisions where id=p_expected_revision_id;
  insert into public.content_revisions(id,content_item_id,revision_number) values(new_id,item.id,n);
  insert into public.revision_localizations
    select new_id,locale,title,summary,body_markdown,'reviewed' from public.revision_localizations where revision_id=p_expected_revision_id;
  insert into public.revision_assets select new_id,asset_id,position from public.revision_assets where revision_id=p_expected_revision_id;
  update public.content_items set latest_revision_id=new_id where id=item.id;
  return jsonb_build_object('item_id',item.id,'revision_id',new_id,'revision_number',n);
end;
$$;

create function public.save_portfolio_draft(p_portfolio_id uuid, p_expected_version integer, p_config jsonb)
returns integer language plpgsql security definer set search_path = '' as $$
declare v integer;
begin
  perform portfolio_private.require_owner();
  -- All writer paths lock portfolio before draft, matching publish lock order.
  perform 1 from public.portfolios where id=p_portfolio_id for update;
  if not found then raise exception 'portfolio_not_found' using errcode = 'P0002'; end if;
  perform portfolio_private.validate_config(p_config);
  update public.portfolio_drafts set config=p_config,version=version+1
    where portfolio_id=p_portfolio_id and version=p_expected_version returning version into v;
  if not found then raise exception 'draft_conflict' using errcode = '40001'; end if;
  return v;
end;
$$;

create function portfolio_private.render_entries(p_config jsonb,p_locale text) returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'section',e.value->>'section','revision_id',r.id,'kind',i.kind,
    'title',l.title,'summary',l.summary,'body_markdown',l.body_markdown,
    'assets',coalesce((select jsonb_agg(jsonb_build_object('kind',a.kind,'url',a.url,'metadata',a.metadata) order by ra.position)
      from public.revision_assets ra join public.external_assets a on a.id=ra.asset_id
      where ra.revision_id=r.id),'[]'::jsonb)
  ) order by e.ordinality),'[]'::jsonb)
  from jsonb_array_elements(p_config->'entries') with ordinality e(value,ordinality)
  join public.content_revisions r on r.id=(e.value->>'revision_id')::uuid
  join public.content_items i on i.id=r.content_item_id
  join public.revision_localizations l on l.revision_id=r.id and l.locale=p_locale;
$$;
create function public.preview_portfolio(p_portfolio_id uuid,p_expected_version integer,p_locale text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare d public.portfolio_drafts;
begin
  perform portfolio_private.require_owner();
  if p_locale is null or p_locale not in ('vi','en') then raise exception 'invalid_locale' using errcode = '22023'; end if;
  select * into d from public.portfolio_drafts where portfolio_id=p_portfolio_id;
  if not found then raise exception 'portfolio_not_found' using errcode = 'P0002'; end if;
  if d.version is distinct from p_expected_version then raise exception 'draft_conflict' using errcode = '40001'; end if;
  return jsonb_build_object('draft_version',d.version,'entries',portfolio_private.render_entries(d.config,p_locale));
end;
$$;
create function public.publish_portfolios(p_targets jsonb,p_idempotency_key uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare t jsonb; p public.portfolios; d public.portfolio_drafts; new_id uuid;
  result jsonb := '[]'::jsonb; previous public.publish_requests; count_targets integer;
begin
  perform portfolio_private.require_owner();
  if p_idempotency_key is null or p_targets is null or jsonb_typeof(p_targets) <> 'array' then
    raise exception 'invalid_publish_request' using errcode = '22023';
  end if;
  count_targets := jsonb_array_length(p_targets);
  if count_targets not between 1 and 2 then raise exception 'invalid_targets' using errcode = '22023'; end if;
  -- Transaction lock serializes retries of the same request even before a row exists.
  perform pg_advisory_xact_lock(hashtextextended(p_idempotency_key::text,0));
  select * into previous from public.publish_requests where idempotency_key=p_idempotency_key;
  if found then
    if previous.owner_id <> auth.uid() or previous.request_payload <> p_targets then
      raise exception 'idempotency_conflict' using errcode = '40001';
    end if;
    return previous.result;
  end if;
  if (select count(distinct value->>'portfolio_id') from jsonb_array_elements(p_targets)) <> count_targets then
    raise exception 'duplicate_targets' using errcode = '22023';
  end if;
  for t in select value from jsonb_array_elements(p_targets) order by value->>'portfolio_id' loop
    if jsonb_typeof(t) <> 'object' or not (t ?& array['portfolio_id','expected_release_id','expected_draft_version'])
      or (t - array['portfolio_id','expected_release_id','expected_draft_version']) <> '{}'::jsonb then
      raise exception 'invalid_target' using errcode = '22023';
    end if;
    select * into p from public.portfolios where id=(t->>'portfolio_id')::uuid for update;
    if not found then raise exception 'portfolio_not_found' using errcode = 'P0002'; end if;
    select * into d from public.portfolio_drafts where portfolio_id=p.id for update;
    if p.current_release_id is distinct from (t->>'expected_release_id')::uuid
      or d.version is distinct from (t->>'expected_draft_version')::integer then
      raise exception 'publish_conflict' using errcode = '40001';
    end if;
    perform portfolio_private.validate_config(d.config);
    if jsonb_array_length(d.config->'entries')=0 then raise exception 'empty_portfolio' using errcode = '22023'; end if;
    if exists(select 1 from jsonb_array_elements(d.config->'entries') e
      where (select count(*) from public.revision_localizations l
        where l.revision_id=(e->>'revision_id')::uuid and l.review_state='reviewed') <> 2) then
      raise exception 'translation_review_required' using errcode = '22023';
    end if;
    new_id := gen_random_uuid();
    insert into public.portfolio_releases(id,portfolio_id,config) values(new_id,p.id,d.config);
    insert into public.release_entries(release_id,content_revision_id,section_key,position)
      select new_id,(e.value->>'revision_id')::uuid,e.value->>'section',(e.ordinality-1)::integer
      from jsonb_array_elements(d.config->'entries') with ordinality e(value,ordinality);
    update public.portfolios set current_release_id=new_id where id=p.id;
    result := result || jsonb_build_array(jsonb_build_object('portfolio_id',p.id,'release_id',new_id));
  end loop;
  insert into public.publish_requests(idempotency_key,owner_id,request_payload,result)
    values(p_idempotency_key,auth.uid(),p_targets,result);
  return result;
end;
$$;
create function public.get_public_portfolio(p_slug text,p_locale text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare p public.portfolios; r public.portfolio_releases;
begin
  if p_locale is null or p_locale not in ('vi','en') then raise exception 'invalid_locale' using errcode = '22023'; end if;
  select * into p from public.portfolios where slug=p_slug;
  if not found or p.current_release_id is null then return null; end if;
  select * into r from public.portfolio_releases where id=p.current_release_id and portfolio_id=p.id;
  return jsonb_build_object('slug',p.slug,'template',p.template_key,'release_id',r.id,'locale',p_locale,
    'entries',portfolio_private.render_entries(r.config,p_locale));
end;
$$;

-- Public reads go through one narrow RPC. All other table reads are owner-only.
do $$
declare t text;
begin
  foreach t in array array['owner_accounts','content_items','content_revisions','revision_localizations',
    'external_assets','revision_assets','portfolios','portfolio_drafts','portfolio_releases',
    'release_entries','translation_tasks','publish_requests'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on table public.%I from public, anon, authenticated',t);
    execute format('grant select on table public.%I to authenticated',t);
    execute format('create policy owner_read on public.%I for select to authenticated using ((select portfolio_private.is_owner()))',t);
  end loop;
  foreach t in array array['content_revisions','revision_localizations','external_assets','revision_assets',
    'portfolio_releases','release_entries','publish_requests'] loop
    execute format('create trigger immutable before update or delete on public.%I for each row execute function portfolio_private.immutable_row()',t);
  end loop;
end;
$$;
revoke all on all functions in schema portfolio_private from public,anon,authenticated;
grant execute on function portfolio_private.is_owner() to authenticated;
revoke all on function public.save_content_revision(uuid,uuid,text,jsonb,jsonb,jsonb),
  public.review_english_translation(uuid,uuid),public.save_portfolio_draft(uuid,integer,jsonb),
  public.preview_portfolio(uuid,integer,text),public.publish_portfolios(jsonb,uuid),
  public.get_public_portfolio(text,text) from public,anon,authenticated;
grant execute on function public.save_content_revision(uuid,uuid,text,jsonb,jsonb,jsonb),
  public.review_english_translation(uuid,uuid),public.save_portfolio_draft(uuid,integer,jsonb),
  public.preview_portfolio(uuid,integer,text),public.publish_portfolios(jsonb,uuid) to authenticated;
grant execute on function public.get_public_portfolio(text,text) to anon,authenticated;

insert into public.portfolios(id,slug,template_key) values
  ('10000000-0000-0000-0000-000000000001','overview','overview'),
  ('10000000-0000-0000-0000-000000000002','teaching','teaching');
insert into public.portfolio_drafts(portfolio_id) select id from public.portfolios;
commit;
