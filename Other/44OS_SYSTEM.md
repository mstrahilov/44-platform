# 44OS SYSTEM

This is the shared source of truth for 44OS product behavior, architecture,
UI language, repository ownership, and release rules. It is written for new
developers and agents. It records how the system works now, not the history of
how it was built.

The active task and research document is [44OS MILESTONES](44OS_MILESTONES.md). It holds the
current release stage, engineering workflow, milestones, and evidence. Do not
create another foundation, UI, transition, audit, proposal, roadmap, or
operating-plan document. Put durable shared product and architecture contracts
here, and current work in Milestones.

## Documentation map

- **System:** foundation, shared contracts, architecture, engineering rules.
- **[Milestones](44OS_MILESTONES.md):** tasks at the top, research and dated
  audits below. The carried-over checklist awaits owner review.
- **[Change Log](44OS_CHANGE_LOG.md):** significant completed work, evidence,
  and release status. A completed implementation is not automatically shipped.
- **AGENTS.md:** short repository entry instructions pointing here and to
  Milestones/Change Log, with repository-specific checks.

Consolidated on 2026-12-07. Existing product descriptions and release rules below
were carried over; this structural pass does not re-audit or resolve their
agreement with recent implementation. Review differences in Milestones before
using old descriptions to assign new work.

## Repository model

44OS intentionally uses two repositories:

| Repository | Owns |
| --- | --- |
| [`44-platform`](https://github.com/mstrahilov/44-platform) | Next.js web application, mobile web presentation, desktop Tauri shell, Supabase schema/RLS/RPC, server routes, email, payments, and production contracts |
| [`44ios`](https://github.com/mstrahilov/44ios) | Native SwiftUI iPhone application, native playback, iOS presentation, device tests, signing, and App Store release artifacts |

The local repositories are `/Users/miro/Developer/44OS` and
`/Users/miro/Developer/44OS-iOS`. They share one product and one
server-authoritative platform, but their Git histories and release pipelines
remain separate. Do not move the Xcode project into the web repository or put
SwiftUI implementation in the platform repository.

The platform repository is authoritative for Supabase schema, RLS,
authorization, business rules, protected assets, email, payments, and public
API contracts. The iOS repository is authoritative for SwiftUI implementation,
native playback, device behavior, and Apple submission details. When behavior
changes, update this document and Milestones in the same paired work.

## Product model

Music tracks can carry ordered collaborator credits referencing published creator
profiles. Creator and admin roles both qualify through their publishing access.
Credits are attribution only and grant no editing, ownership, or revenue rights.
Studio preserves existing audio when editing credits. Public Store and Library
track lists display linked collaborator names after the primary artist. The
Collaborators carousel deduplicates profiles and follows first appearance in
track order unless a release has a display-order override. It shares the Home
creator carousel, with two Home cards and two collaborator cards visible on
mobile. Display ordering leaves track credits unchanged. Circular profile
avatars use cover framing anchored at the top center on web and iOS. Square
uploads retain the crop selected by the member. Legacy portrait uploads use
the top-centered square portion. Profile hero artwork remains separate.
New web profile uploads store the full framed photo in `profile_image_url`
and the member-selected square crop in `avatar_url`. The profile header
uses the full photo within its existing top-aligned, bounded frame and
dissolves into the page background. Profiles without a full photo retain
their existing avatar-based header.

Studio audio and collaborator fields share a compact 52px control with an 8px
inset around the avatar and trailing remove control. Their leading icon rail
aligns filenames and collaborator names. Filled labels use primary text and
empty prompts use secondary text. Collaborator fields display the name only.
Music editing offers an explicit cancel action that discards the local draft.
Other Studio inputs retain their own sizing.
Collaborator avatars are circular and follow the mention-row layout.
Studio displays the original audio filename when available and removes legacy
upload timestamp prefixes for display.

Music achievements exclude review-based triggers. Studio and server sync accept
only supported achievement codes. Trophy requires all remaining enabled
achievements, and retired achievements do not contribute to progress counts.

44OS is a creative operating system for discovering, collecting, publishing,
listening to, reading, and discussing independent work. The parent company is
**forty four**; the software product is **44OS**.

Primary surfaces are Home/Discover, Store, Library, Community, Radio, Studio,
Calendar, Admin, Team, Search, Support, Inbox, Orders, Account, and public
profiles. `Item` is the permanent domain noun. The canonical database table is
`catalog_items`, and the universal identifier is `item_id`.

Mobile web Discover excludes Books and Games. Mobile Library excludes them.
Releases offer All Formats, Album, Single, EP and Mixtape filters; Tracks offer
Recently Added and All Creators filters. Assets remain available in All Formats.
Mobile Studio offers Add Music,
Add Video, Add Asset and Add Event. Desktop presentation remains separate.
The archived free book catalog has no active Library entries or entitlements
after the guarded retirement migration. Catalog and entitlement history remain.

Store is discovery. Library is the durable record of a person’s relationship
with saved, owned, purchased, and unlocked Items. Provider state must never
replace 44OS identity or history. Unaccepted or advanced capabilities remain
hidden and fail closed.

Core product rules:

- Creator-first, fan-respecting, and free of ad-first or dark-pattern flows.
- Stable internal IDs for catalog, identity, access, payment, and history.
- Server-authoritative roles, entitlements, moderation, creator approval, and
  payment state.
- Explicit loading, empty, signed-out, pending, disabled, success, and error
  states.
- No private data, privileged credentials, or provider secrets in clients.

## Cross-platform product contracts

This document defines the stable product contract shared by 44OS clients.
It describes what a concept means, the user-visible behavior it promises,
important states and access rules, and any deliberate platform difference.
It is not a source-code inventory or a pixel-by-pixel implementation guide.

The web and Swift repositories keep their own native implementations. A
shared contract does not require identical controls or rendering: web uses
responsive browser navigation and web interaction patterns; iOS uses SwiftUI,
native navigation, system accessibility, and platform materials such as Liquid
Glass where appropriate. Preserve the same core task, data meaning, action
result, and feedback while allowing each implementation to feel at home on its
platform. Treat a visual or behavior difference as intentional only when it is
recorded here or accepted in a dated decision in Milestones.

Document shared design language by semantic role rather than repeated raw
values. Record token purpose and constraints for color, typography, spacing,
shape, motion, and layering; link detailed inventories such as
[typography research](44OS_MILESTONES.md#typography-research) rather than copying
large source scans into this document. The owner requested a
[mobile design values reference](44OS_MOBILE_DESIGN_VALUES.md) for reviewing
web measurements during iOS work. It is a dated source snapshot. For a component contract, describe its
anatomy, inputs/content, actions, states, accessibility requirements, and
platform-specific presentation. Include loading, empty, signed-out, disabled,
pending, success, failure, retry, and permission-denied states when relevant.

Use these evidence labels in Milestones and in dated audit notes:

- **Source-confirmed** — a behavior or structure is present in a named local
  source revision. This does not prove it works at runtime.
- **User-accepted** — the product owner explicitly approved the observed
  behavior or appearance. Record the date and scenario when known.
- **Locally verified** — the behavior was exercised on a named local build,
  device/simulator, viewport, account role, and data state.
- **Deployed and identity-matched** — the deployed artifact was checked and its
  source commit/build identity was matched. A production URL alone is not
  sufficient evidence.

Record repository-relative source paths and the relevant component or route,
not long copied excerpts or brittle line-number catalogs. Recheck references
when the owning component moves. Keep source findings, product decisions,
local runtime checks, and deployment evidence distinct. Update this document
only when a shared contract or accepted platform difference changes; keep
open work and dated parity evidence in `44OS_MILESTONES.md`.

The public design guidance informing this approach is linked from the active
Plan. Apple recommends consistency alongside platform-native experiences;
Spotify publicly describes shared design-system foundations with local
systems; Google and USWDS publish guidance for documenting platform
translation, tokens, components, and accessibility. These sources inform our
documentation method and do not establish private processes at those
organizations.

### Product version and baseline terminology

The **product version** is the human-facing release identity shared by the
web release notes and native app releases. It is distinct from a Git commit,
an uploaded build number, an internal package version, and a deployment ID.
Use Milestones to record which product version is live, which is being
prepared, and the evidence for each platform.

For an aligned cross-platform release, the iOS/Xcode marketing version and
App Store Connect version must identify the same product release. The build
number identifies a particular native artifact within Apple’s versioning
rules; it must not be presented as the product version. A private package
manifest may retain an internal version only when it is clearly identified as
such and is not exposed as a separate customer-facing product version.

Keep the public release history tied to customer-visible product releases.
Do not label unreleased work as shipped, or silently change the product
version represented by already-published notes. Current version state and
release-specific evidence belong in Milestones, not in this durable
policy section.

### Cross-platform component map

The following are source entry points for the shared concepts, not a claim that
the implementations are already in parity. The Milestones records evidence
and open comparisons for each surface.

| Product concept | Web implementation | Native iOS implementation | Contract focus and known difference |
| --- | --- | --- | --- |
| Toolbar and primary navigation | `src/components/Topbar.tsx`, `src/components/MobileToolbar.tsx` | `44OS/DesignSystem/OSAppHeader.swift`, `44OS/DesignSystem/OSDesignSystem.swift` | Same destinations and action intent; browser-responsive controls versus native navigation/materials. |
| Artwork cards and item details | `src/components/PublicArtwork.tsx`, `src/app/store/item/[identifier]/page.tsx`, `src/components/LibraryItemDetail.tsx` | `44OS/Features/Home/HomeContent.swift`, `44OS/Features/Item/ItemDetailView.swift`, `44OS/Features/Library/LibraryItemDetailView.swift` | Digital catalog artwork, including books, uses the square artwork family across cards, item details, and Studio upload surfaces; physical merchandise retains its portrait treatment. Verify metadata, actions, and ambient treatment per state. |
| Track lists and playlists | `src/components/PlaylistTrackList.tsx`, `src/components/PlaylistApp.tsx`, `src/components/SavedTracksLibrary.tsx` | `44OS/Features/Library/LibraryExperienceViews.swift`, `44OS/Features/Item/ItemDetailView.swift` | Same track identity, artist navigation, row actions, and playlist editing outcome; native menus and web hover/focus affordances may differ. On mobile web, the track-row overflow action center aligns with the 44px trailing toolbar control rail. |
| Community and profiles | `src/app/community/page.tsx`, `src/app/community/thread/[id]/page.tsx`, `src/app/profile/[username]/page.tsx` | `44OS/Features/Community/CommunityView.swift`, `44OS/Features/Profile/PublicProfileView.swift` | Same post, mention, follow/message, and profile-navigation intent; record permissions and mutation/error states. |
| Notifications | `src/app/notifications/page.tsx` | `44OS/Features/Notifications/NotificationView.swift` | Same notification meaning, read state, destination, and achievement/community presentation; device alert delivery is platform-specific. |
| Library | `src/components/LibraryApp.tsx`, `src/components/LibraryCollectionPages.tsx`, `src/components/SavedTracksLibrary.tsx`, `src/components/PlaylistApp.tsx` | `44OS/Features/Library/LibraryView.swift`, `44OS/Features/Library/LibraryExperienceViews.swift`, `44OS/Features/Library/PlaylistDetailView.swift` | The web Library navigation exposes Playlists, Releases, and Tracks. Releases include visible saved music releases and releases represented by saved tracks; Tracks displays individual saved tracks. Creator filtering remains available within collections. The existing Creators collection implementation is retained but is not exposed in the Library navigation. The iOS Library remains its existing unified collection until web review and native parity are scheduled. |
| Radio | `src/app/radio/page.tsx`, `src/components/Topbar.tsx` | `44OS/Features/Radio/RadioView.swift` | Same synchronized station and now-playing meaning. Web uses a play/stop control on the left and a three-dot context menu on the right containing Add to Playlist and Share; on mobile, artwork uses a 64px side rail and the current title stays on one line with the shared overflow-scroll treatment. Native button/menu presentation may differ. |

Studio's web overview displays Total Plays and Total Saves for creator-owned
Items. Total Plays counts append-only `item_play_events` through the
authenticated `get_creator_total_plays()` RPC. Total Saves counts append-only
`item_save_events` through `get_creator_total_saves()`; removing a saved Item
from a member's Library does not decrement the count, and saving it again adds
another event. The initial event backfill uses currently present free
`library_entries`; historical saves deleted before the event table existed
cannot be reconstructed. The native Studio overview does not currently show
these metrics.

### Standard mobile web catalog filter

Home/Discover catalog categories and mobile Library Tracks use the same filter
contract. The implementation is shared through `StoreFilterSelect`,
`FilterPopover`, `StoreApp`, `SavedTracksLibrary`, `Topbar`, and the generated rules in
`src/styles/44-ui/canonical-system.css`. This is the standard filter for mobile
web; a future native control may use SwiftUI presentation while preserving the
same semantics.

The filter consists of a circular toolbar button with the three-line filter
glyph and an opaque paper popover containing stacked rows for:

- **Sort** — `Release Date` (the Home Music default) and `Recently Added` when
  the surface supports both.
- **Format** — `All Formats`, followed by the item formats actually present in
  the current account or catalog view.
- **Creator** — `All Creators`, followed by the creators represented in the
  current view.

The standard geometry is a 4px trigger-to-popover gap, 20px horizontal panel
inset, 8px vertical panel padding, 48px row hit areas, and a 16px icon-to-copy
gap. Filter row labels use 16px, weight 400, and a 21px line-height in the
mobile web shell; menus representing the same add/sort/filter row family reuse
that typography and icon-to-copy gap. The caret uses the shared right rail. The popover uses the paper material
and system panel border/radius tokens rather than the browser's native select
sheet. Its selected option uses a checkmark, and a long selected label may
expand the popover just enough to remain on one line.

State behavior is deliberate: default row icons and carets remain neutral;
when a non-default value is selected, only that row's leading icon turns the
accent color. The caret never uses the accent color (it becomes white while
its row is expanded). If any filter is active, the toolbar button keeps its
normal circular material and turns only the three filter lines accent-colored.
There is no global “Clear Filters” action; users revert fields individually.

### Standard mobile web popover families

Mobile web popovers use four shared families. `FilterPopover` is the base
portal/toggle primitive for multi-field catalog filters. `PaperMenu` owns the
opaque paper surface and menu-item material. `OptionPopover` is the shared
single-choice menu used by Community, Notifications, and the Admin role/artist
filters; it uses a checkmark for the selected option and derives its width from
the longest visible row plus the standard panel inset. `ContextualPopover` is
the shared command menu for mobile toolbar, track, and community post actions.
It uses `PaperMenu` and supports anchored viewport-clamped placement or inline
toolbar placement. All four families use the same paper
material, row typography, 16px panel inset, and 48px mobile row hit area; a
surface may add a route-specific action or loading row without forking the
surface primitive.

Tracks format changes are contextual. A selected creator is preserved when
that creator has a saved item in the newly selected format. If not, the
creator resets to `All Creators` so the format can still return results.
Changing to `All Formats` preserves the creator. Library collection pages keep
their collection name in the toolbar and start content 16px below it, matching
the Community opening inset. Tracks are a flat list and never include Favorites
playlist membership. Saving a release adds all its
tracks to `saved_music_tracks`; saving or removing an individual track changes
only that track. Releases combine visible music `library_entries` with release
IDs represented by saved tracks, deduplicated by release. Creators are the
distinct profiles from that complete saved-release set. The protected
Favorites playlist is independent from the Tracks collection.

### Creator event visibility and deletion

Public-profile queries include only visible, non-removed creator events and
omit the Events tab when none remain. This is explicit even for the owner,
whose row-level access can include private and removed events. Cancelling an
event preserves it with cancelled status. After migration
`20261208010000_physically_delete_creator_events.sql` is applied, deleting an
event in Studio permanently deletes its `creator_events` row and cascades its
optional related-release link.

### Shared video cards

Home previews, Videos browse, public-profile Videos, and release Visuals on
Home and Library use the platform's shared thumbnail/play card. Web uses
`VideoThumbnailPreviewCard`; native iOS uses `VideoThumbnailPreviewCard` for
both `CreatorVideo` and release-video data. They share a 16:9 thumbnail, play
control, on-demand YouTube player activation, and semibold title treatment.
Standalone video detail pages retain their dedicated player.

## Web and desktop platform

### Shared ambient background

The web app's shared shell is transparent over a viewport-sized ambient field,
matching native `OSAmbientBackground`. It uses the existing light/dark bases
and three accent-family radial gradients. The gradients keep native positions,
fade distances, and stacking order; light mode scales each orb's alpha to 60%.
The global shell adds no tint, blur, extra saturation, enlarged gradient bounds,
or grid/noise texture. This applies to both mobile and desktop web.

Controls, cards, navigation, and sheets retain their own materials. Top safe-area
fill is transparent; the bottom safe area continues the navigation material.
Profile/playback artwork backgrounds retain their deliberate overrides. Source:
`src/app/globals.css`, `src/styles/44-ui/canonical-system.css`, and native
`44OS/DesignSystem/OSAppearance.swift`. Cross-theme visual acceptance remains
in Milestones.

The mobile `/search` route uses the same scroll-state shell treatment as Home,
Community, and Library: the toolbar is ambient at the top and paints the shell
environment once content scrolls beneath it. Catalog artwork lift/scale hover is
desktop-only; mobile catalog and Library artwork remain visually stationary.

Public Supabase artwork uses its direct public URL in `PublicArtwork`, release
atmospheres, Radio, and the music player. Do not route these assets through the
Vercel image optimizer: a valid public image can receive the hosted optimizer's
quota/payment response, and CSS backgrounds cannot recover from that failure.
The public storage response supplies anonymous CORS for profile color sampling.
Mobile Home artist shelves may request 600px WebP covers from the catalog cover
endpoint. It accepts published item IDs and only reads configured public-bucket
images. Unsupported or failed thumbnails fall back to the direct original.
Release pages and downloads retain the original artwork.

### Admin social-media capture

Admin users can open `/admin/social-media` from the Admin Resources list to
select any catalog release and open a screenshot-ready capture view. The view
is read-only and admin-gated, uses the shared direct-artwork atmosphere, and
shows only the centered artwork, release title, creator, and type/year metadata
with the standard toolbar back control. It intentionally omits playback,
sharing, queue, and consumer navigation controls; the existing Radio, Library,
and release-detail routes are unchanged.

Standard translucent panels share a plain white tint over the ambient field:
26% in light appearance and 7% in dark appearance, with the mobile system
surface radius defined below. Desktop shell-specific surfaces may retain their
larger environmental composition.
They do not add blur or a shadow. Theme-aware hairline borders remain owned by
each platform. Controls, media surfaces, and components with explicit shape or
material overrides keep their purpose-specific recipes.

#### Community panel material contract

Community post cards and the New Post composer use the same semantic panel
border: one CSS pixel/point at 14% in both appearances. Mobile web uses this
small radius hierarchy: 12px nested fields, 14px compact nested surfaces,
18px floating artwork, and 22px system, content/social, and large hero/upload
surfaces, plus 999px pills and 50px circles. Community post cards and the
composer editor use the 22px content radius; ordinary mobile-web Glass and
Paper panels, large Studio artwork/video previews, Radio artwork, and release
heroes use that same 22px radius. Attach Image and Mention Release controls use
14px. Catalog/profile artwork remains in its separate radius family.
These surfaces have no shadow. The composer editor and controls use the
recessed input fill. Artwork/media is borderless when an image is present;
empty upload and fallback artwork targets retain a one-pixel hairline so their
interactive bounds remain visible. Web and iOS may implement these surfaces
separately, but these values are the shared mobile-web visual contract pending
native parity review.
Admin catalog surfaces follow the same artwork family: Featured Release
previews and history thumbnails, Admin release detail, and Social Media capture
artwork use 11px; Admin release rows use the shared 16px row inset. Admin user
avatars remain circular and are not reclassified as artwork media.

Web post editing reuses the New Post composer with an Edit Post toolbar.
Authors can change text and the image, and can add a release when the post has
none. An existing release remains fixed. Replies retain their separate editor.
The initial-release RPC checks authorship and rejects posts with an existing
primary or additional release. Image edits remain subject to content RLS.
The mobile New Post and Edit Post forms use 8px between their editor and
attachment/mention controls. Community’s My Posts filter sits below All Posts
and loads the signed-in author’s published, visible posts across pages.
The mobile Community feed loads 80 posts initially and 50 per subsequent
page. Audience filters retain access to older matching posts. Community feed
avatars are 32pt/px with 10pt/px to the author text and no visible web border.
The mobile post thread opens 16px below the toolbar. Its root post and reply
panel share a straight divider and square adjoining corners. Sharing remains
available in the post’s contextual menu.
Web replies open an inline text-only composer immediately after the target
post or reply. It uses the thread row’s 16px inset and displays the current
author’s avatar and name. The text field starts at one line and grows with
its content. A Reply button submits it, and the target’s speech bubble toggles
the composer and keeps its icon and count in the accent color while open.
On mobile, a 2px connector joins the outside edges of the target reply and
composer avatars using the post-divider color. Nested replies have compact
spacing. The Reply button uses the mention card’s glass material, panel border
and compact radius, with 8px vertical and 16px horizontal padding. A divider separates
the composer from the next reply where applicable.

The web app is Next.js App Router with React, strict TypeScript, and Supabase.
Vercel hosts the application at `https://app.44os.com`; `https://44os.com` is
the light editorial front door. Production releases flow from GitHub `main`
into the linked Vercel project. The Mac and Windows apps are Tauri 2 shells
that load the canonical application origin; their native behavior is limited
to the accepted shell and notification bridge.

The web client has one responsive product system with desktop and mobile
presentations. Mobile follows the accepted iOS information hierarchy while
using web controls and navigation. Desktop uses the available width for
sidebar, content, and contextual rails without creating a second product
language.

Application styles are authored only in:

- `src/app/globals.css`
- `src/styles/44-ui/canonical-system.css`

`scripts/prepare-surface-css.mjs` combines them into an ignored build artifact.
Do not restore retired page-specific stylesheets, copied reference routes, or
another application visual system.

The visual system uses the system font stack, 4px spacing increments, shared
tokens, stable artwork ratios, visible focus, accessible names, practical
44px touch targets, and theme-aware contrast. Discover catalog cards use two
artwork shapes across web and iOS: square by default, and a shared 3:4 portrait
shape for Books and Merch. Do not give Books a separate taller shape. Mobile
retains safe-area and edge-to-edge behavior. The Discover Merch shelf orders
items by explicit merch sort order, apparel/accessory priority, then the shared
release-date, creator-name, and stable tie-break rules. Desktop shell edges
belong to the viewport or native window rather than an extra nested frame.
The mobile Discover rail order is Featured, Music, Videos, Books, Assets, and
Games. Assets groups beats and sample packs. Merch remains available through
its direct catalog route, but is intentionally not a Home rail tab or Home
shelf.

The shared mobile section rhythm is 32px, paired with the standard 16px page
inset. Discover makes its hierarchy explicit: 24px from the category rail to
the first content block, 32px between major sections, and 12px from a section
heading to its shelf. Its creator shelf may extend full-bleed horizontally, but
uses the same 12px card gap as the product shelves.

Routes whose duplicate mobile page header is hidden must start their first real
card or list surface directly below the mobile toolbar. This applies to
Notifications, Inbox, Studio, Admin, Account, and Community. Library's
collection-action row, Search's field, Calendar's internal view, and Radio's
artwork overlay are explicit route-specific opening layouts and are not part of
the zero-opening-gap card rule.

Studio and Admin summary cards use a 4px adjacent-card gap and a 16px mobile
interior inset. Their major sections use the shared 32px rhythm; section
headings sit 16px above their list or card surface, and artwork-first rows use a
16px artwork-to-copy gap.

### Verified responsive behavior

The browser app keeps one route and data model across mobile and desktop. At
phone width, the primary navigation is a five-destination bottom dock:
Home, Community, Radio, Library, and Account. Search and Notifications remain
available from the app toolbar; Discover provides Search on the left and
Calendar on the right, while Community no longer owns the Calendar entry.
Support is reachable from Account. At desktop width, navigation moves to a
left sidebar, content uses the wider center column, and contextual panels may
occupy a right rail. The Community feed uses that rail for New Members. New
Members is intentionally a desktop-only discovery panel and is not rendered in
the mobile web presentation; it must not be treated as an iOS/mobile parity
gap. These are responsive presentations of the same product with distinct
surface responsibilities: mobile is the native-like phone experience, while
desktop is the wider workspace.

Keep deployment identities explicit during audits: `https://app.44os.com` is
the live web application; `http://localhost:3000` is the current uncommitted
platform build and is evidence about that checkout only. The Mac/Windows Tauri
application is a shell that loads the live application origin. It is not the
desktop-browser build and does not make local web changes live.

Responsive web uses shared routes and repositories. The mobile bottom dock is
rendered through the responsive Sidebar; desktop retains left navigation and
available contextual rails. A shared action must remain reachable in both
layouts: actions registered only through the mobile toolbar are not
automatically desktop controls. The current source audit found examples
tracked in Milestones. Do not infer deployed behavior from the local checkout;
record the deployed build identity when it can be matched.

Home/Discover, Community, and Library category navigation use the shared
`SectionTabs` and `SectionTab` components. Keep their docked rails on the same
content edges and opening rhythm: 14px below the mobile toolbar and 18px after
the canonical desktop page header. Start the first content section 24px below
the rail on mobile and `var(--os-section-gap)` below it on desktop; keep Home,
Community, and Library aligned. Do not register or render a Discover tab rail
while its authentication or catalog request is loading, or after that request
fails; show the loading/error state until the content is ready.

On mobile web, `MobileToolbar` owns the current page title and top-level
leading/trailing actions. `HubHero` registers its title with that shared
toolbar and its duplicate page heading is hidden on mobile; route actions that
belong in the toolbar must use the toolbar's existing action slots. Content
begins below the toolbar, with section tabs in their own shared row when the
route has tabs. Notifications uses its filter control in the toolbar. Studio
uses the toolbar's plus menu and has no mobile description block or divider;
Messages exposes its new-message action in the toolbar. Discover's catalog
filter uses the same toolbar action/event pattern; its category rail remains an
in-page `SectionTabs` row and does not own the filter popover. Do not show an empty
trailing overflow control when a route has no registered actions. Keep desktop
page headers and their actions in the page content area.

## Native iOS client

The native app is Swift 6/SwiftUI for iOS 18+, bundle identifier
`com.fortyfour.os44`. It uses the existing Supabase platform through typed
repositories and services, namespaced Keychain session storage, offline test
doubles, native navigation, system materials, Dynamic Type, VoiceOver, safe
areas, reduced motion, and native controls.

The accepted native feature boundary includes Home/Discover and public Item
details, Library, Radio’s single foreground player, Community reads and
user-scoped actions, read-only Search, Account, public/owner profiles,
Messages, Notifications, and approved settings/support flows. Protected
content, owner writes, commerce, Team, Studio, and advanced media behavior
remain subject to the gates in `44OS_MILESTONES.md`.

The current iPhone navigation has Home, Community, Radio, Library, and Account
as its five primary destinations. Discover keeps Search on the left and opens
Calendar from the right side of its toolbar; Community does not own that
Calendar entry. Search scopes include All Results, Items, Members, Posts, and
Help. The Community composer creates General posts without offering a new-post
tag picker; historical Update, Question, Showcase, Collaboration, and
Assistance intents remain readable and filterable for existing content. Item
references and member mentions remain separate composer controls. Settings
offers account deletion behind a confirmation step.
These native controls preserve the product semantics while using native
presentation.

Artwork carries identity. Every native surface must preserve the intended
ratio, crop, loading state, contrast treatment, and accessibility label. Native
implementation should use shared design-system roles rather than screen-local
literals. It should follow the same semantics as the web client while using
Apple-native layout and interaction conventions instead of pixel-copying the
web.

### Native profile data contract

Account → Profile uses `AccountProfileView` to load owner identity and editable
profile data, then presents the shared `PublicProfileView`. That view loads
published items, authored posts, links, videos, events, and follow state through
`SupabasePublicProfileRepository`. Its initial empty post array is replaced by
the asynchronous result; it does not disable the Posts tab. Authored posts are
queried by profile ID with published/visible constraints and a limit of 60.
Owner editing uses the owner profile repository; other-member profiles expose
following and messaging when their identity/session requirements are met.

Source references in the iOS repository: `AccountDestinationHost.swift:35`,
`Features/Profile/AccountProfileView.swift:70`,
`Features/Profile/PublicProfileView.swift:383`,
`Features/Profile/PublicProfileRepository.swift:35`, and
`Features/Community/CommunityRepository.swift:178` (all under `44OS/`, with
`AccountDestinationHost.swift` under `Features/Account/`). Code presence proves
this implementation path; it does not establish deployed-binary identity or
successful network behavior in every state.

### Native interaction contracts traced in source

The following describes the current native source, not acceptance of every
network operation. Paths are relative to `/Users/miro/Developer/44OS-iOS/44OS`.
Milestones tracks incomplete actions and the pending browser comparisons.

| Surface | Implemented behavior and boundary | Source |
| --- | --- | --- |
| Discover | Landing content uses `get_home_landing_v1`; catalog categories use `browse_catalog_v1` with query, sort, type, tag, creator and cursor; Videos use the separate `browse_videos_v1` feed. Controls lead to Items, creator profiles and videos. | `Features/Home/HomeRepository.swift:92`; `HomeView.swift:463` |
| Item detail | Public music and sample previews use the shared player. Item and track sharing, Library relationship actions, creator/related-content navigation and Community mentions are distinct actions. Beat licenses have information and free-claim or paid-cart paths; free claims do not require the external-checkout storefront gate. | `Features/Item/ItemDetailView.swift:88`, `:455`, `:737` |
| Library relationships | Removing a free saved relationship differs from hiding an acquired entry; hiding does not revoke purchase history or entitlement. Public preview playback and protected authorization are separate. Books resolve an authorized reading URL or an available preview before opening the native reader. | `Features/Library/LibraryItemDetailView.swift:187`, `:225`; `LibraryRepository.swift` |
| Playlists | Owner-scoped create, rename, delete, track selection/removal/reorder and artwork upload are implemented. Create initially asks for a title; artwork belongs to later editing. Normal track rows play valid public audio. Editing is not a single transaction: artwork and track additions can persist before Done; Done saves ordered tracks and title separately. | `Features/Library/LibraryView.swift`; `PlaylistDetailView.swift`; `LibraryRepository.swift:563` |
| Radio and player | Radio's displayed synchronized track supplies Add to Playlist even while playback is stopped. The toolbar has an icon-only Add to Playlist control at left and a standalone Share control at right. Disable Add to Playlist while signed out or when no synchronized track is available. Radio is one synchronized stream: seeking, queue navigation and shuffle are not its controls. On-demand tracks use the shared queue, seek, skip, shuffle and retry controls. On mobile web, expanded Now Playing and Queue fill the viewport and cover app navigation; Now Playing uses a blurred current-artwork backdrop, solid white Play, floating Previous/Next icons (triangle plus end bar), and iOS-matched artwork and title/artist sizing, while Queue retains Paper. Shuffle and Queue use matching inactive icon color and accent-only selected states. Playback accepts public HTTPS sources in the current implementation. | `Features/Radio/RadioView.swift`; `src/app/radio/page.tsx`; `src/components/Topbar.tsx`; `src/components/MusicPlayer.tsx`; `src/app/globals.css`; `Playback/PlayerStore.swift:534`; `Playback/PlaybackPresentationView.swift:255` |
| Community | New posts are General by default; the composer no longer offers a post-intent/tag picker. Historical Update, Question, Showcase, Collaboration, and Assistance intents remain readable and filterable. The composer has one image attachment, one formal Item reference, and separate inline member mentions. A composer opened for a particular release locks its reference, submits General and omits photo attachment. Owner edits/deletes, likes, threaded replies and post reports invoke repositories. The native thread reply menu exposes share/copy and owner edit/delete; it has no report-reply action. | `Features/Community/CommunityView.swift`; `CommunityRepository.swift:324`, `:474`, `:625`; `src/app/community/page.tsx`; `src/app/community/new/page.tsx` |
| Search | Debounced public search combines published Items, published profiles, visible Community posts and bundled help articles; scopes filter those results. Invalid/short, loading, failure, empty and scope-empty states differ. Account-scoped recent-result cache fallback is labelled in the UI. | `Features/Search/SearchRepository.swift:12`, `:187`; `SearchView.swift:81`, `:153` |
| Messages | Inbox/thread pagination, recipient lookup, direct-conversation creation, text sending, read marking and per-member archive are implemented. Text is bounded to 4,000 characters. Drafts are scoped to account/conversation. Archiving updates membership, not the other member's messages. Opening a thread can write its read timestamp. | `Features/Messages/MessageRepository.swift`; `MessageStore.swift:395`; `MessageView.swift` |
| Notifications | Activity history and seller notices have filters and destination routes. Read state is persisted separately. Device alert preferences are stored per account on the device and do not remove in-app history. Merely entering a read-marking route is not a mutation-free runtime check. | `Features/Notifications/NotificationRepository.swift`; `NotificationStore.swift:95`; `NotificationPreferences.swift:65` |
| Push and device alerts | iOS requests APNs permission on launch (except UI-test mode), registers the device token with the authenticated first-party device endpoint, and routes a tapped push to the Notifications page. Per-kind preferences suppress optional alert presentation; in-app activity remains. Token/network delivery and provider success still require runtime verification. | `_4OSApp.swift:70-174`; `App/AppShellView.swift:245-264`; `Platform/FirstPartyAPIClient.swift:359` |
| Achievements | Account shows a sortable summary across acquired releases, supports hiding an achievement while retaining Library history, and links into per-Item achievement details. Studio editors can configure supported music achievements; server RPCs evaluate playback/follow triggers. | `Features/Account/AccountAchievementsView.swift`; `AccountAchievementReleaseView.swift`; `Features/Studio/StudioAchievements.swift`; `Playback/PlayerStore.swift` |
| Calendar and events | Month and list presentations combine `calendar_feed` results with catalog release dates. Events have creator navigation, sharing, Community references, an EventKit editor, and format-dependent online/Maps/info actions. Calendar permission denial has an alert; the user confirms saving in the system editor. | `Features/Calendar/CalendarStore.swift:57`, `:125`; `EventDetailView.swift:176`, `:323`; `AddToCalendarSheet.swift` |
| Reader and sample browser | PDFKit presents book pages; progress and bookmarks use the progress repository. Bookmark failures are shown. Sample browsing filters files, plays available public previews, resumes recorded positions and saves progress. This sample browser does not itself download protected packages. | `Features/Library/LibraryExperienceViews.swift:4`, `:102`, `:153`, `:354` |
| Studio | Approved creators enter the live catalog. The create menu opens the shared release editor for music, books, beats and samples, and separate live video/event editors. Save coordinates owner-scoped data, uploads, related content and publication/review RPCs; archive preserves existing access/history. The reachable Studio screen shows sales summary cards only when sales exist; those cards open the sales ledger. `StudioToolView` has no construction call site, so its earnings, payout-history, creator-setup and legacy Events/Updates/Radio branches are unreachable from current navigation. | `Features/Studio/CreatorStudioView.swift:131`, `:179`, `:391`, `:427`, `:1849`, `:2712`; `Features/Studio/StudioSupportingViews.swift:342`, `:461`; `StudioLiveItemEditorView.swift:706`, `:2129`; `StudioRepository.swift` |
| Creator audio uploads | Approved creators may upload supported audio extensions and MIME types through resumable transfers, up to 500 MiB per track. Uploads stay authenticated and owner-scoped. | `src/lib/uploads.ts`; `src/lib/audioUploads.ts`; `src/lib/server/audio.ts`; `44OS/Features/Studio/StudioResumableUpload.swift` |
| Cart and Orders | Native checkout permits digital lines only, checks the StoreKit storefront and server checkout availability, requires terms, opens external HTTPS checkout after confirmation, and polls server status on return. An attempted checkout is not payment confirmation. Orders are a bearer-authenticated paginated first-party response; a paid order's Download button opens the live web Orders page. | `Features/Cart/CheckoutStore.swift:74`, `:99`, `:141`; `CartCheckoutSection.swift`; `Features/Account/OrdersRepository.swift:141`; `OrdersView.swift:164` |
| Support/legal | Bundled searchable help articles provide native destination links and article sharing; contacting Support opens email composition. Terms, privacy and copyright open their canonical live pages in a Safari view. | `Features/Utilities/MemberUtilityViews.swift:5`, `:151`, `:216` |

### Playlist catalog selection contract

Each account has one system Favorites playlist, identified by
`playlists.system_key = 'favorites'`. The database creates it for new accounts
and backfills existing accounts without converting personal playlists.
Favorites is pinned first in Library and excluded from the Add to Playlist picker. Its name,
artwork and existence are protected from member changes. Members can add and
remove tracks, and the detail menu offers Share only. Other playlists remain
editable. The first action in release track menus is Favorite or Unfavorite,
reflecting membership in this playlist. The remaining actions are Add to Queue
and Add to Playlist. Album sharing remains available in the album menu.
Favorites displays tracks by
most recently added first. Favorites is independent of the older Saved Tracks collection.

The Add Track picker opens from its parent playlist with a close X at the left
of the toolbar and a check action at the right; either returns to the playlist
detail. It has no duplicate body-level Done control. A full-content-width
search field appears below the toolbar. The picker loads no catalog rows until
the member enters a non-empty query. It searches the published
catalog through `browse_all_tracks_v1`, using its versioned page and cursor
response. Matching tracks show an Add control and access status. The
`has_access` value reports the member's `library_access` entitlement; it does
not control whether a published track can be added to a playlist. Adding a
track does not grant Library or download access. The server checks that newly
added tracks are published and that the target playlist belongs to the caller.
An ordered playlist save may retain a track already in that playlist after its
catalog Item is archived, so reordering or removing that track remains
possible. This contract does not change playlist playback authorization or the
current public HTTPS playback-source behavior. On Radio, Add to Playlist
targets the synchronized track currently shown, regardless of whether an
on-demand track is active. The icon-only toolbar control sits on the left and
opens the existing playlist picker; standalone Share sits on the right. Both
platforms disable Add to Playlist while signed out or when no synchronized
track exists. Web uses its shared toolbar and playlist picker; iOS uses native
toolbar controls and its existing Add to Playlist sheet.

The web Add to Playlist picker uses a full-screen paper surface and shared
`Ui44ListRow` treatment: a close control and centered title, a Create New
Playlist row using the Library plus artwork, a Your Playlists heading, and a
grouped list of playlist artwork, single-line titles, and track counts.
Selecting a playlist adds the selected track or release and closes the picker.
Creating a playlist asks for its name in a second dialog, adds the selected
track or release to the new playlist, and closes the picker on success. A
failed add keeps the relevant dialog open and reports the error so the member
can retry. Platform-appropriate controls may differ while preserving this
structure and behavior.

### Music Library and saved-track contract

Mobile web Library search filters the member's collection as they type, using
the shared search overlay and catalog cards grouped by experience. Home search
retains suggestions and orders submitted results as Creators, Music, Videos,
Books, Assets, Games, Merch, Posts, and Help, omitting empty sections.

Home New Releases represents each creator's most recently uploaded published
music release. Creator identity uses author ID, then profile ID, then normalized
creator name. The featured creator is included. Music catalog pagination must
not impose an eight-card or first-page-only creator limit.

Web Radio uses the same bounded station snapshot and versioned full-rotation
RPCs as iOS. Snapshot playback remains usable while the full rotation loads.
Stored positive durations determine eligibility. Browser audio metadata probes
are outside the startup path.

Both Radio clients follow the server station clock using the playlist-entry
identity, including when a track occurs more than once. They estimate the
snapshot time at the request midpoint, check active playback every two seconds,
and refresh the station every 30 seconds. Playback rejoins the live position
after a stop or interruption when resumed. Synchronization is best effort
because network buffering, device clocks and platform audio policies vary.
The Radio artwork toggles Play/Stop on both platforms. Track titles link to
the release and artists link to their profiles where available.

The web Library separates Music and Playlists into top-level categories while
preserving existing Books, Games, and Assets behavior. On the hosted schema,
Music artwork cards and release actions use the established whole-release
`library_entries` relationship, as iOS does. The public catalog detail shows
all published tracks. Release-level Add to Library and Remove from Library use
the existing save and remove operations; individual track saving is not exposed.
Library search and legacy release links remain usable without the saved-track
schema. Saving or streaming playable music does not itself grant paid download
access.

While both Library representations coexist, Music and Library search include
visible whole-release entries alongside albums represented by saved tracks.
Each album appears once. A visible whole-release entry supplies the full-release
detail route when both representations exist. Availability of saved-track data
must not hide whole-release relationships.

An additive, locally verified saved-track contract is prepared in
`supabase/migrations/20261116130000_saved_music_library.sql`. Once the schema
and paired clients are activated, owner-scoped track relationships support
partial releases in Music, saved-track-only Library detail, and whole-release
save/remove. The migration backfills existing visible whole-release entries
without removing their `library_entries` or purchase entitlements. Release
playlist insertion in release order and duplicate skipping also depend on that
schema. Release queue insertion is client-side and keeps playable tracks in
order immediately after the current track, or starts the release when no
queue is active. The hosted-config local server has not been migrated or
deployed as part of this slice.

Source inspection does not establish delivery of APNs, successful writes,
payment fulfillment, or accessibility usability on a physical device. Those
require the acceptance evidence listed in Milestones.

## Identity, roles, and access

### Authentication welcome screen

The email-entry welcome screen on mobile web and iOS uses a centered Brand44
logo above the title. The web SVG is an exact copy of the native asset at
`public/brand/brand-44.svg`; its template silhouette follows the current text
color. Both implementations use a 92 × 68 frame with aspect-fit artwork and a
12px/pt gap to the title. The pending iOS code retains this welcome logo; its
simulator installation is deferred until the owner requests an update.

The welcome title is
`Welcome to 44OS`, the description `Enter your email to continue.`, an Email placeholder
inside the email field, and the Continue action. There is no separate visible
Email field title; the input retains an accessible name.
The standard heading is bold 28 CSS px on mobile web and native SwiftUI title
(28 pt at default text size), retaining native Dynamic Type. The description is
17 CSS px on web and SwiftUI Body on iOS, using the app system font and secondary
text color; web uses a 1.25 line-height to approximate native leading. Center the
content within the available viewport, excluding safe areas and persistent navigation.
Long content or keyboard presentation must remain scrollable. Login/signup
steps have separate review checkpoints in Milestones.

For a known account, the password step retains Brand44 above `Welcome back`,
uses the native large-title/body scale, and presents the discovered email in an
read-only Email field followed by a Password-placeholder input. A back arrow
returns to email entry so a changed address goes through account discovery
again. The primary action is `Sign in`; `Forgot password?` is a centered
text-style action that requests a reset for the discovered email. Recovery
feedback uses the same plain, centered body text on both platforms:
`Check your inbox for a reset link.` Do not place the message in a panel.
Its mobile web appearance follows
SwiftUI's 15pt semibold subheadline with no button fill or border. Web does not
offer the separate email login-link action. Changing an address requires
returning to email entry, where account discovery routes registered addresses
to sign-in and unregistered addresses to signup.

The signup form is aligned between mobile web and iOS: `Create your account`,
editable Email, Name, Username, Password, and Country fields; the country is
chosen from the shared supported-country set; age confirmation is 18+; Terms of
Service acceptance is required; and Creator profile setup is a switch directly
below Country labeled `Set up a Creator profile`, without a description. Match
the label to Studio section-heading typography (22 pt/px, bold) on each client.
The age and Terms checkbox labels use regular text; style only `Terms of Service`
bold in the user's accent color without an underline. Keep the visible gap
between these rows consistent across mobile web and iOS. Preserve iOS's 44 pt
checkbox touch targets and do not add extra vertical stack spacing between the
two rows. Keep 24 pt/px between the Terms row and Create account.
Keep persistent field labels visible on both clients, with native field
surfaces on iOS and the web field components on mobile web. Clear password-reset
feedback when leaving the sign-in step; it must
not appear on signup or other auth steps. Enable Create account only when email,
name, username, password, country, age confirmation, and Terms acceptance are
valid.

### Web text action buttons

`OS44Button` is the shared text action for buttons and links; `Ui44Button`
delegates to it. Legacy text-action selectors consume the same canonical CSS
recipe while call sites migrate. Shared tokens set 50px height, 14px corner
radius, 16px horizontal padding, 17px semibold text/22px line height, no visible
normal border, and no broad drop shadow. This uses the iOS welcome button as
the visual reference, not native Studio's separate capsule style. Dark theme
uses white fill/dark text; light theme uses black fill/light text. Preserve
disabled, pressed, focus, reduced-motion, and destructive semantics. Symbol
controls retain their own geometry. The recipe lives in
`src/styles/44-ui/canonical-system.css` and applies at all web widths.

The authenticated owner profile opens the same public-profile content view
with owner edit controls. Its Posts content can be empty while the view loads;
only a successful empty repository response means there are no authored posts.
The native route and repository populate the Posts tab, and the owner confirms
seeing posts. The cause of the earlier visual “no posts” observation is unknown;
it is not a confirmed missing-posts finding.

Public preview playback, protected Library access, account writes and commerce
have separate authorization rules. Public preview playback uses public HTTPS
media; protected downloads and readers require an authorized resolver or an
explicit unavailable state. External checkout and free beat-license claims are
separate: native external checkout is storefront-gated, while a zero-price
license can be claimed directly. Web and native use shared platform contracts
but do not expose identical controls and state semantics in every area; current
confirmed differences and acceptance needs are in Milestones.

Supabase Auth owns sessions, confirmation, recovery, refresh, logout, and
revoked-session behavior. Profiles own display identity and role state. Member,
Creator, and Admin are profile roles. Team is an additional audited permission,
not a fourth role. Admins inherit Team access; explicitly granted Members or
Creators may also receive Team access.

New-account forms on web and iOS 1.1 use a required, initially unchecked Terms
agreement. Web signup opens the versioned Terms with the Privacy Policy in a
clearly labeled section on the same page. The dedicated Privacy Policy URL
remains available, including from iOS. Signup uses a versioned document
from the platform API, and revision conflicts require a new affirmative choice.
The server issues one short-lived, email-bound ticket for the accepted version.
Auth account creation consumes the ticket and records the acceptance receipt in
the same transaction. Rollout compatibility lets older clients create accounts
without generating a receipt. Once compatibility is retired, all newly created
Auth accounts require a valid ticket. Existing sessions are independent of the
signup agreement.

Admin access exposes administration and Team resources. Team resources include
the Handbook and approved Brand Kit. Authorization is checked server-side and
must not be inferred from client state or hidden UI alone.

In the audited builds, the web Account surface exposes the role-gated Admin
workspace and its Team resources. The current iOS Account destination list does
not expose Admin or Team; a small native Admin helper exists in source but does
not provide the web administration workspace. This is an open scope/parity
decision tracked in Milestones. Web and native Settings expose account deletion
behind a confirmation. The web flow requires the member to type `DELETE` and
calls `/api/native/v1/account/delete`. The server hard-deletes an account when
no restrictive history remains; otherwise it anonymizes display identity,
records `deletion_requested_at`, and disables further sign-in. The response
distinguishes `deleted` from `deletion_scheduled`.

The web Account navigation is one shared list surface. Its identity avatar
begins directly below the mobile toolbar. Rows use 16px padding on all sides
and a 16px icon-to-copy gap. Log Out is the final row in that surface, uses an
exit/door icon, and retains the shared trailing chevron grammar; it is not
rendered as a separate standalone button.

Established navigable list rows use the shared web row primitives in
`src/components/ui44/Rows.tsx`: `Ui44RowChevron` is a neutral 26px SVG trailing
affordance and `Ui44RowCopy` is the common copy slot. Account, Studio, Admin,
Inbox, and Notifications may vary their leading content and typography, but
their row rhythm and chevron treatment remain shared. Community attachment
cards and calendar/book paging controls are separate component families. Shared
web list-row separators use the dedicated `--44ui-row-divider` hairline at 7%
opacity in both themes; the 14% panel border remains reserved for enclosing
surfaces.

Web Inbox summaries are paged at 40 conversations and thread history at 50
messages per request (bounded to 100). Read timestamps and archive state belong
to each `conversation_members` row: a member can update only their own state,
and archiving hides that conversation only from that member without removing
the other member's messages. Direct-message bodies are limited to 4,000
characters and sending requires conversation membership.

Notification seen/hidden IDs are persisted in `user_notification_state`, keyed
by account and protected by owner-scoped row-level security. Read state is
available across signed-in sessions; opening notification history does not
itself mark notifications read. Device push preferences remain separate from
in-app history.
Direct messages appear in Inbox and may generate device alerts, but do not
appear in notification history, filters or unread counts. Visible notification
queries omit internal evaluation events and check linked post and reply
availability against canonical Community records. Clients retain historical
events with unknown source IDs for review. Dismissing a notification hides
it for that account while preserving the underlying activity. Deleting a
post or reply removes its associated social notifications.
Social notification identity follows the source reply, message or mention.
An achievement notification is identified by its achievement ID.
Likes use the post, actor and event timestamp so a later re-like remains
distinct. Legacy events without a reliable source identity require review
before removal. The pending deduplication migration enforces these identities
before push delivery is queued.
Social notifications must not retain or display activity from deleted accounts.
The pending deleted-actor migration removes identifiable sender events on
account deletion and rejects new ones for unavailable profiles.

## Data, migrations, and providers

Supabase is the source of truth for application data, RLS, RPCs, storage,
Auth, and database history. Every production schema change is a reviewed,
timestamped forward migration in `supabase/migrations/`. Applied migrations
are immutable: never edit, delete, rename, or squash them. A new migration is
required for every later change.

The repository’s migration directory is therefore intentionally long. It is
not disposable project-planning material. Local backups, Supabase temporary
files, imported media, build output, and design references remain ignored and
must not be committed.

Hosted Supabase Auth mail and Resend provide application email. Notification
fan-out uses the durable outbox and tracked admin recipients. Payments use
Stripe only through server-authoritative flows. Printful remains a provider,
not the platform’s order history. Printful is inventory and fulfillment authority:
the platform reconciles the complete paginated Sync catalog, creates draft
orders with `confirm=false`, and the owner alone confirms manufacturing inside Printful.
Wise payout execution remains disabled until its explicit gates are accepted.

## Release and verification rules

Before a platform release, run the relevant lint, strict typecheck, production
build, contract tests, security/observability checks, smoke tests, and
`git diff --check`. Before an iOS release, run Swift syntax checks, unit tests,
focused UI tests, simulator acceptance, and the required physical-device pass.

Keep web and iOS work paired by the same issue or milestone when a shared
product contract changes. Review each repository’s change independently, then
record the paired commits and evidence in Milestones. A pull request or
green check is not an approval to ship. Do not deploy platform changes, submit
to Apple, merge release branches, or change production data without an
explicit owner release decision. Record the exact commit, build, environment,
and acceptance evidence in Milestones.

The owner performs all production build pushes from their terminal.
Agents prepare and verify changes and provide release instructions when
requested. Agents must not push builds to production.

## Engineering workflow

1. Describe the user outcome and acceptance criteria; inspect both repositories
   and preserve unrelated local changes.
2. Record the task, platform, status, and next action in Milestones. Use paired
   work such as `codex/<milestone>-platform` and
   `codex/<milestone>-ios` for shared behavior.
3. Implement in the owning repository, review the diff, and run relevant checks.
   Keep server policy and schema in the platform repository, native presentation
   and Apple artifacts in the iOS repository.
4. Record verification against the actual revision/build and environment.
   Check off tasks only when acceptance evidence supports completion.
5. Update lasting accepted contracts in System and significant completed work
   in Change Log. Keep open follow-ups and supporting research in Milestones.
6. Record release approvals and exact deployed/submitted artifacts separately
   from implementation and review. Existing release gates remain subject to
   owner decisions and the upcoming milestone review.

For iOS changes, use `bash scripts/swift_syntax_check.sh`, `44OS-Unit`,
focused `44OS-UI`, and physical-device acceptance for the release candidate.
For web changes, use relevant lint, strict typecheck, build, affected contracts,
and browser/accessibility checks. Documentation-only work needs link/reference
checks, affected documentation-reading checks, and `git diff --check`.

## Maintenance rules

- Read this document before changing product architecture or cross-client
  behavior, then read Milestones for current work.
- Update stable behavior here only after it is accepted and verified.
- Put unfinished work, priorities, owners, evidence, and gates in
  `Other/44OS_MILESTONES.md`.
- Preserve unrelated working-tree changes and local configuration.
- Do not create new plan, audit, transition, setup, or handoff documents.

- Add a dated entry to `Other/44OS_CHANGE_LOG.md` whenever a significant
  product/platform change is completed. Include affected platforms, source/build,
  verification evidence, and known release status.
- Keep tasks above research in Milestones. Preserve historical dates and
  verification limits, and mark superseded findings after owner review.
- Do not backfill completion or release evidence when consolidating documents.
