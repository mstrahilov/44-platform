-- The avatar remains a square crop. Existing profiles fall back to avatar_url.
alter table public.profiles add column if not exists profile_image_url text;
comment on column public.profiles.profile_image_url is
  'Full-frame profile photo for new uploads; avatar_url remains the circular crop.';
