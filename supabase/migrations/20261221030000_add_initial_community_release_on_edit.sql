-- A post author may attach a release once while editing an unreferenced post.
create or replace function public.edit_community_post_with_initial_release(
  target_post_id uuid, target_item_id uuid, post_body text, post_image_url text
) returns uuid language plpgsql security definer set search_path = public as $$
declare
  current_post public.content_entries%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Sign in to edit this post.' using errcode = '42501';
  end if;
  select * into current_post from public.content_entries
  where id = target_post_id and author_id = auth.uid()
    and content_type in ('discussion', 'question', 'collaboration', 'creator_update')
    and publication_status = 'published' and moderation_status = 'visible'
  for update;
  if not found then
    raise exception 'Post unavailable for editing.' using errcode = '42501';
  end if;
  if current_post.item_id is not null or exists (
    select 1 from public.content_entry_items where content_entry_id = target_post_id
  ) then
    raise exception 'This post already has a release.' using errcode = '23514';
  end if;
  if target_item_id is null or not exists (
    select 1 from public.catalog_items where id = target_item_id and status = 'published'
  ) then
    raise exception 'Choose a published release.' using errcode = '23514';
  end if;
  update public.content_entries set
    item_id = target_item_id, body = btrim(post_body),
    title = left(regexp_replace(btrim(post_body), '[[:space:]]+', ' ', 'g'), 72),
    image_url = post_image_url
  where id = target_post_id;
  return target_post_id;
end;
$$;

revoke all on function public.edit_community_post_with_initial_release(uuid, uuid, text, text) from public, anon;
grant execute on function public.edit_community_post_with_initial_release(uuid, uuid, text, text) to authenticated;
