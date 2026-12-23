'use client';

import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/useAuth';
import { getThemePreference, saveThemePreference } from '@/lib/domain/preferences';
import { getProfileMarketPreferences, saveProfileMarketPreferences } from '@/lib/domain/profiles';
import { PageShell, HubHero, EmptyMessage, RouteLoading, SectionHeader } from '@/components/Ui';
import { Ui44SelectInput, Ui44TextInput } from '@/components/ui44/Inputs';
import {
  ACCENTS,
  applyTheme,
  DEFAULT_THEME_ACCENT,
  DEFAULT_THEME_MODE,
  MODES,
  isThemeAccent,
  isThemeMode,
  type ThemeAccent,
  type ThemeMode,
} from '@/lib/theme';
import {
  COUNTRIES,
  getStoredViewerCountry,
  setStoredViewerPreferences,
} from '@/lib/marketPreferences';
import { isMissingColumnError } from '@/lib/schemaCompat';
import { getAppPathUrl } from '@/lib/siteUrl';
import { getNotificationPreference, setNotificationPreference, type NotificationPreferenceKind } from '@/lib/notificationPreferences';
import { WebPushSettingsRow } from '@/components/WebPushNotifications';
import { OS44Button } from '@/components/OS44Button';
import Link from 'next/link';
import { useMobileViewport } from '@/lib/useMobileViewport';
import { Ui44RowChevron } from '@/components/ui44/Rows';
import { enableWebPush, webPushSupported } from '@/lib/webPush';

type SettingsSectionId = 'appearance' | 'account' | 'notifications' | 'legal';

const ACCOUNT_KEYS = {
  mentions: 'mentions',
  replies: 'replies',
  likes: 'likes',
  messages: 'messages',
  achievements: 'achievements',
} as const;

function normalizeSettingsAnchor(value: string | null | undefined): SettingsSectionId | null {
  if (!value) return null;
  if (value === 'dock') return 'appearance';
  if (value === 'system' || value === 'appearance' || value === 'clock' || value === 'accessibility' || value === 'advanced') return 'appearance';
  if (value === 'notifications') return 'notifications';
  if (value === 'legal') return 'legal';
  if (value === 'region') return 'account';
  if (value === 'account' || value === 'privacy' || value === 'orders') return 'account';
  return null;
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<RouteLoading label="Loading Settings" />}>
      <SettingsContent />
    </Suspense>
  );
}

function SettingsContent() {
  const { user, loading } = useAuth();
  const mobile = useMobileViewport();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (loading || typeof window === 'undefined') return;
    let frame = 0;
    function scrollToRequestedSection() {
      const hash = window.location.hash.replace(/^#/, '');
      const anchor = normalizeSettingsAnchor(hash) ?? normalizeSettingsAnchor(searchParams.get('tab'));
      if (!anchor) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        document.getElementById(anchor)?.scrollIntoView({ block: 'start' });
      });
    }
    scrollToRequestedSection();
    window.addEventListener('hashchange', scrollToRequestedSection);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', scrollToRequestedSection);
    };
  }, [loading, searchParams]);

  if (loading) {
    return <RouteLoading label="Loading Settings" />;
  }

  if (!user) {
    return (
      <PageShell>
        <main className="dashboard-page">
          <HubHero title="Settings" />
          <EmptyMessage>Log in to manage your 44OS settings.</EmptyMessage>
          <div className="ui44-centered-action">
            <OS44Button href="/login" className="os-button os-button-primary">
              Log In
            </OS44Button>
          </div>
        </main>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <main className="dashboard-page">
        <HubHero title="Settings" />
        {mobile ? <MobileSettingsSections /> : <div className="settings-page-stack">
          <SettingsPageSection
            id="appearance"
            title="Appearance"
          >
            <AppearanceSettings />
          </SettingsPageSection>
          <SettingsPageSection
            id="account"
            title="Account"
          >
            <AccountSettings />
          </SettingsPageSection>
          <SettingsPageSection
            id="notifications"
            title="Notifications"
          >
            <NotificationSettings />
          </SettingsPageSection>
        </div>}
      </main>
    </PageShell>
  );
}

function MobileSettingsSections() {
  return (
    <div className="settings-page-stack settings-mobile-sections">
      <SettingsPageSection id="appearance" title="Appearance">
        <div className="settings-mobile-panel ui44-panel ui44-panel-glass"><ThemeSettings mobile /></div>
      </SettingsPageSection>
      <SettingsPageSection id="account" title="Account">
        <div className="settings-mobile-panel ui44-panel ui44-panel-glass"><AccountSettings mobile /></div>
      </SettingsPageSection>
      <SettingsPageSection id="notifications" title="Notifications">
        <NotificationSettings mobile />
      </SettingsPageSection>
      <SettingsPageSection id="legal" title="Legal">
        <div className="settings-list ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
          <div className="settings-row ui44-list-row ui44-list-row-settings">
            <span className="os-type-card-title">Version</span><span className="settings-version">1.1</span>
          </div>
          {[
            ['Terms of Service', '/legal/terms'],
            ['Privacy Policy', '/legal/privacy'],
            ['Copyrights and Takedowns', '/legal/copyright'],
          ].map(([label, href]) => (
            <Link key={href} href={href} className="settings-row ui44-list-row ui44-list-row-settings">
              <span className="os-type-card-title">{label}</span><Ui44RowChevron />
            </Link>
          ))}
        </div>
      </SettingsPageSection>
      <AccountSettings deletionOnly />
    </div>
  );
}

function SettingsPageSection({
  id,
  title,
  description,
  action,
  children,
}: {
  id: SettingsSectionId;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="settings-page-section" id={id} aria-label={title}>
      <SectionHeader title={title} description={description} showDescription={Boolean(description)} action={action} />
      {children}
    </section>
  );
}

function AppearanceSettings() {
  return (
    <div className="settings-section settings-section-wide settings-two-column ui44-form-grid">
      <ThemeSettings />
    </div>
  );
}

function ThemeSettings({ mobile = false }: { mobile?: boolean }) {
  const { user } = useAuth();
  const [mode, setModeState] = useState<ThemeMode>(DEFAULT_THEME_MODE);
  const [accent, setAccentState] = useState<ThemeAccent>(DEFAULT_THEME_ACCENT);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    getThemePreference(user.id)
      .then(data => {
        if (!alive) return;
        setModeState(isThemeMode(data?.theme_mode) ? data.theme_mode : DEFAULT_THEME_MODE);
        setAccentState(isThemeAccent(data?.theme_accent) ? data.theme_accent : DEFAULT_THEME_ACCENT);
      }).catch(() => {});
    return () => { alive = false; };
  }, [user]);

  async function saveTheme(nextMode: ThemeMode, nextAccent: ThemeAccent) {
    if (!user) return;
    try { await saveThemePreference(user.id, nextMode, nextAccent); } catch { return; }
    setModeState(nextMode);
    setAccentState(nextAccent);
    applyTheme(nextMode, nextAccent);
  }

  function chooseMode(m: ThemeMode) {
    void saveTheme(m, accent);
  }
  function chooseAccent(a: ThemeAccent) {
    void saveTheme(mode, a);
  }

  return (
    <>
      <div className="settings-field settings-theme-field">
        <div className="settings-field-head">
          <div className="os-type-field-title">Theme</div>
        </div>
        <div className={mobile ? 'settings-theme-segment' : 'settings-swatches'} role="radiogroup" aria-label="Theme mode">
          {MODES.map(m => (
            <button
              key={m.id}
              type="button"
              role="radio"
              className={mobile ? (m.id === mode ? 'settings-segment-active' : '') : m.id === mode ? 'settings-swatch settings-swatch-active ui44-swatch ui44-swatch-active' : 'settings-swatch ui44-swatch'}
              onClick={() => chooseMode(m.id)}
              aria-checked={m.id === mode}
            >
              {!mobile && <span className={`settings-swatch-dot settings-theme-swatch-${m.id}`} />}
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="settings-field settings-accent-field">
        <div className="settings-field-head">
          <div className="os-type-field-title">Accent</div>
        </div>
        <div className={mobile ? 'settings-accent-colors' : 'settings-swatches'} role="group" aria-label="Accent color">
          {ACCENTS.map(a => (
            <button
              key={a.id}
              type="button"
              className={mobile ? 'settings-color-button' : a.id === accent ? 'settings-swatch settings-swatch-active ui44-swatch ui44-swatch-active' : 'settings-swatch ui44-swatch'}
              aria-label={a.label}
              onClick={() => chooseAccent(a.id)}
              aria-pressed={a.id === accent}
            >
              {mobile ? <span className={`settings-color-dot settings-color-${a.id}`} style={{ background: a.swatch }}>
                {a.id === accent && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7" /></svg>}
              </span> : <><span className="settings-swatch-dot" style={{ background: a.swatch }} />{a.label}</>}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function RegionSettingsFields({ onStatus }: { onStatus: (status: string) => void }) {
  const { user } = useAuth();
  const [countryCode, setCountryCode] = useState('US');

  useEffect(() => {
    Promise.resolve().then(() => setCountryCode(getStoredViewerCountry()));
  }, []);

  useEffect(() => {
    async function loadSystemPreferences() {
      if (!user) return;
      let data = null;
      let error: unknown = null;
      try { data = await getProfileMarketPreferences(user.id); } catch (loadError) { error = loadError; }

      const nextCountry = !isMissingColumnError(error as { message?: string | null; code?: string | null }) && data?.country_code
        ? data.country_code
        : getStoredViewerCountry();
      setCountryCode(nextCountry);
      setStoredViewerPreferences(nextCountry);
    }

    loadSystemPreferences();
  }, [user]);

  async function saveMarketPreferences(nextCountry: string) {
    setCountryCode(nextCountry);
    setStoredViewerPreferences(nextCountry);
    onStatus('');

    if (!user) {
      onStatus('Saved on this device.');
      return;
    }

    let error: unknown = null;
    try { await saveProfileMarketPreferences(user.id, nextCountry); } catch (saveError) { error = saveError; }

    if (isMissingColumnError(error as { message?: string | null; code?: string | null })) {
      onStatus('Saved on this device.');
      return;
    }

    onStatus(error instanceof Error ? error.message : 'System preferences saved.');
  }

  return (
    <>
      <div className="settings-field settings-market-field">
        <div className="settings-field-head">
          <div className="os-type-field-title">Country</div>
        </div>
        <Ui44SelectInput
          value={countryCode}
          onChange={event => {
            void saveMarketPreferences(event.target.value);
          }}
        >
          {COUNTRIES.map(country => (
            <option key={country.code} value={country.code}>{country.name}</option>
          ))}
        </Ui44SelectInput>
        <span className="dashboard-form-note">Your country automatically sets the currency used to display converted prices.</span>
      </div>
    </>
  );
}

function AccountSettings({ mobile = false, deletionOnly = false }: { mobile?: boolean; deletionOnly?: boolean }) {
  const { user } = useAuth();
  const [savingEmail, setSavingEmail] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState('');
  const [confirmDeletion, setConfirmDeletion] = useState(false);
  const [deletionText, setDeletionText] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    Promise.resolve().then(() => setNewEmail(user?.email ?? ''));
  }, [user?.email]);

  async function changeEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user?.email || !newEmail.trim() || savingEmail) return;
    if (newEmail.trim() === user.email) {
      setStatus('Email is already current.');
      return;
    }
    setSavingEmail(true);
    setStatus('');
    const { error } = await supabase.auth.updateUser(
      { email: newEmail.trim() },
      { emailRedirectTo: getAppPathUrl('/settings') },
    );
    setSavingEmail(false);
    setStatus(error ? error.message : 'Check your new email to confirm the change.');
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || !newPassword || savingPassword) return;
    if (newPassword.length < 8) {
      setStatus('Use at least 8 characters for your new password.');
      return;
    }
    setSavingPassword(true);
    setStatus('');
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setSavingPassword(false);
    if (!error) setNewPassword('');
    setStatus(error ? error.message : 'Password saved.');
  }

  async function deleteAccount() {
    if (!user || deletionText.trim() !== 'DELETE' || deletingAccount) return;
    setDeletingAccount(true);
    setStatus('');
    try {
      const { data, error: sessionError } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (sessionError || !token) throw new Error('Sign in again before requesting account deletion.');
      const response = await fetch('/api/native/v1/account/delete', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await response.json() as { status?: string; error?: string };
      if (!response.ok) throw new Error(payload.error || 'Your account could not be deleted. Try again.');
      const result = payload.status === 'deleted'
        ? 'Your account was deleted.'
        : payload.status === 'deletion_scheduled'
          ? 'Your account was anonymized and sign-in disabled. Final record cleanup is pending.'
          : 'The server returned an unknown account deletion result. Contact Support before trying again.';
      setStatus(result);
      setConfirmDeletion(false);
      setDeletionText('');
      if (payload.status === 'deleted' || payload.status === 'deletion_scheduled') {
        const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
        if (signOutError) setStatus(`${result} Sign out of this browser manually to clear its saved session.`);
      }
    } catch (deletionError) {
      setStatus(deletionError instanceof Error ? deletionError.message : 'Your account could not be deleted. Try again.');
    } finally {
      setDeletingAccount(false);
    }
  }

  return (
    <div className={deletionOnly ? 'settings-mobile-delete' : 'settings-section settings-section-wide settings-two-column ui44-form-grid'}>
      {!deletionOnly && (mobile ? <>
        <div className="settings-field">
          <div className="os-type-field-title">Email</div>
          <div className="settings-readonly-field" aria-label="Email">{user?.email || 'Unavailable'}</div>
        </div>
        <div className="settings-field">
          <div className="os-type-field-title">Password</div>
          <Link href="/settings/password" className="settings-readonly-field settings-password-link" aria-label="Change password">
            <span aria-hidden="true">••••••••</span><Ui44RowChevron />
          </Link>
        </div>
      </> : <>
      <div className="settings-field">
        <div className="settings-field-head">
          <div className="os-type-field-title">Email</div>
        </div>
        <form className="settings-inline-form" onSubmit={changeEmail}>
          <Ui44TextInput
            className="os-input-field"
            type="email"
            value={newEmail}
            onChange={event => setNewEmail(event.target.value)}
            placeholder="Enter new email"
            autoComplete="email"
          />
          <OS44Button className="os-button os-button-secondary" type="submit" disabled={!user?.email || savingEmail}>
            {savingEmail ? 'Saving...' : 'Save'}
          </OS44Button>
        </form>
      </div>

      <div className="settings-field">
        <div className="settings-field-head">
          <div className="os-type-field-title">Password</div>
        </div>
        <form className="settings-inline-form" onSubmit={changePassword}>
          <Ui44TextInput
            className="os-input-field"
            type="password"
            value={newPassword}
            onChange={event => setNewPassword(event.target.value)}
            placeholder="Enter new password"
            autoComplete="new-password"
            minLength={8}
          />
          <OS44Button className="os-button os-button-secondary" type="submit" disabled={!newPassword || savingPassword}>
            {savingPassword ? 'Saving...' : 'Save'}
          </OS44Button>
        </form>
      </div>
      </>)}

      {!deletionOnly && <RegionSettingsFields onStatus={setStatus} />}

      {(!mobile && !deletionOnly || deletionOnly) && <div className="settings-field settings-danger-zone">
        <div className="settings-field-head">
          {!deletionOnly && <div className="os-type-field-title">Delete Account</div>}
        </div>
        <p className="dashboard-form-note">Account deletion removes your sign-in and personal profile. Financial, order, or moderation records may require anonymization and later cleanup.</p>
        {!confirmDeletion ? (
          <OS44Button type="button" className={deletionOnly ? 'os-button os-button-danger' : 'os-button os-button-secondary'} onClick={() => { setConfirmDeletion(true); setStatus(''); }}>{deletionOnly ? 'Delete Account' : 'Request account deletion'}</OS44Button>
        ) : (
          <div className="settings-inline-form" role="group" aria-label="Confirm account deletion">
            <p className="dashboard-form-note">This action signs you out and cannot be undone. Type <strong>DELETE</strong> to confirm.</p>
            <Ui44TextInput className="os-input-field" value={deletionText} onChange={event => setDeletionText(event.target.value)} autoComplete="off" aria-label="Type DELETE to confirm" />
            <OS44Button type="button" className="os-button os-button-danger" onClick={() => { void deleteAccount(); }} disabled={deletionText.trim() !== 'DELETE' || deletingAccount}>{deletingAccount ? 'Deleting…' : 'Delete account'}</OS44Button>
            <OS44Button type="button" className="os-button os-button-secondary" onClick={() => { setConfirmDeletion(false); setDeletionText(''); }} disabled={deletingAccount}>Cancel</OS44Button>
          </div>
        )}
      </div>}

      {status && <p className="settings-status os-type-body-small ui44-status" role="status" aria-live="polite">{status}</p>}
    </div>
  );
}

function NotificationSettings({ mobile = false }: { mobile?: boolean }) {
  if (mobile) return <MobileNotificationSettings />;
  return (
    <div className="settings-section settings-section-wide">
      {!mobile && <p className="dashboard-form-note">Activity switches control which kinds appear in this browser&rsquo;s notification menus and history. Web Push settings control device alerts separately.</p>}
      <div className="settings-list ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
        {!mobile && <WebPushSettingsRow />}
        <ToggleRow preferenceKind={ACCOUNT_KEYS.likes} title="Likes" defaultOn />
        <ToggleRow preferenceKind={ACCOUNT_KEYS.replies} title="Replies" defaultOn />
        <ToggleRow preferenceKind={ACCOUNT_KEYS.mentions} title="Mentions" defaultOn />
        <ToggleRow preferenceKind={ACCOUNT_KEYS.messages} title="Messages" defaultOn />
        <ToggleRow preferenceKind={ACCOUNT_KEYS.achievements} title="Achievements" defaultOn />
        <NewsletterConsentRow />
      </div>
    </div>
  );
}

type WebPreferences = Record<NotificationPreferenceKind, boolean>;
const preferenceKinds: NotificationPreferenceKind[] = ['likes', 'replies', 'mentions', 'messages', 'achievements'];

function MobileNotificationSettings() {
  const { user } = useAuth();
  const [values, setValues] = useState<WebPreferences | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');
  const [localOnly, setLocalOnly] = useState(false);

  useEffect(() => {
    if (!user) return;
    let active = true;
    void (async () => {
      await Promise.resolve();
      if (!active) return;
      setValues(null);
      setStatus('');
      const { data, error } = await supabase.from('web_notification_preferences' as never)
        .select('mentions,replies,likes,messages,achievements').eq('user_id', user.id).maybeSingle();
      if (!active) return;
      if (error) {
        setLocalOnly(true);
        setValues(Object.fromEntries(preferenceKinds.map(kind => [kind, getNotificationPreference(kind)])) as WebPreferences);
        return;
      }
      setLocalOnly(false);
      const stored = data as unknown as WebPreferences | null;
      const next = Object.fromEntries(preferenceKinds.map(kind => [
        kind, stored?.[kind] ?? getNotificationPreference(kind),
      ])) as WebPreferences;
      preferenceKinds.forEach(kind => setNotificationPreference(kind, next[kind]));
      setValues(next);
    })().catch(() => {
      if (active) {
        setLocalOnly(true);
        setValues(Object.fromEntries(preferenceKinds.map(kind => [kind, getNotificationPreference(kind)])) as WebPreferences);
      }
    });
    return () => { active = false; };
  }, [user]);

  async function change(kind: NotificationPreferenceKind) {
    if (!user || !values || saving) return;
    const next = { ...values, [kind]: !values[kind] };
    // Start the browser permission request within the user's click.
    const alerts = !localOnly && next[kind] && webPushSupported()
      ? enableWebPush().catch(() => 'error' as const)
      : null;
    setSaving(true);
    setStatus('');
    try {
      if (!localOnly) {
        const { error } = await supabase.from('web_notification_preferences' as never)
          .upsert({ user_id: user.id, ...next } as never, { onConflict: 'user_id' });
        if (error) throw error;
      }
      setValues(next);
      preferenceKinds.forEach(key => setNotificationPreference(key, next[key]));
      if (alerts) {
        const alertState = await alerts;
        if (alertState !== 'enabled') setStatus('Preference saved. Browser alerts are blocked or could not be enabled.');
      }
    } catch {
      setStatus('Notification preference could not be saved. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return <div className="settings-section settings-section-wide">
    <div className="settings-list ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
      {preferenceKinds.map(kind => <div className="settings-row ui44-list-row ui44-list-row-settings" key={kind}>
        <span className="os-type-card-title">{kind[0].toUpperCase() + kind.slice(1)}</span>
        <button type="button" role="switch" aria-label={kind[0].toUpperCase() + kind.slice(1)}
          aria-checked={values?.[kind] ?? false} disabled={!values || saving}
          className={values?.[kind] ? 'settings-toggle settings-toggle-on ui44-switch ui44-switch-on' : 'settings-toggle ui44-switch'}
          onClick={() => void change(kind)} />
      </div>)}
    </div>
    {status && <p role="status" className="os-type-body-small">{status}</p>}
  </div>;
}

function NewsletterConsentRow() {
  const { user } = useAuth();
  const [subscribed, setSubscribed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!user) return;
    let alive = true;
    void (async () => {
      try {
        const result = await supabase.from('newsletter_consents' as never).select('status').eq('user_id', user.id).maybeSingle();
        if (!alive) return;
        const row = result.data as unknown as { status?: string } | null;
        setSubscribed(row?.status === 'subscribed');
      } catch {
        // Consent defaults off when the unapplied schema or network is unavailable.
      }
    })();
    return () => { alive = false; };
  }, [user]);

  async function toggle() {
    if (!user || saving) return;
    setSaving(true);
    setStatus('');
    const next = !subscribed;
    const session = await supabase.auth.getSession();
    const token = session.data.session?.access_token;
    if (!token) {
      setSaving(false);
      setStatus('Sign in again to change newsletter consent.');
      return;
    }
    const response = await fetch('/api/email/newsletter', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscribed: next }),
    });
    setSaving(false);
    if (!response.ok) {
      setStatus('Newsletter preference could not be saved.');
      return;
    }
    setSubscribed(next);
    setStatus(next ? 'Subscribed to consent-based 44OS News.' : 'Unsubscribed from 44OS News.');
  }

  return (
    <div className="settings-row ui44-list-row ui44-list-row-settings">
      <div className="settings-row-copy">
        <div className="os-type-card-title">44OS News</div>
        <div className="os-type-body-small">Optional release and newsletter email. Account and purchase email do not opt you in.</div>
        {status && <div className="os-type-body-small" role="status" aria-live="polite">{status}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={subscribed}
        aria-label="44OS News newsletter consent"
        disabled={saving}
        className={subscribed ? 'settings-toggle settings-toggle-on ui44-switch ui44-switch-on' : 'settings-toggle ui44-switch'}
        onClick={() => void toggle()}
      />
    </div>
  );
}

function ToggleRow({
  title,
  preferenceKind,
  defaultOn = false,
  resetSignal = 0,
}: {
  title: string;
  preferenceKind: NotificationPreferenceKind;
  defaultOn?: boolean;
  resetSignal?: number;
}) {
  const [on, setOn] = useState(defaultOn);

  useEffect(() => {
    Promise.resolve().then(() => setOn(getNotificationPreference(preferenceKind, defaultOn)));
  }, [preferenceKind, defaultOn, resetSignal]);

  function toggle() {
    setOn(current => {
      const next = !current;
      setNotificationPreference(preferenceKind, next);
      return next;
    });
  }

  return (
    <div className="settings-row ui44-list-row ui44-list-row-settings">
      <div className="settings-row-copy">
        <div className="os-type-card-title">{title}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={title}
        className={on ? 'settings-toggle settings-toggle-on ui44-switch ui44-switch-on' : 'settings-toggle ui44-switch'}
        onClick={toggle}
      />
    </div>
  );
}
