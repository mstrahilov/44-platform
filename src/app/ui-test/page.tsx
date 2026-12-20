import type { CSSProperties } from 'react';
import Link from 'next/link';
import { PageShell } from '@/components/Ui';
import '@/styles/44-ui/radius-test.css';

type RadiusFamily = {
  radius: number;
  name: string;
  usage: string;
  detail: string;
  status?: 'keep' | 'consolidate' | 'exception';
};

const currentFamilies: RadiusFamily[] = [
  { radius: 8, name: 'Legacy artwork inset', usage: 'Historical attached-release artwork and picker thumbnails', detail: 'Legacy value before the artwork pass', status: 'consolidate' },
  { radius: 10, name: 'Compact legacy controls', usage: 'Older notification and compact row overrides', detail: 'Small one-off family', status: 'consolidate' },
  { radius: 12, name: 'Canonical inputs', usage: 'Mobile text, select, date, and form fields', detail: 'Nested field surface', status: 'keep' },
  { radius: 14, name: 'Attached release / compact card', usage: 'Inline release mentions and compact media cards', detail: 'Outer compact surface', status: 'keep' },
  { radius: 16, name: 'Generic mobile panel', usage: 'Canonical Glass and Paper panels on mobile', detail: 'Default mobile surface', status: 'keep' },
  { radius: 18, name: 'Legacy textarea', usage: 'Older textarea and a few legacy input recipes', detail: 'Older field surface', status: 'consolidate' },
  { radius: 22, name: 'Community content card', usage: 'Community posts, profile/thread cards, metrics, and menus', detail: 'Primary content surface', status: 'keep' },
  { radius: 24, name: 'Studio form step', usage: 'Studio creation steps and related form sections', detail: 'Intentional Studio exception', status: 'exception' },
  { radius: 26, name: 'Legacy feed edge', usage: 'Older feed and route-specific wrappers', detail: 'Legacy outer surface', status: 'consolidate' },
  { radius: 28, name: 'Legacy desktop panel', usage: 'Older desktop-only content panels', detail: 'Desktop-only override', status: 'consolidate' },
  { radius: 34, name: 'Legacy large surface', usage: 'Older promotional or large route surfaces', detail: 'Legacy one-off', status: 'consolidate' },
  { radius: 999, name: 'Pill', usage: 'Search fields, segmented controls, and pill actions', detail: 'Fully rounded by intent', status: 'keep' },
  { radius: 50, name: 'Circle', usage: 'Toolbar buttons, avatars, and circular icon controls', detail: 'Fully rounded by intent', status: 'keep' },
];

const proposedFamilies: RadiusFamily[] = [
  { radius: 11, name: 'Artwork / media', usage: 'All release artwork, uploaded images, thumbnails, featured media, and nested media', detail: 'Inset media radius inside 22px content surfaces', status: 'keep' },
  { radius: 12, name: 'Input / nested field', usage: 'Text, select, date, textarea, and form controls', detail: 'One field radius that nests cleanly', status: 'keep' },
  { radius: 14, name: 'Compact surface', usage: 'Attached releases, compact cards, and picker rows', detail: 'One compact outer radius', status: 'keep' },
  { radius: 16, name: 'Mobile panel', usage: 'Default mobile Glass and Paper panel surface', detail: 'The standard mobile panel', status: 'keep' },
  { radius: 22, name: 'Content card', usage: 'Community posts, thread cards, profile cards, metrics, and composer surfaces', detail: 'The standard content-card radius', status: 'keep' },
  { radius: 24, name: 'Studio form step', usage: 'Studio creation steps only', detail: 'Retained as a deliberate product exception', status: 'exception' },
  { radius: 999, name: 'Pill', usage: 'Search, segmented controls, and pill actions', detail: 'No change', status: 'keep' },
  { radius: 50, name: 'Circle', usage: 'Avatars and circular toolbar controls', detail: 'No change', status: 'keep' },
];

const decisions = [
  ['10px', '12px', 'Fold small legacy controls into the canonical input family.'],
  ['18px', '12px', 'Remove the older textarea radius; fields share one nested radius.'],
  ['26 / 28 / 34px', '16px or 24px', 'Move legacy wrappers to the surface they represent instead of preserving one-off radii.'],
  ['22px', '22px', 'Keep for Community, profile, thread, metric, composer, and other content cards.'],
  ['24px', '24px', 'Keep only where Studio form-step composition intentionally calls for it.'],
];

function radiusStyle(radius: number): CSSProperties {
  return { '--ui-radius-test-value': `${radius}px` } as CSSProperties;
}

function RadiusSwatch({ radius, compact = false }: { radius: number; compact?: boolean }) {
  return <div className={`ui-radius-test-swatch${compact ? ' is-compact' : ''}`} style={radiusStyle(radius)} aria-hidden="true">
    <span>{radius === 999 ? 'pill' : radius === 50 ? 'circle' : `${radius}px`}</span>
  </div>;
}

function FamilyCard({ family, proposed = false }: { family: RadiusFamily; proposed?: boolean }) {
  const status = family.status ?? 'keep';
  return <article className={`ui-radius-test-family ${proposed ? 'is-proposed' : 'is-current'}`}>
    <div className="ui-radius-test-family-preview"><RadiusSwatch radius={family.radius} /></div>
    <div className="ui-radius-test-family-copy">
      <div className="ui-radius-test-family-heading">
        <h3>{family.radius === 999 ? '999px' : family.radius === 50 ? '50px' : `${family.radius}px`} · {family.name}</h3>
        <span className={`ui-radius-test-status is-${status}`}>{status}</span>
      </div>
      <p>{family.usage}</p>
      <small>{family.detail}</small>
    </div>
  </article>;
}

function RadiusColumn({ title, eyebrow, families, proposed = false }: { title: string; eyebrow: string; families: RadiusFamily[]; proposed?: boolean }) {
  return <section className={`ui-radius-test-column${proposed ? ' is-proposed' : ''}`}>
    <header className="ui-radius-test-column-header">
      <span className="ui-radius-test-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{proposed ? 'A smaller documented ladder that keeps nested fields distinct from the surfaces that contain them.' : 'The families currently found across mobile web, including intentional exceptions and legacy overrides.'}</p>
    </header>
    <div className="ui-radius-test-family-list">
      {families.map(family => <FamilyCard family={family} proposed={proposed} key={`${proposed ? 'proposed' : 'current'}-${family.radius}`} />)}
    </div>
  </section>;
}

export default function UiTestPage() {
  return <PageShell><main className="ui-radius-test-page">
    <header className="ui-radius-test-hero">
      <div>
        <span className="ui-radius-test-eyebrow">44OS visual audit</span>
        <h1>Radius test</h1>
        <p>Current mobile-web radius families beside the proposed hierarchy. Every specimen uses the active 14% neutral border and the production Glass material so the geometry is easy to compare in context.</p>
      </div>
      <Link className="ui-radius-test-back" href="/44OS_UI">Back to UI reference</Link>
    </header>

    <section className="ui-radius-test-summary" aria-label="Radius test summary">
      <div><strong>14%</strong><span>neutral border</span></div>
      <div><strong>Glass</strong><span>default surface material</span></div>
      <div><strong>12 → 50</strong><span>artwork to circular control</span></div>
      <div><strong>11</strong><span>artwork/media radius</span></div>
    </section>

    <section className="ui-radius-test-paired" aria-label="Current and proposed radius families">
      <RadiusColumn title="Current radius families" eyebrow="Observed in code" families={currentFamilies} />
      <RadiusColumn title="Proposed radius families" eyebrow="Candidate hierarchy" families={proposedFamilies} proposed />
    </section>

    <section className="ui-radius-test-decisions">
      <header className="ui-radius-test-section-header">
        <span className="ui-radius-test-eyebrow">Consolidation map</span>
        <h2>Current → proposed</h2>
        <p>These are the changes that would remove legacy one-offs while preserving the distinctions that matter for nested fields, compact cards, and full content surfaces.</p>
      </header>
      <div className="ui-radius-test-decision-list">
        {decisions.map(([current, proposed, explanation]) => <div className="ui-radius-test-decision" key={`${current}-${proposed}`}>
          <div><span className="ui-radius-test-decision-label">Current</span><strong>{current}</strong></div>
          <span className="ui-radius-test-arrow" aria-hidden="true">→</span>
          <div><span className="ui-radius-test-decision-label">Proposed</span><strong>{proposed}</strong></div>
          <p>{explanation}</p>
        </div>)}
      </div>
    </section>

    <section className="ui-radius-test-context">
      <header className="ui-radius-test-section-header">
        <span className="ui-radius-test-eyebrow">Nested geometry</span>
        <h2>Why the ladder stays distinct</h2>
      </header>
      <div className="ui-radius-test-nested-demo">
        <div className="ui-radius-test-nested-card" style={radiusStyle(22)}>
          <div className="ui-radius-test-nested-input" style={radiusStyle(12)}><span>12px field inside 22px card</span></div>
          <div className="ui-radius-test-nested-compact" style={radiusStyle(14)}><RadiusSwatch radius={11} compact /><span>14px compact surface with 11px artwork</span></div>
        </div>
        <div className="ui-radius-test-nested-notes">
          <p><strong>22px</strong> gives a content card enough presence without making its children feel disconnected.</p>
          <p><strong>12px</strong> keeps an input visibly nested and avoids a second, competing outer curve.</p>
          <p><strong>11px</strong> is the chosen visual inset radius inside the 22px content-card family.</p>
        </div>
      </div>
    </section>

    <footer className="ui-radius-test-footer">Preview only · source findings: <code>Other/44OS_MOBILE_WEB_UI_AUDIT.md</code> · route: <code>/ui-test</code></footer>
  </main></PageShell>;
}
