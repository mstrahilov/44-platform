import Link from 'next/link';
import { PageShell, HubHero } from '@/components/Ui';

export function LegalPage({ title, summary, privacyHref = '/legal/privacy', children }: {
  title: string;
  summary: string;
  privacyHref?: string;
  children: React.ReactNode;
}) {
  return <PageShell>
    <main className="app-page legal-page">
      <HubHero title={title} copy={summary} />
      <div className="os-paper-panel legal-document ui44-panel ui44-panel-glass">
        {children}
        <nav className="legal-links" aria-label="Legal documents">
          <Link href="/legal/terms">Terms</Link>
          <Link href={privacyHref}>Privacy</Link>
          <Link href="/legal/copyright">Copyright</Link>
          <Link href="/support">Support</Link>
        </nav>
      </div>
    </main>
  </PageShell>;
}

export function LegalSection({ title, children, id, headingLevel = 2 }: {
  title: string;
  children: React.ReactNode;
  id?: string;
  headingLevel?: 2 | 3;
}) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2';
  return <section id={id}><Heading className="os-type-panel-title">{title}</Heading><div className="os-type-body">{children}</div></section>;
}
