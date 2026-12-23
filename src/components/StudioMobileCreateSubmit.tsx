'use client';

import { OS44Button } from '@/components/OS44Button';

export function StudioMobileCreateSubmit({ label, busyLabel, busy, disabled }: {
  label: string;
  busyLabel: string;
  busy: boolean;
  disabled?: boolean;
}) {
  return <OS44Button type="submit" className="os-button os-button-primary studio-mobile-create-submit" disabled={disabled || busy}>
    {busy ? busyLabel : label}
  </OS44Button>;
}
