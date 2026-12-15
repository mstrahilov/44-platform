-- Align the public Studio upload bucket with the 500 MiB per-track limit used
-- by the audio API and the private processing bucket. Both web and iOS use
-- resumable uploads for files above 6 MiB.

update storage.buckets
set file_size_limit = 524288000
where id = 'uploads';
