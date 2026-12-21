import type { ReactNode } from 'react';

/** Shared trailing affordance for navigable system rows. */
export function Ui44RowChevron({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`ui44-row-chevron ${className}`.trim()}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}

/** Shared copy slot hook for row variants that need local typography. */
export function Ui44RowCopy({ className = '', children }: { className?: string; children: ReactNode }) {
  return <span className={`ui44-row-copy ${className}`.trim()}>{children}</span>;
}
