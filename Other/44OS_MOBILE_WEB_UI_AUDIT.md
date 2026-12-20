# Mobile Web UI Material Audit

**Goal status:** active audit completed (source-confirmed findings; implementation
deferred)

**Scope:** responsive consumer web at `max-width: 768px`. This audit covers the
shared shell and the Home/Discover, Community, thread/item/profile, Library,
Store/item, Account, notifications, inbox, settings, and Studio surfaces. It
does not audit the native iOS repository, desktop-only layout, or admin/team/
marketing/email presentation except where those styles reveal a shared token
or an explicit exclusion.

## Goal prompt used

```text
Complete a source-only A–Z audit of the 44OS mobile web UI material system
(responsive consumer routes at <=768px): inventory all semantic and literal
border definitions, corner radii, panel/input/button backgrounds and opacities,
shadows, and page-specific overrides across Home/Discover, Community feed/thread/
item/profile, Library/playlists, Store/item pages, Account/settings/
notifications/inbox, Studio forms/cards/pickers, topbars, controls, overlays,
and shared primitives. Record exact file/line references, token values,
selector usage, responsive overrides, drift/inconsistencies, excluded
desktop-only surfaces, and a deferred standardization proposal in a new
markdown audit document. Do not modify product code or change behavior. Update
the repository Milestones and Change Log with the audit evidence, run
documentation checks (including git diff --check), and report the finished
document and findings; do not deploy or merge.
```

## Method

- Read the repository System, Milestones, and Change Log before auditing.
- Inspected `src/app/globals.css` and `src/styles/44-ui/canonical-system.css`
  with selector/token searches and source line references.
- Counted declarations with a PostCSS/regex census (useful for drift detection,
  not a runtime claim): `globals.css` contains about 2,064 relevant
  border/radius/background/shadow declarations across 776 parsed rules;
  `canonical-system.css` contains about 1,541 relevant declarations.
- No product code or generated CSS was changed for this audit. Runtime visual
  verification is intentionally deferred until an owner chooses a
  standardization target.

## Executive findings

1. 44OS already has semantic systems, but two systems are active in parallel:
   the older `--os-*` tokens/primitives and the newer `--44ui-*` canonical
   primitives. They are close, but not interchangeable.
2. The canonical mobile panel recipe is a 1px `--44ui-panel-border`, glass
   background, flat elevation, and 16px radius (`canonical-system.css:62-86,
   121-130`). Community cards and thread/item child cards deliberately override
   that to 22px (`canonical-system.css:12143-12150, 13037-13045,
   13586-13627`).
3. Border opacity is not one system-wide value. Dark mode uses 10% hairlines,
   13% Glass A borders, 14% canonical panel/input borders, 9–14% paper borders,
   and 12% button borders (`globals.css:9198-9275`; `canonical-system.css:52-56,
   834-842`). Light mode has the corresponding 8–16% families.
4. Radius usage is intentionally but inconsistently distributed across 12, 14,
   16, 18, 22, 24, 26, 28, 34, circular, and pill values. The canonical mobile
   base is 16px, while Community and profile/thread cards use 22px and attached
   release cards use 14px outer/12px artwork.
5. Shadow usage splits into the `--os-shadow-*` family, `--44ui-elevation-*`,
   paper/card/modal shadows, and many deliberate `none`/flat mobile surfaces.
   Community is flat; dashboard/Studio paper cards are raised.
6. Responsive overrides are significant. The later mobile action rule forces
   `border: 0 !important` and `box-shadow: none !important` on several button
   classes (`canonical-system.css:12315-12340`), which can override the border
   implied by the base `.ui44-button` rule (`957-970`).

## Canonical token inventory

### Borders

| Family | Light | Dark | Source |
| --- | --- | --- | --- |
| `--os-color-hairline` | `rgba(0,0,0,.10)` | `rgba(255,255,255,.10)` | `globals.css:2347-2354, 9198-9205` |
| `--os-glass-panel-border` | `rgba(255,255,255,.64)` | `rgba(255,255,255,.13)` | `globals.css:2459-2478, 9241-9251` |
| `--os-paper-border` / strong | `.08` / `.12` black | `.09` / `.14` white | `globals.css:2494-2507, 9223-9229` |
| `--os-input-border` / hover / focus | `.08` / `.12` / `.18` black | `.10` / `.16` / `.24` white | `globals.css:2511-2533, 9255-9266` |
| `--44ui-panel-border` | `rgba(0,0,0,.16)` | `rgba(255,255,255,.14)` | `canonical-system.css:13-25, 52-56` |
| `--44ui-input-border` / focus | `.16` / `.24` black | `.14` / `.24` white | `canonical-system.css:823-842` |

### Radii

| Token/recipe | Value | Use/evidence |
| --- | --- | --- |
| `--os-radius-3..7` | 14 / 18 / 22 / 26 / 34px | `globals.css:2423-2434` |
| `--44ui-paper-panel-radius` | 22px desktop, 16px mobile | `canonical-system.css:13-18, 121-130` |
| `.ui44-panel-glass` | 22px, then 16px mobile | `canonical-system.css:70-86, 121-125` |
| `.ui44-input` | 16px, then 12px mobile | `canonical-system.css:844-862, 922-926` |
| Community/profile child card | 22px | `canonical-system.css:12143-12150, 13037-13045` |
| Thread root/reply group | 22px outer seam | `canonical-system.css:13586-13627` |
| Attached release card/artwork | 14px / 12px | `canonical-system.css:12005-12027` |
| Pills, avatars, circular controls | 999px / 999px / 50% | `globals.css:2432-2434`; canonical controls |

### Materials and shadows

| Role | Recipe | Source |
| --- | --- | --- |
| Light Glass A | white `.52` bg, white `.64` border, panel shadow | `globals.css:2463-2478` |
| Dark Glass A | white `.07` bg, white `.13` border, `0 28px 76px rgba(0,0,0,.50)` shadow | `globals.css:9241-9251` |
| Light paper | `#fff`, border `.08`, paper shadow | `globals.css:2494-2507` |
| Dark paper | `#1c1e1b`, border `.09`/`.14`, shadow `.30` | `globals.css:9223-9229` |
| Inputs | translucent background, border, inset recessed shadow, green focus ring | `globals.css:2511-2533, 2536-2607`; `canonical-system.css:823-926` |
| Canonical panel | glass/paper background, flat/raised elevation | `canonical-system.css:62-86` |
| Shadow scale | 4/12, 8/22, 14/34, 22/54px; paper/card/panel/modal variants | `globals.css:2436-2451` |

## Shared primitive audit

| Primitive | Mobile source behavior | Drift/override |
| --- | --- | --- |
| `.ui44-panel` | 1px canonical panel border; paper/glass variants; 16px mobile radius | Individual routes commonly replace radius with 22px or remove the outer surface. |
| `.ui44-input` / select | 44px control, 1px input border, 16px desktop/12px mobile radius, no shadow | Older `.os-input-field` uses 14px radius and an inset shadow. |
| `.os-input-field` / textarea | input token borders; textarea uses 18px radius | Coexists with canonical inputs and has different focus/background recipes. |
| `.ui44-button` | 44px, pill, 1px panel border, no shadow | Later mobile action override removes border/shadow with `!important`. |
| `.os-button` variants | primary/secondary/ghost/glass/danger each have different border/background/shadow | Later responsive action rule can supersede them. |
| `.ui44-symbol-button` | 44×44 circular glass control with panel border | Topbar legacy icon buttons start borderless in globals; canonical mobile rules re-add selected borders. |
| Topbar search | 44px pill, hairline border, no shadow | `globals.css:3537-3548`; focus and route-specific controls vary. |
| Menu/popover | Paper panel, 6px inset, item radius derived from paper radius | Library sort popover is 22px and fixed (`canonical-system.css:12170-12189`). |

## Surface-by-surface inventory

### Shell, topbar, and navigation

- `.app-shell` is intentionally transparent, square, borderless, and shadowless
  (`globals.css:874-885`); material lives in shell tokens, not the shell box.
- Sidebar uses tint plus one hairline right border (`globals.css:887-900`).
- Search is a pill with a 1px hairline and no shadow (`globals.css:3537-3548`).
- Topbar tabs are pill-shaped; section tabs intentionally have no border and
  use a 2px active underline. Legacy icon controls are borderless in the base
  rules, while canonical responsive overrides selectively restore borders.

### Home / Discover / Store

- Discovery artwork/card families use many 16–18px artwork radii and one-off
  feature radii; the shared item surfaces use canonical glass/paper materials.
- Store filters use canonical inputs and select carets; item detail and empty
  community surfaces are glass/paper variants with route-specific mobile edge
  removal.
- Desktop-only marketing/admin capture styles were excluded from the mobile
  consumer standardization target.

### Community feed, thread, item, and profile

- Feed rows use hairline separators and route-specific first/last 26px rounding
  (`globals.css:6382-6444`).
- Mobile item/profile outer containers intentionally remove their own border,
  radius, background, and shadow; child post cards receive 1px panel border,
  22px radius, glass background, and flat elevation (`canonical-system.css:
  12129-12150, 13015-13045`).
- Thread root and reply list form one glass conversation with 1px panel border,
  22px outside corners, a shared seam divider, and connector lines using the
  same panel-border token (`canonical-system.css:13586-13723`).
- Attached release cards are the most stable compact reference: 14px outer
  radius, 8px art radius, 48px art, 20px chevron, 8px padding, and canonical
  panel border (`canonical-system.css:12005-12067`).

### Library and playlists

- Playlist pages use 16px mobile page gutters and a pill search control;
  sort popover is fixed, 230px wide, 22px radius, 7px inset.
- Saved-track/list rows primarily use bottom hairlines; item artwork and
  achievement icons have separate 8–10px radius recipes.

### Account, notifications, inbox, settings

- These surfaces mix shared hairlines with route-specific 10–12px notification
  and message-row radii. Outer list panels are often transparent on mobile,
  while individual rows/cards retain their own border/material.
- Settings and support forms use the older `.os-input-*` family in several
  places, so their radius/focus/shadow behavior is not automatically identical
  to canonical `.ui44-input` controls.

### Studio

- Dashboard metric cards use 22px radius, paper border/background, card shadow,
  and paper highlight (`globals.css:4828-4842`).
- Form steps and track editor lists use 24px radius, paper border/background,
  and paper shadow (`globals.css:5033-5047`).
- Studio video/related-release pickers use 16px row radius, 1px panel border,
  glass background, and 8–10px artwork radius. Studio drawers are paper,
  square-edged at the viewport, with modal elevation.

## Drift and standardization candidates (no changes made)

1. Choose one semantic panel-border contract and alias both `--os-*` and
   `--44ui-*` to it. Current candidates are 10%, 13–14%, and 16% opacity.
2. Choose a documented mobile radius ladder. A practical proposal is 12px
   inputs, 14px compact cards, 16px generic panels, 22px community cards, and
   999px pills/avatars; retain 24px Studio form steps only if intentionally
   elevated.
3. Decide whether mobile action controls should keep the canonical 1px border;
   the `border:0 !important` responsive override currently makes them unlike
   `.ui44-button` and unlike the symbol-button recipe.
4. Consolidate input recipes so `.os-input-*` and `.ui44-input` share one
   background/border/focus/radius contract, with select options documented as
   an intentional opaque light menu.
5. Keep Community feed/thread/profile cards flat and glassy, but document
   paper/raised Studio and modal surfaces as deliberate exceptions.
6. Replace one-off literal radii/backgrounds only after the owner approves the
   target ladder; this audit intentionally does not mutate source.

## Exclusions and open questions

- Native iOS is a separate audit and is not included here.
- Desktop-only admin/team/marketing/email and social-capture presentation were
  inventoried only enough to identify shared token leakage; they are not mobile
  acceptance blockers.
- Runtime computed-style sampling, screenshots, accessibility contrast, and
  theme-switch verification remain a follow-up once a target token contract is
  selected.

## Evidence and checks

- **Source-confirmed:** token and selector references above were read from the
  current local web repository on 2026-12-20.
- **No product code changed:** this audit added documentation only; CSS was not
  regenerated because no CSS source changed.
- Documentation whitespace check: `git diff --check` passed after the audit
  document and log updates.

## Approved border pass — implementation record

The owner approved the neutral-border proposal on 2026-12-20. The following
source changes were applied to the web repository; the pre-change values below
are retained as the rollback reference.

| Token/behavior | Pre-change | Applied value |
| --- | --- | --- |
| `--44ui-panel-border` light/dark | 16% black / 14% white | 14% black / 14% white |
| `--os-color-hairline` light/dark | 10% black / 10% white | 14% black / 14% white |
| `--os-glass-panel-border` light/dark | 64% white / 13% white | 14% black / 14% white |
| `--os-paper-border` light/dark | 8% black / 9% white | 14% black / 14% white |
| `--os-paper-border-strong` light/dark | 12% black / 14% white | 14% black / 14% white |
| `--os-input-border` light/dark | 8% black / 10% white | 14% black / 14% white |
| Input hover border | 12% black / 16% white | 14% black / 14% white |
| Input focus border | 18% black / 24% white | 18% black / 18% white |
| Canonical input focus border | 24% both themes | 18% both themes |
| Glass-control border | 30% white / 18% white | 14% black / 14% white |
| Card border | 6% black / 6% white | 14% black / 14% white |
| Pill border | 8% black / 14% white | 14% black / 14% white |
| Desktop control-surface border | 12% | 14% |
| Desktop divider border | 9% light / 12% dark | 14% both themes |
| Desktop neutral focus border | 28% | 18% |
| Neutral button hover border | 16% both themes | 14% both themes |

The focus treatment was also simplified: ordinary input focus no longer adds a
second neutral outline/ring. It now uses the 18% border and the existing focus
background opacity. Accent, danger, success, disabled, decorative, connector,
and intentionally borderless layout treatments remain exceptions.

## Radius preview

The current/proposed visual comparison is available at `/ui-test` in the local
web app. It remains a preview/reference route; the approved hierarchy below is
now applied to the mobile-web CSS bridge.

## Approved radius pass — implementation record

The owner approved the reduced mobile-web radius hierarchy on 2026-12-20. The
canonical semantic families are now:

| Family | Applied value | Main consumers |
| --- | --- | --- |
| Artwork/media | 11px | Home/Store artwork, featured media, Community images, Studio/Library thumbnails, Studio upload placeholders/filled art, playlist tiles/catalog/create art, picker art |
| Nested field | 12px | Canonical and legacy text/select/date/textarea fields |
| Compact nested surface | 14px | Attached releases, picker rows, compact media rows |
| System surface | 16px | Generic Glass/Paper panels, Account, Library, Studio lists, metrics, forms |
| Content/social surface | 22px | Community posts, profile post cards, thread containers, composer editor |
| Pill | 999px | Search, segments, pill actions |
| Circle | 50px | Toolbar controls, avatars, circular actions |

The implementation is a final mobile-web CSS bridge in
`src/styles/44-ui/canonical-system.css`. It maps older route-specific artwork,
input, picker, Studio, Community, and system-panel overrides to the semantic
families above while leaving intentional borderless wrappers, pills, circles,
and semantic state treatments intact. This is a local source change only;
owner visual acceptance and production release remain open.

### Artwork border policy — 2026-12-20

Filled/loaded artwork is borderless. Empty upload targets and fallback artwork
placeholders retain a one-pixel hairline so their interactive bounds remain
visible. This distinction covers Studio overview/visual/release rows, Studio
upload surfaces, related-item and playlist picker fallbacks, and playlist
creation targets. General catalog, Home/Store, Community, and New Post media
remain borderless when rendered.

### Admin artwork coverage — 2026-12-20

The 11px artwork family also covers the Admin surfaces that render catalog
media: Featured Release preview and change-log thumbnails, Admin release
detail artwork, and Social Media capture artwork. Admin release rows reuse the
shared Studio row and therefore inherit the same 16px outer inset. Admin user
rows use 16px padding on every side; the user avatar remains a circular avatar
rather than an artwork tile.

## Mobile web inset audit — 2026-12-20

This section began as a source/cascade audit. The owner-approved cohesion pass
is now implemented in the mobile CSS bridge; the route table below records the
resulting standard and the remaining intentional exceptions. “Page rail”
means the distance from the viewport edge to the route’s primary content or
panel. “Panel inset” means the distance from a panel edge to its first/last
content. The target being reviewed is 16px for both, except where a route is
intentionally full-bleed or uses a specialized picker/detail composition.

### Canonical baseline

| Layer | Current mobile value | Source / effective behavior |
| --- | ---: | --- |
| Primary page rail | **16px** | `--os-content-inset` is set to 16px in the mobile launch pass; `view-hub` uses it for left/right padding. The ≤420px override remains 16px. |
| Legacy page token | 18px (14px at ≤420px) | `--44ui-page-inset`; this is a legacy token and does not control the final `view-hub` rail where `--os-content-inset` wins. |
| Tablet rail (769–860px) | 20px | The older `view-hub` max-860 rule applies above the mobile launch breakpoint. |
| Canonical panel content | **16px** | `--44ui-panel-inset`; used by `.ui44-panel-content`, `.dashboard-form-step`, and form/panel primitives. |
| Canonical row horizontal/vertical inset | **16px / 16px** | `--44ui-row-x` and `--44ui-row-y`; used by `.ui44-list-row`, dashboard rows, settings rows, and Studio rows after the final mobile pass. |
| Canonical panel-to-content gap | **16px** | `--44ui-panel-content-gap`; section/form grids and panel content use this gap. |

The common case is therefore 16px from the screen to the panel and 16px from
the panel to its content. The main exceptions below are real route overrides,
not token drift.

### Route and surface inventory

| Surface / route family | Page rail / panel edge | Internal panel inset | Variance and reason |
| --- | ---: | ---: | --- |
| Home / Discover / Store shelves | 16px via `view-hub` | Cards generally own their own media; shared rows/panels use 16px | Baseline. Featured media does not add a second panel inset. |
| Main Community feed | 16px via `view-hub` | Feed wrapper is borderless; each post card uses **16px all around** | Intentional card-per-post layout. The feed wrapper itself does not create a second gutter. |
| Community post/thread page | 16px via `view-hub` | Root/reply surfaces use 16px on mobile; branch replies use 16px left connector inset | Desktop/base rules still contain 20–24px values, but mobile overrides reduce them to 16px. |
| Public profile post list | Cards are expanded to the page rail with a negative 16px margin; card-list wrapper adds 16px inner padding | Post row uses **18px top / 16px left-right / 16px bottom** | Deliberate profile legacy exception; top is 2px larger than the target. |
| Item/release Community section | 16px route rail | Empty state uses **18px horizontal** (`padding: 28px 18px`); list rows otherwise use shared row spacing | Candidate for review if strict 16px is desired. |
| New Post full-page composer | 16px route/content rail; composer itself is transparent | Editor is 16px; attached image preview is **16px left/right/top, 12px bottom**; Attach Image control is 14px horizontal; attached control switches to 8px left padding | The 12px image bottom is intentional to keep the caption relationship compact. |
| Library index / search / playlist add | 16px via route rail; playlist add explicitly sets 16px | Shared rows/panels use 16px | Baseline. |
| Playlist full-screen picker | Full-bleed backdrop | Picker heading **24px horizontal**; scroll content **24px horizontal**; create dialog **20px horizontal**; create backdrop **18px** | Specialized full-screen picker, not a standard content panel. |
| Library detail / generic detail sections | 16px outer `view-hub` plus a nested `view-section` | `view-section` is **20px horizontal** at mobile; `view-detail-single` later narrows to 16px | Detail pages are not uniform: single-item detail is 16px, Library detail retains 20px. |
| Studio overview / Admin release rows | 16px page rail | Shared row is **16px on every side**, with 16px artwork-to-copy gap | Current standardized Studio/Admin row. |
| Studio form steps and upload panels | 16px page rail | `dashboard-form-step`, upload/form panel primitives use 16px; the large empty artwork surface has its own 24px internal prompt padding | The 24px is artwork-prompt content, not page/panel rail. |
| Settings / Account lists | 16px page rail | Settings list rows use 16px horizontal; canonical form/panel content uses 16px | Baseline. |
| Notifications / Orders / dashboard list pages | 16px page rail | Dashboard list rows and form steps use 16px | Baseline. |
| Admin Users | 16px page rail | User rows now use **16px all sides**; circular avatar is not artwork media | Standardized in the preceding Admin pass. |
| Admin Featured Release | 16px page rail | Editor panel currently uses **18px minimum** (`clamp(18px, 2vw, 28px)`); change-log rows use the shared Studio row | Editor is a remaining Admin-specific inset. |
| Admin release detail | 16px page rail | Metadata rows container uses **18px horizontal**; detail groups use **20px horizontal**; detail cards use 17px at ≤520px | Several legacy Admin interiors remain outside the 16px token. |
| Admin Social Media capture | Full-bleed capture page | Capture canvas uses **24px horizontal** page padding | Deliberate screenshot/capture composition. |
| Inbox / social conversation | Full-width conversation shell | Message list/form use **10px horizontal**; message bubbles have their own 10–14px internal padding | Deliberate dense messaging layout. |
| Radio detail / immersive reader / interactive routes | Full-bleed (`padding: 0`) | Specialized controls/stage own their spacing | Deliberate environment-level surfaces; not standard panels. |
| Dialogs / overlays | Viewport overlay | Common dialog layer 20px; Admin dialog 10px on small screens and 18px dialog body; Community report body 22px | Overlay safety margins are intentionally separate from page rails. |

### Values that are not page/panel insets

The audit also finds many 8–14px values used for control internals, icon/text
gaps, search pills, badges, compact picker rows, and metadata. Those should not
be unified with the 16px page/panel inset without changing control density. The
most important examples are 14px Attach Image/mention controls, 14px status
surfaces, 12px field padding, and 10px messaging/search internals.

### Implemented cohesion pass

The owner-approved mobile pass now applies 16px to profile post top padding,
item Community empty states, mobile detail-section rails, the Admin Featured
editor, Admin metadata/detail groups, Social Media capture horizontal padding,
the New Post image-preview bottom margin, and the Inbox conversation route.
Because that route already has a 16px fixed mobile page rail, its message list
and composer keep zero additional horizontal padding (16px total from the
viewport) while retaining vertical breathing room and safe-area padding.
Playlist rows were already 16px; their full-screen heading/content rail now
also uses 16px. Full-bleed routes and compact control internals remain
specialized.

### Remaining review guidance

Keep 16px as the canonical mobile page rail and standard panel inset. Review the
following before changing anything: profile post top padding (18px), item
Community empty state (18px), Library/detail section rails (20px), playlist
picker (24px), Admin Featured editor (18–28px), Admin metadata/detail groups
(18–20px), and Inbox/capture/immersive full-bleed exceptions. These are the
actual route-level differences; the remaining 8–14px values are mostly control
internals rather than competing panel systems.
