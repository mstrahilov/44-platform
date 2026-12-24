'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { SocialAvatar } from '@/components/Social';
import { PageShell, RouteLoading } from '@/components/Ui';
import { loadAccountOverview, type AccountOverview } from '@/lib/domain/accountOverview';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/useAuth';
import { Ui44RowChevron, Ui44RowCopy } from '@/components/ui44/Rows';

type YouLink = {
  href: string;
  label: string;
  description: string;
  icon: 'profile' | 'inbox' | 'studio' | 'support' | 'admin';
};

type AccountIconName = YouLink['icon'] | 'logout' | 'albums' | 'creator' | 'tracks' | 'playlists';

export function AccountIcon({ name }: { name: AccountIconName }) {
  const shared = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" {...shared}>
      {name === 'profile' && <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="9" r="3.1" fill="currentColor" stroke="none" /><path d="M5.9 18.5c1.1-3.3 3.2-5 6.1-5s5 1.7 6.1 5a9 9 0 0 1-12.2 0Z" fill="currentColor" stroke="none" /></>}
      {name === 'inbox' && <><path d="M9 16H7l-3 2.5V15a2.5 2.5 0 0 1-2-2.5v-7A2.5 2.5 0 0 1 4.5 3h10A2.5 2.5 0 0 1 17 5.5V7" /><path d="M11 8h9a2.5 2.5 0 0 1 2.5 2.5v6A2.5 2.5 0 0 1 20 19h-1v3l-3.5-3H11a2.5 2.5 0 0 1-2.5-2.5v-6A2.5 2.5 0 0 1 11 8Z" /></>}
      {name === 'studio' && <><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="7" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /><rect x="13.5" y="13.5" width="7" height="7" rx="1" /></>}
      {name === 'support' && <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.6 2.6 0 1 1 4.1 2.1c-.8.6-1.4 1.1-1.4 2.2" /><path d="M12.2 17.2h.01" /></>}
      {name === 'admin' && <><circle cx="12" cy="12" r="9" /><path d="M12 3v9l7.1 5.5M12 12l6.5-6.2" /></>}
      {name === 'logout' && <><path d="M15 7V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-2" /><path d="M11 12h11m-4-4 4 4-4 4" /></>}
      {name === 'albums' && <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" /></>}
      {name === 'creator' && <><circle cx="12" cy="8" r="3.25" /><path d="M4.5 20c.35-4.2 2.8-6.5 7.5-6.5s7.15 2.3 7.5 6.5" /></>}
      {name === 'tracks' && <><path d="M13 5v12" /><circle cx="9" cy="18" r="3.5" fill="currentColor" stroke="none" /></>}
      {name === 'playlists' && <><path d="M4 5h12M4 10h12M4 15h8" /><path d="M16 14v7l6-3.5L16 14Z" /></>}
    </svg>
  );
}

const INITIAL_STATE: AccountOverview = {
  profile: null,
};

export function YouApp() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState<AccountOverview>(INITIAL_STATE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!userId) {
      Promise.resolve().then(() => {
        setState(INITIAL_STATE);
        setLoading(false);
      });
      if (!authLoading) router.replace('/login?source=account');
      return;
    }

    let active = true;
    void loadAccountOverview(userId).then(nextState => {
      if (!active) return;
      setState(nextState);
      setLoading(false);
    }).catch(() => {
      if (!active) return;
      setState(INITIAL_STATE);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [authLoading, router, userId]);

  if (authLoading || loading) {
    return <RouteLoading label="Loading Account" />;
  }

  if (!user) {
    return <RouteLoading label="Opening Log In" />;
  }

  const profile = state.profile?.id === userId ? state.profile : null;
  const username = profile?.username || '';
  const displayName = profile?.display_name?.trim() || username || 'there';
  const profileHref = username ? `/profile/${username}` : '/profile';
  const links: YouLink[] = [
    {
      href: profileHref,
      label: 'Profile',
      description: 'View or edit your profile',
      icon: 'profile',
    },
    {
      href: '/inbox',
      label: 'Inbox',
      description: 'View or send messages',
      icon: 'inbox',
    },
    {
      href: '/studio',
      label: 'Studio',
      description: 'Publish and manage work',
      icon: 'studio',
    },
    ...(profile?.role === 'admin' ? [{
      href: '/admin',
      label: 'Admin',
      description: 'Manage people and releases',
      icon: 'admin' as const,
    }] : []),
    {
      href: '/support',
      label: 'Support',
      description: 'Get help with 44OS',
      icon: 'support',
    },
  ];

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <PageShell>
      <main className="dashboard-page you-page">
        <section className="you-mobile-identity" aria-label={displayName}>
          <Link href={profileHref} className="you-mobile-avatar-link" aria-label={`Open ${displayName}'s profile`}>
            <SocialAvatar profile={profile} />
          </Link>
          <h1>{displayName}</h1>
        </section>
        <nav className="you-navigation ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip" aria-label="Account">
          {links.map(link => {
            const content = <>
              <span className="you-navigation-icon" aria-hidden="true"><AccountIcon name={link.icon} /></span>
              <Ui44RowCopy className="you-navigation-copy">
                <strong>{link.label}</strong>
                <span>{link.description}</span>
              </Ui44RowCopy>
              <Ui44RowChevron className="you-navigation-chevron" />
            </>;

            return (
              <Link key={link.href} href={link.href} className="you-navigation-row ui44-list-row ui44-list-row-interactive">
                {content}
              </Link>
            );
          })}
          <button
            type="button"
            className="you-navigation-row you-navigation-row-logout ui44-list-row ui44-list-row-interactive"
            onClick={() => void handleSignOut()}
          >
            <span className="you-navigation-icon" aria-hidden="true"><AccountIcon name="logout" /></span>
            <Ui44RowCopy className="you-navigation-copy">
              <strong>Log Out</strong>
              <span>Sign out of 44OS</span>
            </Ui44RowCopy>
            <Ui44RowChevron className="you-navigation-chevron" />
          </button>
        </nav>
      </main>
    </PageShell>
  );
}
