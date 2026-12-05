import { LegalPage } from '@/components/LegalPage';
import { PrivacyPolicyContent } from '@/components/PrivacyPolicyContent';
import { buildPageMetadata } from '@/lib/metadata';

const summary = 'How forty four collects, uses, discloses, and safeguards information through 44OS.';

export const metadata = buildPageMetadata({
  title: 'Privacy Policy',
  description: summary,
  path: '/legal/privacy',
});

export default function PrivacyPage() {
  return <LegalPage title="Privacy Policy" summary={summary}>
    <PrivacyPolicyContent />
  </LegalPage>;
}
