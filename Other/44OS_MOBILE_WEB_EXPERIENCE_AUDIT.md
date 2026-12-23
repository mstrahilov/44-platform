# 44OS Mobile Web Experience Audit

Working reference for a later, separately approved iOS comparison. This audit
documents the current web worktree. No native implementation is included.

## Scope and evidence

- Source baseline: `1edef8a245921f4dbf87fbc7e62416645ceb2812`, plus the local
  documentation changes present at the start of this audit, 2026-12-30.
- Native baseline: `dda73933903e3322b4f0797f9223b9cb561f0767` with existing
  local changes. Native values remain to be audited.
- Measurements are CSS pixels unless noted. **Source** means confirmed in
  source, **Browser** means measured in a named running build and viewport.
  Browser access, role, data, theme, and unresolved overrides are recorded
  separately. A route file alone does not establish a visible entry point.
- Source roots are relative to this repository. Inspect the linked component
  and its final CSS cascade before translating values to SwiftUI points.
- Existing [design values](44OS_MOBILE_DESIGN_VALUES.md) are a reference
  snapshot. [System](44OS_SYSTEM.md) owns durable contracts and
  [Milestones](44OS_MILESTONES.md) owns release decisions.

## Coverage and contents

The checked boxes indicate source inventory coverage and recorded verification
limits. They do not indicate visual or native acceptance. Browser evidence
and outstanding checks are listed in the completeness review. Dynamic paths represent
one screen per resource, with variations documented in that screen's section.

- [Shared components](#shared-components)
- [x] [Home and Discover](#home-and-discover) — Featured, Music, Videos, Books, Assets, Games, Events and other available shelves
- [x] [Store item pages](#store-item-pages) — Music, track playback, video, book, asset, beat, game and merch
- [x] [Library](#library) — Collection, search, filters, item variants, playlists and add-track picker
- [x] [Radio](#radio)
- [x] [Community](#community) — Feed, composer, edit, post, reply, nested reply, mentions and filters
- [x] [Account and profiles](#account-and-profiles) — Account, settings, profile, edit, achievements, notifications, inbox, conversation and orders
- [x] [Studio](#studio) — Overview; separate add and edit sections for music, video, book, asset, game, event, beat and other editors
- [x] [Admin](#admin) — Overview, users, releases, social media, fulfillment, payments, email, errors, support and featured release
- [x] [Other surfaces](#other-surfaces) — Search, calendar, event, commerce, reader, support, authentication, legal and team
- [x] [Completeness review](#completeness-review) — Remaining visual checks and access limits recorded

### Navigation inventory

Mobile access here means an entry in the mobile UI or a link reached through
an eligible item. Conditional entries require the relevant data or role.
Source-only routes without a confirmed mobile entry are listed separately
in their sections. Desktop registry entries alone do not establish access.

| Area | Pages and variations | Mobile access |
| --- | --- | --- |
| Home | [Featured and categories](#home-and-discover), [search](#global-search) | Public, catalog and search results |
| Store | [Music and track](#music-release), [video](#video-item), [book](#book), [asset](#asset--sample-pack--beat), [game](#game), [merch](#merch) | Card and shared links, conditional purchase or launch |
| Library | [Collection](#collection), [search](#library-search), [item variants](#library-item-and-saved-music), [playlists](#playlist-detail-and-editing), [add track](#add-track-and-add-to-playlist) | Signed-in, saved items and playlist actions |
| Radio | [Hero and playback](#radio) | Public, availability depends on playlist |
| Community | [Feed](#feed-and-filters), [new](#new-post), [edit](#edit-post), [thread and replies](#post-detail-and-nested-replies) | Public reading, signed-in participation, author editing |
| Account | [Account](#account-home), [settings](#settings), [profile](#public-and-own-profile), [edit](#edit-profile), [notifications](#notifications), [inbox](#inbox-and-conversation), [orders](#orders) | Signed-in, commerce conditions for orders |
| Studio | [Overview and editors](#studio), [creator tools](#creator-setup) | Creator or administrator, approval and feature gates |
| Admin | [Overview and destinations](#admin) | Administrator, individual controls depend on authorization |
| Additional | [Search](#global-search), [calendar](#calendar), [event](#event-detail), [reader](#book-reader), [launch](#interactive-launch), [commerce](#cart), [support](#support), [auth](#login), [legal](#legal) | Linked or conditional as described per page |

## Shared components

| Reference | Source and behavior |
| --- | --- |
| Toolbar | [Topbar](../src/components/Topbar.tsx), [registry](../src/lib/osApps.ts), [MobileToolbar](../src/components/MobileToolbar.tsx). Route and page overrides determine actions. Mobile content band 60, 44 controls, 8 above/below, 16 horizontal rail; safe area is additional. Circular symbol buttons. Home, Community and Library hub toolbar is sticky and gains the shell background on scroll. Item toolbars allow artwork-derived ambient background through at the top. |
| Layout and materials | [Canonical CSS](../src/styles/44-ui/canonical-system.css), [global overrides](../src/app/globals.css). Typical rail 16, section gap 32, text stack 4, panel inset 16. Glass is flat, 1px neutral 14% border, dark fill white 7%. Paper is opaque with raised shadow 0 18px 48px black 16%. Row hairline 1px neutral 7%. Check route overrides. |
| Typography | Canonical mobile page title 28/34, section 22/28, subsection 20/24, headline 17/22, body 17/24, callout 16/21, subheadline 15/20, meta 13/18, caption 12/16 (size/line height). System font stack and weight depend on role. Individual controls can override these values. |
| Artwork | Floating radius 18, community attachment 18, direct panel and nested panel artwork 8. Filled artwork generally borderless. Avatar circles use square framing, top-centered for legacy portraits. See [PublicArtwork](../src/components/PublicArtwork.tsx) and [crop](../src/components/ProfileImageCropDialog.tsx). |
| Rows | [Rows](../src/components/ui44/Rows.tsx), [spacing](../src/components/ui44/Spacing.tsx). Navigable rows use 26px chevron, 16px inset; connected rows use 1px hairlines. |
| Menus | [PaperMenu](../src/components/PaperMenu.tsx), [FilterPopover](../src/components/FilterPopover.tsx), [StoreFilterSelect](../src/components/StoreFilterSelect.tsx). Paper panel radius 16. Simple menu text uses 8px outer highlight inset and 8px text inset. Filter uses field icons, labels, carets and custom option panels; selected option has a check. Width adapts to selected text. Context actions vary by target and permission. |
| Catalog card | [StoreApp](../src/components/StoreApp.tsx), [LibraryApp](../src/components/LibraryApp.tsx). Square artwork, single-line title and creator below. Card opens item; contextual actions depend on ownership and type. Mobile touch has no hover lift. |
| Studio controls | [Inputs](../src/components/ui44/Inputs.tsx), [UploadField](../src/components/UploadField.tsx), [native content fields](../src/components/StudioNativeContentFields.tsx), [collaborators](../src/components/StudioTrackCollaborators.tsx). Compact music audio and collaborator controls 52 high with 8 inset. Track title/audio/collaborator gaps 8; 16 after collaborator group. Filled names use primary text, empty prompts secondary. |
| Track list | [PlaylistTrackList](../src/components/PlaylistTrackList.tsx), [LibraryMusicRelease](../src/components/LibraryMusicRelease.tsx). Centered two-digit number rail, animated playing indicator, title and linked artist credits, trailing context menu. Long playing titles may scroll. No persistent playing paper overlay. |
| Reply and post | [Social](../src/components/Social.tsx), [thread page](../src/app/community/thread/[id]/page.tsx). Post panels radius 22; thread joins flatten adjoining corners. Nested avatars connect with a 2px hairline-colored line. Inline reply shows avatar/name, auto-growing text, transparent bordered Reply action. |

### Shared control measurements

### Mobile toolbar actions

[Topbar](../src/components/Topbar.tsx) composes
[MobileToolbar](../src/components/MobileToolbar.tsx). Page registrations can
override the default actions. Each symbol button occupies a 44px circular
target within the 60px band, with 16px side rails and 8px vertical space.
Safe-area insets are additional. The title occupies the center slot.
Item headers scroll away with the page. Hub headers stay visible and
acquire the shell surface when content scrolls behind them.

| Screen | Leading | Center | Trailing |
| --- | --- | --- | --- |
| Home | Search | Discover | Calendar |
| Discover category | Search | Discover | Filter |
| Library | Search Library | Library | Filter Library |
| Community | New Post | Community | Filter Community |
| New / Edit Post | Cancel X | New Post / Edit Post | Post / Save check |
| Thread | Back | Post | No share button |
| Radio | Play Radio / Stop Radio | Hidden | Radio options |
| Account | Notifications | Hidden | Settings |
| Notifications | Back | Notifications | Filter Notifications |
| Inbox | Back | Messages | New Message |
| Conversation | Back | Other member / Conversation | More actions |
| Profile | Back | Page title hidden or supplied by route | Profile options |
| Studio | Back | Studio | Add Studio content |
| Studio editors | Cancel or Back, according to editor | New / Edit and type | Save / publish check |
| Admin | Account back | Admin | Page-specific actions |
| Admin Users / Releases | Admin back | Users / Releases | Filter Users / Filter Releases |
| Search | Search field in toolbar | Hidden | Close |
| Playlist picker | Close | Add to Playlist / New Playlist | Plus / Create check |

Registered actions take precedence over the defaults. Confirm the
accessible label and destination for each editor before copying its toolbar
to another platform. Toolbar backgrounds and status-bar treatment vary
on immersive item and Radio routes.

### Form and control geometry

| Component | Mobile source values and states |
| --- | --- |
| Field | [Inputs](../src/components/ui44/Inputs.tsx), [canonical styles](../src/styles/44-ui/canonical-system.css). Full available width, 44px minimum height, 16px horizontal padding, 12px radius, 1px border. Text 16/21 weight 400, tracking 0. Label 15/20 weight 600. |
| Field material | Dark fill white 8%, border white 14%, focused fill white 16% and border white 18%. Light fill black 4%, border black 14%, focused fill black 12% and border black 18%. No shadow. Placeholder uses secondary color. Bare search removes the border and padding. |
| Multiline | Same field material with 16px padding and 132px minimum height in the canonical control. Route-specific textarea sizing may override it. Resize behavior depends on the control. |
| Select | Same field with a caret and native select semantics. Disabled options depend on feature gates. [Studio date](../src/components/StudioDateInput.tsx) uses a read-only text field with a calendar dialog, month navigation and date selection. |
| Compact Studio field | [StudioTrackField](../src/components/StudioTrackField.tsx) and [CSS](../src/components/StudioTrackField.module.css). Minimum height 52, 8px padding, 14px radius, 1px border, 9% ink fill. Leading and remove slots 34 × 34, icon 20 × 20, text 16/21 weight 400 or 600 filled, gap 12. Avatar is 34px circular. Remove is a transparent X. |
| Upload | [UploadField](../src/components/UploadField.tsx) provides file selection, preview, progress, replacement and removal. Artwork uses the floating artwork surface. Private delivery uploads require an authorized session. |
| Date-time | [StudioDateInput](../src/components/StudioDateInput.tsx) also exports the date-time control. Event fields use a date and time picker in the event timezone. |
| Rights | [StudioRightsPanel](../src/components/StudioRightsPanel.tsx) presents the required ownership or permission checkbox. |
| Release selection | [StudioRelatedItemsField](../src/components/StudioRelatedItemsField.tsx) and [StudioReleasePicker](../src/components/StudioReleasePicker.tsx) open a searchable selection surface. Selected releases can be removed. |

### Context menus and actions

The same paper menu presentation is used across these surfaces. Actions
depend on ownership, authentication and playable media. The browser's native
context menu can also be triggered by pointer context actions on some cards.

| Target | Visible actions in source |
| --- | --- |
| Store release | Add to Library or Remove from Library, Add to Playlist, Add to Queue, Share. Playlist and queue require music. |
| Store track | Add to Playlist, Add to Queue, Share. The alternate context action list includes Play, Play Next, View Creator and Share Link. |
| Library music release | Add to Queue, Share, Open Public Album, Remove from Library. |
| Library card pointer context | Open item, View Creator, Pin to Sidebar, Pin Creator to Sidebar, Remove From Library. Mobile availability of pointer-only actions needs verification. |
| Playlist | Share, Edit Playlist, Delete Playlist with confirmation. Track menu offers Add to Playlist, Add to Queue and Share. |
| Profile | Own profile has Edit Profile and Share. Other profile has Follow or Unfollow, Message and Share. |
| Post or reply | Share, then Edit and Delete when authorized. Author menu actions depend on the viewer. |
| Radio | Add to Playlist and Share. Leading control starts or stops radio. |

Sources include [Store item](../src/app/store/item/%5Bidentifier%5D/page.tsx),
[Library](../src/components/LibraryApp.tsx),
[saved release](../src/components/LibraryMusicRelease.tsx),
[playlist](../src/components/PlaylistApp.tsx),
[profile](../src/components/PublicProfileApp.tsx) and
[social](../src/components/Social.tsx). Sharing uses the platform share
sheet when supported and clipboard fallback where implemented.

## Home and Discover

### Home / Featured

Owner decision, 2026-12-22 — Home Books, Assets and Games show the item type
under the title, matching iOS. Music continues to show the creator. The local
browser exposed Artbook, Sample Pack and Interactive Experience in these
shelves. The iOS video shelf uses one full-width preview per scroll page.

Route `/`, public. Mobile Home hides the category rail and opens dedicated
`/music`, `/videos` and `/assets` browse pages from the shelf arrows. Desktop
retains the Discover rail. `/store` redirects here.
The source is [StoreApp](../src/components/StoreApp.tsx) and
[root page](../src/app/page.tsx). Mobile toolbar shows Search, Discover and
Calendar when available. Search opens the global search overlay. Calendar
opens its route. The dock shows Home, Community, Radio and Account when signed
out, with Library added for signed-in users.

The featured release is a square artwork card with its title and artist
left-aligned over the lower-left artwork, inset 16px from the left and bottom.
The entire card opens the release. Next come Browse Music on mobile (New
Releases on desktop), Browse Videos, Browse Assets and Browse Creators on mobile
when data exists. The Browse Creators arrow opens the circular creator grid at
`/creators`, ordered by join date, newest first, with profiles that have an
avatar. Desktop retains its earlier shelf order. Browse Music selects a latest release per creator and excludes the featured
release. The creator carousel links to the creator profile and preferred tab.
The mobile browse arrows navigate to dedicated pages. Video play buttons
open the video experience. Shelf grids scroll horizontally with proximity snap.
Loading, catalog error, empty results and latest-release retry are separate
states. A missing shelf is omitted.

| Element | Source / measured mobile value |
| --- | --- |
| Toolbar | Browser, 390 × 844, 60 high, 16 horizontal padding, system font |
| Featured hero | Browser, 358 × 358 at x16 y124, radius 18. Toolbar ends at y60, leaving 64 before the hero in this observed state. |
| New Releases heading | Browser, 22/28, weight 700, x16 y522. |
| Shelf card | Browser, 173 wide at 390 viewport in the observed Home shelf, 12 horizontal gap. Source CSS has multiple shelf rules, including 18px gaps on some layouts. |
| Grid card title / creator | Browser, 15/20 weight 600 primary and 12/16 weight 400 secondary, 4px gap. Titles use one line with ellipsis. Artwork square, radius 18. |
| Section rhythm | Browser, hero bottom y482 to heading y522 is 40; heading bottom y550 to first card y570 is 20 in this state. Recheck other widths before adopting these as tokens. |

The browser was signed in after the first Home observation. Home and item
measurements above and below were collected on the local development build.
Questions for owner review include the intended hero-to-shelf spacing across
widths and whether hidden/empty shelves should retain spacing.

### Discover category results

| Variation | Route / entry | Behavior |
| --- | --- | --- |
| Music | Home Music tab or New Releases arrow, `/store/music` | Sort Release Date / Recently Added, format when multiple types exist, All Creators or creator. |
| Videos | Videos tab or Browse Videos arrow, `/videos` | Separate video collection and playback surface. |
| Books | Books tab or arrow, `/store/books` | Square cards link to book detail. |
| Assets | Assets tab or arrow, `/store/sample-packs` | Sample packs and eligible Beats. |
| Games | Games tab or arrow, `/store/games` | Interactive item cards. |
| Merch / Beats | `/store/merch`, `/store/beats` | Registered category routes. Entry depends on visible navigation and feature gates. Beats can expose BPM, key, mood, instrument and license filters. |

The Home front door can switch category in place. The filter opens from the
toolbar. The selected value sizes its panel, the active icon and toolbar lines
use the accent, and the caret remains neutral or white while open. Changing
format retains the creator if matching content exists, otherwise resets to All
Creators. An empty result offers the relevant empty message. See
[FilterPopover](../src/components/FilterPopover.tsx) and
[video catalog](../src/app/videos/page.tsx). The browser showed Books, Assets
and Games as in-place tabs with their own Filter toolbar actions. Books
exposed Sort by and Creator. Other filter combinations and signed-in
persistence still need checks.

### Home iOS comparison

| Page | Native file | Native behavior | Web reference | Difference | Proposed change | Owner decision | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Featured | Pending | Pending | Home / Featured | Pending | Pending | Pending | Browser |
| Music | Pending | Pending | Category results | Pending | Pending | Pending | Source |
| Videos | Pending | Pending | Video collection | Pending | Pending | Pending | Source |
| Books | Pending | Pending | Category results | Pending | Pending | Pending | Source |
| Assets | Pending | Pending | Category results | Pending | Pending | Pending | Source |
| Games | Pending | Pending | Category results | Pending | Pending | Pending | Source |
| Merch and Beats | Pending | Pending | Conditional categories | Pending | Pending | Pending | Gate unverified |

## Store item pages

### Music release

Route `/store/item/[identifier]`, public from a catalog card, search or
shared link. [Store item](../src/app/store/item/%5Bidentifier%5D/page.tsx)
uses [ProductDetailHeader](../src/components/LibraryDetailPrimitives.tsx).
Toolbar shows Browse/back and More actions, with destination dependent on
navigation history. Ambient artwork continues behind the transparent toolbar.
The centered header contains cover, title, linked creator and type/year.
Below it are tracks, Collaborators when credited, Visuals when present,
More from creator, and Community. Related sections disappear when empty.

| Element | Browser at 390 × 844 |
| --- | --- |
| Toolbar | 60 high, 16 horizontal inset |
| Cover | x32 y76, 326 × 326, radius 18 |
| Title | y434, 22/27 weight 700, white in dark appearance |
| Creator | y465, 17/22 weight 700, accent link |
| Type/year | y491, 15/20 weight 400, white 72% in dark appearance |
| Track row | x16 y543, 358 × 62 for one track. Title 17/22 weight 600, number 13/18 weight 400 at 60% white. |
| Next heading | y637, 22/28 weight 700, 16 below heading to content |

Measured on ATTACK ON 4LAYM3, a single with one credited collaborator.
Cover-to-title is 32; title-to-creator and creator-to-metadata are 4.
The first track begins 32 below metadata. The track list uses a centered
2ch number rail, 16 gap and a 40px action column. Playing replaces the
number with the animated equalizer. Tapping a credited name opens its profile.
Track menu offers Add to Playlist, Add to Queue and Share. The secondary
context menu includes Play, Play Next, View Creator and Share Link.
Collaborators are deduplicated in track order unless the release overrides
display order. The mobile carousel shows two cards at a time.

### Individual track

The track is a playback selection within the release, not a separate
standalone page. A shared link uses `?track=[id]` on the item route.
The same row controls selection, playback, linked artists and the action menu.
Audio unavailable disables playback and queue actions. See
[PlaylistTrackList](../src/components/PlaylistTrackList.tsx). Deep-link
playback and transitions need an interactive check without changing data.

### Video item

Video shelf opens a video playback surface. [Videos](../src/app/videos/page.tsx)
and [video detail](../src/app/videos/%5Bid%5D/page.tsx) provide the video
experience. Thumbnail and title identify the video; the player loads the
embedded media on demand. Related release links can open the item page.
Playback depends on provider availability. Exact rendered player dimensions
and provider error states remain unverified.

### Book

Browser at 390 × 844 showed the square Art Book header, linked creator,
type and year, and Community for the sampled book. No reader action was
visible in that state.

Route `/store/item/[identifier]`, from Browse Books. Square cover and
centered title, creator and metadata use the shared detail header. Reader
actions depend on sample availability and access. The book reader is
`/reader/[itemId]`. Book and game suppress the generic track list.
More from creator and Community follow. See
[reader](../src/app/reader/%5BitemId%5D/page.tsx). Browser access to a book
sample and protected full content remains to be checked.

### Asset / sample pack / Beat

Browser at 390 × 844 showed the sample-pack header and No sample previews
have been added yet for the sampled asset. Community offered New Post.

Same item route, reached from Browse Assets. Description precedes the
sample experience, which lists preview audio when available. Signed-out
users have restricted actions. More from creator and Community follow.
Beat licensing is conditional on commerce and feature availability. The
license panel can show license information or a cart action when enabled.
See [SamplePackExperience](../src/components/SamplePackExperience.tsx) and
[item page](../src/app/store/item/%5Bidentifier%5D/page.tsx).

### Game

Browser at 390 × 844 showed the game header and Community for the sampled
game. No launch control was visible in that state.

Same item route, from Browse Games. Shared square header and creator
identity precede related content. The interactive experience depends on
published game access and supported device. Generic track list is omitted.
Verify launch availability on a phone and the unavailable state before
assigning native behavior.

### Merch

Same item route when physical items are exposed. Header can show a gallery
with selectable dots, variant/color and size controls, and price. Description
follows. Purchase controls are gated by commerce state. No track list or
creator identity in the header. Public entry and checkout depend on the
current commerce gate.

### Item iOS comparison

| Page | Native file | Native behavior | Web reference | Difference | Proposed change | Owner decision | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Music release | Pending | Pending | Music release | Pending | Pending | Pending | Browser |
| Track | Pending | Pending | Individual track | Pending | Pending | Pending | Source |
| Video | Pending | Pending | Video item | Pending | Pending | Pending | Source |
| Book | Pending | Pending | Book | Pending | Pending | Pending | Source |
| Asset / Beat | Pending | Pending | Asset / sample pack / Beat | Pending | Pending | Pending | Source |
| Game | Pending | Pending | Game | Pending | Pending | Pending | Source |
| Merch | Pending | Pending | Merch | Pending | Pending | Pending | Gate unverified |

## Library

### Collection

Route `/library`, signed-in dock entry. Signed-out users see a login action.
[LibraryApp](../src/components/LibraryApp.tsx) combines saved releases,
visible items and playlists in one grid. There are no format tabs. Default
sort is Recently Added, with Release Date as the alternative. Playlists
appear in the unfiltered collection and sort by their update timestamp in
source. Release Date places entries without release dates after dated items.

Toolbar has Search Library, Library and Filter Library. Search opens
`/library/search`. The filter provides sort, formats present in the
collection, and creators. Changing format keeps the creator when matching
items exist, otherwise resets to All Creators. Selection is stored in session
storage under `44os:library-filter`. A change resets the content scroll
position. Loading, empty, error and signed-out states are distinct.

| Element | Browser at 390 × 844 |
| --- | --- |
| First cards | x16 and x202, y76, 172 square artwork, radius 18 |
| Grid | 358 wide, 14 gap |
| Title | 15/20 weight 600, 12 below artwork, single-line ellipsis |
| Playlist subtitle | 15/20 weight 400, 4 below title |
| Filter panel | 224.4 wide, 162 high in Recently Added state, radius 16, padding 8 vertical / 20 horizontal |
| Filter rows | 48 high, no gap, 16 icon-to-label gap |

The browser session contained a playlist and music items. Other card
subtitles can differ. The filter panel width follows selected text.
Check persisted choices across reload and format changes before native parity.

### Library search

Route `/library/search?q=…`, signed-in Search Library button. The mobile
[search overlay](../src/components/MobileSearchOverlay.tsx) displays matching
cards without format headings. Search input occupies the toolbar beside Close;
an empty field shows Search Library until focused. Close returns to Library.
[Results](../src/components/LibrarySearchResults.tsx) reuse catalog cards.
Verify no-match and loading geometry with a populated account.

### Library item and saved music

Routes `/library/item/[id]` and `/library/music/[id]`, opened from saved
cards. [LibraryItemDetail](../src/components/LibraryItemDetail.tsx) and
[LibraryMusicRelease](../src/components/LibraryMusicRelease.tsx) share the
artwork header, 32 side rail, title/creator/meta stack and track rows with
Store. Music shows tracks, Visuals, unlocked/locked achievement progress,
More from creator and Community when available. The music overflow includes
Add to Queue, Share, Open Public Album and Remove from Library. Track actions
include Add to Playlist, Add to Queue and Share. Missing saved content and
load failures have separate messages. The legacy music route can redirect
to the canonical item route. Verify collaborator presentation in both
implementations, since the saved-music row mapping differs from Store.

### Library book, asset, game and merch

The same item route selects content by experience and entitlement. Books
offer reader access when available. Assets expose sample previews and
eligible downloads. Games depend on supported launch access. Physical items
show product information without a music track list. Download controls
require an active entitlement. Inspect each conditional state in the
[detail component](../src/components/LibraryItemDetail.tsx).

### Playlist detail and editing

Route `/library/playlists/[id]`, from a playlist card or picker. The shared
[PlaylistApp](../src/components/PlaylistApp.tsx) shows artwork, name and
track list. Overflow offers Share, Edit Playlist and Delete Playlist with
confirmation. Editing exposes Done, Add Track, Rename Playlist and track
remove/reorder controls. Track actions include playlist, queue and share.
Empty or unavailable tracks have explicit labels. Editing and deletion were
source-inspected only.

### Add Track and Add to Playlist

`/library/playlists/[id]/add` searches tracks or creators and displays
existing entries as checked/disabled. `/library/add-to-playlist` opens
[PlaylistPicker](../src/components/PlaylistPicker.tsx) for a selected track
or release. It lists playlists and can create one in place with an
80-character Playlist Name. Close returns to the originating surface.
`/library/playlists/new` is a separate creation route; entry depends on
picker or editing flow. Legacy category and playlists index routes redirect
to Library. Creation, saving and removal were not exercised.

### New Playlist

Route `/library/playlists/new`, conditional creation flow. The
[playlist editor](../src/components/PlaylistApp.tsx) provides artwork upload
and Playlist Name. The toolbar has Cancel and a save check. An empty name
or pending upload blocks creation. Success opens the new playlist.
The direct route is source-confirmed. A persistent New Playlist card is
absent from the Library grid.

### Saved Tracks

Route `/library/music/saved-tracks`, source-defined saved-track collection.
[Saved Tracks](../src/components/SavedTracksLibrary.tsx) provides a sort
menu with Recently Added and Release Date, shared track rows and Add to
Playlist, queue and playback actions. Loading, missing contract, empty
and error states are handled. A current mobile entry was not found.

### Library iOS comparison

| Page | Native file | Native behavior | Web reference | Difference | Proposed change | Owner decision | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Collection | Pending | Pending | Collection | Pending | Pending | Pending | Browser |
| Search | Pending | Pending | Library search | Pending | Pending | Pending | Browser |
| Music | Pending | Pending | Library item and saved music | Pending | Pending | Pending | Source |
| Book | Pending | Pending | Book item | Pending | Pending | Pending | Source |
| Asset | Pending | Pending | Asset item | Pending | Pending | Pending | Source |
| Game | Pending | Pending | Game item | Pending | Pending | Pending | Source |
| Merch | Pending | Pending | Merch item | Pending | Pending | Pending | Gate unverified |
| Playlist | Pending | Pending | Playlist detail and editing | Pending | Pending | Pending | Source |
| Add Track | Pending | Pending | Add Track and Add to Playlist | Pending | Pending | Pending | Source |
| Add to Playlist | Pending | Pending | Add Track and Add to Playlist | Pending | Pending | Pending | Source |
| New Playlist | Pending | Pending | New Playlist | Pending | Pending | Pending | Entry unverified |
| Saved Tracks | Pending | Pending | Saved Tracks | Pending | Pending | Pending | Entry unverified |

## Radio

Route `/radio`, public dock entry. [Radio](../src/app/radio/page.tsx)
uses a transparent toolbar with Play Radio / Stop Radio at leading and
Radio options at trailing. The menu offers Add to Playlist and Share.
Playback follows the synchronized rotation. Artwork opens the release,
title opens the track link, artist opens the profile.

| Element | Browser at 390 × 844 |
| --- | --- |
| Toolbar | 60 high, 16 horizontal padding |
| Hero | Centered vertically in the available content area, x32 y209.5, 326 wide |
| Artwork | x64 y209.5, 262 square, radius 18 |
| Title | y503.5, 22/27 weight 600, single line with overflow scrolling |
| Artist | 4 below title in source, linked profile |

Artwork width is `100vw - 128px` in the mobile rule. Ambient color fills
the page behind the transparent toolbar. Short-height rules can constrain
the artwork. Loading, missing playlist setup, no track in rotation and
playback errors have separate states. Admin/creator setup links can lead
to Radio Studio when permitted. Browser verified the loaded stopped hero.
Playback was not started during this audit.

### Radio iOS comparison

| Page | Native file | Native behavior | Web reference | Difference | Proposed change | Owner decision | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Radio | Pending | Pending | Radio above | Pending | Pending | Pending | Browser stopped state |

## Community

### Feed and filters

Route `/community`, public dock entry. [Community](../src/app/community/page.tsx)
shows New Post, Community and Filter Community in the signed-in toolbar.
Filter options are All Posts, My Posts, Saved Posts and People You Follow.
The source also defines Updates, Questions, Showcase and Collaboration
routes using the same feed with intent filters. Their aliases General and
Help reuse the page. Check which intent navigation is exposed in mobile.
Feed cards contain avatar, name, time, options, text, optional attachment,
like, reply and save. Tapping the card or reply count opens the thread.
Profile and mention links open their own destinations. Loading, empty and
error states replace the feed. New members is a separate aside when visible.
The filter and post menu use the shared Paper menu. Like and save require
authentication. Browser verified the four filter options at 390 × 844.

### New Post

Route `/community/new`, signed-in New Post action. The toolbar shows
Cancel, New Post and Post. Post is disabled until text is present and
uploads finish. The editor starts 16 below the 60px toolbar with a 16px
side rail. Browser measured the textarea at 358 × 240, radius 22,
16 padding, 16/21 weight 400. Attach Image and Mention Release follow.
Image selection uploads a preview with removal. Mention Release opens a
searchable picker. Errors remain visible beside the form.
[Composer](../src/app/community/new/page.tsx) owns draft and submission.

### Edit Post

The same route with an edit identifier opens Edit Post for an authorized
author. Existing text and image populate the form. An existing release
mention remains fixed, while an unmentioned release may be added. Cancel
returns without saving. Save updates the post and returns to its context.
The edit state and upload replacement were source-inspected.

### Post detail and nested replies

Route `/community/thread/[id]` from a feed card or reply count.
[Thread](../src/app/community/thread/%5Bid%5D/page.tsx) shows Back and Post
in the toolbar. Root post and conversation join with flat adjoining corners
and a divider. Empty conversation invites the first reply. Replies indent
under their parent with avatar connectors, 2px hairline color. Clicking
the speech bubble toggles an inline composer. It shows the current avatar
and name, an auto-growing Write a reply field and a transparent bordered
Reply button. The active bubble stays accented while open. No image or
release attachment is offered for replies. Submission is disabled when
blank or pending. Pagination and jump-to-latest appear when applicable.

The `/community/thread/[id]/reply/[replyId]` route provides a focused
reply view. Edit/delete actions depend on ownership. Report and share
actions depend on the target and permissions. Browser verified New Post
without submitting. Nested reply and edit states remain source-only.

### Community iOS comparison

| Page | Native file | Native behavior | Web reference | Difference | Proposed change | Owner decision | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Feed and filters | Pending | Pending | Feed and filters | Pending | Pending | Pending | Browser |
| New Post | Pending | Pending | New Post | Pending | Pending | Pending | Browser |
| Edit Post | Pending | Pending | Edit Post | Pending | Pending | Pending | Source |
| Thread | Pending | Pending | Post detail | Pending | Pending | Pending | Source |
| Nested reply | Pending | Pending | Post detail and nested replies | Pending | Pending | Pending | Source |
| Updates, Questions, Showcase, Collaboration | Pending | Pending | Feed intent variants | Pending | Pending | Pending | Entry unverified |

## Account and profiles

### Account home

Route `/you`, signed-in dock entry. [YouApp](../src/components/YouApp.tsx)
shows Notifications and Settings toolbar links. The centered identity opens
the user's profile. A connected list follows with Profile, Inbox, Studio,
Admin for admins, Support and Log Out. Log Out signs out and returns Home.
The mobile identity uses a 56px avatar, 8px to the name and 20px to the
connected panel. Rows use 16px padding, a 28px leading slot with 26px
symbols and 12px column gaps. The shared mobile list panel has a 22px
radius and 1px, 7% dividers. The shared chevron uses a 20px frame and
tertiary color. The name sits between avatar and rows.
Loading and signed-out redirects precede the account screen.

### Settings

Route `/settings`, Account toolbar. [Settings](../src/app/settings/page.tsx)
contains Appearance, Account and Notifications in that order. Theme and
Accent swatches save preferences. Account contains email and password
forms, region fields and Delete Account. Password requires at least eight
characters. Deletion asks for DELETE and offers Cancel. Notification rows
include browser push, Mentions, Replies, Likes, Messages, Achievements
and newsletter consent. Toggles persist preferences and show errors.
Sensitive actions were inspected in source only.

At 390 × 844 in dark appearance, Appearance and Account headings measured
22/28 weight 700. Theme and Accent options measured 104 × 44, pill radius,
16/21 weight 600. Email and password inputs were 358 × 44, radius 12,
16/21 weight 400. Save buttons measured 70 × 50, radius 14, 17/22 weight
600. The deletion action spanned 358 × 50. The toolbar title was in the
mobile toolbar, with the duplicate page heading visually hidden.

### Public and own profile

Route `/profile/[username]` from Account, creator cards, author links or
search. [PublicProfileApp](../src/components/PublicProfileApp.tsx) displays
avatar, name, handle, bio and links. Own profile offers Edit Profile and
Share. Other profiles offer Follow or Unfollow, Message and Share when
permitted. Posts leads the tabs, followed by available Music, Videos,
Books, Assets and Events. Catalog tabs use square cards, Posts uses feed
rows and Events groups upcoming, cancelled and past. Missing profiles and
loading have separate states. `/profile` redirects to the signed-in profile
or login. The profile crop follows the shared circular avatar framing.

### Edit Profile

Route `/profile/edit`, own profile overflow and onboarding. The
[editor](../src/components/ProfileEditApp.tsx) provides image selection and
crop, public name and username, bio and profile fields. Save validates
the draft; cancel returns to the profile. The source controls availability
and error states. Image upload and saving were not exercised.

The browser showed Display name, Username, Bio, then Around the Web with
Spotify, Apple Music, Bandcamp, YouTube, Instagram, X, Website and SoundCloud.
At 390 × 844, text fields measured 350 × 44, radius 12, 16/21 weight 400.
Bio measured 350 × 132. Username has a separate @ prefix. Cancel links
back to the profile and Save is available for changes. No values were edited.
Username validation requires 3–32 letters, numbers or underscores.
Availability checks are case-insensitive. Invalid links and upload failures
remain in the editor with an error.

The profile header measured 24px / 26.88px weight 780 for the name at
390 × 844. Posts, Music, Videos, Books and Assets tabs measured 72 × 40,
15/20 weight 600. Profile options opened Edit Profile and Share. Available
tabs depend on the creator's catalog.

### Notifications

Route `/notifications`, Account toolbar bell. [Notifications](../src/app/notifications/page.tsx)
uses a connected list of activity rows with avatar, action text and time.
Mobile rows use the shared 20px chevron frame and tertiary color. The
standard route spinner remains visible until the initial fetch completes.
Filter choices include All, Mentions, Replies, Messages, Likes and
Achievements. Mark all read appears when unread entries exist. Selecting
a notification opens its destination and marks it read. Pagination loads
older entries. Loading, empty and failure states are separate. Reading
changes state and was not tested.

The browser showed the Notifications toolbar and the filter choices Mark all
read, All, Mentions, Replies, Messages, Likes and Achievements. The menu
was opened without selecting a read action.

### Inbox and conversation

Routes `/inbox` and `/conversation/[id]`, Account Inbox and profile Message.
[InboxApp](../src/components/InboxApp.tsx) shows Messages, a New Message
action and conversation rows. Recipient search accepts name or username.
Opening a row shows the conversation and a Message input with Send.
The conversation menu can archive after confirmation. Back returns to
Messages. Empty inbox, recipient search, sending and failure have distinct
states. No messages were sent during the audit.

The populated Messages list was observed at 390 × 844. Conversation buttons
were 356px wide and 80–81px high in the sample, with height varying by
preview length. New Message was visible in the toolbar. Opening a conversation
can mark messages read, so its detailed geometry remains source-only.

### New Message

Route `/conversation/new`, Inbox → New Message. The toolbar shows
New Message and back navigation. Search by display name or username to
choose a recipient. Search has idle, searching, failed and no-results
states. Selecting a recipient opens the message input and Send action.
Community identity is required to interact. No recipient was selected
and no message was sent.

### Orders

Route `/orders`, conditional commerce entry. [Orders](../src/app/orders/page.tsx)
lists checkout history, fulfillment state and eligible Download links.
Empty history offers Open Home. Order availability depends on commerce
gates and existing purchases. Mobile entry remains unverified.

### Achievements

The account/profile and item experiences expose achievement sections when
data and permissions allow. [Library detail primitives](../src/components/LibraryDetailPrimitives.tsx)
render enabled achievements and unlocked state. A standalone achievement
route was not found in the route tree. Verify the current mobile entry
before treating a separate screen as available.

### Account iOS comparison

| Page | Native file | Native behavior | Web reference | Difference | Proposed change | Owner decision | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Account | Pending | Pending | Account home | Pending | Pending | Pending | Browser |
| Settings | Pending | Pending | Settings | Pending | Pending | Pending | Source |
| Own profile | Pending | Pending | Public and own profile | Pending | Pending | Pending | Source |
| Other profile | Pending | Pending | Public and own profile | Pending | Pending | Pending | Source |
| Edit Profile | Pending | Pending | Edit Profile | Pending | Pending | Pending | Source |
| Notifications | Pending | Pending | Notifications | Pending | Pending | Pending | Source |
| Inbox | Pending | Pending | Inbox and conversation | Pending | Pending | Pending | Source |
| Conversation | Pending | Pending | Inbox and conversation | Pending | Pending | Pending | Source |
| New Message | Pending | Pending | New Message | Pending | Pending | Pending | Source |
| Orders | Pending | Pending | Orders | Pending | Pending | Pending | Gate unverified |
| Achievements | Pending | Pending | Account and item sections | Pending | Pending | Pending | Embedded |

## Studio

### Overview

Route `/studio`, Account → Studio, creator or administrator access. The
[overview](../src/app/studio/page.tsx) has a Studio toolbar with a plus
popover. Its options open Add Music, Video, Book, Asset, Game and Event.
The popover uses the shared paper menu. Catalog sections appear in the order
Music, Videos, Books, Assets, Games, Events and available Updates. Beats may
be surfaced separately under the review gate. Rows open the corresponding
editor. Signed-out and unapproved accounts see access guidance and links.
The logged-in audit account displayed the creator approval gate.

Browser at 390 × 844 showed 16px rails, 16px first-content inset and
two-column cards approximately 171 × 101, with 16px gaps. The content and
available actions vary with creator approval. Empty sections and upload
status are source-dependent. No publish action was performed.

### Studio field reference

The editors share [Inputs](../src/components/ui44/Inputs.tsx),
[UploadField](../src/components/UploadField.tsx) and
[required uploads](../src/components/StudioRequiredUpload.tsx).
At 390px, the New Music Details panel measured 358px wide with 16px inset
and 1px border. Its text input measured 324 × 44px, radius 12, 16px
horizontal padding, 16px text at 21px line height and weight 400. Labels
use the shared dashboard label style. The editor switches multi-column
groups to stacked fields on mobile. Field groups use 8px gaps. The compact
audio and collaborator rows are 52px high, radius 14, with 8px outer inset
and a shared text start. Their leading and remove slots are 34px, with
20px glyphs and a 12px gap to text. They use a 9% ink fill and 1px
border. See [compact field CSS](../src/components/StudioTrackField.module.css).
The title/audio/collaborator gap is 8px. Subsequent sections use the
dashboard section spacing. Artwork is square and constrained to the
available width. Upload controls show progress, then the selected filename
or preview. Remove clears the draft selection and allows replacement.
Upload completion is required before saving. New Music, Book, Asset, Game,
Event and Video were opened in the browser. At 390 × 844, the text, select
and date controls inside Details measured 324 × 44, with 12px radius.
Description measured 324 × 132. Video link occupied the same width and
height. Conditional subtype fields and populated edit forms remain
source-only. Check final route overrides before native translation.

| Field family | Mobile dimensions and interaction |
| --- | --- |
| Title, type, count | Full-width 44px control, 16px horizontal inset, radius 12, 1px border. Label 15/20 weight 600 above field. Text and selected option 16/21 weight 400. Type and count use a select caret. |
| Release Date | Same 44px field. “Select release date” opens a calendar with previous/next month and day selection. Read-only text displays the localized date. |
| Description | Full-width multiline field, 132px canonical minimum, 16px inset, 16/21 weight 400, radius 12. Event description is limited to 280 characters. |
| Track audio | 52px minimum, 8px inset, radius 14. Music note in the 34px leading slot, filename 12px later when filled. X removes the draft association. File selection and progress precede the filled state. |
| Track collaborator | Same compact field and X. Circular 34px avatar, display name only. Add collaborator opens Select Collaborator with Search creators. Creator/admin profiles must be published and not pending deletion. The owner and already selected profiles are excluded. |
| Uploads | Artwork accepts images. Book accepts PDF, game and sample pack accept ZIP, free beat accepts MP3. Required upload panels show the filename or “No file uploaded yet” and Upload file / Replace file. Private delivery files remain access-controlled. |
| Visuals | Switch opens a panel with selected YouTube thumbnails and remove actions. Select Existing and Add New Video open separate pickers. Up to 10 videos. Loading and “No videos attached yet” are visible states. |
| Links | Switch reveals platform URL inputs. Invalid URLs prevent publishing. See [release features](../src/components/StudioReleaseFeatures.tsx) and the product editor for supported platforms. |
| Achievements | Switch reveals checkbox rows with title and description. Overachiever is disabled and selected. The removed review achievement is not offered. |
| Related Release | Switch and searchable picker. A selected release displays artwork, title and type. Remove clears the draft selection. |
| Rights | Checkbox in a bordered Glass panel. Required confirmation reads “I confirm that I own this work or have the necessary rights and permission to publish and distribute it through 44OS.” |
| Pricing | Conditional on commerce configuration. Price (USD) accepts decimal input. Paid availability depends on account eligibility. Games cannot enable paid download in this form. |

Field widths follow the available panel width on mobile. The browser's
native select popup and file picker are operating-system surfaces whose
geometry is outside the page. Exact rendered dimensions of conditional
fields require a creator-approved session with the relevant item type.

### Add Music

Route `/studio/products/new?section=music`, Studio plus → Add Music.
Toolbar New Music, cancel X and publish check. The [product editor](../src/app/studio/products/new/page.tsx)
uses the following order.

| Order | Field | Type, requirements and behavior |
| --- | --- | --- |
| 1 | Artwork | Square image upload, required for publishing. Preview can be replaced. |
| 2 | Details / Title | Text, “Enter release title”, required. |
| 3 | Item Type | Select, “Select item type”, required. Options come from the music taxonomy. |
| 4 | Release Date | Required date input with date picker. |
| 5 | Track Count | Required select, 1–30. Controls the number of track groups. |
| 6 | Tracks / Track N | Text, “Enter title”, then Upload audio and Add collaborator. Each track needs a title and audio. |
| 7 | Collaborators | Optional separate rows, one creator per row, plus an Add collaborator row. Picker includes eligible creators with admin roles, excludes the release owner and already selected users. Selected rows show circular avatar, display name and remove X. Multiple collaborators can be linked to each track. |
| 8 | Links | Optional switch reveals platform URL fields. Invalid links prevent save. |
| 9 | Visuals | Optional switch reveals video selection. |
| 10 | Achievements | Optional switch reveals achievement choices. Overachiever is always enabled. |
| 11 | Paid Download | Conditional on commerce configuration. Price (USD) appears when enabled. Availability depends on creator eligibility. |
| 12 | Rights | Required ownership or permission confirmation before publishing. |

The collaborator picker uses [StudioTrackCollaborators](../src/components/StudioTrackCollaborators.tsx).
The linked names appear under the track title separated by commas, and open
their profiles. Free-text credits in the title remain optional. Validation
includes “Wait for every file upload to finish before publishing”, “Please
fill out the title and choose an Item Type”, “Choose a valid release date”,
“Upload artwork before publishing”, “Music releases need track titles and
uploaded audio for each track” and “Re-upload each track so 44 can prepare
its streaming copy before publishing”. Rights and paid price checks also
apply. Successful publishing returns to Studio or review status. Cancel
discards the draft through the create-cancel flow.

### Edit Music

Route `/studio/products/[id]`, Studio music row, owner or authorized admin.
The [edit editor](../src/app/studio/products/[id]/page.tsx) loads existing
artwork, Details, Title, Item Type, Release Date, Track Count, Tracks with
title/audio/collaborators, Links, Visuals, Achievements and conditional
Paid Download in the same order as Add Music. Existing audio and linked
creators are populated. The toolbar reads Edit Music with cancel X and save
check. Cancel must leave persisted data unchanged. Removing a file in the
draft and saving changes its association. Delete is a separate confirmed
action. Upload-in-progress and invalid tracks block saving. Existing
production data was not modified to verify this flow.

### Add Book

Route `/studio/products/new?section=books`, Studio plus → Add Book.
Toolbar New Book, cancel and publish. Order in the product editor is
Artwork image upload, Details / Title (“Enter book title”), Item Type
(“Select item type”, taxonomy select), Release Date (date input),
Description (“Enter description”, multiline), Book file (PDF), Related
Release switch and optional release picker, conditional Paid Download and
Price (USD), then Rights confirmation. Title, type, date, artwork and PDF
are required. The private PDF upload shows progress and can be replaced.
The picker selects a creator release. Validation reports missing required
details, artwork, PDF or rights, and invalid paid pricing when enabled.

### Edit Book

Route `/studio/products/[id]` for a book, Studio book row. Toolbar Edit
Book, cancel and save. The same ordered fields load existing values and
the PDF association. Related Release and paid settings appear according
to saved state and gates. Save validates replacements; delete requires
confirmation. Cancel leaves the saved book unchanged.

### Add Game

Route `/studio/products/new?section=games`, Studio plus → Add Game.
Toolbar New Game, cancel and submit. Order is Artwork, Details / Title
(“Enter game title”), Release Date, Description (“Enter description”),
Unity WebGL export (ZIP), Visuals switch and video selection, Related
Release switch and picker, conditional paid settings and Rights.
The ZIP is a private required upload. No Item Type select is shown in
this game branch. Paid games are disabled in this form. Required fields,
date, artwork, ZIP and rights are validated before submission.

### Edit Game

Route `/studio/products/[id]` for a game, Studio game row. Edit Game
provides cancel and save. Existing artwork, title, date, description,
ZIP, Visuals and Related Release load in the Add Game order. Replacement
uploads remain in the draft until save. Delete is confirmed separately.

### Add Merch

Route `/studio/products/new?section=merch`. The product editor contains a
role- and commerce-gated physical-item branch. The mobile Studio plus menu
did not expose Add Merch in the observed session, so creation through the UI
remains unverified. The source order is Details / Product Name (“Enter
product name”), Drop Year (“Enter release year”, four digits), Item Type
(select), Item Tags (multi-select), Fulfillment (Ship to Customer or Deliver
to Customer), and Shipping Area when shipping is selected. Enabled commerce
adds Market and Global Price (USD) or local currency price fields. Product
Image and Gallery Image uploads follow Details. Rights confirmation is last.
The controls use the shared field geometry above. Upload and pricing
validation depend on the commerce gate. No record was created.

### Edit Merch

Route `/studio/products/[id]` for a physical item, conditional Studio row.
The editor loads Product Name, Drop Year, Item Type, Item Tags, Fulfillment,
Shipping Area when applicable, gated pricing, Product Image and gallery
images. Rights confirmation follows. Existing images can be replaced or
removed in the draft. Save and separately confirmed deletion depend on
authorization. The physical-item editor was source-inspected; an eligible
record and mobile navigation entry are needed for rendered verification.

### Add Video

Route `/studio/videos/new`, Studio plus → Add Video.
[Video editor](../src/components/StudioVideoEditor.tsx) shows New Video,
cancel and save. Details contains YouTube link, URL input “Paste a YouTube
video URL”. A valid HTTPS YouTube video supplies the thumbnail and metadata.
Related Release is an optional switch followed by a release picker.
Invalid links report “Enter a valid HTTPS YouTube video link.” Save stays
disabled without a supported URL or during loading. Cancel returns to Studio.

### Edit Video

Route `/studio/videos/[id]`, Studio video row. Edit Video loads the
thumbnail, YouTube link and Related Release association. The same URL
validation and picker apply. Save updates the record. Delete Video is a
separate confirmed action. Video preview depends on available metadata.

### Add Asset

Route `/studio/assets/new`, Studio plus → Add Asset.
[Asset editor](../src/components/AssetStudioForm.tsx) provides New Asset,
cancel and publish. Order is Artwork, Details / Title (“Enter asset title”),
Item Type (“Select item type”), then subtype-dependent fields.

- Sample Pack shows Sample Previews (“Select number of previews”, 1–30),
  Sample Pack File (ZIP), and each selected preview’s title and audio.
  Pricing appears when commerce is enabled.
- Beat shows BPM (40–240), Beat Pricing, then Audio File for Free.
  Paid license, when enabled, shows Audio Preview and Licenses with
  per-tier price and required private delivery files.
- Rights appears after choosing a type. Title, artwork, type, rights and
  required files are checked. “Upload the pack ZIP before saving” and “Add
  a title and audio preview for each sample preview” identify missing files.
  Beat creation also depends on the review gate.

### Edit Asset

Route `/studio/assets/[id]`, Studio asset row. Edit Asset provides save
and cancel. Existing artwork and file fields load in Add Asset order.
Item Type is disabled for an existing asset. Paid legacy assets may have
disabled pricing under the commerce pause. Rights and upload validation
still apply. No asset was saved during this audit.

### Add Beat

The legacy `/studio/beats/new` entry leads into the asset editor.
Where Beat review is enabled, select Beat in Add Asset. Its order is
Artwork, Title, Item Type, BPM, Beat Pricing, Audio File or conditional
Audio Preview and Licenses, then Rights. Free MP3 is required. Paid
licenses depend on the commerce gate.

### Edit Beat

The legacy `/studio/beats/[id]` entry redirects to the asset editor.
Existing Beat values follow Edit Asset, with subtype locked. The redirect
is source-confirmed. The review gate and available records limit UI access.

### Add Event

Route `/studio/events/new`, Studio plus → Add Event.
[Event editor](../src/app/studio/events/%5Bid%5D/page.tsx) shows New Event,
cancel and save. Order is Event artwork, Details / Title (“Enter event
title”, max 120), Description (“Enter description”, max 280), Start date
and time, End date and time, Event location, conditional Venue address or
Online URL, then Related Release switch and picker. Date-time inputs are
required. End must follow start. “Enter both a start and end date”,
“Choose an event location”, “Enter the venue address” and “Enter the online
event URL” are source validation messages.

Event location offers Venue and Online. Hybrid (legacy) is shown for an
existing hybrid event. The date-time placeholders are “Select start date
and time” and “Select end date and time”. Venue address uses “Enter venue
address”. Online URL uses “Enter online event URL”. Both are required when
their format applies.

### Edit Event

Route `/studio/events/[id]`, Studio event row. Edit Event loads the same
fields and timezone, with save and separate delete confirmation. Venue and
online fields depend on the existing event format. Cancel leaves the
persisted event intact.

### New Update

Route `/studio/updates/new`, conditional creator announcement action.
[New Update](../src/app/studio/updates/new/page.tsx) has Release selection,
Title and Update multiline text in that order. Release shows “Select a
release”, title “Enter update title” (160 characters), and body “Write
update” (10,000 characters). Publish requires a valid release
and content. Cancel returns to Studio. UI entry availability was not
confirmed in the logged-in account.

### Edit Update

Route `/studio/updates/[id]`, Studio update row when present.
[Edit Update](../src/app/studio/updates/%5Bid%5D/page.tsx) loads Title and
Update, with Save and confirmed Delete. Existing release association is
retained. No eligible update was opened in the browser.

### Creator Setup

Route `/studio/onboarding`, Payouts → Open Creator Setup when eligible.
[Setup](../src/app/studio/onboarding/page.tsx) collects seller type,
US-person certification, special circumstances, tax form confirmation,
signature and payout email. The official IRS form opens externally.
Validation and save are private account actions. Free publishing remains
available while paid selling requires setup. Source only.

Seller type offers Individual acting for myself or Corporation,
partnership, trust, nonprofit, or other entity. U.S. person certification
offers U.S. person or non-U.S. person. Special tax circumstance includes
None of these apply, possible effectively connected income, possible Form
8233, conflicting answers and uncertainty. The tax step requires a signed
PDF, Date signed and signature confirmation. Payout email uses an email
input. The payout action is disabled without a payout route.

### Studio Orders

Route `/studio/orders`, conditional creator commerce entry.
[Orders](../src/app/studio/orders/page.tsx) lists local-fulfillment merch
orders, status and eligible actions. Empty state can open Merch. Commerce
gates limit access. Source only.

### Earnings

Route `/studio/earnings`, conditional creator commerce entry.
[Earnings](../src/app/studio/earnings/page.tsx) shows revenue and Sold Items.
Empty and loading states depend on sales history. Source only.

### Payouts

Route `/studio/payouts`, conditional creator commerce entry.
[Payouts](../src/app/studio/payouts/page.tsx) shows payout readiness and
links to Creator Setup when incomplete. Source only.

### Studio Radio

Route `/studio/radio`, permission-gated tool.
[Radio management](../src/app/studio/radio/page.tsx) exposes the generated
playlist and Open Radio. Access and rebuild controls depend on role.
No rebuild was run. Mobile entry was not confirmed.

### Studio iOS comparisons

| Page | Native file | Native behavior | Web reference | Difference | Proposed change | Owner decision | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Overview | Pending | Pending | Overview above | Pending | Pending | Pending | Unreviewed |
| Add Music | Pending | Pending | Add Music above | Pending | Pending | Pending | Unreviewed |
| Edit Music | Pending | Pending | Edit Music above | Pending | Pending | Pending | Unreviewed |
| Add Book | Pending | Pending | Add Book above | Pending | Pending | Pending | Unreviewed |
| Edit Book | Pending | Pending | Edit Book above | Pending | Pending | Pending | Unreviewed |
| Add Game | Pending | Pending | Add Game above | Pending | Pending | Pending | Unreviewed |
| Edit Game | Pending | Pending | Edit Game above | Pending | Pending | Pending | Unreviewed |
| Add Merch | Pending | Pending | Add Merch above | Pending | Pending | Pending | Entry unverified |
| Edit Merch | Pending | Pending | Edit Merch above | Pending | Pending | Pending | Entry unverified |
| Add Video | Pending | Pending | Add Video above | Pending | Pending | Pending | Unreviewed |
| Edit Video | Pending | Pending | Edit Video above | Pending | Pending | Pending | Unreviewed |
| Add Asset | Pending | Pending | Add Asset above | Pending | Pending | Pending | Unreviewed |
| Edit Asset | Pending | Pending | Edit Asset above | Pending | Pending | Pending | Unreviewed |
| Add Beat | Pending | Pending | Add Beat above | Pending | Pending | Pending | Unreviewed |
| Edit Beat | Pending | Pending | Edit Beat above | Pending | Pending | Pending | Unreviewed |
| Add Event | Pending | Pending | Add Event above | Pending | Pending | Pending | Unreviewed |
| Edit Event | Pending | Pending | Edit Event above | Pending | Pending | Pending | Unreviewed |
| New Update | Pending | Pending | New Update above | Pending | Pending | Pending | Unreviewed |
| Edit Update | Pending | Pending | Edit Update above | Pending | Pending | Pending | Unreviewed |
| Creator Setup | Pending | Pending | Setup above | Pending | Pending | Pending | Unreviewed |
| Orders | Pending | Pending | Orders above | Pending | Pending | Pending | Unreviewed |
| Earnings | Pending | Pending | Earnings above | Pending | Pending | Pending | Unreviewed |
| Payouts | Pending | Pending | Payouts above | Pending | Pending | Pending | Unreviewed |
| Radio | Pending | Pending | Studio Radio above | Pending | Pending | Pending | Unreviewed |

## Admin

### Overview

Route `/admin`, Account → Admin for authorized administrators.
[Admin](../src/app/admin/page.tsx) uses an Admin toolbar with Account back
navigation. Four stat cards link to Users, Creators, Releases and Creator
Requests. The rows link to Users, Releases, Featured Release, Handbook,
Brand Kit and Social Media. Browser at 390 × 844 showed two columns with
16px rails and gaps, approximately 171 × 101px cards, and 16px row inset.
Counts and loading depend on permissions and data.

### Users

Route `/admin/people`, Admin → Users or creator count. Search “Filter
users” and the role filter narrow the list. Roles include All users,
Members, Creators and Admins. Rows show avatar, identity, role and status.
Select a row for details. Search and role are reflected in the URL.
[Users](../src/components/admin/AdminPeopleApp.tsx) uses the shared paper
option menu and list rows. Empty and loading states are separate. Source
confirmed, with overview browser access verified.

### User details

Route `/admin/people/[id]`, Users row. [User detail](../src/components/admin/AdminPersonDetailApp.tsx)
shows identity, role, user metadata, Releases and Archived Releases.
Authorized actions open reason-confirmation dialogs for creator role,
administrator promotion or ban. Actions depend on target and current role.
Missing accounts and load errors have separate states. No role changes
were made. Detail controls remain source-only.

The identity panel uses a 56px avatar and role badge. The details panel
lists Email, Joined, Last Active and Country when available. Release rows
use 56px artwork and a trailing chevron. Role dialogs require a reason
and offer Proceed or cancel.

### Releases

Route `/admin/content`, Admin → Releases. Search “Filter releases” and
type selection narrow the list. [Release list](../src/components/admin/AdminContentApp.tsx)
uses artwork rows and opens release details. Empty and loading states
depend on the query and available content.

### Release details

Route `/admin/content/[id]`, Releases row. [Release detail](../src/components/admin/AdminContentDetailApp.tsx)
shows artwork, title, release metadata, tracks, visuals, external links,
book metadata, sample previews, game build and files when present.
Pending review and publication health appear conditionally. Moderation
actions open confirmation dialogs. File links depend on authorization.
No review decisions were submitted.

Pending submissions offer Approve and Reject. Published releases offer
Unpublish Release and Archive Release in the toolbar menu. Drafts offer
Publish Release and Archive Release. Archived releases omit these actions.
Each decision requires an audited reason.

### Featured Release

Route `/admin/home`, Admin → Featured Release. [Featured editor](../src/app/admin/home/page.tsx)
selects the Home featured release. Available choices depend on published
catalog data. Save changes the public feature. No selection was saved.

### Social Media

Route `/admin/social-media`, Admin → Social Media. [Social list](../src/components/admin/AdminSocialMediaApp.tsx)
provides release search, artist filter and release rows. A row opens its
social media preview. Search and artist selection update navigation state.

### Social Media details

Route `/admin/social-media/[id]`, Social Media row. [Preview](../src/components/admin/AdminSocialMediaDetailApp.tsx)
shows release artwork and title in a capture-oriented layout. Back returns
to Social Media with the previous filter. Missing release and loading
states are handled. Capture geometry needs a populated browser check.

### Handbook and Brand Kit

Admin rows open `/team/brand` and `/team/brand?download=1`. The
[brand page](../src/app/team/brand/page.tsx) provides the handbook and
download entry. Download is a conditional action. Source only.

### Fulfillment and order detail

`/admin/fulfillment` and `/admin/fulfillment/[itemId]` have admin-only
[overview](../src/app/admin/fulfillment/page.tsx) and
[product detail](../src/app/admin/fulfillment/%5BitemId%5D/page.tsx).
The overview groups imported variants, product images, paid physical orders
and draft-order evidence. Actions can import or review variants, manage
images and create non-charging drafts. Provider links open Printful or
Stripe. Direct mobile navigation from the Admin overview was not found.
These are conditional source routes and need an owner entry-point check.

### Payments

`/admin/payments`, [payment diagnostics](../src/app/admin/payments/page.tsx).
Activation diagnostics, orders requiring attention, webhook failures and
reconciliation appear in order. Reconciliation is disabled until ready.
Admin overview did not expose a mobile link in the observed account.
Source only, entry unverified.

### Email

`/admin/email`, [email controls](../src/app/admin/email/page.tsx).
Configuration readiness, delivery controls, operational counts, failure
reconciliation and append-only histories appear in order. Activation
requires explicit audited input. Secrets are never displayed. No mobile
entry was found in the observed overview. Source only.

### Errors

`/admin/errors`, [error console](../src/app/admin/errors/page.tsx) and
[error component](../src/components/admin/AdminErrorsApp.tsx). The app
registry lists Errors. A mobile entry was not observed in the overview.
The source title is Operational errors. Route search (“/store, /studio…”),
Time range and Filter precede a paginated list. Each event shows runtime,
error name, time, method/path, safe message and release identifier.
Copy digest is conditional. Empty results show No operational errors match
this view. Source only.

### Support

`/admin/support`, [case queue](../src/app/admin/support/page.tsx).
Authorized operators select cases, claim ownership, record sent replies
and add internal notes. The note field is limited to 10,000 characters.
No mobile entry was found in the observed overview. Source only.

### Admin iOS comparisons

Each row points to its web reference above. Native review is pending.

| Page | Native file | Native behavior | Web reference | Difference | Proposed change | Owner decision | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Overview | Pending | Pending | Overview | Pending | Pending | Pending | Browser overview |
| Users | Pending | Pending | Users | Pending | Pending | Pending | Source |
| User details | Pending | Pending | User details | Pending | Pending | Pending | Source |
| Releases | Pending | Pending | Releases | Pending | Pending | Pending | Source |
| Release details | Pending | Pending | Release details | Pending | Pending | Pending | Source |
| Featured Release | Pending | Pending | Featured Release | Pending | Pending | Pending | Source |
| Social Media | Pending | Pending | Social Media | Pending | Pending | Pending | Source |
| Social details | Pending | Pending | Social details | Pending | Pending | Pending | Source |
| Handbook | Pending | Pending | Handbook | Pending | Pending | Pending | Source |
| Brand Kit | Pending | Pending | Brand Kit | Pending | Pending | Pending | Source |
| Fulfillment | Pending | Pending | Fulfillment | Pending | Pending | Pending | Entry unverified |
| Fulfillment detail | Pending | Pending | Fulfillment | Pending | Pending | Pending | Entry unverified |
| Payments | Pending | Pending | Payments | Pending | Pending | Pending | Entry unverified |
| Email | Pending | Pending | Email | Pending | Pending | Pending | Entry unverified |
| Errors | Pending | Pending | Errors | Pending | Pending | Pending | Entry unverified |
| Support | Pending | Pending | Support | Pending | Pending | Pending | Entry unverified |

## Other surfaces

### Global Search

2026-12-22 alignment pass — Global mobile search displays actual results as
the query changes. The shared results render Members, Music, Videos, Books,
Assets, Games, Merch, Posts and Help in that order when present. Members
includes all published account roles. Library search remains separate.
Native Search now uses a field with a close control, member cards, category
headings and a two-column artwork grid. Owner side-by-side acceptance remains
open. See the current Milestones for verification.

Mobile global search uses 32px between result sections and 12px between each
heading and its content. Native Search uses 32pt and 12pt respectively. The
local browser measured 32px from the Members card section to Music and between
subsequent sections.

Native post search also resolves matching published member names, handles and
slugs to author IDs. It includes those authors' visible published posts even
when the query does not appear in the post title or body.

Route `/search`, Home toolbar Search. [Search](../src/app/search/page.tsx)
uses a search field and Close action in the toolbar. The toolbar covers
scrolling content with the shell background. “Search 44OS” searches
members, creators, music, videos, other item types, posts and help.
Results are grouped by type. Links open the selected destination.
Empty query, loading, no matches and service failures have separate states.
The library search uses its own ungrouped card grid. Mobile scroll
appearance was previously reviewed by the owner. Current geometry and
light appearance remain to be measured.

At 390 × 844, Home Search opened the Search 44OS dialog with a focused
searchbox and Close search. The standalone route above supplies the
full results page. No query was submitted.

### Calendar

Route `/calendar`, Home Calendar or Community navigation where exposed.
[Calendar](../src/app/calendar/page.tsx) has a Calendar toolbar with a
list/calendar view toggle. Mobile month view has previous/next month
controls, a seven-column day grid and selected-day events. List view
shows the agenda. Event rows open details. Empty dates and loading are
handled. The grid fits the viewport width. Exact mobile cell geometry
requires browser verification.

At 390 × 844 the month heading measured 222 × 28, 22/28 weight 700.
Previous and Next month were 44 × 44. Switch to List View opened the
agenda and changed the toolbar action to Switch to Calendar View.
The sampled month was still loading when inspected.

### Event detail

Route `/events/[id]`, Calendar or profile event. [Event](../src/app/events/%5Bid%5D/page.tsx)
shows cover, title, linked creator, date and location. Online events can
offer Join online. Community shows related posts and New Post with an
event mention. Missing and inaccessible events have separate states.
Verify an active event in the browser.

### Cart

Route `/cart`, conditional purchase actions. [Cart](../src/app/cart/page.tsx)
shows items, quantity or variant information and remove controls, then
Continue to Checkout. Empty cart links to Home. With commerce paused,
Purchasing unavailable replaces the cart. No cart contents were changed.

### Checkout

Route `/checkout`, Cart → Checkout when enabled. [Checkout](../src/app/checkout/page.tsx)
handles signed-out, empty, unavailable, payment confirmation and
successful free-item states. Login and Back to Cart are offered when
required. Confirmed orders can open Library. No payment or acquisition
was initiated. Commerce availability prevents full browser verification.

### Book reader

Route `/reader/[itemId]`, book sample or owned book action. [Reader](../src/components/BookReader.tsx)
supports sample and full modes with return navigation, page controls and
loading or access errors. Protected content depends on entitlement.
No paid content access was tested.

### Interactive launch

Route `/launch/[itemId]`, eligible game action. [Launch](../src/app/launch/%5BitemId%5D/page.tsx)
opens the interactive frame with a close control returning to Library.
Signed-out, unavailable, loading, exited and error states are distinct.
The iframe depends on an authorized published build. Source only.

### Video collection and playback

Routes `/videos` and `/videos/[id]`, Home Videos or video card.
[Browse](../src/components/VideosBrowseApp.tsx) presents video cards and
filters. [Playback](../src/app/videos/%5Bid%5D/page.tsx) opens the embedded
video and related release link when present. Loading and unavailable
provider states depend on the video. Provider playback was not tested.

### Support

Route `/support`, Account → Support. [Support](../src/app/support/page.tsx)
starts with How can we help? and Search help articles. Quick help and
Browse help topics link to articles. Search replaces the browse view with
results or a no-match message. Email Support opens the mail client.

### Help article

Route `/support/[slug]`, Support article link. [Article](../src/app/support/%5Bslug%5D/page.tsx)
renders the selected article and navigation to help topics. Unknown slugs
show a missing article state. Source only.

### Login

Route `/login`, signed-out Account or protected action.
[AuthExperience](../src/components/AuthExperience.tsx) presents email
then password, with recovery and account creation links. Invalid
credentials show an inline error. Successful login returns to the
validated destination. No login credentials were collected in this audit.

### Sign up and account onboarding

Route `/signup`, Account creation. The same auth component uses email,
password, profile fields, country and required legal consent in the
applicable step. Consent links open legal pages. Email confirmation
precedes a usable session when required. `/welcome` redirects into profile
editing. No account was created.

### Recovery

Route `/account/recovery`, login recovery link or email action.
[Recovery](../src/app/account/recovery/page.tsx) requests an email or
accepts a new password from a valid recovery session. Errors and
completion offer return to Log In. No email was requested.

### Confirmation

Route `/account/confirmation`, email confirmation link.
[Confirmation](../src/app/account/confirmation/page.tsx) resolves the
confirmation state and offers Log In. Link validity is required. No
confirmation link was consumed.

### Legal

| Page | Entry and behavior |
| --- | --- |
| `/legal/terms` | Terms link in registration and account settings. Shows the current terms version. |
| `/legal/terms/2026-12-05` | Versioned terms link. Read-only legal text. |
| `/legal/terms/2026-08-07` | Older version link when a historical consent points to it. |
| `/legal/privacy` | Privacy Policy link in registration and account settings. |
| `/legal/copyright` | Copyright and Takedowns link from rights and support contexts. Email link opens a copyright notice draft. |

The [legal pages](../src/app/legal) use a shared readable text layout.
Version-specific entry points depend on the consent flow. Browser
typography and scroll geometry remain unverified.

### Team and creator administration

`/team` redirects to Admin. [Creators](../src/app/team/creators/page.tsx)
and [Releases](../src/app/team/releases/page.tsx) are role-gated routes.
Their direct mobile entry was not found in the observed Admin hub.
The visible Handbook and Brand Kit entries are covered under Admin.
Team routes require an entry-point review before inclusion as mobile
navigation destinations.

### Other iOS comparisons

| Page | Native file | Native behavior | Web reference | Difference | Proposed change | Owner decision | Verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Search | Pending | Pending | Global Search | Pending | Pending | Pending | Source |
| Calendar | Pending | Pending | Calendar | Pending | Pending | Pending | Source |
| Event | Pending | Pending | Event detail | Pending | Pending | Pending | Source |
| Cart | Pending | Pending | Cart | Pending | Pending | Pending | Gated |
| Checkout | Pending | Pending | Checkout | Pending | Pending | Pending | Gated |
| Reader | Pending | Pending | Book reader | Pending | Pending | Pending | Entitlement |
| Launch | Pending | Pending | Interactive launch | Pending | Pending | Pending | Entitlement |
| Videos | Pending | Pending | Video collection | Pending | Pending | Pending | Source |
| Video detail | Pending | Pending | Video playback | Pending | Pending | Pending | Source |
| Support | Pending | Pending | Support | Pending | Pending | Pending | Source |
| Article | Pending | Pending | Help article | Pending | Pending | Pending | Source |
| Login | Pending | Pending | Login | Pending | Pending | Pending | Source |
| Signup | Pending | Pending | Sign up | Pending | Pending | Pending | Source |
| Recovery | Pending | Pending | Recovery | Pending | Pending | Pending | Link required |
| Confirmation | Pending | Pending | Confirmation | Pending | Pending | Pending | Link required |
| Terms | Pending | Pending | Legal | Pending | Pending | Pending | Source |
| Privacy | Pending | Pending | Legal | Pending | Pending | Pending | Source |
| Copyright | Pending | Pending | Legal | Pending | Pending | Pending | Source |
| Team | Pending | Pending | Admin and team | Pending | Pending | Pending | Entry unverified |

## Completeness review

### Evidence and limits

The local Next development build was opened at `http://127.0.0.1:3000/`
from the web baseline above. The signed-in account exposed Admin and Studio.
The owner’s session remains open for review. No forms were submitted,
messages sent, uploads made or production records changed.

| Surface | Browser evidence | Remaining verification |
| --- | --- | --- |
| Home | 320 × 700, 390 × 844 and 430 × 932. Hero width was 288, 358 and 398 respectively. Shelf card widths at 320 and 430 were 138 and 193. | Other category and theme variations |
| Store items | 390 × 844, populated music release, Book, Asset and Game shells | Reader, launch, sample playback and unavailable media |
| Library | 390 × 844, grid and filter inspected, sort and format controls opened | Other account collections and reload persistence |
| Radio | 390 × 844, stopped hero and toolbar | Playback and unavailable state |
| Community | 390 × 844, feed filter and New Post | Author edit, nested reply and error states |
| Account | 390 × 844, account avatar and rows, Settings controls, profile and editor, notification filter, populated Inbox | Conversation and destructive confirmation states |
| Studio | 390 × 844, overview and Add Music, Video, Book, Asset, Game and Event layouts | Approved creator edit records and conditional fields. The audit account did not have creator publishing approval. |
| Admin | 390 × 844, overview, Users and role filter. Creators selected, then All users restored. Release list, detail and moderation menu opened at the default viewport. | Social detail, other permissions and operational tools |
| Appearance | Dark appearance observed in the browser | Light appearance values are source-derived. Changing the account preference would persist a setting. |

### Remaining verification by page

| Page | Constraint and next check |
| --- | --- |
| Discover categories | Books, Assets and Games opened. Check remaining category filter combinations and empty states. Home width checks cover the hero and shelves. |
| Store video, book, asset, game, merch | Inspect eligible content and provider or entitlement states. Merch purchase is gated. |
| Library item, playlist and picker | Open saved variants and an existing playlist without saving edits. The audit session verified the collection and filter. |
| Radio | Stopped hero measured. Playing and stop transitions were left untested to avoid changing playback state. |
| Community edit, thread and reply | Requires an owned post and a populated thread. No drafts were submitted. |
| Conversation | Opening may mark messages read. Geometry remains source-only. |
| Studio editors | Approved creator access and eligible owned records are required for populated edit forms. Add Music geometry was observed. |
| Studio tools | Commerce and review gates limit access. Do not run payout, publish or playlist rebuild actions for visual verification. |
| Admin details | Open read-only release and user detail with authorized data. No moderation or account changes were made. |
| Admin operational tools | The observed mobile hub has no links to most tools. Confirm navigation and permissions with an eligible account. |
| Calendar, support and legal | Calendar month and list controls opened while data loaded. Verify populated dates, article links and long text at narrow and wide phone widths. |
| Authentication and commerce | Confirmation links, account creation, checkout and payment were not exercised. |
| Reader and launch | Require eligible content and, for full access, entitlement. Verify viewport and control behavior with authorized content. |

### Route reconciliation

The route tree was checked against navigation links and conditional actions.
The following paths require particular care when interpreting the inventory.

| Route family | Treatment |
| --- | --- |
| `/store`, `/library/[category]`, `/library/playlists`, `/profile`, `/team`, `/welcome` | Redirect or entry aliases. Their destinations are documented above. |
| `/community/general`, `/community/help`, intent feeds | Shared feed variations. Mobile entry for individual intent links is unverified. |
| `/studio/beats/*`, `/studio/events` | Legacy or routing variants. Verify redirects and eligible entry before treating them as separate mobile screens. |
| `/admin/email`, `/admin/payments`, `/admin/support`, `/admin/fulfillment`, `/admin/errors` | Role-gated source routes. The observed mobile Admin hub did not link to these. Confirm alternate UI entry before counting them as mobile destinations. |
| `/team/creators`, `/team/releases`, `/studio/updates/new`, `/studio/radio` | Source routes with unconfirmed mobile entry. Check role-specific navigation. |
| `/marketing-surface/*` | Separate marketing presentation. Mobile app entry was not established. |
| `/44OS_UI`, `/ui-test`, `/dev/*`, API routes | Development and internal surfaces excluded. |

### Owner review questions

- Should Home hero spacing and shelf sizing at each width be carried into
  the iOS specification as observed, or should the intended token be used?
- Are the gated Admin and Studio tools meant to have mobile navigation
  entries? The observed Admin hub exposes only the links listed above.
- Which commerce and legacy Beat states should be retained in the native
  comparison while their feature gates are off?
- Can an approved creator and a light-appearance session be made available
  for the remaining read-only visual checks?

The source inventory and comparison records are drafted. Full visual
acceptance remains open. Several conditional pages still need rendered
geometry, exact action and error-state checks, and field-by-field validation
under eligible accounts. Do not use this document as proof of complete
mobile or iOS acceptance.

### Documentation checks

- Local Markdown file links and section anchors resolve. Table column counts
  and trailing whitespace were checked.
- `git diff --check` passed.
- `node scripts/printful-contract.mjs` passed.
- `node scripts/music-library-contract.mjs` failed because its Library sort
  assertion still expects Creator (A–Z). The current Library source supports
  Recently Added and Release Date. The script and product code were left
  unchanged during this documentation audit.

## iOS comparison record

Copy this record into each page's comparison subsection during the native
review. A blank value means unreviewed.

| Native source file | Current native value or behavior | Web reference value | Difference | Proposed native change | Owner decision | Verification status |
| --- | --- | --- | --- | --- | --- | --- |
| Pending | Pending | See page above | Pending | Pending | Pending | Not reviewed |
