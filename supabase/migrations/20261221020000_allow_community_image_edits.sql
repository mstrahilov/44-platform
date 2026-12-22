-- Image edits remain subject to the existing content_entries update RLS policy.
grant update (image_url) on public.content_entries to authenticated;
