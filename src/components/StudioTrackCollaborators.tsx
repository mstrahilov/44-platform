'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { MentionPickerScreen } from '@/components/CommunityPostTagSelect';
import { SocialAvatar } from '@/components/Social';
import { StudioTrackField } from '@/components/StudioTrackField';

type Collaborator = { id: string; display_name: string | null; username: string | null; avatar_url: string | null };
const profileFields = 'id,display_name,username,avatar_url';

function nameOf(profile: Collaborator) {
  return profile.display_name || profile.username || '44 member';
}

export function StudioTrackCollaborators({ ids, ownerId, onChange }: {
  ids: string[];
  ownerId: string;
  onChange: (ids: string[]) => void;
}) {
  const [profiles, setProfiles] = useState<Record<string, Collaborator>>({});
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Collaborator[]>([]);
  const [loadedQuery, setLoadedQuery] = useState<string | null>(null);
  const [error, setError] = useState('');
  const idsKey = ids.join(',');

  useEffect(() => {
    if (!idsKey) return;
    let cancelled = false;
    void supabase.from('profiles').select(profileFields).in('id', idsKey.split(',')).then(({ data }) => {
      if (!cancelled && data) setProfiles(current => ({ ...current, ...Object.fromEntries(data.map(profile => [profile.id, profile])) }));
    });
    return () => { cancelled = true; };
  }, [idsKey]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      const term = query.trim().replace(/[\\%_]/g, '\\$&');
      const base = () => supabase.from('profiles')
        .select('id,display_name,username,avatar_url')
        .in('role', ['creator', 'admin']).eq('is_published', true)
        .is('deletion_requested_at', null).neq('id', ownerId).limit(50);
      const responses = term
        ? await Promise.all([base().ilike('display_name', `%${term}%`), base().ilike('username', `%${term}%`)])
        : [await base().order('created_at', { ascending: false })];
      const candidates = [...new Map(responses.flatMap(response => response.data ?? []).map(profile => [profile.id, profile])).values()];
      if (cancelled) return;
      setLoadedQuery(query);
      if (responses.some(response => response.error)) {
        setError('Could not load members. Try again.');
        setResults([]);
      } else {
        setError('');
        const members = candidates;
        setResults([...new Map(members.map(member => [member.id, member])).values()]);
      }
    }, 250);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [open, query, ownerId]);

  function close() { setOpen(false); setQuery(''); }

  return (
    <div className="studio-track-controls studio-track-collaborators">
      {ids.map(id => (
        <StudioTrackField key={id} filled leading={<SocialAvatar profile={profiles[id]} />}
          removeLabel={`Remove ${profiles[id] ? nameOf(profiles[id]) : 'collaborator'}`}
          onRemove={() => onChange(ids.filter(value => value !== id))}>
          <strong>{profiles[id] ? nameOf(profiles[id]) : 'Collaborator'}</strong>
        </StudioTrackField>
      ))}
      {ids.length < 50 ? <StudioTrackField onClick={() => setOpen(true)}
        leading={<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3 20c0-4 2.5-6 6-6s6 2 6 6m3-12v6m-3-3h6" /></svg>}>
        Add collaborator
      </StudioTrackField> : null}
      {open ? <MentionPickerScreen title="Select Collaborator" searchLabel="Search creators" query={query} onQueryChange={setQuery} onClose={close}>
        <div className="community-mention-picker-list" role="listbox" aria-label="Creators">
          {loadedQuery !== query ? <p className="community-mention-picker-empty" role="status">Loading creators…</p> : error ? <p role="alert">{error}</p> : results.filter(member => !ids.includes(member.id)).length === 0 ? <p className="community-mention-picker-empty">No creators found.</p> :
            results.filter(member => !ids.includes(member.id)).map(member => <button type="button" role="option" aria-selected={false} className="community-mention-picker-row studio-collaborator-option" key={member.id} onClick={() => {
              setProfiles(current => ({ ...current, [member.id]: member }));
              onChange([...ids, member.id]); close();
            }}>
              {member.avatar_url ? <img src={member.avatar_url} alt="" /> : <span className="community-mention-picker-artwork" aria-hidden="true">44</span>}
              <span className="community-mention-picker-copy"><strong>{nameOf(member)}</strong>{member.username ? <small>@{member.username}</small> : null}</span>
            </button>)}
        </div>
      </MentionPickerScreen> : null}
    </div>
  );
}
