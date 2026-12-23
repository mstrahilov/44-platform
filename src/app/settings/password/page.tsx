'use client';

import { useState, type FormEvent } from 'react';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { PageShell, HubHero, RouteLoading } from '@/components/Ui';
import { Ui44TextInput } from '@/components/ui44/Inputs';
import { OS44Button } from '@/components/OS44Button';
import { useAuth } from '@/lib/useAuth';
import { supabase } from '@/lib/supabase';

export default function PasswordSettingsPage() {
  const { user, loading } = useAuth();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user?.email || saving) return;
    if (password !== confirmation) {
      setStatus('New passwords do not match.');
      return;
    }
    setSaving(true);
    setStatus('');
    try {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!url || !key) throw new Error('Password changes are unavailable.');
      // Verify credentials without replacing the browser’s active session.
      const verifier = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
      const { data, error } = await verifier.auth.signInWithPassword({ email: user.email, password: current });
      if (error || data.user?.id !== user.id) throw new Error('Current password could not be verified.');
      const result = await supabase.auth.updateUser({ password, current_password: current });
      if (result.error) throw result.error;
      setCurrent('');
      setPassword('');
      setConfirmation('');
      setStatus('Password saved.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Password could not be saved.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <RouteLoading label="Loading password settings" />;
  return <PageShell><main className="dashboard-page settings-password-page">
    <HubHero title="Password" />
    {user ? <form className="settings-password-form" onSubmit={save}>
      <div className="settings-mobile-panel ui44-panel ui44-panel-glass">
      {([
        ['Current Password', current, setCurrent, 'current-password'],
        ['New Password', password, setPassword, 'new-password'],
        ['Confirm Password', confirmation, setConfirmation, 'new-password'],
      ] as const).map(([label, value, update, autocomplete]) => <label className="settings-field" key={label}>
        <span className="os-type-field-title">{label}</span>
        <Ui44TextInput type="password" autoComplete={autocomplete} value={value}
          onChange={event => update(event.target.value)} required minLength={label === 'Current Password' ? undefined : 8} />
      </label>)}
      </div>
      <OS44Button type="submit" className="os-button os-button-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</OS44Button>
      {status && <p role="status">{status}</p>}
    </form> : <Link href="/login">Log in to change your password</Link>}
  </main></PageShell>;
}
