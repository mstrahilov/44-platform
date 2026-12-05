import Link from 'next/link';
import { LegalPage, LegalSection } from '@/components/LegalPage';
import { PrivacyPolicyContent } from '@/components/PrivacyPolicyContent';
import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata({
  title: 'Terms of Service · December 5, 2026',
  description: 'The December 5, 2026 Terms governing accounts, publishing, and use of 44OS.',
  path: '/legal/terms/2026-12-05',
});

export default function TermsDecember2026() {
  return <LegalPage title="Terms of Service" summary="The terms governing accounts, publishing, purchases, and use of 44OS." privacyHref="#privacy-policy">
    <p className="os-type-meta">Effective and last updated December 5, 2026</p>

    <LegalSection title="Agreement and operator">
      <p>
        These Terms of Service are an agreement between you and Miroslav Strahilov, operating
        44OS under the name forty four (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;).
        You must affirmatively accept the Terms presented to you when you create an account.
        Our <Link href="#privacy-policy">Privacy Policy</Link> explains how we handle personal
        information. If you act for someone else, you must have authority to accept these Terms
        on their behalf.
      </p>
    </LegalSection>

    <LegalSection title="Accounts">
      <p>
        Provide accurate information, keep it current, protect your login credentials, and
        promptly report suspected unauthorized access. You are responsible for activity through
        your account. Members can browse and use available community features. Only Members
        approved as Creators can publish eligible Items. Creator access is not automatic and may
        require eligibility, country, identity, tax, or payout checks for the features you use.
        You may not create an account or use 44OS if doing so violates applicable law.
      </p>
    </LegalSection>

    <LegalSection title="Availability, payments, and past purchases">
      <p>
        Paid downloads, paid Beat licenses, merchandise checkout, and creator payouts are
        available only when we expressly enable them and applicable eligibility requirements are
        met. Checkout, where available, shows the price, currency, tax, shipping, and other
        applicable terms before you order. Stripe processes Stripe-hosted checkout payments.
        Returning to 44OS does not confirm payment. We may reject, cancel, limit, or refund an
        order affected by error, suspected fraud, unavailability, legal restriction, or failure
        to receive payment. A card issuer may apply separate fees and terms.
      </p>
      <p>
        A pause in new sales does not by itself change a completed purchase, an existing license,
        or an amount lawfully owed. For help with a past purchase, protected download, refund,
        delivery, or creator balance, contact <a href="mailto:support@44os.com">support@44os.com</a>.
        Creator payouts are separate from buyer payments. Additional Creator terms may apply.
        A displayed accrual or pending balance is not by itself proof that a payout is due.
      </p>
    </LegalSection>

    <LegalSection title="Digital Items and Beat licenses">
      <p>
        Digital access grants the rights described on the Item and, for purchases, at checkout.
        Ownership of the underlying work remains with the rights holder. Unless the applicable
        license allows it, do not reproduce, resell, redistribute, publicly share, sublicense,
        scrape, or bypass access controls for a digital Item. Sample packs and other Items may
        have additional license terms.
      </p>
      <p>
        A purchased Beat license is between the Creator identified in the license record and
        the buyer. The versioned terms accepted at checkout control allowed use, files, credit,
        restrictions, and any effect of a breach or payment reversal. forty four provides the
        marketplace and records and is not the licensor. We may preserve transaction and
        entitlement records if an Item leaves public sale. Refunds, reversals, fraud, or use
        outside a license may affect access under the applicable license and law.
      </p>
    </LegalSection>

    <LegalSection title="Merchandise, cancellations, and refunds">
      <p>
        If merchandise is offered, the seller, supported destinations, delivery estimate, and
        shipping charges are disclosed at checkout. Printful may fulfill merchandise sold by
        forty four. Give us an accurate delivery address. If we cannot ship when represented,
        we will provide the notice and choices required by applicable law.
      </p>
      <p>
        Contact Support promptly about a cancellation or damaged, defective, missing, or
        undelivered Item. Cancellation and refund eligibility depends on the purchase terms,
        fulfillment or access status, the facts, and applicable law. Approved refunds are
        returned to the original payment method where possible. Nothing in these Terms limits
        a non-waivable consumer right.
      </p>
    </LegalSection>

    <LegalSection title="Creators and submitted work">
      <p>
        You retain ownership of your original work. You grant forty four a non-exclusive,
        worldwide license to host, store, reproduce, encode, stream, display, promote, distribute,
        and make available your submitted work, names, artwork, descriptions, previews, and
        metadata through 44OS as needed to operate the features you enable. This permission
        continues as reasonably needed to honor existing purchases, entitlements, records,
        disputes, and legal obligations. Submit only work you own or have permission to use
        for those purposes.
      </p>
    </LegalSection>

    <LegalSection title="Promotion of public releases">
      <p>
        If you accept these Terms and then publish a release publicly, you grant forty four a
        limited, non-exclusive license to reproduce and display its artwork, title, credited
        artist names, and public release details in screenshots and announcements that promote
        the release or 44OS on our official website and social channels, including Instagram.
        We may crop or resize the materials while preserving their meaning and credit. This
        permission covers only material you have the right to authorize. We obtain separate
        permission where required, including for third-party material or uses outside the
        license. The license excludes private messages, drafts, private account information,
        and sensitive information, and does not authorize us to imply that you endorse 44OS.
        We use fictional account information and rights-cleared material in App Store screenshots.
      </p>
      <p>
        If you unpublish the release or close your account, we stop new promotional uses under
        this license. You or an authorized rights holder may request removal of existing material
        we control by contacting <a href="mailto:support@44os.com">support@44os.com</a>. We will
        remove it within 30 days of verifying the request, or sooner where required. Copies
        independently saved or shared by others may remain outside our control.
      </p>
    </LegalSection>

    <LegalSection title="Acceptable use">
      <p>
        Do not use 44OS to break the law or violate anyone’s rights, harass or threaten people,
        deceive or impersonate others, distribute malware or spam, interfere with security or
        service operation, test stolen payment credentials, access data without permission,
        evade moderation or access controls, manipulate activity or earnings, or publish
        unlawful, infringing, or misleading material.
      </p>
      <p>See our <Link href="/legal/copyright">Copyright and Takedowns policy</Link> for copyright concerns.</p>
    </LegalSection>

    <LegalSection title="Content moderation, suspension, and account closure">
      <p>
        To enforce these Terms, comply with law, address rights claims, prevent fraud or abuse,
        protect users or service security, or respond to material service or provider restrictions,
        we may limit visibility, unpublish or remove content, restrict publishing, suspend features
        or access, ban an account, or close an account and remove its associated public content.
        We may investigate community reports and act immediately where justified. We provide
        notice, reasons, and an opportunity for review where required. You may request review
        through Support. Where lawful and necessary, we may limit what we disclose to protect
        others, service security, or an investigation.
      </p>
      <p>
        A ban restricts access. Closing an account can disable it and remove its public content.
        Requests to delete personal information are handled under our <Link href="#privacy-policy">Privacy Policy</Link>.
        We may retain records as reasonably necessary for transactions, disputes, security,
        accounting, or legal obligations. Account restrictions do not waive mandatory consumer
        remedies or accrued payment obligations.
      </p>
    </LegalSection>

    <LegalSection title="Platform changes and third parties">
      <p>
        We may add, change, suspend, or discontinue features. We do not promise uninterrupted or
        error-free availability. We will use reasonable care when changes affect completed
        purchases and legally protected rights. Providers such as Stripe, Printful, and payout,
        infrastructure, or email providers may have their own terms and privacy policies.
        We are not responsible for a third-party service outside our reasonable control to
        the extent permitted by law.
      </p>
    </LegalSection>

    <LegalSection title="Disclaimers and limitation of liability">
      <p>
        To the maximum extent permitted by law, 44OS is provided as is and as available, and we
        disclaim implied warranties of merchantability, fitness for a particular purpose, title,
        and non-infringement. We do not warrant that every Creator submission is accurate,
        lawful, or suitable for you. To the maximum extent permitted by law, forty four is not
        liable for indirect, incidental, special, consequential, exemplary, or punitive damages
        or loss of profits, revenue, data, goodwill, or opportunity from use of or inability to
        use 44OS. Nothing excludes liability or rights that cannot lawfully be limited.
      </p>
    </LegalSection>

    <LegalSection title="Changes to these Terms">
      <p>
        We date each version and give notice of material changes as required. We will ask for
        affirmative acceptance where required. Changes apply prospectively and do not by
        themselves change past purchases or licenses or authorize new promotional uses of
        releases published under prior Terms. You may stop using 44OS at any time.
      </p>
      <p><Link href="/legal/terms/2026-08-07">Read the previous Terms of Service</Link>.</p>
    </LegalSection>

    <LegalSection title="Contact">
      <p>
        For questions, order issues, moderation review, or legal notices, contact{' '}
        <a href="mailto:support@44os.com">support@44os.com</a> or visit <Link href="/support">Support</Link>.
      </p>
    </LegalSection>

    <article id="privacy-policy" aria-labelledby="privacy-policy-heading" className="legal-companion">
      <h2 id="privacy-policy-heading" className="os-type-section-title">Privacy Policy</h2>
      <PrivacyPolicyContent headingLevel={3} />
    </article>
  </LegalPage>;
}
