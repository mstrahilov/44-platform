'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { creatorHref } from '@/lib/platform';
import { useContextMenu } from '@/components/ContextMenu';
import type { Product } from '@/lib/products';
import { getProductExperience, productBrowseHref } from '@/lib/experience';
import { useAuth } from '@/lib/useAuth';
import { COPY_TO_CLIPBOARD_TOAST_EVENT } from '@/components/ContextMenu';
import { addToCart, removeFromCart, useCart } from '@/lib/cart';
import { COMMERCE_PAUSED } from '@/lib/commerceAvailability';
import { isFreeLibraryClaim } from '@/lib/libraryContent';
import { saveItemToLibrary } from '@/lib/domain/itemDetails';
import { Ui44SectionArrow } from '@/components/ui44/Controls';
import { Ui44Text } from '@/components/ui44/Typography';
import { useTopbarTitle } from '@/components/TopbarContext';
import { CATALOG_ARTWORK_SIZES, PublicArtwork } from '@/components/PublicArtwork';

export function PageShell({ children }: { children: ReactNode }) {
  return <div className="view-hub">{children}</div>;
}

/**
 * Route-level loading state.  The application chrome (topbar and navigation)
 * lives outside the route, so loading routes only need to render this centered
 * state while their data is being fetched.
 */
export function RouteLoading({ label = 'Loading' }: { label?: string }) {
  return (
    <PageShell>
      <main><div className="ui44-route-loading ui44-state-loading" role="status" aria-label={label} /></main>
    </PageShell>
  );
}

export function SectionHeader({
  title,
  description,
  showDescription = false,
  alignActionWithTitle = false,
  action,
}: {
  title: string;
  description?: string;
  showDescription?: boolean;
  alignActionWithTitle?: boolean;
  action?: ReactNode;
}) {
  const visibleDescription = showDescription ? description : undefined;
  const alignAction = Boolean(visibleDescription && action && alignActionWithTitle);
  return (
    <div className={`hub-section-head ui44-section-header${visibleDescription ? ' hub-section-head-described' : ''}${alignAction ? ' hub-section-head-action-aligned' : ''}`}>
      <div className="hub-section-copy ui44-section-header-copy">
        <Ui44Text as="h2" variant="section-title" className="hub-section-title">{title}</Ui44Text>
        {visibleDescription ? <Ui44Text as="p" variant="callout" tone="secondary" className="hub-section-description">{visibleDescription}</Ui44Text> : null}
      </div>
      {action}
    </div>
  );
}

export function ProductCard({ product, owned: ownedProp, singleLineTitle = false, subtitleOverride, deferArtworkUntilNearViewport = false }: { product: Product; owned: boolean; singleLineTitle?: boolean; subtitleOverride?: string; deferArtworkUntilNearViewport?: boolean }) {
  const { openContextMenu } = useContextMenu();
  const { user } = useAuth();
  const cart = useCart();
  const href = productBrowseHref(product);
  const image = product.cover_url || product.hero_url;
  const creatorLabel = subtitleOverride ?? (product.creators?.display_name || product.creator || '44 Creator');
  const experience = getProductExperience(product);
  // Book artwork follows the same square media family as the other digital
  // catalog items. Physical products retain their portrait presentation.
  const shape = experience === 'physical' ? 'portrait' : 'square';
  const [localOwnership, setLocalOwnership] = useState<{ productId: string; userId: string } | null>(null);
  const owned = ownedProp || Boolean(user && localOwnership?.productId === product.id && localOwnership.userId === user.id);

  async function addProductToLibrary() {
    if (!user) return;
    try {
      await saveItemToLibrary(user.id, product.id);
      setLocalOwnership({ productId: product.id, userId: user.id });
    } catch {
      // The detail page presents actionable acquisition errors; cards stay non-disruptive.
    }
  }

  function copyShareLink() {
    const url = typeof window !== 'undefined' ? new URL(href, window.location.origin) : null;
    if (url && user?.id) url.searchParams.set('ref', user.id);
    navigator.clipboard?.writeText(url?.toString() ?? href);
    window.dispatchEvent(new CustomEvent(COPY_TO_CLIPBOARD_TOAST_EVENT, {
      detail: { message: 'Link copied to clipboard' },
    }));
  }

  const entries = [
    { id: 'open', label: 'View Item', href },
    ...(experience === 'physical' ? [] : [{ id: 'creator', label: 'View Creator', href: creatorHref(product.creators ?? product.creator) }]),
    ...resolveProductActionEntries({
      product,
      experience,
      userId: user?.id ?? null,
      owned,
      inCart: cart.has(product.id),
      onAddToLibrary: addProductToLibrary,
      onToggleCart: () => {
        if (cart.has(product.id)) removeFromCart(product.id);
        else addToCart({
          item_id: product.id,
          title: product.title,
          creator: product.creators?.display_name || product.creator || '44 Creator',
          item_type: product.item_type ?? null,
          cover_url: product.cover_url,
          price_cents: product.price_cents,
          currency: 'USD',
          slug: product.slug ?? null,
          href,
        });
      },
    }),
    { id: 'share', label: 'Share Link', onSelect: copyShareLink },
  ];

  return <CatalogCard href={href} title={product.title} subtitle={creatorLabel}
    image={image} shape={shape} singleLineTitle={singleLineTitle} deferArtworkUntilNearViewport={deferArtworkUntilNearViewport}
    thumbnailItemId={deferArtworkUntilNearViewport ? product.id : undefined}
    onContextMenu={event => openContextMenu(event, entries)} />;
}

export function CatalogCard({ href, title, subtitle, image, artworkFallback, shape = 'square', singleLineTitle = false, onContextMenu, deferArtworkUntilNearViewport = false, thumbnailItemId }: {
  href: string;
  title: ReactNode;
  subtitle: string;
  image?: string | null;
  artworkFallback?: ReactNode;
  shape?: 'portrait' | 'square' | 'landscape';
  singleLineTitle?: boolean;
  onContextMenu?: React.MouseEventHandler<HTMLAnchorElement>;
  deferArtworkUntilNearViewport?: boolean;
  thumbnailItemId?: string;
}) {
  return (
    <Link href={href} className="product-tile ui44-catalog-card" onContextMenu={onContextMenu}>
      <div className={`product-tile-art product-tile-art-${shape} ui44-catalog-art`}>
        {image ? <PublicArtwork src={image} alt="" sizes={CATALOG_ARTWORK_SIZES} deferUntilNearViewport={deferArtworkUntilNearViewport} thumbnailItemId={thumbnailItemId} /> : artworkFallback}
      </div>
      <div className="product-tile-info ui44-catalog-copy">
        <div className={`product-tile-title ui44-catalog-title${singleLineTitle ? ' ui44-catalog-title-single-line' : ''}`}>{title}</div>
        <div className="product-tile-subtitle product-tile-creator ui44-catalog-subheadline">{subtitle}</div>
      </div>
    </Link>
  );
}

function resolveProductActionEntries({
  product,
  experience,
  userId,
  owned,
  inCart,
  onAddToLibrary,
  onToggleCart,
}: {
  product: Product;
  experience: ReturnType<typeof getProductExperience>;
  userId: string | null;
  owned: boolean;
  inCart: boolean;
  onAddToLibrary: () => Promise<void>;
  onToggleCart: () => void;
}) {
  const paidDownloadAvailable = !COMMERCE_PAUSED && product.download_purchase_enabled
    && product.price_cents > 0
    && product.paid_offer_available === true;
  if (experience === 'music') {
    return [
      ...(!owned ? [{
        id: 'library',
        label: 'Save to Library',
        ...(userId
          ? { onSelect: () => { void onAddToLibrary(); } }
          : { href: '/login' }),
      }] : []),
      ...(paidDownloadAvailable ? [{
        id: 'download',
        label: inCart ? 'View Download Cart' : 'Buy Download',
        onSelect: onToggleCart,
      }] : []),
    ];
  }

  if (experience === 'book') {
    return [
      ...(!owned ? [{
        id: 'library',
        label: 'Add to Library',
        ...(userId
          ? { onSelect: () => { void onAddToLibrary(); } }
          : { href: '/login' }),
      }] : []),
      ...(paidDownloadAvailable ? [{
        id: 'download',
        label: inCart ? 'View Download Cart' : 'Buy Download',
        onSelect: onToggleCart,
      }] : []),
    ];
  }

  if (experience === 'physical' || (!product.is_free && !isFreeLibraryClaim(product))) {
    if (COMMERCE_PAUSED) return [];
    if (product.paid_offer_available !== true) return [];
    if (experience === 'physical') {
      return [{ id: 'options', label: inCart ? 'Review Selected Options' : 'Choose Options', href: productBrowseHref(product) }];
    }
    return [
      {
        id: 'cart',
        label: inCart ? 'Remove from Purchase Cart' : 'Buy Download',
        onSelect: onToggleCart,
      },
    ];
  }

  if (owned) return [];

  return [
    {
      id: 'library',
      label: 'Add to Library',
      ...(userId
        ? { onSelect: () => { void onAddToLibrary(); } }
        : { href: '/login' }),
    },
  ];
}

export function HubHero({
  title,
  copy,
  actions,
  className = '',
  hideDivider = false,
}: {
  title: string;
  copy?: string;
  actions?: ReactNode;
  className?: string;
  hideDivider?: boolean;
}) {
  useTopbarTitle(title);
  return (
    <header className={`app-header ui44-page-header ui44-page-header-mobile-title${!copy && !actions ? ' ui44-page-header-title-only' : ''}${hideDivider ? ' ui44-page-header-no-mobile-divider' : ''} ${className}`.trim()}>
      <div className="app-header-copy ui44-page-header-copy">
        <Ui44Text as="h1" variant="page-title">{title}</Ui44Text>
        {copy ? <p>{copy}</p> : null}
      </div>
      {actions}
    </header>
  );
}

export function HubSection({
  title,
  description,
  href,
  action,
  children,
}: {
  title: string;
  description?: string;
  href?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="app-section">
      <SectionHeader
        title={title}
        description={description}
        action={action ?? (href ? <Ui44SectionArrow href={href} label={`View all ${title}`} /> : undefined)}
      />
      {children}
    </section>
  );
}

export function ProductGrid({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`app-grid ui44-catalog-grid ${className}`.trim()}>{children}</div>;
}

/* Plain text empty state — no panel, no shadow, no card. Cards are for
   clickable stuff; empty pages should just be quiet copy. */
export function EmptyMessage({ children, status = false }: { children: ReactNode; status?: boolean }) {
  return (
    <div
      className={`app-empty-text ui44-state ${status ? 'ui44-state-loading' : 'ui44-state-empty'}`}
      role={status ? 'status' : undefined}
      aria-live={status ? 'polite' : undefined}
    >
      {children}
    </div>
  );
}

export function CenteredMessage({ children, status = false }: { children: ReactNode; status?: boolean }) {
  return (
    <div
      className={`app-centered os-type-body ui44-state ui44-route-state${status ? ' ui44-state-loading' : ''}`}
      role={status ? 'status' : undefined}
      aria-live={status ? 'polite' : undefined}
    >
      {children}
    </div>
  );
}
