'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type TopbarTab = {
  id: string;
  label: string;
  href?: string;
  onClick?: () => void;
  active?: boolean;
  variant?: 'pill' | 'section';
};

export type TopbarOverflowAction = {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  danger?: boolean;
  mobileFirst?: boolean;
  mobileOnly?: boolean;
};

export type TopbarBack = { href: string; label?: string; alwaysNavigate?: boolean };

type TopbarContextValue = {
  tabs: TopbarTab[] | undefined;
  setTabs: (tabs: TopbarTab[] | undefined) => void;
  toolbarTitle: string | undefined;
  setToolbarTitle: (title: string | undefined) => void;
  overlay: boolean;
  setOverlay: (overlay: boolean) => void;
  back: TopbarBack | undefined;
  setBack: (back: TopbarBack | undefined) => void;
  overflowActions: TopbarOverflowAction[] | undefined;
  setOverflowActions: (actions: TopbarOverflowAction[] | undefined) => void;
  mobileTrailingAction: ReactNode | undefined;
  setMobileTrailingAction: (action: ReactNode | undefined) => void;
  leadingAction: ReactNode | undefined;
  setLeadingAction: (action: ReactNode | undefined) => void;
};

const TopbarContext = createContext<TopbarContextValue>({
  tabs: undefined,
  setTabs: () => {},
  toolbarTitle: undefined,
  setToolbarTitle: () => {},
  overlay: false,
  setOverlay: () => {},
  back: undefined,
  setBack: () => {},
  overflowActions: undefined,
  setOverflowActions: () => {},
  mobileTrailingAction: undefined,
  setMobileTrailingAction: () => {},
  leadingAction: undefined,
  setLeadingAction: () => {},
});

export function TopbarProvider({ children }: { children: ReactNode }) {
  const [tabs, setTabs] = useState<TopbarTab[] | undefined>(undefined);
  const [toolbarTitle, setToolbarTitle] = useState<string | undefined>(undefined);
  const [overlay, setOverlay] = useState(false);
  const [back, setBack] = useState<TopbarBack | undefined>(undefined);
  const [overflowActions, setOverflowActions] = useState<TopbarOverflowAction[] | undefined>(undefined);
  const [mobileTrailingAction, setMobileTrailingAction] = useState<ReactNode | undefined>(undefined);
  const [leadingAction, setLeadingAction] = useState<ReactNode | undefined>(undefined);
  const value = useMemo(() => ({ tabs, setTabs, toolbarTitle, setToolbarTitle, overlay, setOverlay, back, setBack, overflowActions, setOverflowActions, mobileTrailingAction, setMobileTrailingAction, leadingAction, setLeadingAction }), [tabs, toolbarTitle, overlay, back, overflowActions, mobileTrailingAction, leadingAction]);
  return <TopbarContext.Provider value={value}>{children}</TopbarContext.Provider>;
}

export function useTopbar(): TopbarContextValue {
  return useContext(TopbarContext);
}

/** Register the current page name in the shared mobile toolbar. */
export function useTopbarTitle(title: string | undefined) {
  const { setToolbarTitle } = useContext(TopbarContext);
  useEffect(() => {
    setToolbarTitle(title);
    return () => setToolbarTitle(undefined);
  }, [title, setToolbarTitle]);
}

/** Let a page place the shared toolbar over edge-to-edge content. */
export function useTopbarOverlay(enabled: boolean) {
  const { setOverlay } = useContext(TopbarContext);
  useEffect(() => {
    setOverlay(enabled);
    return () => setOverlay(false);
  }, [enabled, setOverlay]);
}

/**
 * Register a back link that appears in the topbar's left area.
 */
export function useTopbarBack(back: TopbarBack | undefined) {
  const { setBack } = useContext(TopbarContext);
  const key = useMemo(() => JSON.stringify(back), [back]);
  const stableSet = useCallback((b: TopbarBack | undefined) => setBack(b), [setBack]);
  useEffect(() => {
    stableSet(back);
    return () => stableSet(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, stableSet]);
}

export function useTopbarOverflow(actions: TopbarOverflowAction[] | undefined) {
  const { setOverflowActions } = useContext(TopbarContext);
  useEffect(() => {
    setOverflowActions(actions);
  }, [actions, setOverflowActions]);
  useEffect(() => () => setOverflowActions(undefined), [setOverflowActions]);
}

/** Register a page-specific control in the shared mobile toolbar's trailing slot. */
export function useTopbarMobileTrailingAction(action: ReactNode | undefined) {
  const { setMobileTrailingAction } = useContext(TopbarContext);
  useEffect(() => {
    setMobileTrailingAction(action);
    return () => setMobileTrailingAction(undefined);
  }, [action, setMobileTrailingAction]);
}

/** Register a page-specific control in the shared toolbar's leading slot. */
export function useTopbarLeadingAction(action: ReactNode | undefined) {
  const { setLeadingAction } = useContext(TopbarContext);
  useEffect(() => {
    setLeadingAction(action);
    return () => setLeadingAction(undefined);
  }, [action, setLeadingAction]);
}
