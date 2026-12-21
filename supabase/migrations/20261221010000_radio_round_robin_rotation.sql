-- Rebuild the active Radio rotation as artist-balanced rounds.
-- Every round contains at most one track per artist. Artists are shuffled per
-- round, while artists with shorter catalogs cycle their tracks until the
-- longest catalog has completed its round set.

create or replace function public.rebuild_radio_playlist_round_robin()
returns jsonb
language plpgsql
security definer
set search_path=public
as $$
declare
  item_row record;
  rotation_seed text := gen_random_uuid()::text;
  active_track_count integer := 0;
  artist_count integer := 0;
  round_count integer := 0;
begin
  -- Keep enrollment authoritative for every currently eligible published
  -- Music Item before rebuilding order. This is idempotent and preserves an
  -- Admin-disabled playlist entry's inactive state.
  for item_row in
    select item.id
    from public.catalog_items item
    where item.status='published'
      and item.experience_type='music'
      and coalesce(item.streaming_enabled,true)
    order by item.created_at,item.id
  loop
    perform public.sync_item_tracks_to_radio(item_row.id);
  end loop;

  perform pg_advisory_xact_lock(44,1902);

  with playable as (
    select
      entry.id as entry_id,
      entry.track_id,
      coalesce(
        item.author_id::text,
        lower(nullif(btrim(item.creator),'')),
        'item:'||item.id::text
      ) as artist_key
    from public.radio_playlist_entries entry
    join public.tracks track
      on track.id=entry.track_id
     and nullif(btrim(track.audio_url),'') is not null
     and track.duration_seconds>0
    join public.catalog_items item
      on item.id=track.item_id
     and item.status='published'
     and item.experience_type='music'
     and coalesce(item.streaming_enabled,true)
    where entry.is_active
    order by entry.sort_order,entry.added_at,entry.id
    limit 500
  ),
  ranked as (
    select
      playable.*,
      row_number() over (
        partition by playable.artist_key
        order by md5(rotation_seed||':track:'||playable.artist_key||':'||playable.track_id::text)
      ) - 1 as artist_track_index,
      count(*) over (partition by playable.artist_key)::integer as artist_track_count
    from playable
  ),
  summary as (
    select
      count(*)::integer as track_count,
      count(distinct artist_key)::integer as artists,
      coalesce(max(artist_track_count),0)::integer as rounds
    from ranked
  )
  select summary.track_count,summary.artists,summary.rounds
    into active_track_count,artist_count,round_count
  from summary;

  if active_track_count=0 then
    return jsonb_build_object(
      'tracks',0,
      'artists',0,
      'rounds',0,
      'seed',rotation_seed
    );
  end if;

  with playable as (
    select
      entry.id as entry_id,
      entry.track_id,
      coalesce(
        item.author_id::text,
        lower(nullif(btrim(item.creator),'')),
        'item:'||item.id::text
      ) as artist_key
    from public.radio_playlist_entries entry
    join public.tracks track
      on track.id=entry.track_id
     and nullif(btrim(track.audio_url),'') is not null
     and track.duration_seconds>0
    join public.catalog_items item
      on item.id=track.item_id
     and item.status='published'
     and item.experience_type='music'
     and coalesce(item.streaming_enabled,true)
    where entry.is_active
    order by entry.sort_order,entry.added_at,entry.id
    limit 500
  ),
  ranked as (
    select
      playable.*,
      row_number() over (
        partition by playable.artist_key
        order by md5(rotation_seed||':track:'||playable.artist_key||':'||playable.track_id::text)
      ) - 1 as artist_track_index,
      count(*) over (partition by playable.artist_key)::integer as artist_track_count
    from playable
  ),
  artists as (
    select distinct artist_key from ranked
  ),
  rounds as (
    select generate_series(0,round_count-1) as round_index
  ),
  desired as (
    select
      chosen.entry_id,
      row_number() over (
        order by
          rounds.round_index,
          md5(rotation_seed||':round:'||rounds.round_index::text||':'||artists.artist_key),
          artists.artist_key
      ) - 1 as next_sort_order
    from rounds
    cross join artists
    cross join lateral (
      select ranked.entry_id
      from ranked
      where ranked.artist_key=artists.artist_key
        and ranked.artist_track_index=mod(rounds.round_index,ranked.artist_track_count)
      limit 1
    ) chosen
  )
  update public.radio_playlist_entries entry
  set sort_order=desired.next_sort_order
  from desired
  where entry.id=desired.entry_id
    and entry.sort_order is distinct from desired.next_sort_order;

  return jsonb_build_object(
    'tracks',active_track_count,
    'artists',artist_count,
    'rounds',round_count,
    'seed',rotation_seed
  );
end;
$$;

revoke all on function public.rebuild_radio_playlist_round_robin() from public,anon,authenticated;
grant execute on function public.rebuild_radio_playlist_round_robin() to service_role;
comment on function public.rebuild_radio_playlist_round_robin() is
  'Rebuilds active Radio as shuffled one-track-per-artist rounds and enrolls eligible published Music tracks.';

-- Apply the new order once when this migration is deployed. Future catalog
-- enrollment remains automatic; this one-time rebuild establishes the first
-- balanced rotation without disabling any existing Admin-disabled entries.
select public.rebuild_radio_playlist_round_robin();
