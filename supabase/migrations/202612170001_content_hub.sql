-- Additive migration: preserve existing content, selections and releases.
begin;
alter table public.portfolios
  add column site_url text,
  add column repository_url text,
  add column preview_url text,
  add column settings_version integer not null default 1;

create function public.save_portfolio_site(p_slug text,p_expected_version integer,p_site_url text,p_repository_url text,p_preview_url text)
returns integer language plpgsql security definer set search_path = '' as $$
declare u text; v integer;
begin
  perform portfolio_private.require_owner();
  foreach u in array array[p_site_url,p_repository_url,p_preview_url] loop
    if u is not null and (length(u)>2048 or u !~ '^https://[^[:space:]/?#@]+([/?][^[:space:]#]*)?$') then
      raise exception 'invalid_site_url' using errcode='22023';
    end if;
  end loop;
  update public.portfolios set site_url=p_site_url,repository_url=p_repository_url,preview_url=p_preview_url,
    settings_version=settings_version+1 where slug=p_slug and settings_version=p_expected_version returning settings_version into v;
  if not found then raise exception 'site_conflict' using errcode='40001'; end if;
  return v;
end;
$$;
revoke all on function public.save_portfolio_site(text,integer,text,text,text) from public,anon,authenticated;
grant execute on function public.save_portfolio_site(text,integer,text,text,text) to authenticated;

-- Private, short-lived capability snapshots; no public table privileges.
create table portfolio_private.preview_tokens (
  token_hash text primary key,
  payload jsonb not null,
  expires_at timestamptz not null
);
create function public.issue_portfolio_preview(p_slug text,p_expected_version integer,p_locale text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare p public.portfolios; d jsonb; token text; expiry timestamptz;
begin
  perform portfolio_private.require_owner();
  select * into p from public.portfolios where slug=p_slug;
  if not found then raise exception 'portfolio_not_found' using errcode='P0002'; end if;
  if p.preview_url is null then raise exception 'preview_url_required' using errcode='22023'; end if;
  d := public.preview_portfolio(p.id,p_expected_version,p_locale);
  token := replace(gen_random_uuid()::text || gen_random_uuid()::text,'-','');
  expiry := now()+interval '10 minutes';
  delete from portfolio_private.preview_tokens where expires_at<=now();
  insert into portfolio_private.preview_tokens values(encode(sha256(convert_to(token,'UTF8')),'hex'),
    d || jsonb_build_object('schema_version',1,'slug',p.slug,'locale',p_locale,'preview',true),expiry);
  return jsonb_build_object('token',token,'preview_url',p.preview_url,'expires_at',expiry);
end;
$$;
create function public.read_portfolio_preview(p_token text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select payload from portfolio_private.preview_tokens
  where token_hash=encode(sha256(convert_to(p_token,'UTF8')),'hex') and expires_at>now();
$$;
revoke all on table portfolio_private.preview_tokens from public,anon,authenticated;
revoke all on function public.issue_portfolio_preview(text,integer,text),public.read_portfolio_preview(text) from public,anon,authenticated;
grant execute on function public.issue_portfolio_preview(text,integer,text) to authenticated;
grant execute on function public.read_portfolio_preview(text) to anon,authenticated;
commit;
