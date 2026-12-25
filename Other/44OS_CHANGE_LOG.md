# 44OS CHANGE LOG

Updated: 2026-12-24. Completed significant changes and their supporting evidence.
Open work and research live in [Milestones](44OS_MILESTONES.md); stable contracts
and maintenance rules live in [System](44OS_SYSTEM.md).

## 2026-12-25 — Mobile web Studio metrics and Library shelf

- Restored Studio Total Plays and Total Saves cards. Total Plays uses the
  existing creator-wide playback RPC. Git history showed that the old “Library
  Saves” value counted current `library_entries`, so it decreased when a
  member removed a save. Added an append-only `item_save_events` migration and
  owner-scoped total-saves RPC; current free Library entries seed the baseline,
  and future saves remain counted after removal. Missing RPCs render as a dash
  without failing the Studio overview. The migration must be applied in
  Supabase before Total Saves displays a value.
- Restored Creators to the Library landing and reused the Home horizontal
  release shelf for Recently Added, showing eight latest saved releases with
  exactly two covers visible at a time.
- A follow-up Studio screenshot showed the parent dashboard grid gap stacking
  with the card-to-list margin. Mobile Studio now has a 16px toolbar-to-card
  inset and a 32px card-to-list gap. Local visual confirmation remains open.
- Restored the Settings toolbar icon/link and Support row in Account. Local
  source checks and owner visual review remain pending. No production changes
  were made.

## 2026-12-24 — Mobile web Account destinations and Library shelf

- Restored Settings to the Account toolbar with the existing Settings icon and
  returned Support to the Account row list with its circled question-mark icon.
- Added Creators back to the Library collection rows; its existing page shows
  saved creators as a two-column circle-avatar list. Recently Added now uses
  the Home horizontal release shelf styling and swipe behavior for the latest
  eight saved releases.
- Localhost is running at port 3000 for owner review. No production deployment
  was made.

## 2026-12-24 — Mobile web standard panel radius

- Changed the mobile system radius token to 22px for standard Glass panels and
  row lists, Studio/settings form panels, dialogs, and Paper menus. This matches
  the Community post-card radius. Compact picker rows remain 14px and nested
  Community content remains on the existing content radius. iOS and desktop
  values are unchanged.
- CSS was regenerated. At a 404px browser viewport, the Library row panel and
  the system, Glass, and Paper mobile tokens computed to 22px. No deployment
  was made; owner visual acceptance remains pending.

## 2026-12-24 — Large artwork radius family

- Added a dedicated 22px radius for large Studio artwork and video preview
  surfaces, Radio artwork, and release/item detail covers. Smaller floating
  artwork and catalog/profile cards retain their existing radius families.
- CSS regeneration and focused browser verification are pending; no deployment
  was made.

## 2026-12-24 — Library Releases and recent saves

- Renamed the saved Albums collection to Releases and included both visible
  legacy Library release saves and releases represented by saved tracks. The
  follow-up track-membership change now derives Releases from saved tracks, so
  removing the final saved track removes its release from the collection.
- Renamed Artists to Creators, removed row descriptions, and matched the row
  icons at one shared 26px canvas size (rounded album outline, single creator,
  music note). The root collection row inset and all collection page insets now
  match Community’s 16px toolbar-to-content gap; the hidden filter placeholder
  no longer adds grid spacing. Creator grid avatars use circular artwork crops.
- Updated Creators to derive from the saved release collection, with Recently
  Added ordered by each creator’s latest saved release. Releases and Tracks
  default to Recently Added. The Library landing now shows eight recently saved
  releases beneath its collection rows. Collection names live in the toolbar,
  with a shared 16px top inset matching Community; the Recently Added section
  uses 32px spacing below the rows.
- Release saves persist all release tracks. The owner applied the backfill and
  automatic sync trigger, and confirmed existing Releases reappeared. The
  release detail offers per-track removal; the owner confirmed removing a
  single-track release removes it from Tracks and Releases. Multi-track partial
  removal is the remaining owner check. Home release ownership now follows
  saved-track membership, and Save to Library / Remove from Library saves or
  clears the complete release. Home and Library release menus now use the same
  order: Save/Remove Release, Add to Playlist, Add to Queue, Share. Track menus
  use Favorite, Add/Remove Track, Add to Queue, Add to Playlist, with removal in
  the normal menu style. Library collection icons now use centered vinyl and
  single note symbols. The owner
  reported the saved timestamp migration succeeded.
  New Playlist now uses the same square
  artwork upload dimensions and toolbar inset as Studio Add Release. No web
  deployment was made.

- New Playlist and the Add to Playlist creation flow now use the same Studio
  artwork upload surface and “Artwork / Tap to upload” prompt as New Music.
  The name field sits below the artwork with its inner focus border removed.

## 2026-12-24 — Mobile web Library collections

- Replaced the unified Library landing grid with account-style Playlists,
  Albums, Artists, and Tracks rows. Playlists now has its own route and a
  toolbar create button. Albums, Artists, and Tracks expose route filters.
- Kept Albums and Artists derived from `saved_music_tracks`, with Albums
  grouping releases and Artists linking to creator profiles. Tracks uses the
  existing saved-track table and Home Music filters. Track and release menu
  actions now save/remove tracks and albums through existing security-definer
  RPCs; no new migration is needed.
- No deployment or production data change was made. Localhost is running for
  owner review. At a 415px browser viewport, the signed-in browser showed the
  four collection rows and saved Tracks data. The playlist plus opened the
  new-playlist route; filters were visible on Albums, Artists, and Tracks,
  and selecting Single narrowed the Tracks list. A stale duplicate toolbar
  action and an unstable toolbar registration were corrected after browser
  verification. Visual acceptance remains pending.

## 2026-12-23 — Favorite toggle and track menu

- Track menus on web and iOS reflect Favorites membership and offer
  Unfavorite for existing favorites. Successful changes show no toast.
- Removed track sharing from release menus while retaining album sharing.
- Removed the loading text from the Add to Playlist picker. Web preloads
  Favorites membership before opening the track menu.
- The local browser showed Unfavorite, Add to Queue and Add to Playlist.
  The owner reported the Favorites SQL migration succeeded.

## 2026-12-23 — Favorite track action

- Added Favorite, Add to Queue, Add to Playlist and Share Track in that order
  to release track menus on web and iOS.
- Removed system Favorites from the Add to Playlist picker. Favorites tracks
  appear newest added first, and single-track removal preserves other dates.
- Added a dedicated authenticated database function and database tests.
- TypeScript, focused lint, Swift parsing, the isolated web build and the iOS
  Release simulator build passed. The local browser confirmed Favorite first.
  Database tests remain unrun because local Supabase is unavailable.

## 2026-12-23 — Protected Favorites playlist

- Added a per-account Favorites playlist with a white heart, pinned first in
  Library and the playlist picker on web and iOS.
- The migration creates Favorites for existing and new accounts. RLS protects
  its metadata and deletion while allowing track changes.
- Personal playlists retain artwork editing. Saved Tracks remains separate.
- TypeScript, focused web lint, Swift syntax checks, an isolated web webpack
  build and the iOS Release simulator build passed. Database tests remain
  pending because local Supabase is unavailable. The migration has not been
  applied to production.

## 2026-12-23 — Library playlist presentation

- Removed the rectangular fallback header background. The no-cover playlist
  now shows the app shell, and uploaded covers use the shared release
  atmosphere within the playlist page bounds. The local mobile-width browser
  confirmed the no-cover state. Uploaded-cover review remains pending.
- Added Playlist to the mobile Library format filter between EP and Mixtape.
- Playlists without a custom cover use a dark paper placeholder with centered
  white headphones. Tracks no longer supply the playlist cover.
- Removed the empty picker message while retaining the create button.
  Mobile playlist details use the release toolbar overlay behavior.
- TypeScript, focused lint, the mobile shell contract and an isolated webpack
  production build passed. The playlist
  contract stops on an existing Radio label assertion. Mobile review remains
  pending. No production data or release was changed.

## 2026-12-23 — Overlay mobile release toolbars

- Home and Library release toolbars float over the artwork atmosphere.
  More from shelves fit two cards within 16px side insets.
- Mobile release and profile controls now scroll out with the page start
  and return when scrolling back to the top.
- Mobile release track titles use 16px and artist names use 14px.
- The mobile shell contract passed. Phone visual review remains pending.

## 2026-12-23 — Share mobile compact artwork cards

- Removed the Assets tab and its content from web creator profiles. Existing
  assets remain stored and accessible elsewhere.
- Applied Home's 7px artwork-to-title spacing, 5px title-to-artist gap,
  13px title and 12px subtitle to shared catalog cards. Profile artifact
  grids now use the catalog card component.
- New Creators waits for the initial Home release shelf query to settle,
  preventing it from appearing above the shelves while they load.
- TypeScript and focused lint passed with one existing unused-parameter
  warning. Mobile visual review remains pending. Radio and hero art are unchanged.

## 2026-12-23 — Preload mobile Home artwork

- Queue visible Home shelf artwork first, then load remaining cards in the
  background with limited concurrency. Keep the image source mounted and
  reveal it after decoding to avoid broken-image indicators.
- Focused lint, TypeScript and an isolated webpack production build passed.
  iPhone scrolling verification remains pending. No storage backfill or
  production deployment was performed.

## 2026-12-23 — Standardize mobile page-end spacing

- Set the shared scrolling page gutter to 48px and removed duplicate padding
  from Admin, playlist pages and final release-detail sections. Dock dimensions
  and safe-area handling are unchanged. Full-screen views retain their layout.
- Visual review is pending.

## 2026-12-23 — Show message notifications on web

- Restored message events to the notification list and unread count, with
  message previews and links to the conversation. Message rows say “messaged
  you.” Added the Messages filter and retained the left unread highlight
  without the duplicate dot. The existing message trigger supplies these
  events. No database change is required for display.

## 2026-12-23 — Restructure mobile web Settings

- Added Studio-style section panels, segmented appearance controls, read-only
  email, a separate password form, notification controls and Legal links.
- Regenerated application CSS. Focused lint, TypeScript and an isolated
  production build passed. The separate browser tab reached Settings, but
  signed-in mobile visual review remains pending.
  Owner visual review and production release remain pending.

## 2026-12-23 — Refine mobile Settings controls

- Stacked section descriptions below headings, refined accent checks and
  switches, removed device and newsletter rows on mobile, and restored the
  Messages preference. The password Save button sits below its panel.
- Added account-scoped web notification preferences and checks in the web
  push queue and worker. Settings falls back to browser-local preferences
  when the preference service is unavailable. Device delivery requires the
  migration, which is pending owner deployment.
- Added 24px above Appearance and removed the preference-load message.
- Focused lint, TypeScript and the isolated production build passed. Local database tests could not run
  because Docker was unavailable. Signed-in visual review remains pending.

## 2026-12-23 — Combine Admin navigation

- Combined Administration and Resources into one panel, ordered Featured,
  Releases, Users, Brand Kit, Handbook and Social Media.
- The 402 × 810 browser measured 32px from the summary cards to the panel.

## 2026-12-23 — Refine mobile Studio delete actions

- Made Studio delete actions and release confirmation buttons red with white
  text on mobile. Hid beats and sample packs from the mobile Studio overview
  without changing their stored records or desktop visibility.
- At 402 × 810, the browser showed no beat or sample-pack rows and measured
  the release delete button as red with white text. Owner review is pending.

## 2026-12-23 — Align native Studio and account surfaces

- Set Messages, Notifications and Admin opening insets to 24pt and Admin
  card gaps to 8pt. Loaded creator-request counts display zero.
- Combined mobile Studio rows by creation date and labeled videos Video.
  Added compact removable attachments, a New Video picker option and
  24pt editor artwork insets. New forms use bottom Publish actions and
  edit forms use Save Changes.
- The iPhone 17 build and focused Studio editor UI test passed. The full
  unit suite retains unrelated Account, root navigation and Cart fixture
  failures. Owner visual review remains pending. No release was submitted.

## 2026-12-23 — Consolidate mobile Studio overview and actions

- Set the mobile Studio editor artwork, Messages and Notifications opening
  insets to 24px. Admin summary cards start 24px below the toolbar and use
  8px row and column gaps. The 402 × 810 browser measured these values on
  the available routes, including both Admin card directions. The Event
  edit route shares the editor styling and was not checked with a live event.
- Show zero Creator Requests when the loaded summary has no count. The
  mobile Admin browser displayed 0 for the current account.
- Combined mobile Studio content into one chronological panel, sorted by
  creation time. Video and Sample Pack rows use their content labels.
- Added bottom Publish actions to new Music, Video and Event forms on mobile.
  Updated event release selection to use the shared attachment UI.
- Made the Studio discard actions equal size with 16px side insets and a
  red, white-text Discard button.
- The 402 × 810 browser showed one Studio panel with 20 rows and a 24px
  toolbar gap. The discard buttons measured 164 × 50px each. No content was
  published or deleted during verification. Owner review remains pending.

## 2026-12-23 — Unify selected mobile Studio attachments

- Reused Community mention styling for selected releases and videos, with
  a removable X in place of the Change button.
- Video rows show only the title and use a square-filling thumbnail.
  Release rows retain the creator name.
- Checked the selected video row and its removal in an unsaved mobile
  browser draft. No production data was changed.

## 2026-12-23 — Update mobile web Studio attachments and scrolling

- Reused the compact attachment controls and existing pickers for Music
  visuals and Video related releases. The New Video option has a plus
  thumbnail and left-aligned uppercase text without a service label.
- Constrained the mobile app shell to the viewport and kept file input focus
  from scrolling the document below the navigation bar.
- Checked the video picker and scrolled the Music editor in a separate
  402 × 810 browser tab. The document stayed 810px tall and navigation stayed
  at y=748–810 while the content pane scrolled. Phone file picker behavior
  and owner review remain pending. No production release was made.
- Scoped lint, typecheck and the mobile safe-area contract passed. The isolated
  Webpack production build passed after Turbopack rejected the temporary
  dependency symlink.

## 2026-12-23 — Align iOS Studio with mobile web

- Updated overview rows, artwork slots, status badges and connected event rows.
- Switched Sample Pack ZIP and preview audio uploads to the compact
  Music-style upload fields on web and iOS.
- Removed Add Asset from the web and iOS Studio creation menus. Existing
  assets remain available for editing.
- The focused menu test failed to locate Add Music in the preview fixture.
  Its fixture was changed to live Studio navigation and has not been rerun.
- Added circular profile avatars beside names and usernames in the
  collaborator picker to match mobile web.
- Restricted the iOS video release picker to published catalog items,
  retaining existing attachments separately for editing.
- Aligned Music, Video, Asset and Event editor controls and validation.
  Added ordered track collaborator selection and encrypted device-local
  draft recovery for Music, Assets and Events.
- Swift syntax passed for 203 files. The focused iPhone 17 Studio editor UI
  test passed with offline fixtures. The full unit suite passed 433 of 436
  tests, with unrelated account, cart and root navigation fixture failures.
- Edited document links resolve. The documentation-reading music-library
  contract check fails on its existing Library sort assertion.
- Source changes remain local pending owner review. No production data or
  releases were changed.
- The Release build succeeded and launched on the existing iPhone 17 simulator
  without a reset. Build log `build_run_sim_2026-12-23T14-38-10-921Z_pid40730_e8de53a0.log`.

## 2026-12-23 — Update mobile web inbox rows

- Allow two lines of message preview text on mobile web.
- Reuse the notification swipe threshold to reveal a red removal action or
  open confirmation on a full swipe. Confirmed removal uses the existing
  member-scoped archive operation and preserves the other participant's history.
- Verified mobile preview styling in the browser. No live conversations were
  removed during verification.

## 2026-12-23 — Record notification acceptance

- The owner accepted notifications on iOS and mobile web. Database cleanup
  testing and production release remain tracked separately in Milestones.

## 2026-12-23 — Align notification dismissal and deleted-content handling

- Restored 170 hidden notification IDs for OLSTEN44 with owner authorization,
  preserving read state. No other account was changed.
- Added iOS right-swipe dismissal using account-level hidden state. Web now
  respects server-side restoration and both clients omit unavailable post
  destinations.
- Prepared a forward migration to remove social notifications on post or
  reply deletion and clean existing orphaned references. Three missing-post
  references were found for the owner account. The migration is unapplied.
- The focused iPhone 17 notification UI test and dismissal unit test passed.
  The full unit suite finished with 429 passing and five unrelated failures
  in tab, cart, Studio and account tests. Updated stale notification assertions.
  The Release app built and launched on the existing simulator.
- Web build, typecheck, scoped lint and notification contracts passed.
  Local database tests remain blocked by the unavailable Docker daemon.

## 2026-12-23 — Add mobile web notification gestures

- Left swipes reveal a red dismiss area with a white X, expanding across
  the row as the swipe continues.
  A swipe past 75% of the row dismisses on release. Dismissal uses the
  existing account-level hidden state and leaves the source notification intact.
- Right swipes from the left edge navigate back, with Account as the fallback.
- Verified the reveal and back navigation in the mobile browser. The gesture
  threshold contract, scoped lint and typecheck passed. Live dismissal was
  not exercised against account data.

## 2026-12-22 — Update mobile web notification rows

- Combined actor and action titles, shortened mention copy, and added
  two-line previews from visible posts and replies.
- Achievement rows now use circular library glyphs and show the achievement
  name beneath the title.
- Web notifications omit achievements from the list and filter. Mobile rows
  use 32px circles and 8px title gaps, with circles centered against the
  title line.
- Mobile web retains its 16px screen gutter and uses 16px inside the
  panel on both sides. The chevron’s shared negative margin is removed
  for these rows. Verified in the mobile browser.
- iOS uses matching row spacing and omits Mark All as Read from the filter
  menu. Both filters retain All, Likes, Replies and Mentions.
- Reduced notification title typography to 14px on mobile web and 14pt on
  iOS, with Dynamic Type scaling retained. Mobile web previews now use 14px
  regular text. The iOS preview remains unchanged.
- Swift syntax passed. Native build verification was blocked by sandbox
  permissions on Xcode's compiler and package caches.
- Scoped lint, typecheck, production build and notification source contract
  passed. An authenticated local browser showed the updated rows. Owner review
  and the iOS alignment remain pending. No production deployment was made.

## 2026-12-22 — Align iOS Library formats and Studio actions

- Library filters now offer All Formats, Album, Single, Mixtape and EP.
  Books and games are excluded from the visible collection and Library search.
- Studio hides Library Saves and Total Plays, along with book and game
  sections and creation actions. The add menu offers Music, Video, Asset
  and Event.
- Focused Library and Studio UI checks passed on iPhone 17. The signed
  Release build was installed for owner review.
- The new Library format unit test passed. The full unit suite still reports
  26 unrelated issues in Studio, cart, account and root-toolbar assertions.

## 2026-12-22 — Align iOS Home artist shelves with mobile web

- Restored the four Home categories and added per-artist release shelves,
  ordered by latest release date. Featured releases count toward ordering
  but do not repeat in the shelves.
- Matched Home artwork, card typography and spacing to mobile web. The
  featured card shows its title and artist over a bottom blur.
- Added the creator directory and its sort options. The focused iPhone 17
  category UI smoke passed. Device comparison remains pending.

## 2026-12-22 — Adjust mobile card shadows by theme

- Restored existing mobile card shadows in light mode. Dark-mode cards remain
  shadow-free. Desktop styling is unchanged.

## 2026-12-22 — Adjust mobile Home shelf spacing

- Consecutive Home shelf headings now sit 32px below the preceding artist
  label, up from 24px. Card-internal spacing is unchanged.

## 2026-12-22 — Reduce mobile Home artwork memory pressure

- Artist shelves request 600px WebP thumbnails for eligible published covers,
  load covers ahead of scrolling and retain their sources after the first load.
  Failed or unsupported thumbnails fall back to originals. Card geometry stays
  fixed and release pages retain original artwork.
- Local mobile-sized Chromium checks verified thumbnail dimensions and zero
  source removals while scrolling down and back. Installed iPhone web app
  verification remains pending.

## 2026-12-22 — Remove mobile card shadows

- Shared catalog artwork and mobile card surfaces no longer cast shadows.
  Focus outlines remain available. A 402px local browser check confirmed
  shadow-free Home catalog artwork and creator avatars in both themes.

## 2026-12-22 — Adjust mobile Home card typography

- Home shelf release titles use 13px semibold with 13px line height. Artist names use
  12px regular with 12px line height. Mobile catalog titles now stay on one
  line and truncate with an ellipsis.
  Home artist shelves use 7px from artwork to title and 5px from title to artist.
- Shared catalog artwork uses a 10px corner radius. Removed the floating artwork
  override that kept it at 18px. An isolated 402px browser check confirmed
  10px on Home and Music cards.

## 2026-12-22 — Tighten mobile Home sections

- The final creator names sit 24px above the mobile navigation bar at
  maximum scroll. An isolated browser check confirmed the gap.
- Artist shelves reserve space for the tallest card across the entire shelf.
  The next title stays in place when scrolling between one-line and two-line
  titles. Browser checks confirmed unchanged shelf height and title position
  during horizontal scrolling.

## 2026-12-22 — Adjust mobile browse tabs

- Restored the shared stretched tab styling and selected-tab underline.
  Labels are centered in their tabs, leaving space inside the outer edges.
- Home, Music, Videos and Creators content sits 24px below the tab rail.
  Inactive labels use the navigation's neutral gray and selection uses accent.
- An isolated 402px browser check confirmed spacing, equal widths and colors.

## 2026-12-22 — Simplify mobile Home shelves

- Mobile Home keeps New Creators below the artist shelves and removes
  Browse Videos and Browse Assets. Their browse routes remain available.

## 2026-12-22 — Add creator sorting and update shelf headings

- Creators uses the shared circular route loader and filter popover, with
  Recently Joined and Alphabetical sorting.
- Home artist shelves now read “New from [artist]”.
- Isolated mobile browser checks verified sorting and shelf headings.

## 2026-12-22 — Rank artist shelves by release date

- Mobile Home ranks each artist by their latest published music release date,
  including the featured release. The featured card remains excluded from
  shelf contents. Missing release dates fall back to upload time.
- Shelves refresh on Home entry, window focus, and every minute while visible.
  Read-only catalog inspection, typecheck and scoped lint verified the change.

## 2026-12-22 — Restore mobile browse tabs

- Removed Browse Music from mobile Home. Artist shelves are followed by
  Browse Videos, Browse Assets and Browse Creators.
- Aligned the tab-to-content gap across the mobile browse pages at 16px.
  Isolated 402px browser checks verified the gap and Home shelf order.
- Replaced the four Home category panels with Featured, Music, Videos and
  Creators tabs. Assets remains accessible from its Home shelf.
- Artist shelf cards now sort by release date, falling back to upload time
  when a release date is unavailable. Shelf order remains based on upload time.
- Typecheck, scoped lint, CSS generation and isolated mobile tab checks passed.

## 2026-12-22 — Add artist discovery shelves

- Mobile Home displays a Discover shelf above Browse Music for each primary
  artist with published music remaining after excluding the featured release.
  Shelves and their up to ten releases are ordered by upload time, newest
  first. Each arrow links to the artist profile.
- Typecheck, scoped lint and isolated mobile browser checks verified six
  current shelves and their profile links. No production push was made.

## 2026-12-22 — Add mobile Home category cards

- Four glass panels beneath the featured release link to Music, Videos,
  Assets and Creators. They use the Account row title typography.
- Typecheck, scoped lint, CSS generation and isolated mobile layout checks
  passed. Desktop Home is unchanged.

## 2026-12-22 — Add the Creators browse directory

- Mobile Home places Browse Creators after Browse Assets and links its arrow
  to `/creators`. The directory lists published creator and admin profiles
  with avatars, newest joined first, using the shared circular creator cards.
- Typecheck, scoped lint, CSS generation and isolated mobile browser checks
  passed. No production deployment was performed.

## 2026-12-22 — Trial dedicated mobile browse pages

- Mobile Home hides the category rail and links Browse Music, Browse Videos
  and Browse Assets to `/music`, `/videos` and `/assets`. Existing browse
  functionality and legacy store routes remain available.
- Typecheck, scoped lint, CSS generation, local HTTP route checks and an
  isolated mobile Home preview passed. Owner visual review is pending.

## 2026-12-22 — Restore the featured release overlay

- Mobile Home places the title and artist over the lower-left artwork with
  a 16px inset. The entire card remains clickable. Desktop is unchanged.

## 2026-12-22 — Simplify the Home featured release

- The linked artwork card now displays the release title and artist name.
  Removed the Featured Release eyebrow and Explore release action.

## 2026-12-22 — Retire books from mobile web

- Removed Books from mobile Discover, Library, Search, creator profile tabs
  and Studio creation. Mobile Studio also omits Games. Library format
  choices now use Album, Single, Mixtape and EP.
- Applied the guarded free-book cleanup to Supabase and recorded migration
  `20261222060000`. Verification found zero book Library rows, active
  entitlements and active offers. Archived catalog and audit history remain.
  Web changes are local. No build was pushed and iOS code was unchanged.

## 2026-12-22 — Preserve full-frame profile photos

- Web profile editing now previews the entire source photo and lets members
  choose the square avatar crop. New uploads retain a separate full-frame
  profile image. The header stays bounded, top-aligned and dissolved below.
- Existing profiles retain their current image. A nullable forward migration
  adds the full-frame URL without backfilling or modifying existing data.
- Crop geometry, scoped lint, typecheck, isolated production build, local
  smoke and contract checks, and a synthetic portrait preview/export passed.
  Production status is recorded in Milestones.
- Recorded the owner's instruction to handle production build pushes
  personally from the terminal. No production push or migration was run.

## 2026-12-22 — Notification visibility and source integrity

- Removed direct messages from in-app notification lists and badges on web
  and iOS while retaining Inbox and push delivery. Filters now follow All,
  Likes, Replies, Mentions, Achievements.
- Both clients check linked replies against canonical sources,
  deduplicate achievement and social source identities, and omit unavailable
  senders. Native continuation pages also deduplicate against loaded sources.
- Prepared database guards, read-state-preserving social event cleanup,
  read-only source and delivery audits, and SQL regression tests. TELLALI
  cleanup was reported successful by the owner. Talia's missing canonical
  sources remain unconfirmed in legacy storage.
- Web typecheck, scoped lint and build and the focused iPhone 17 notification
  UI test passed. Native unit tests passed 427/432, with five unrelated
  failures. Full web lint reports five unrelated errors. Local PostgreSQL
  could not be reached. No production changes or deployment were made.

## 2026-12-22 — Prepare notification deduplication

- Added source-based display deduplication on web and iOS. A pending
  migration merges confirmed duplicate social events, preserves read state,
  and adds database uniqueness before push delivery. Legacy messages without
  source IDs and similar-looking distinct replies remain untouched.
- Added a read-only audit of event types, duplicate source keys, candidates
  and deployed triggers. The exact production cause remains unverified until
  the audit is run. No production data was changed.

## 2026-12-22 — Remove deleted senders from notifications

- Web excludes social notifications whose sender profile is unavailable.
  A pending Supabase migration removes existing identifiable notifications
  from deleted accounts and prevents new ones from being inserted.
- The browser no longer showed the reported evntura entries. Scoped lint,
  typecheck and the web build passed. The SQL test could not connect to local
  Postgres. The migration has not been applied to production.

## 2026-12-22 — Align web Notifications chevrons and loading

- The owner accepted the Account hub. Mobile web Notifications now uses the
  shared chevron and shows the standard spinner during the initial fetch.
- Scoped lint, typecheck and CSS generation passed. Notification content and
  native screens remain unchanged for review.

## 2026-12-22 — Refine Account symbols and connected rows

- Mobile web shared list panels use a 22px radius and a smaller tertiary
  chevron. Native connected-list dividers use the same 7% hairline.
- Updated Account symbols and mobile row typography. Native Account now
  uses the web's 56pt avatar, 8pt name gap and 20pt panel gap.
- Account remains pending owner review. Inbox and Notifications content
  remain outside this pass.
- Web build, typecheck and scoped lint passed. Swift syntax, the focused
  iPhone 17 logout test and the Debug launch passed. The browser check
  confirmed Account content at desktop width.

## 2026-12-22 — Align the main Account hub

- Added Log Out to the native Account hub and matched the Admin subtitle
  to web. Web leading symbols now use white at 22px with updated Profile
  and Inbox drawings. Notification, chevron and subpage styling is unchanged.
- Scoped web lint, typecheck and an isolated production build passed.
  Swift syntax, the focused iPhone 17 offline logout UI test and the Debug
  simulator launch passed. Owner visual review remains pending.

## 2026-12-22 — Close Community alignment

- The owner accepted the Community feed, post page and nested reply chain.
  New Post field spacing is 8pt on iOS, matching mobile web. The main
  thread post now has a bookmark aligned below its menu on both platforms.
- Focused iPhone 17 mention-selection and inline-reply/bookmark UI tests
  passed. The Debug build launched successfully. Web typecheck and scoped
  lint passed with one existing warning. The native suite passed 426/431
  tests, with five existing failures in unrelated checks.
- Home, Community, Radio and the main Library have owner acceptance.
  Live Radio playlist-save verification remains separately tracked.
- The empty conversation state now matches the single-line reply composer
  height on mobile web and iOS. Mobile browser verification measured both
  at 149.5px. Scoped lint, typecheck, Swift syntax and the iPhone 17 Debug
  build passed. The owner accepted the final adjustment.

## 2026-12-22 — Align iOS Community Post replies

- Open Reply controls now use the accent color for the bubble and label.
  The thread starts 16pt below the toolbar content boundary, matching mobile web.
  Swift syntax and the focused iPhone 17 reply UI test passed. The unit
  suite again passed 426/431 tests.
- Replaced the thread's bottom reply control and reply sheet with inline
  composers beneath the selected post or reply. Drafts survive toggling and
  switching targets, and retries retain their submission identifier.
- Unified thread action symbols and typography, aligned reply actions with
  their text, and connected nested composer avatars with the 2pt hairline.
- The iPhone 17 Debug build and Swift syntax check passed. The unit suite
  passed 426 of 431 tests, with five existing failures outside this work.
  The focused iPhone 17 inline-reply UI test passed against offline fixtures,
  with root and nested screenshots reviewed. The broader Community journey
  failed later on an unrelated New Post editor assertion. The latest Debug
  build launched on the existing iPhone 17 simulator. Both repositories passed
  whitespace checks. No release was performed.

## 2026-12-22 — Align the mobile web post page

- The owner accepted the main Community feed and filters. The thread's root
  card now shares the feed's mobile geometry, action symbols and typography
  while retaining its connected corners. The inline composer name matches
  the header. Reply behavior and iOS remain unchanged.
- Scoped lint, typecheck, production build and whitespace checks passed.
  The example thread and composer opened in a separate browser tab.
  Mobile visual acceptance remains pending. No deployment was performed.
- Shared the feed's 4px icon-to-count and 24px action-group spacing with
  the thread root on mobile web.
- Mobile post and reply actions now show Reply beside the speech bubble
  in place of its count. Reply rows use the main post's action symbols.
- Thread speech bubbles stay outlined and Reply uses the heart count's
  17px text and 4px icon gap.
- The mobile thread's Reply label now has an 8px icon gap and sits 1px higher.
- Thread action spacing follows the visible heart or its count. Reply
  headers center the name, date and menu with the avatar.
- Removed the thread root's inherited minimum action width and reserved
  horizontal hit area without adding layout space.
- Reply actions now start at the reply text column, using the same 8px
  speech-bubble-to-Reply gap as the root post.
- The mobile inline composer submits with a Post label.

## 2026-12-22 — Align the mobile Community feed

- Added the native My Posts audience option and content-sized filter menu.
  Matched the 8-unit card gaps, action symbol heights and author avatar geometry.
- Mobile web now loads 80 posts initially and 50 per subsequent page,
  retains access to older filtered posts, and uses borderless avatars,
  15px mentioned-release titles and a separately drawn reply symbol.
- Web typecheck and production build passed. Scoped lint reported one
  existing unused-variable warning. Swift syntax and the focused iPhone 17
  My Posts test passed. The unit suite passed 426 of 431 tests, with five
  failures in unrelated Studio, account, root toolbar and cart checks.
  Owner visual review remains pending. No release was performed.
- Standardized main-feed content spacing to 16, with 10 from avatar to
  author and 26 from a release panel to action icon boxes. Native controls
  retain their 44pt touch targets.
- Matched native action symbols to the mobile web shapes and aligned the
  heart with the avatar. Action centers sit 32 units from adjacent content
  and the card bottom. Mobile web cards use a uniform 1px border.
- Made the filled native reply symbol explicitly white without a stroke.
  Aligned the menu and bookmark columns and strengthened mobile web dots.
  The iPhone 17 Debug build launched successfully. Owner review is pending.

## 2026-12-22 — Align the native Library collection

- Replaced category tabs and the standalone sort control with the mobile
  Library filter menu. Combined playlists and saved items in a square,
  borderless two-column grid with matching typography and spacing.
- Removed New Playlist from the filter. Playlist creation remains available
  through the add-to-playlist flow.
- Swift syntax, the focused main-filter UI test and the iPhone 17 Debug
  build passed. The live signed-in Library was visible in the existing
  simulator. The unit suite passed 426 tests with five existing failures.
  Visual acceptance remains pending.

## 2026-12-22 — Align native Library search

- Opened Library search as a dedicated destination with the field on the left,
  Close on the right and live, flat Library results. The collection filters
  are preserved on return. Home search remains unchanged.
- The focused iPhone 17 search test verified live matches, control placement,
  Close and filter restoration. The owner accepted Library search.

## 2026-12-22 — Accept Radio and restart Library review

- The owner accepted Radio. The iPhone 17 Debug build was rebuilt and launched
  with public platform configuration. The simulator displayed the signed-in
  Library and its saved artwork.

## 2026-12-22 — Restore mobile Radio artwork press feedback

- Added pointer and keyboard press handling with the native 0.97 scale and
  150ms ease-out transition. Brief taps retain visible feedback.
- Reduced-motion users receive an opacity change. Focused lint, typecheck
  and diff checks passed. Mobile visual acceptance remains open.

## 2026-12-22 — Adjust mobile web navigation

- Lowered Account by 1px for optical alignment with Library.
- Enlarged Account while retaining the shared bottom alignment. The shoulder
  cutout now follows the circle's center for a more even inset.
- Trimmed Account's lower shoulder curve for more space inside the circle
  and moved the head slightly down.
- Enlarged Account to match Home's height and bottom alignment.
- Narrowed Library's front rectangle, removed its stroke, and shortened the
  upper bars to maintain a centered stepped stack.
- Enlarged Library to match Radio's visual size and aligned the solid front
  rectangle's bottom edge with the other symbols.
- Separated the vintage Radio antenna from its body, angled it upward to the
  right above the grille's left edge, and corrected the dial proportions for
  horizontal scaling. Centered the grille vertically with equal line spacing.
- Kept all five navigation symbols filled in both states. Selection changes
  only their color.
- Trialed a vintage Radio symbol with an antenna, speaker grille and dial.
  Widened it horizontally while retaining its height.
- Extended Radio's outer waves to the shared bottom baseline. After review,
  tightened the gap between the waves for another visual comparison.
- Widened Radio's waves and extended them to the Home and Community
  symbol baseline.
- Matched Radio's scale to Home and spaced its two waves per side around a
  solid center dot.
- Enlarged Community alongside Home and refined its two-person silhouette
  with wider, lower, rounded shoulders. Community now has an additional
  horizontal enlargement for comparison with iOS.
- Changed selected navigation symbols and labels to primary text (white in
  dark mode). Unselected items use the tab rail's secondary gray.
- Enlarged the Home symbol visually by 22% for comparison with iOS. Its
  layout frame and the other navigation symbols remain unchanged.
- Kept the 62px navigation height and increased the symbol-to-label gap to
  5px. Replaced mobile navigation artwork with custom symbols in a shared
  23px frame, using filled selected states where appropriate. All selected
  symbols and labels use the accent color. Desktop navigation is unchanged.
- Web build, typecheck, focused lint and diff checks passed. Mobile visual
  acceptance remains open. No deployment was made.

## 2026-12-22 — Refine Radio options and playlist access

- Replaced the iOS Radio menu with a content-sized system popover using
  symmetrical side padding. Add to Playlist opens the shared picker for the
  current station track or explains the sign-in requirement.
- Mobile web Radio options now use matching 16px edge-to-text insets.
- The focused iPhone 17 Radio and signed-in picker UI tests passed. Web build,
  typecheck, focused lint and Swift syntax passed. The native unit suite passed
  426 tests with five existing account, shell and Studio failures. A live
  playlist save was not performed. No deployment was made.

## 2026-12-22 — Accept Radio visual alignment

- The owner accepted the Radio visual changes. The iOS Add to Playlist action
  and shared playlist sheet are already implemented. Signed-in save verification
  remains open and is tracked in Milestones. No production write was performed.

## 2026-12-22 — Synchronize Radio playback and add artwork controls

- Web and iOS now correct active playback against the shared station clock,
  refresh it every 30 seconds and use playlist-entry identity for repeated
  tracks. Snapshot request midpoints reduce network timing bias.
- Native Radio now updates its blurred artwork backdrop with the current track,
  following the web treatment. Both clients let listeners tap the artwork to
  Play/Stop with brief, reduced-motion-aware press feedback. Title and artist
  links remain available. Web Radio toolbar symbols were adjusted to 24px.
- Web typecheck, focused lint, build and Radio/native contract checks passed.
  The iPhone 17 Debug build and focused Radio UI test passed. The native unit
  suite passed 426 tests with five existing account, shell and Studio failures.
  Browser verification covered artwork toggling and the options menu.
- Cross-device audio timing has not been measured directly. Playback sync is
  best effort and subject to buffering and platform policies. No deployment,
  Apple submission or production data changes were made.

## 2026-12-22 — Align native Radio with mobile web

- Moved Play/Stop to the leading toolbar and grouped Add to Playlist and Share
  in the trailing options menu. Removed the in-page playback control and
  eyebrow.
- Centered the artwork and text group, with a 64pt side inset, 18pt artwork
  radius, 32pt artwork-to-title gap and 4pt title-to-artist gap. Added
  single-line scrolling for long titles during playback and retained links
  to the release, track and artist.
- The iPhone 17 Debug build, focused Radio UI test and Swift syntax check
  passed. The unit suite passed 422 tests with the five previously recorded
  account, shell and Studio failures. Owner visual acceptance remains open.
  No deployment or Apple submission was made.

## 2026-12-22 — Accept Home, Search and Calendar parity

- The owner completed the side-by-side review and accepted Home, global Search
  and Calendar across mobile web and iOS. The fixes cover navigation, filters,
  result presentation, spacing, toolbar symbols and calendar layout.
- Local review used web base `1edef8a2` and iOS base `dda7393` with working-tree
  changes, on iPhone 17 Simulator with Debug 1.1 build 7. Focused native UI
  checks and web build checks passed. The native unit suite still had five
  existing failures recorded in Milestones.
- Acceptance applies to these three pages. No production deployment or Apple
  submission was made.

## 2026-12-22 — Align mobile Discover navigation

- Removed Games from mobile Home, Library and search surfaces while keeping
  desktop web access. Home categories now place Assets before Books.
- Integrated web Videos into the shared Discover rail and filter, retaining
  the old URL as a redirect. Removed the extra grid gap above video results.
- Extended native Home and profile tab rails to the screen edges while
  retaining their 16pt content insets and scrolling behavior. Home now
  stretches tabs across the available width when they fit. Mobile web uses
  a 3px selected underline and retains gray unselected labels.
- Web lint, typecheck and build passed. The iPhone 17 Debug build launched
  successfully. Browser verification confirmed the shared Videos filter and
  corrected spacing. The focused iPhone 17 Discover UI test passed. The unit
  suite passed 422 tests and failed five existing account, shell and Studio
  assertions. No release was made.

## 2026-12-22 — Reuse the web Calendar toolbar symbol

- Home and the Calendar view toggle share the same calendar drawing. Verified
  the toggle in a separate browser tab.

## 2026-12-22 — Align native and web Calendar details

- Bolded today on web and retained the native emphasis. Both clients now
  truncate calendar row titles to one line. Native Calendar uses Monday-first
  weeks, 44pt month controls and a 16pt row panel radius matching mobile web.
- Web lint, typecheck and build passed. Native Debug build, Swift syntax and
  the focused iPhone 17 calendar UI test passed. The unit suite passed 422
  tests and failed five existing account, shell and Studio assertions.
- Visual acceptance remains open. No release was made.

## 2026-12-22 — Widen the web Calendar list symbol

- Extended the list strokes and spaced the dots farther left within the
  existing 24px toolbar symbol frame. Verified the view toggle in a separate
  browser tab. Native styling remains unchanged.

## 2026-12-22 — Align web Calendar insets and weeks

- Removed the duplicate 16px mobile calendar inset. Month controls now align
  with the toolbar controls and use centered 24px chevrons.
- Calendar grids start Monday and end Sunday on web. Browser measurements
  confirmed 16px edges and aligned 44px controls. Month navigation passed in
  a separate review tab. Native Calendar and production remain unchanged.

## 2026-12-22 — Refine the web Calendar toolbar symbol

- Added a date grid and adjusted the outline proportions of the Home
  Calendar symbol. Its filled header replaces the binding rings. The original
  web drawing retains its 20px frame.

## 2026-12-22 — Standardize circular web toolbar symbols

- Circular toolbar controls use 24px symbol frames, excluding contextual
  ellipsis menus. Other UI symbols and button diameters retain their sizes.
- Mobile Home was reviewed in a separate browser tab. The owner accepted
  24px for the web toolbar symbols. Production release remains unapproved.

## 2026-12-22 — Match web toolbar symbols

- Set web toolbar Search and Home Calendar symbol frames to 20px. Search uses
  a rounded, heavier magnifying glass stroke. Button dimensions are unchanged.
- Confirmed the Home toolbar in the mobile browser. Targeted lint, TypeScript
  and production build passed. No production release was made.

## 2026-12-22 — Unify circular avatar framing

- Circular profile images now use top-centered cover framing across clients,
  including legacy portrait uploads. Square uploads preserve their crop.
- Removed the transient iOS “Keep typing” search prompt.
- Browser computed styles confirmed the framing on Search and Home. Native
  visual acceptance remains open. Swift syntax, the Debug build and focused
  Search and Community profile UI tests passed. The Community profile test
  was updated for the current Posts-first layout. Web typecheck and build
  passed. Native unit tests passed 422 and failed five existing assertions.
  No production data or release changed.

## 2026-12-22 — Align global search results

- Web search now displays results while typing. Both clients label account
  results Members. Native Search uses category headings and artwork cards.
- Mobile web and iOS use 32px/pt between search sections and 12px/pt from
  headings to content. Browser measurements confirmed the 32px section gap.
- iOS now includes visible published posts by matching member author IDs.
  A regression test covers display names, handles and bio-only exclusions.
- Swift syntax and the web production build passed. The native unit scheme
  passed 422 tests and failed the same five existing account, shell and Studio
  assertions. The focused iPhone 17 Search UI test passed. Live native author
  search still needs owner review.
- Owner side-by-side acceptance remains open. No production release was made.

## 2026-12-22 — Align Home presentation across clients

- Updated iOS Home tabs, featured artwork and overlay, section spacing, square
  catalog cards, creator shelves and filter selections. Videos show one
  full-width preview per scroll page. Native toolbar and menus remain native.
- Video creator filters on web and iOS use “All Creators,” matching the
  other Discover categories.
- Web Home Books, Assets and Games now show type subtitles, matching iOS.
  The local browser showed Artbook, Sample Pack and Interactive Experience.
- Web New Creators excludes the platform's 44 identity, matching iOS.
  The owner accepted Home on 2026-12-22.
- Debug iPhone 17 build and focused primary-navigation UI test passed.
  Swift syntax passed for 200 files. Unit tests passed 421 and failed 5 in
  account, shell and Studio contract assertions. Web lint passed with one
  existing unused-variable warning, TypeScript, catalog contract and production
  build passed. The owner accepted Home. No release was made.

## 2026-12-30 — Record mobile web experience inventory

- Added the [page-by-page mobile web audit](44OS_MOBILE_WEB_EXPERIENCE_AUDIT.md)
  with source references, observed phone-width measurements and pending
  native comparison records. Visual acceptance remains open. No product
  or native code changed.

## 2026-12-21 — Collect mobile design values for iOS review

- Added [mobile design values](44OS_MOBILE_DESIGN_VALUES.md) with source
  references for spacing, radii, controls, typography and surface behavior.
- Recorded the difference between the historical 11px artwork pass and the
  current 18px floating artwork token for owner review. No product code changed.

## 2026-12-21 — Adjust mobile collaborator cards

- Set item page collaborator carousels to two cards per view, matching Home.

## 2026-12-21 — Display public track collaborators

- Renamed the section Collaborators. Mobile Home shows two cards and release
  collaborators show three. Release 0001 prioritizes 4LAYM3, TELLALI and Talia
  in the carousel while retaining other credits in track order.
- Added linked, comma-separated collaborator names to Store and Library track
  lists and a shared creator carousel ordered by first track appearance.
- Unified Community and carousel photo framing for legacy portrait uploads.
- Locally verified Store credits and profile links in the browser. Inspected
  Community and Home image geometry. Production deployment remains unverified.

## 2026-12-21 — Refine Studio music editing

- Removed usernames from selected collaborator fields and aligned remove icons.
- Replaced the Edit Music back control with a discard action and added restoration
  of previously saved track audio to the draft. The owner’s open editor was
  restored for track 4. A read-only query confirmed its stored audio remained
  present. No production audio was changed.
- The owner reported successful execution of the collaborator migration in
  Supabase. Independent production migration verification remains open.

## 2026-12-21 — Align Studio fields and collaborator artwork

- Kept standard Studio inputs at their existing heights. Added a Studio-only
  52px audio/collaborator field with 8px insets, aligned text rails, and primary
  text for filled values. Collaborator avatars use the circular mention layout.
- Replaced the waveform icon with a music note icon and removed legacy
  timestamp prefixes from displayed audio filenames. Legacy sanitized names
  retain their available spelling.

## 2026-12-21 — Studio track collaborator credits

- Added compact audio upload controls and a shared release-mention picker for
  per-track creator credits, including eligible creator admins.
- Set 8px between track fields and 16px below the collaborator field.
- Added a migration for ordered credits, validation and review snapshots.
  Local rollback fixture tests passed. Production migration and deployment
  remain pending. Public track-list credits are planned separately.

## 2026-12-21 — Retire the review achievement

- Removed Left Your Mark from web Studio and the supported achievement catalog.
- Added a migration to remove its definitions, unlocks, notifications and
  submission snapshots, prevent recreation, and award newly eligible Trophies.
- Local Supabase fixture tests passed with rollback. The owner reported successful
  execution in the production SQL Editor. Production data was not independently
  queried. Native Studio already excludes the review achievement.

## 2026-12-21 — Place reply composer in the thread

- Replaced the fixed bottom reply bar with a rounded inline text composer
  beneath its target, with a circular save control and cancel action.
- Local mobile browser inspection confirmed root placement and 22px corners.
  No reply was submitted during verification.
- Refined the composer into a borderless row with a 16px inset, opposing
  circular controls and a divider before the next reply. Local browser checks
  confirmed the inset, divider and controls.
- Updated the row to show the author’s avatar and name, an expanding single-line
  text field and a compact Reply button. The speech bubble toggles the composer
  and drafts are retained while switching targets.
- Connected the target reply avatar to the composer avatar on mobile.
- Kept the open reply control and count accented during hover.
- Matched mobile connector width to avatar borders without overlap, tightened
  nested reply spacing and made the Reply button transparent with 8px vertical
  and 16px horizontal padding.
- Matched connector color to the row-divider token and added a border and
  white text to the Reply button.
- Matched the Reply button’s material, border and radius to the mention card.
- Matched the mobile avatar connector to the post divider’s 1px panel-border tint.
- Increased the mobile avatar connector width to 2px at the owner’s request.

## 2026-12-21 — Edit Community posts in the composer

- Reused the New Post composer for editing text and images, with an Edit Post
  toolbar and save/cancel controls. Existing release mentions stay fixed, and
  unreferenced posts can add one release when saved.
- Added forward migrations for image updates and author-checked initial release
  assignment. Local browser verification confirmed the edit form and release
  picker. Production migration and save verification remain pending.
- Reduced mobile composer control gaps to 8px and added My Posts below All
  Posts, with author-scoped paginated loading. The local menu and filtered feed
  were checked in the browser.
- Matched the mobile thread opening inset to Community, squared the adjoining
  panel corners, removed the stray divider checkmark and toolbar Share action.
  Local browser inspection confirmed the 16px gap and 22px outer corners.

## 2026-12-21 — Share mobile contextual popovers

- Replaced the unused `ActionPopover` with `ContextualPopover`, used by mobile
  toolbar actions, track menus, and community post menus. Store, Library,
  Radio, and profile toolbar actions share the same mobile surface.
- Menus size to their contents and use the shared paper material, 8px panel
  and row insets, and 48px targets. Anchored menus clamp to the viewport.
- Regenerated the stylesheet and verified the Community menu on localhost.
  Desktop toolbar menus and right-click menus retain their existing behavior.
  No production deployment was performed.

## 2026-12-21 — Size mobile filter panels to selected labels

- Catalog and Library filter panels now size to the longest displayed selection,
  with aligned carets and a target 16px label-to-caret gap. Long labels are
  constrained by the viewport. Desktop styling remains unchanged.
- Regenerated the surface stylesheet and passed strict typecheck and
  `git diff --check`. The owner reviewed the mobile appearance locally.
  No production deployment was performed.

## 2026-12-21 — Simplify Radio playback controls

- Moved Radio play/stop into the shared toolbar’s leading control and replaced
  the standalone Share button with the standard three-dot context menu.
- The menu contains Add to Playlist and Share; the old hero play button and
  “Now Playing” eyebrow were removed, and the artwork/title/artist group is
  centered in the available viewport.
- Local 420px browser verification confirmed play/stop state changes, both menu
  actions, centered hero geometry, and no lower hero control. No production
  deployment was performed.

## 2026-12-21 — Standardize Radio hero media and title

- Changed the mobile Radio artwork from a 32px to a 64px side rail, producing a
  292px square at the 420px viewport instead of the previous 356px square.
- Reused the shared `Ui44OverflowTrackTitle` behavior so long current titles
  stay on one centered line and scroll with the established pause-and-return
  rhythm rather than wrapping into or pushing the artwork.
- CSS regeneration, strict typecheck, focused lint, and whitespace checks are
  the local implementation evidence; no production deployment was performed.

## 2026-12-21 — Unify mobile option and Video filters

- Added shared `PaperMenu`, `OptionPopover`, and `ActionPopover` primitives on
  top of the existing `FilterPopover` contract.
- Replaced the old native Video sort/creator selects with the standard mobile
  filter rows. Community, Notifications, Admin Users, Admin Releases, and
  Admin Social Media now use the shared option popover with checkmarks,
  16px panel insets, 48px rows, and content-driven width.
- CSS regeneration, strict typecheck, focused lint on the new primitives,
  whitespace checks, and localhost browser verification covered Videos and
  Community. Contextual action menus remain a later migration; no production
  deployment was performed.

## 2026-12-21 — Prepare artist-balanced Radio rotation

- Added `supabase/migrations/20261221010000_radio_round_robin_rotation.sql` to
  enroll eligible published Music tracks and rebuild active Radio as shuffled
  one-track-per-artist rounds. Shorter catalogs cycle their tracks until the
  longest catalog completes its round set; Admin-disabled entries remain
  inactive.
- The linked Supabase project was checked read-only and this migration is
  pending. The owner should paste this migration into the Supabase SQL Editor
  (or apply only this migration) before treating the Radio data change as
  deployed; no hosted database mutation was performed by this session.

## 2026-12-21 — Align Studio add menu with shared filter

- Matched the mobile Studio add menu to the standard Home/Discover and Library
  filter row grammar: 16px regular labels, 21px line-height, and a 16px
  icon-to-label gap.
- Matched the trigger-to-popover spacing at 4px. Live localhost verification at
  the 420px mobile viewport confirmed the computed typography, gap, and menu
  geometry; no production deployment was performed.

## 2026-12-20 — Unify Account navigation rows

- Set Account row padding to 16px on every side and the icon-to-copy gap to
  16px.
- Removed the Account identity’s top inset so the profile avatar begins
  directly below the 76px toolbar.
- Moved Log Out into the Account navigation surface as its final row, with a
  door/exit icon and the same trailing chevron grammar as the other rows.
- Removed the standalone logout button. CSS regeneration, typecheck, lint,
  whitespace checks, and localhost Account verification are the release
  evidence for this local-only change.

## 2026-12-20 — Unify navigable row affordances

- Added shared `Ui44RowChevron` and `Ui44RowCopy` primitives for the established
  navigable-row family.
- Migrated Account, Studio, Admin, Inbox, and Notifications row affordances to
  the shared 26px neutral SVG chevron, 16px row rhythm, and shared copy slot;
  attachment cards and paging controls remain separate variants.
- Removed the redundant Notifications header description so it cannot flash as
  stray text during route loading. CSS regeneration, strict typecheck, focused
  lint, whitespace checks, and localhost route verification passed; no
  production deployment was performed.

## 2026-12-20 — Move Discover filter into shared toolbar

- Registered the mobile Discover catalog filter through the shared
  `TopbarContext` action/event pattern used by other toolbar menus.
- Removed the duplicate route-header trigger on mobile and moved the menu to a
  fixed portal; it now opens 8px below the shared toolbar button without
  overlapping the category rail.
- CSS regeneration, strict typecheck, whitespace checks, and localhost mobile
  geometry verification passed; no production deployment was performed.

## 2026-12-20 — Unify the Library collection and filter

- Replaced category-tab Library navigation with one `/library` collection
  containing the account's saved items and existing playlists.
- Reused the Discover-style toolbar filter with Recently Added (default),
  Release Date when available, dynamic formats, and dynamic creators; removed
  the legacy Library sort menu and redirected legacy category routes to the
  unified Library.
- Removed the New Playlist tile/action while preserving existing playlist
  entries in the collection, ordered with the rest of the library by date.
- The mobile collection now begins directly below the toolbar. Local browser
  verification exercised filter opening, release-date sorting, format and
  creator filtering, duplicate-trigger suppression, and playlist visibility.
  No production deployment was performed.

## 2026-12-21 — Contextual Library filters and search results

- Format changes now preserve a selected creator when that creator has a saved
  item in the chosen format; otherwise the creator filter explicitly resets to
  All Creators. Selecting All Formats preserves the creator selection.
- Library search now shows one flat, filterable card grid instead of category
  headings such as Music or Books. Its first card uses the same 16px opening
  rhythm as the normal Library collection, result titles stay on one
  ellipsized line, and the focused search field hides its placeholder while the
  cursor is active with an explicit stable caret.
- CSS regeneration, strict typecheck, focused lint, and whitespace checks are
  the local implementation evidence; no production deployment was performed.

## 2026-12-21 — Align main search toolbar and mobile artwork interaction

- Added `/search` to the shared scroll-state toolbar shell so the toolbar uses
  the app-environment background once search results scroll underneath it.
- Restricted catalog artwork lift/scale hover to desktop widths; mobile Home,
  Library, and search artwork remains stationary.
- CSS regeneration, strict typecheck, focused lint, whitespace checks, and
  localhost browser verification at a 420px viewport passed. No production
  deployment was performed.

## 2026-12-21 — Remove Studio analytics summary

- Removed the Studio Library Saves and Total Plays cards and stopped the Studio
  overview from querying those analytics sources.
- Studio now opens directly on the Music section with a 24px toolbar-to-heading
  gap, matching the requested mobile rhythm.
- CSS regeneration, strict typecheck, focused lint, whitespace checks, and
  localhost Studio verification passed. No production deployment was
  performed.

## 2026-12-20 — Standardize book artwork as square

- Book catalog cards now use square artwork in Home, Library, and profile/store
  collection surfaces instead of the previous 3:4 portrait treatment.
- Book item-detail covers and Studio's new/edit book artwork upload surfaces
  now use square geometry; physical merchandise remains portrait.
- Regenerated application CSS and verified the Library and book detail routes
  locally. No production deployment was performed.

## 2026-12-20 — Soften shared row hairlines

- Added a dedicated `--44ui-row-divider` token at 7% opacity in both themes for
  adjacent shared list rows.
- Kept the enclosing panel border at its established 14% opacity so row
  separators are quieter without weakening the surrounding surfaces.
- CSS regeneration, strict typecheck, focused lint, and whitespace checks
  passed; no production deployment was performed.

## 2026-12-20 — Normalize Studio and Admin mobile spacing

- Set adjacent Studio/Admin summary cards to a 4px gap and restored the shared
  16px mobile inset inside each metric card.
- Aligned Admin Home, Users, and Releases to the 32px major-section rhythm,
  with a 16px heading-to-list gap; Admin user rows now use a 16px artwork/text
  column gap.
- Studio’s existing 32px section rhythm, 16px section gap, and 16px row inset
  remain unchanged. Regenerated application CSS and verified Studio/Admin
  localhost geometry at mobile width.

## 2026-12-20 — Align toolbar-led mobile card routes

- Removed the duplicate 14px mobile opening offset from Notifications, Inbox,
  Studio, and Admin after their duplicate page headers are hidden.
- Their first list/card surface now begins directly below the 76px mobile
  toolbar, matching Community and the Account destination.
- Library's collection actions, Search's field inset, Calendar's internal
  content padding, and Radio's artwork overlay remain intentional route-specific
  layouts. Regenerated application CSS and verified the affected localhost
  routes at mobile width.

## 2026-12-20 — Normalize Discover mobile spacing rhythm

- Made the shared mobile section-gap token 32px, matching the established 16px
  page rail and the item-page section rhythm.
- Made Discover's 32px section gap, 12px heading/content gap, and 12px shelf
  gap explicit canonical tokens; creator shelves retain their intentional
  full-bleed layout while using the same 12px card gap.
- Regenerated the application stylesheet. Local typecheck, ESLint, and
  whitespace checks passed; no data or production changes were made.

## 2026-12-20 — Remove web track-list hover treatments

- Removed hover-only row/paper highlights from shared track lists on mobile and
  desktop web, including the legacy release-track styles and playlist rows.
- Removed hover-to-play/number swapping and hover-only overflow-title animation;
  playing-track animation, keyboard focus, and explicit selected states remain.
- Removed the browser title tooltip from overflow track titles so pointer hover
  no longer exposes an extra track overlay.
- Regenerated the application stylesheet. No data, Supabase, or production
  changes were made; local typecheck, ESLint, playlist/mobile-safe-area
  contracts, and whitespace checks passed.

## 2026-12-20 — Prebuffer the next web queue track

- Added a second hidden audio element to the shared web `MusicPlayerProvider`.
  It preloads only the immediate next standard-queue track, then swaps that
  warmed element into active playback when the current track ends.
- Covers the shared Store/Library item-page, Home/Discover, and playlist
  playback paths without downloading the entire queue. Radio playback remains
  on its existing behavior.
- No Supabase or production changes were made. Local typecheck, playlist
  contract, mobile safe-area contract, and whitespace checks passed; owner
  playback acceptance remains pending.

## 2026-12-20 — Split artwork radius families

- Replaced the single artwork-radius selector group with three semantic
  families: artwork directly inside a panel, artwork inside a nested panel, and
  floating artwork without a containing panel.
- All three families currently resolve to 11px to preserve the accepted visual
  treatment while making future independent tuning safe.
- Published Community post image attachments now have a fourth dedicated
  family; the New Post composer preview remains panel-direct. It also remains
  at 11px until an owner-selected visual adjustment.
- Tuned the families independently for review: floating artwork and Community
  post attachments are 16px, nested-panel artwork is 8px, and panel-direct
  artwork remains 11px.
- Updated the review values again: floating artwork and Community post
  attachments are 18px, nested-panel artwork is 4px, and panel-direct artwork
  is 8px.
- Adjusted nested-panel artwork to 6px while leaving the other three family
  values unchanged.
- Settled nested-panel artwork at 8px, matching panel-direct artwork; floating
  artwork and Community post attachments remain 18px.

## 2026-12-20 — Align mobile Radio hero with item pages

- Removed the visible Radio “Now Playing” eyebrow and aligned the hero artwork
  to the item-page geometry: 32px horizontal inset, 16px below the toolbar,
  32px to the title, 4px to the artist, and 16px to playback.
- Reduced the Radio playback control to 56px so it no longer collides with the
  toolbar.
- Set the artist-to-play control gap to 32px for the same major breathing
  rhythm used between item-page sections.
- Reduced the mobile Radio play button to 48px while retaining the 24px glyph.
- Enlarged the triangle glyph to 32px inside the 48px control.
- Restored the triangle glyph to 24px inside the 48px control after review.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Normalize item-page vertical rhythm

- Applied the shared mobile Store/Library item-page spacing scale: 32px between
  major sections, 16px from section headings to content, 16px between media and
  captions, and 4px between title/artist metadata rows.
- Covered Visuals, More From, Community, Achievements, and conditional Library
  sections through the shared item-page selectors. Regenerated application CSS;
  typecheck, playlist/mobile-safe-area contracts, and live localhost geometry
  verification passed.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Keep mobile track numbers centered

- Removed the later mobile right-alignment override so single- and double-digit
  track numbers share the same centered `2ch` leading column anchor.
- The playing equalizer remains centered in that same column.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Center track-number column anchors

- Centered numeric track labels and the playing equalizer in the shared leading
  column so single- and double-digit numbers use one stable visual anchor.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Align playing-track equalizer

- Right-aligned the animated equalizer within the existing track-number column
  so it shares the numeric column's visual edge instead of sitting at its left
  edge.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Add playing-track equalizer

- Replaced the playing track's number with the existing animated three-bar
  equalizer treatment inside the same leading track-number column.
- Paused/selected rows retain their numeric label; reduced-motion users receive
  the static equalizer state.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Flatten playing track rows

- Removed the paper-like background from the currently playing/selected track
  in shared release and playlist track lists.
- Active title/control styling remains available; hover and keyboard focus
  feedback are unchanged.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Refine mobile item artwork inset

- Set Store/Library item artwork to a 32px horizontal inset and restored a 16px
  toolbar-to-artwork top rail.
- Preserved the existing artwork-to-title and lower content spacing, with the
  same treatment applied to book and physical-item artwork.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Remove empty external-link tracklist spacer

- Removed the duplicate 32px mobile tracklist inset on Store/Library item pages
  when no external platform links are present. The metadata-to-first-track gap
  is now 32px; pages with platform actions retain the additional action-aware
  breathing room.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Expand mobile item artwork to 16px side inset

- Increased responsive Store/Library item artwork to use a 16px viewport inset
  on both sides, while leaving the toolbar-to-artwork and artwork-to-copy gaps
  unchanged.
- Applied the same horizontal treatment to book and physical-item artwork
  surfaces.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Remove Community opening gap

- Removed the extra 24px responsive Community page gap after the in-flow mobile
  toolbar, so the first post starts immediately after the toolbar's bottom rail.
- Preserved the toolbar's 16px internal vertical padding and the post card's
  existing 16px content inset.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Equalize mobile toolbar vertical rails

- Increased the responsive mobile toolbar content band from 60px to 76px so
  the 44px toolbar controls have a symmetric 16px top and bottom rail, while
  preserving the 16px horizontal page inset.
- Kept the shared mobile toolbar in normal page flow so it scrolls away with
  content and leaves the full viewport available for posts. Moved mobile
  scrolling to `.app-main` so the toolbar overlay travels with the page, and
  removed the Store/Library absolute-toolbar overrides while retaining their
  transparent surface treatment.
- Release status: local source changes only; owner visual acceptance, merge,
  and production deployment remain pending.

## 2026-12-20 — Standardize Admin artwork radius and user-row insets

- Extended the mobile-web 11px artwork family to Featured Release preview and
  change-log media, Admin release detail artwork, and Social Media capture
  artwork.
- Standardized Admin user rows to 16px padding on every side while preserving
  circular avatar geometry. Admin release rows continue to inherit the shared
  Studio/Admin 16px inset and gap.
- Release status: local source changes only; owner visual acceptance, merge,
  and production deployment remain pending.

## 2026-12-20 — Apply mobile 16px inset cohesion pass

- Standardized the remaining mobile page/panel exceptions to the 16px rhythm:
  profile post tops, Item Community empty states, detail-section rails, Admin
  Featured/editor and metadata interiors, Social Media capture sides, New Post
  image-preview bottom spacing, and Inbox conversation list/form wrappers.
- Aligned the full-screen playlist picker heading/content rail to 16px while
  preserving its 16px playlist rows, specialized safe-area spacing, compact
  control internals, and intentional full-bleed routes.
- Release status: local source changes only; owner visual acceptance, merge,
  and production deployment remain pending.

## 2026-12-20 — Remove duplicate mobile conversation inset

- The conversation route already supplies a 16px fixed mobile page rail. Removed
  the additional horizontal padding from its message list and message composer
  so bubbles and the entry field sit 16px from the viewport edge rather than
  32px, while preserving vertical spacing and the bottom safe-area inset.
- Release status: local source changes only; owner visual acceptance, merge,
  and production deployment remain pending.

## 2026-12-20 — Refine mobile Community empty state and track rows

- Increased the Item Community empty-state vertical padding to 32px while
  retaining the 16px horizontal page rail.
- Updated shared mobile playlist/release track rows so the track number is a
  true left-aligned leading column and the title/artist copy follows it by an
  explicit 16px gap; the trailing action column remains right-aligned.
- Release status: local source changes only; owner visual acceptance, merge,
  and production deployment remain pending.

## 2026-12-20 — Tighten mobile track-number spacing

- Sized the shared mobile track-number column to `2ch`, the active font’s
  two-digit tabular width, right-aligned the numeral, and kept an explicit 16px
  gap before the title/artist copy. The narrow-screen page rail is now also
  consistently 16px instead of 14px.
- Release status: local source changes only; owner visual acceptance, merge,
  and production deployment remain pending.

## 2026-12-20 — Unify item and Radio hero artwork radius

- Changed Store/Library item-page cover artwork and Radio hero artwork from
  their route-specific 18px/26px radii to the shared 11px artwork radius.
- The shared artwork treatment now applies to these hero surfaces on desktop
  and mobile, matching the rest of the artwork family and avoiding excessive
  clipping near cover edges.
- Release status: local source changes only; owner visual acceptance, merge,
  and production deployment remain pending.

Record date, platform, result, source/build, verification, and release status.
Use **Source-confirmed**, **User-accepted**, **Locally verified**, and
**Deployed and identity-matched** precisely. Significant completed work gets an
entry here; unresolved verification stays in Milestones. Public release notes
remain a separately approved summary of shipped work.

## 2026-12-20 — Set 22px content / 11px artwork pairing

- Revised the mobile-web content/social panel family to 22px and the
  artwork/media family to 11px for the next visual comparison pass.
- Updated the composer, Community cards, UI radius preview, and shared
  documentation references to use the same pairing.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Extend 11px artwork family to Studio and playlists

- Mapped Studio artwork placeholders and uploaded artwork, playlist tiles,
  catalog thumbnails, and playlist-create artwork to the shared 11px artwork
  token for both empty and filled states.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Make filled artwork borderless

- Updated the web artwork border policy so uploaded/loaded artwork is
  borderless, while empty Studio, related-item, release, and playlist artwork
  placeholders retain a one-pixel hairline.
- Applied the policy to Studio overview/visual/release rows, upload surfaces,
  playlist creation/picker states, catalog media, Community images, and the
  New Post image preview.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Equalize Studio/Admin artwork row insets

- Updated the shared mobile Studio/Admin release row so its artwork uses an
  equal 8px inset on the top, bottom, and left/right edges instead of the prior
  8px vertical / 16px horizontal split.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Tighten Studio/Admin artwork-to-copy gap

- Reduced the mobile Studio/Admin artwork row’s artwork-to-text gap from 16px to
  8px while retaining the equal 8px outer insets.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Set Studio/Admin artwork row spacing to 16px

- Updated the mobile Studio/Admin artwork rows to use 16px on every outer edge
  and a 16px artwork-to-copy gap, allowing the rows to grow vertically for
  consistent spacing.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Normalize Community card inset to 16px

- Changed the main mobile Community post card’s top inset from 18px to 16px,
  matching its left, right, and bottom insets and the Studio/Admin artwork-row
  spacing.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Audit mobile-web material, border, radius, and shadow system

- Created the source-only A–Z audit in
  [`Other/44OS_MOBILE_WEB_UI_AUDIT.md`](44OS_MOBILE_WEB_UI_AUDIT.md), using a
  formal goal prompt and recording exact token/selector references for the
  responsive consumer surfaces.
- The audit documents the parallel `--os-*` and `--44ui-*` systems, current
  light/dark border opacities, mobile radius ladder, glass/paper/input/button
  materials, shadow families, Community/Studio route overrides, and the
  responsive `!important` action-control drift.
- Verification: documentation-only `git diff --check` passed. No product code,
  generated CSS, merge, or production deployment was performed.
- Release status: audit evidence only; implementation and owner standardization
  decision remain open.

## 2026-12-20 — Normalize mobile-web neutral borders

- Applied the approved 14% neutral border contract across the web styles for
  panel borders, hairline dividers, glass-panel borders, paper borders, legacy
  and canonical input borders, neutral button hover borders, and desktop
  control-surface aliases. Neutral focus borders now use 18% in both themes.
- Extended the same neutral treatment to legacy glass-control, card, and pill
  border aliases so older controls do not retain thinner 6–8% outlines.
- Removed the ordinary input's extra neutral focus outline/ring; interaction is
  indicated by the single focus border and the existing background-opacity
  change. Accent, danger, success, disabled, decorative, connector, and
  intentionally borderless treatments remain unchanged.
- The previous values and rollback reference are recorded in
  `Other/44OS_MOBILE_WEB_UI_AUDIT.md`.
- Release status: local source changes only; runtime review, merge, and
  production deployment remain pending.

## 2026-12-20 — Apply mobile-web radius hierarchy

- Applied the owner-approved reduced radius system to the canonical mobile-web
  CSS bridge: 16px artwork/media, 12px nested fields, 14px compact nested
  surfaces, 16px system surfaces, 22px content/social surfaces, 999px pills,
  and 50px circles.
- Mapped Home/Store, Community, Studio, Library, picker, composer, legacy
  input, metric, and form overrides to those families while preserving
  intentional borderless wrappers and semantic controls.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Unify artwork/media radius

- Updated the mobile-web artwork/media family from 8px to 16px across Home,
  Store, Community, Studio, Library, picker, and composer media selectors.
- Updated the radius reference page and system/audit documentation to record
  16px as the approved artwork/media value.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Match Community-to-composer opening rhythm

- Matched the mobile New Post composer’s toolbar-to-editor gap to the Community
  feed: 24px from the toolbar bottom to the first content surface.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Align artwork/media with content surfaces

- Revised the mobile-web artwork/media family from 16px to 22px so attached
  images, release artwork, thumbnails, and the Home featured media share the
  Community content-card radius.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Normalize New Post composer focus radius

- Applied the 22px content-surface radius to the New Post “What’s on your mind?”
  textarea in both unfocused and focused states, preventing the generic bare
  input cascade from changing the unfocused geometry.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Refine inset artwork radius

- Revised the mobile-web artwork/media family from 22px to 18px so artwork
  remains visually nested inside 22px content surfaces while preserving a
  shared radius across Home, Community, Studio, Library, pickers, and composer
  previews.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Test 16px inset artwork radius

- Revised the mobile-web artwork/media family from 18px to 16px for visual
  comparison against the 22px composer and Community content surfaces.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Apply concentric nested-corner formula

- Applied the Apple-style concentric relationship to the mobile-web artwork/media
  family: 22px outer content surface minus the 16px inset equals a 6px inner
  artwork radius.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Set visual artwork radius to 16px

- Reverted the artwork/media family from the mathematically derived 6px test to
  16px after visual review, while retaining 22px for the outer content surfaces.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Test 24px content / 12px artwork pairing

- Set the mobile-web content/social panel family to 24px and artwork/media
  family to 12px for the next visual comparison pass.
- Release status: local source changes only; owner visual acceptance, merge, and
  production deployment remain pending.

## 2026-12-20 — Unify Community composer panel borders

- Matched the responsive web New Post editor, Attach Image, and Mention Release
  controls to the Community post card hairline token (`--44ui-panel-border`):
  one-pixel border, 14% white in dark appearance and 16% black in light
  appearance. The editor uses the shared 22px radius; the two controls use 14px.
- Removed the web-only attached-image preview border so the preview follows the
  borderless Community image treatment and the native iOS presentation.
- Source comparison confirms the native Community card, editor, and controls
  already use the matching 1pt/14% hairline recipes; no native border change was
  needed.
- Verification: regenerated application CSS with `npm run predev` and passed
  `git diff --check`. No merge or production deployment was performed.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-20 — Align mobile Post thread presentation

- Updated the responsive web community thread only: its toolbar now reads
  `Post`, exposes Back + Share, and removes the Community filter/divider and
  Replies count heading.
- Matched thread identity metadata to native by using display names and
  calendar dates, removed the text `Reply` label from icon actions, and kept
  the main Community feed card untouched.
- Joined the web root post and reply surfaces into one conversation card on
  the same mobile gutter as Community, with attached intermediate replies,
  reply copy inset beside its avatar connector, and a rounded closing reply.
  Native thread replies now use display names instead of handles as well. Web
  reply metadata now follows the native order (name, date, right-aligned white
  overflow), parent/child avatars share only the needed connector segments,
  dangling last-reply lines and internal reply card borders are removed, and
  the root/reply divider uses the shared gray hairline. These refinements are
  responsive mobile-web only; iOS remains unchanged.
- Verification: regenerated the application stylesheet, passed strict web
  typecheck, the mobile safe-area contract, native Swift syntax checks, and
  whitespace checks. No simulator refresh, merge, or production deployment
  was performed.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-20 — Add searchable mobile release mention picker

- Replaced the mobile-web New Post release `<select>` with a Studio-style
  artwork picker that searches release titles and creator names and displays
  the creator beneath each release title.
- The composer field opens a full-screen picker with the same search affordance
  as the compact iteration; it locks the underlying composer from scrolling
  and confines scrolling to the release list.
- Removed the picker header divider and browser focus rectangle so the shared
  rounded search pill remains the only search treatment.
- Updated the native full-screen composer to paint `OSAmbientBackground`
  explicitly, preventing a black full-screen presentation surface.
- Verification: focused web ESLint and typecheck, mobile stylesheet generation,
  Swift syntax check (200 files), whitespace checks, and the iOS simulator
  build/install passed. The final picker-only web refinements did not require a
  native rebuild.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-20 — Match iOS New Post composer to mobile web

- Changed the native Community and item-page New Post entry points from a
  medium/large bottom sheet to a full-screen composer surface.
- Matched the mobile-web toolbar contract with an X/cancel control, centered
  `New Post` title, and checkmark/post control; matched the prompt typography
  and 240pt editor height.
- Aligned the visible release-reference copy to `Mention Release` and
  `Select a release (Optional)` with a single down-chevron. The release picker
  sheet and selection behavior were intentionally left unchanged for the next
  parity pass.
- Verification: Swift syntax check passed for 200 files and `git diff --check`
  passed. No simulator refresh, merge, or production deployment was performed.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-20 — Embed attached images in the native New Post composer

- Matched the native composer to the approved mobile-web image behavior: the
  selected image is embedded above the caption inside the same rounded surface,
  with a 16px image inset/radius, natural aspect ratio, upper-right remove
  control, and a 12px image-to-caption gap.
- The caption starts at 120pt with an image (240pt without one), and the
  separate Attach Image row disappears while the Mention Release control moves
  up. The composer now uses the web's 20pt control spacing and 16pt toolbar
  inset, without retaining an empty attachment slot when an image is selected.
  The existing release picker and mention behavior are unchanged.
- Verification: `bash scripts/swift_syntax_check.sh`, `git diff --check`, and
  the iPhone 17 simulator Debug build/install passed on 2026-12-20. Supabase
  authenticated runtime acceptance remains an owner/Xcode check.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-20 — Align Community post presentation across mobile clients

- Matched web and iOS Community dates to the calendar-date rule after the first
  24 hours, standardized author avatars at 34px/pt, and preserved natural image
  aspect ratios instead of forcing a 4:3 crop.
- Unified visible post overflow menus as owner-only `Edit Post`, `Delete Post`,
  then `Share`; removed Report and Copy Link from those menus, kept delete
  confirmation, while retaining the report repository/thread plumbing for a
  later moderation decision.
- Matched attached-release cards to the web geometry (14px/pt outer radius,
  8px/pt artwork radius, 20px/pt chevron with an 8px/pt trailing inset), and
  limited both clients to one attached release.
- Matched iOS image-to-body spacing to web and widened/repositioned the iOS
  bookmark to the web's 20px action-box geometry. Home New Creators now uses a
  fixed square crop container shared with Community avatar behavior.
- iOS Community now requests and presents 80 posts in one initial snapshot and
  suppresses legacy cursor pagination/load-more state, matching web's main-feed
  loading contract.
- Reordered the visible three-dot menus so `Share` appears first, followed by
  owner-only edit and delete actions on both clients.
- Verification: strict web typecheck, native Swift syntax check for 200 files,
  and whitespace checks passed. No simulator refresh, merge, or production
  deployment was performed.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-19 — Remove Community category rail and new-post tags

- Removed the Updates/Questions/Showcase/Collaboration category rail from
  responsive web and native iOS Community. Existing intent values remain
  readable and historical routes/data continue to work.
- Removed the Post Tag creation controls from the web Community composers and
  native iOS composer. New posts now submit as General, while Item references,
  member mentions, image attachments, and existing post rendering remain.
- Tightened the mobile web feed opening to 16px below the toolbar and added a
  matching 16pt native top content margin.
- Verification: regenerated application CSS; strict web typecheck, native Swift
  syntax check for 200 files, and whitespace checks passed. No simulator refresh
  or production deployment was performed.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-19 — Align mobile web shell geometry with iOS

- Standardized mobile web content gutters to 16px, toolbar controls to 44px,
  and the mobile toolbar band to 60px, matching the iOS 16pt/44pt/60pt shell
  contract.
- Removed the search overlay's asymmetric left inset and routed the Community
  feed through the shared content inset so page edges are symmetrical.
- Verification: regenerated application CSS, strict TypeScript check, and
  whitespace checks passed. No simulator refresh or production deployment was
  performed.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-19 — Remove obsolete Home Tags filters

- Removed the Tags selector from all responsive web Home catalog filters and
  native iOS Home catalog filters. Tag state no longer participates in active
  filter badges, creator options, or catalog filtering on these surfaces.
- Sort, format/type, creator, and beat-specific filters remain available.
- Verification: web CSS regeneration, strict typecheck, native Swift syntax
  check for 200 files, and whitespace checks passed. The iOS simulator was not
  refreshed, per owner direction.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-19 — Align web Home catalog filter controls

- Standard web Home catalog filters now match the native iOS presentation: the
  sort, format, and creator selectors use leading semantic icons, omit the
  redundant field-heading labels, and use capitalized `Release Date`,
  `Recently Added`, `All Formats`, and `Any Creator` copy. Beat-specific
  controls retain their descriptive labels.
- Verification: regenerated the application stylesheet, passed strict
  TypeScript and whitespace checks, and visually verified the responsive Music
  filter on localhost with all three selectors and icons visible.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-19 — Lighten web Home filter selectors

- Removed the nested gray field fill and border from the standard responsive
  Home catalog selectors. The floating filter paper remains, while each row
  now presents only its semantic icon, selected value, and caret. Arrows share
  a right edge with native-like text spacing, and the browser's rectangular
  focus ring is suppressed in favor of the row icon/caret focus state.
- Verification: regenerated application CSS, passed strict TypeScript and
  whitespace checks, and confirmed transparent, borderless selectors in the
  localhost mobile Music filter.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-19 — Compact responsive Home filter menu

- Reduced the mobile web Home filter panel to a 216px measure so its native
  option lists no longer force unnecessary horizontal space, while keeping all
  format and creator labels readable.
- Verification: regenerated application CSS, passed strict TypeScript and
  whitespace checks, and verified the compact Music filter locally on mobile.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-19 — Extend mobile filter parity across catalog tabs

- Applied the shared icon-led, borderless filter selectors to Videos, Books,
  Assets, and Games. Web copy now matches native iOS (`Release Date`,
  `Recently Added`, and `Any Creator`), and the Format selector is hidden when
  a category has only one available format.
- Verification: strict TypeScript, application CSS regeneration, and
  whitespace checks passed. Local mobile route checks confirmed the expected
  controls on Videos, Books, Assets, and Games.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-19 — Hide single-format native Home filters

- Native iOS Home now omits the Format submenu for categories with one or zero
  available formats, matching the responsive web behavior while retaining the
  shared Sort and Creator controls.
- Verification: Swift syntax and whitespace checks passed. The iOS simulator
  was not restarted, per owner direction.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-19 — Align Home discovery sections and remove Merch from mobile Home

- Removed the Merch tab and Browse Merch shelf from the responsive web Home and
  native iOS Home while leaving the underlying catalog routes available for
  direct category access.
- Aligned the native Browse Videos Home preview to eight cards and added a
  Supabase migration so iOS receives the newest published music release from
  every creator (excluding the featured release), matching mobile web's
  paginated creator query. Books, Assets, and Games remain eight-card shelves;
  New Creators retain the avatar-backed published profile set.
- Verification: source comparison and focused source edits completed; web
  typecheck, stylesheet regeneration, native syntax/build checks, and runtime
  simulator comparison remain pending for this change.
- Release status: local source and migration changes only; no merge, Supabase
  application, or production deployment.

## 2026-12-19 — Align release item actions and iOS detail content

- Updated the shared web item overflow menu to keep library, playlist, queue,
  and share actions in one-row canonical order, including release-level Add to
  Playlist. Updated iOS to match that order and add release-level queueing,
  per-track Add to Playlist, and the shared Share label.
- Moved iOS More from the artist above Community with a Music-profile arrow,
  restored attached artwork cards in item-page Community posts, and added the
  creator name beneath each iOS release track.
- Follow-up item-page parity now hides post images and attached release cards
  from release-detail Community, removes the web track-row hover wash on those
  pages, and lightly restores cover saturation/contrast to match the native
  detail artwork treatment.
- Verification: web typecheck, contract checks, stylesheet regeneration, and
  whitespace checks passed; iOS Swift syntax check passed for 200 files and the
  Debug simulator build succeeded. Device/simulator runtime comparison remains
  open.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-19 — Remove Saved Tracks playlist shelf entry

- Removed the system-owned Saved Tracks playlist card from the mobile web and
  native iOS Library playlist shelves. User-created playlists and the New
  Playlist action remain available; saved-track-derived releases still appear
  in Music.
- Verification: web typecheck, Music Library contract, stylesheet regeneration,
  whitespace checks, Swift syntax check for 200 files, and the iOS simulator
  Debug build passed. The refreshed app was installed and launched on the
  iPhone 17 simulator.
- Release status: local source changes only; no merge or production deployment.

## 2026-12-15 — Mobile-versus-desktop audit scope

- Recorded the release-audit boundary: mobile web is the responsive, native-like
  comparison surface for iOS; desktop web remains a separate wide-workspace
  inventory. Desktop-only panels, including Community's New Members rail, are
  intentionally excluded from the iOS/mobile parity gate unless they expose a
  shared product contract.
- Verification: source-confirmed in `Other/44OS_SYSTEM.md` and
  `Other/44OS_MILESTONES.md`; no application behavior changed.
- Release status: documentation-only; no deployment.

## 2026-12-19 — Refresh mobile audit contract evidence

- Updated the Settings/Studio/currency audit contract to match the current
  product source: Theme and Accent are accessible swatches rather than the
  retired Theme dropdown, and Studio global/local price fields are asserted at
  their current render sites.
- Shell source comparison is now explicitly accepted in the milestone: the
  five mobile dock destinations and root toolbar actions match between
  responsive mobile web and iOS. Safe-area, back-stack, signed-in/out, and
  hit-target behavior remain runtime gates.
- Reconciled the 99-route source manifest (74 customer/shared, 25
  desktop/admin/development) into mobile release-gate routes versus
  desktop/admin-only inventory. `/admin/*`, `/team/*`, `/marketing-surface/*`,
  `/launch/*`, `/dev/*`, `/44OS_UI`, and the New Members rail remain excluded
  from visual iOS parity unless they affect a shared contract.
- Verification: `npm run test:settings-studio-currency` passed; `git diff --check`
  passed. No application behavior changed.
- Release status: audit-contract maintenance only; no deployment.

## 2026-12-19 — Align native Studio audio upload ceiling

- Raised iOS `StudioUploadKind.trackAudio`, `beatPreview`, and `samplePreview`
  from 200 MiB to 500 MiB so native creator uploads match the shared web and
  Supabase Storage contract.
- Verification: Swift syntax check passed for all 200 files; Xcode resolved the
  project and built the `44OS-Unit` target; focused `StudioUploadTests` passed,
  including the exact 500 MiB boundary regression. The
  dirty iOS worktree still has five unrelated account/root-shell/cart/fixture
  contract failures, so this change is not yet release-gated or deployed.
- Release status: local source change only; owner approval and a clean paired
  iOS build/device upload remain required.

## 2026-12-15 — Remove application-specific audio upload ceilings

- Raised the normal web/iOS `uploads` bucket from 50 MiB to 500 MiB, matching
  the existing API/private-pipeline limit that blocks tracks above 500 MiB.
  Supported
  audio extensions/MIME types and authenticated creator authorization remain
  unchanged. The shared iOS resumable uploader benefits from the same Storage
  migration without native source changes.
- Supabase's project-wide Storage limit is still authoritative and must be at
  least 500 MiB for the migration to take effect.
- Release status: local checks passed; commit `85a964c8` is pushed to GitHub for
  the connected Vercel deployment, and the linked Supabase project has applied
  `20261205220000_signup_profile_currency.sql`,
  `20261208010000_physically_delete_creator_events.sql`, and
  `20261215010000_raise_uploads_audio_limit.sql`.

## 2026-12-10 — Admin social-media capture view

- Added an admin-only Social Media resource and release picker. Selecting a
  release opens a clean, screenshot-ready mobile view based on the shared Radio
  artwork atmosphere, with no playback, queue, sharing, or consumer navigation
  controls. The cover is centered in the viewport and the title, creator, and
  type/year metadata use the Home item typography. The back control reuses the
  standard toolbar icon and placement.
- Verification: strict TypeScript, production build, stylesheet regeneration,
  whitespace checks, and local mobile browser verification passed. The local
  admin session opened the release picker, loaded real artwork, entered a full
  viewport capture, and returned through the back control.
- Release status: deployed and identity-matched on `https://app.44os.com`.
  Production health reported source `63307ad3e0fef80a3ca91c20869ac9804644b891`
  and launch smoke checks passed.

## 2026-12-10 — Social Media artist filtering

- Removed the picker helper copy and added the shared Admin Releases filter
  control to Social Media. Its menu lists creators with releases; selecting one
  filters the release list and preserves the artist/search parameters when
  opening a capture and returning.
- Verification: strict TypeScript, production build, stylesheet regeneration,
  whitespace checks, and local mobile browser verification passed.

## 2026-12-09 — Mobile profile artwork transition fallback

- Fixed public artist-profile hero transitions when the hosted image optimizer
  returns its payment/quota response. Supabase avatar fallbacks now opt into
  anonymous CORS so artwork color sampling remains readable, and cached mobile
  hero images are sampled after mount when Safari restores them without a new
  load event.
- Verification: source `f2e49f8d76b7bbf5069dc87de6a10bc09c881e63` is deployed and
  identity-matched at `https://app.44os.com`. Strict typecheck, production build,
  and production smoke tests passed.

## 2026-12-10 — Bypass hosted artwork optimizer quota

- Public Supabase artwork now loads directly for catalog cards, release
  atmospheres, Radio, and the music player. This prevents valid artwork from
  disappearing when Vercel returns `402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED`.
  Direct artwork retains anonymous CORS for artwork-derived color sampling.
- Local mobile verification of the ADDICTION release showed the artwork-derived
  background and cover rendering correctly. Strict typecheck, targeted ESLint,
  and production build passed; deployment remains pending owner approval.

## 2026-12-08 — Search, loading performance, and complete creator coverage

- Web source 896f3af4 was pushed to the production branch with the owner's
  explicit approval. Production identity verification is in progress.
- Home and Library search use the shared ambient background, left-aligned input,
  and right-side close control. Library searches saved content live in category
  groups. Home results show creators first, categorized catalog/video results,
  and shared Community post cards. The owner accepted both search experiences.
- Library's placeholder is Search Library. Home's Browse Music shelf is removed.
  New Releases now includes each published music creator's newest upload, with
  keyset pagination beyond the first catalog page and no eight-card limit or
  featured-creator exclusion. The hosted read returned 10 creators, including spiiriit.
- Radio uses the existing iOS station snapshot and versioned rotation RPCs.
  Playback is anchored to the snapshot and full-queue expansion preserves audio.
  Startup no longer probes individual audio files. Canonical stored durations
  govern eligibility, as on iOS.
- Public and authenticated Library headers render before supplemental content.
  Track loading is independent, irrelevant Beat/native-content reads are skipped,
  stale requests are ignored, and Library presentation is scoped to its viewer.
- Strict typecheck, production build, targeted lint, loading regression tests,
  Library search, Radio rotation, catalog, routing, hardening, surface isolation,
  observability, Printful, and final local launch smoke checks passed.
  Full lint retains five baseline errors in PlaylistPicker, SavedTracksLibrary,
  and VideosBrowseApp. Analytics, experience-polish, and Music Library scripts
  retain existing source-expectation failures. The live heart-toggle test remains
  unverified after automatic approval review rejected changing saved like state.

## 2026-12-08 — Library visibility and web navigation quality fixes

- Music Library now combines visible whole-release saves with track-based albums
  and displays each release once. Whole-release cards preserve their existing
  full-release detail route. Library search includes these releases too. iOS
  stops filtering whole-release entries out when saved-track data is available.
- Library search now places its shared input directly below the Library toolbar
  and uses the same shared catalog card presentation as Discover. Removed its
  duplicate heading and back controls. General search omits the Items heading
  and opening divider. Regenerated the stylesheet and checked the mobile layout.
- Web Library routes directly to Music. Public release detail embeds taxonomy
  in its initial catalog read and skips commerce enrichment during the commerce
  pause. Creator headers display while profile content loads. Archived Library
  relationships are excluded from saved-ID and ownership reads. Release saving
  reports success after the saved relationship has been confirmed.
- Radio joins playlist/track/release/creator data in one request, reuses successful
  duration probes, and synchronizes against the clock after loading finishes.
  Cold loading still probes 36 eligible hosted tracks with missing duration
  data. Follow-up acceptance and any owner-approved data repair remain open.
- Verification used the local web worktree based on 66c3cd39. Strict typecheck,
  production build, Radio rotation, catalog query, and whitespace checks passed.
  Signed-in browser verification covered 21 saved releases, refresh, album tracks,
  Library search, creator navigation, and Radio release links. Native Swift syntax
  and saving/filtering tests passed within a native unit run with 169 passes and
  one existing Account destination failure. Broader web/native fixture
  failures and the native Library UI menu assertion remain recorded in Milestones.
- Release status is local implementation. New-save/remove acceptance, cold Radio
  timing, device review, and production release remain open.

## 2026-12-08 — Full-screen mobile web music player

- Expanded Now Playing and Queue now cover the full mobile viewport, hiding the
  app toolbar and bottom navigation. Now Playing uses a blurred, darkened version
  of the current track artwork, following Radio's artwork-derived backdrop.
  Play is solid white. Previous/Next are floating controls with a single
  triangle-and-bar track icon; Shuffle and Queue have matching inactive white
  icons, with accent-only selected states. Artwork now follows iOS's 320px
  maximum and 22px corners; title and artist use 22px bold and 17px semibold
  sizing. Queue retains the existing Paper material.
- Verification: regenerated the application stylesheet; ESLint for
  `MusicPlayer.tsx`, strict typecheck, production build, and `git diff --check`
  passed. Local mobile browser inspection confirmed full-screen artwork playback
  and a full-screen Paper queue. The new typography, artwork dimensions, and
  transport controls were verified against the iOS source values. Production
  `/api/health` reported release commit `66c3cd39c92562669aa77ec222a0bdbd204da0ff`;
  the item page returned HTTP 200 and served the updated 614,820-byte surface CSS.
- Release status: web UI commit `66c3cd3` was pushed to `main` and deployed to
  Vercel production at `https://app.44os.com` on 2026-12-08. iOS source was not
  changed. Production migrations `20261205220000_signup_profile_currency.sql`
  and `20261208010000_physically_delete_creator_events.sql` remain unapplied;
  automatic review rejected applying these separate database changes, including
  the permanent event deletion behavior. The Terms acceptance migration is live
  with enforcement disabled for legacy iOS signup compatibility.

## 2026-12-08 — Shared translucent panel material

- Standard web glass panels now use the iOS tint opacity (26% light, 7% dark),
  and the standard web and iOS panel radius is 22. Theme-aware hairline borders
  remain platform-owned; controls and explicit material/shape overrides are
  unchanged.
- Verification: regenerated the application stylesheet; localhost computed
  styles confirmed the dark Community card uses 7% fill and 22px radius. Swift
  syntax check passed for 200 files. The owner accepted the web appearance as
  matching iOS. The iOS simulator was left unchanged.
- Release status: local working-tree changes; not deployed or submitted to Apple.

## 2026-12-08 — Creator event removal and profile visibility

- Web and iOS profile queries now require visible moderation state and exclude
  removed events, so empty event collections no longer produce an Events tab.
- The `set_creator_event_state(..., 'removed')` RPC now permanently deletes the
  creator-owned event; its optional related-release row cascades. Cancelled
  events remain available as cancelled.
- Production data action: deleted only `Live Set`
  (`f18cbdc5-345b-4864-af3b-b5244d3a58bc`) and `Test`
  (`d672d4b2-2dbc-426f-b41d-1aefd29655f9`) for `olsten44`. Both were confirmed
  `lifecycle_state = 'removed'` before deletion.
- Verification: a follow-up Supabase query returned no rows for either deleted
  ID. Web typecheck and targeted ESLint passed; Swift syntax check passed for
  200 files; `git diff --check` passed in both repositories. Repository-wide
  web lint still reports existing errors in unrelated files.
- Release status: profile filters and the hard-delete migration are local. The
  migration has not been applied to production, so future Studio removals will
  remain soft deletes until that release step is approved and completed.

## 2026-12-08 — Shared public-profile video cards

- Web public-profile Videos now reuses `VideoThumbnailPreviewCard`, matching
  Home and the Videos browse page with the same thumbnail, centered play
  control, on-demand YouTube embed, and bold title.
- Verification: strict web typecheck and targeted ESLint passed. Local profile
  `/profile/olsten44` was inspected in the browser: all three videos render as
  landscape thumbnail cards with centered play controls and semibold titles;
  activating a card remains on-demand. ESLint reports two existing warnings in
  `PublicProfileApp.tsx`; no errors. `git diff --check` passed.
- Release status: local platform-repository change; not deployed.

## 2026-12-08 — Shared release video cards

- Release Visuals now reuse `VideoThumbnailPreviewCard` in the shared detail
  section used by Home release pages and Library release pages, replacing
  immediate YouTube embeds with the same thumbnail, play control, and bold
  title used elsewhere.
- Verification: strict web typecheck, targeted ESLint, and `git diff --check`
  passed. The Home release page `/store/item/0001-714d22d5` visibly exposes the
  new `Play NOT THERE` thumbnail control. `LibraryVideosSection` is shared by
  all three Home/Library detail entry points. The sample release could not be
  visually opened in Library because it is not in the current account's Music
  Library.
- Release status: local platform-repository change; not deployed.

## 2026-12-08 — iOS shared video cards

- iOS now uses one `VideoThumbnailPreviewCard` for Home videos, public-profile
  Videos, release Visuals opened from Home or Library, and outbound non-YouTube
  video links. It preserves on-demand YouTube playback while standardizing the
  16:9 image, play control, and semibold single-line title.
- Verification: Swift syntax passed for 200 files, and Xcode compiled the app
  and test targets. `44OS-Unit` still fails on unrelated existing assertions
  (including playback achievements, account destinations, and Studio contract
  fixtures). The focused iPhone 17 UI smoke stopped before the Visuals section
  at the earlier `item-add-to-playlist` assertion in `testNativeItemDetails`;
  it did not exercise the updated card. Manual visual review remains open.
- Release status: local iOS repository change; not submitted to Apple.

## 2026-12-08 — Signup form parity

- iOS matches web's visible field labels, editable email, searchable country
  picker, Creator switch below Country, and required 18+ and Terms checkboxes.
  The Creator switch is labeled `Set up a Creator profile`, without a
  description, using Studio section-heading typography. Age and Terms copy use
  regular weight; only the no-underline Terms link is bold and uses the accent
  color. The agreement stays on one line on web and aligns vertically with its
  checkbox on iOS. The age and Terms rows match visually across clients, with
  24 pt/px before Create account. Create account
  requires all valid fields and required acknowledgements. Reset feedback
  clears when leaving sign-in on both clients.
- Verification: web ESLint/typecheck passed; regenerated the surface stylesheet
  and verified one-line agreement layout and computed link styles in localhost.
  Swift syntax passed for 200 files. iOS 1.1 build 7 built; focused signup UI
  test passed on iPhone 17 simulator (iOS 26.5). No account was created.
- Release status: local working-tree changes; simulator updated for owner review;
  not deployed or submitted to Apple.

## 2026-12-07 — Password reset feedback parity

- Web and native display the same confirmation in plain centered body text:
  `Check your inbox for a reset link.` Web no longer uses the bordered status
  panel for this recovery result; unrelated errors retain their existing
  feedback.
- Verification: web ESLint and both repositories' `git diff --check` passed;
  Swift syntax check passed for 200 files. iOS Debug version 1.1 (build 7) was
  built from the current working tree, installed, and launched on the already
  booted iPhone 17 simulator (iOS 26.5), which remained booted. No reset email
  was requested and no test account was used. Not deployed.

## 2026-12-07 — Existing-account sign-in parity

- Web and native password steps now keep the Brand44 mark above the sign-in
  heading, show a read-only prefilled Email field and a Password placeholder,
  and use `Sign in`. Web removes `Send login link`; its centered text-style
  `Forgot password?` action requests a reset for the current email. Its native
  button chrome is explicitly reset to a transparent, 15px semibold text action.
- The password step shows the discovered email in a read-only field. The native
  back arrow remains in place and web now has a matching arrow to return to email
  discovery; registered addresses return to sign-in and new addresses route to
  signup. Desktop presentation is not part of this pass.
- Verification: source-reviewed account discovery and recovery paths; regenerated
  the localhost CSS bundle and checked the text-action override. The current
  Debug version 1.1 (build 7) is installed on the booted iPhone 17 simulator.
  No test account was submitted. Not deployed.

## 2026-12-07 — Mobile welcome typography alignment

- Traced iOS welcome copy to SwiftUI semantic `.title.bold()` and `.body` styles;
  web uses shared semantic page-title and body styles. Kept the mobile welcome
  heading on the 28px/34px title tokens and the description on the 17px body
  token, with tighter native-like leading and the existing secondary color.
- Scope is limited to the mobile welcome step. Other auth pages, other mobile
  surfaces, and desktop typography are unchanged. Simulator remains untouched.
- Verification: refreshed localhost computed styles confirmed a 28px / 34px
  heading and 17px / 21.25px description. Not deployed or installed.

## 2026-12-07 — Welcome logo and shared text-button styling

- Restored the owner-selected welcome logo in pending iOS code and added the
  byte-identical native SVG to web. Matched the 92 × 68 frame, aspect-fit mark,
  12px heading gap, and 16px field-to-button spacing. Simulator remains unchanged.
- Unified OS44Button, Ui44Button, link actions, and legacy text controls under
  one canonical CSS recipe: 50px height, 14px corners, 17px semibold text,
  16px horizontal padding, and no broad shadow/normal border. Theme, focus,
  disabled, pressed, destructive, and symbol-control behavior remain supported.
- Verification: asset comparison, lint/type checks, native Swift parsing,
  surface-isolation/mobile-safe-area contracts, and diff checks passed. Browser
  measurements confirmed logo frame/gap and button dimensions at phone/desktop
  widths and on an anchor rendered as a button. Screenshot inspected.
- Release status: local changes for owner review; no deployment or simulator install.

## 2026-12-07 — Web ambient background matches the native recipe

- Shared mobile/desktop web background now renders the existing accent gradients
  directly over the light/dark base. Removed the full-screen shell tint/blur,
  extra saturation, oversizing, and noise; matched native layer order and
  per-gradient light-mode alpha. Top/bottom safe areas use the appropriate
  ambient/navigation treatment. Component and artwork-specific materials remain.
- Verification: regenerated application CSS; surface-isolation and mobile-safe-area
  contracts passed. Browser computed-style checks at phone and 1280px desktop
  widths confirmed a transparent shell, no backdrop blur, and no noise. Phone
  screenshot inspected. Full accent/theme visual acceptance remains open.
- Release status: localhost only; no production deployment or iOS simulator update.

## 2026-12-07 — Welcome screen alignment

- Mobile web and iOS email entry now use `Welcome to 44OS` and `Enter your email to
  continue.`. Web Email is a placeholder with an accessible input label;
  the native welcome logo is removed and the welcome heading uses native title
  sizing to match the standard 28px web heading.
- Welcome content is centered in the available viewport and remains scrollable
  for smaller layouts and keyboard presentation. Later auth steps remain under
  their own parity review.
- Verification: web lint/type checks, browser placeholder/heading/centering
  measurements, and Swift syntax checks passed. The native build passed before
  the final heading-copy adjustment; simulator installation/runtime tests are
  deferred at the owner's request. The running simulator was left unchanged.
- Release status: local web/iOS changes; not deployed or submitted to Apple.

## 2026-12-07 — Mobile and Desktop milestone structure

- Replaced the separate active baseline/alignment/testing/release milestones
  with two owner-selected milestones: 44OS 1.1 Mobile and 44OS 1.1 Desktop.
- Mobile resumes at Studio, continues page by page across mobile web and iOS,
  and ends with testing, Apple preparation/submission, review, and release.
  Desktop follows mobile acceptance and Apple submission; it can proceed during review.
- Nested recorded implementation checkpoints under Mobile and moved the old
  milestone structure and completed documentation work to the bottom of Milestones.
- Verification: document structure, retained research, links/anchors, and whitespace.
  Documentation only; no product completion or release inferred.

## 2026-12-07 — Project documentation consolidation

- Platform documentation now uses System, Milestones, and Change Log with
  consistent filenames/titles. Milestones opens with the existing checklist awaiting owner review and keeps full
  dated typography, Studio audit/checklist, and earlier planning research below.
- Updated repository entry instructions and the script reading the former Plan
  filename. Existing unrelated iOS source changes were preserved.
- Verification: source-content preservation, document/reference checks, affected
  documentation-reading checks, and diff whitespace review. The existing music
  Library contract failure on the playlist-cancel assertion predates this work
  and is recorded in the Milestones verification notes.
- Release status: local documentation change; no deployment or Apple release.

## 2026-12-05 — Policies, signup, login, and mobile navigation

- Web source includes the December 5 versioned Terms and related Privacy
  updates, combined review page, archived prior Terms, signup acceptance
  receipt/ticket workflow, and older-client rollout compatibility.
- Simplified signup fields/copy and required-field/checkbox gating, country
  currency initialization, confirmation page, shared buttons, and auth toolbars.
- Fixed successful login through account entry to navigate to Account; account
  entry uses `/login?source=account`. Signed-out mobile web uses four equal
  navigation columns and signed-in web uses five.
- Evidence: web commits `6c72385f`, `918a0424`, and `beb0f073`.
  **Source-confirmed**. This chat records December 5 type/lint checks and local
  browser checks including four measured equal columns after regenerating CSS.
  Production deployment identity was not independently verified in this pass.
- The earlier Plan records December 5 rollback-only database assertions and
  native auth tests/UI smoke. Those are dated observations, not certification
  of the current dirty iOS release candidate. iOS 1.1 release acceptance remains
  open. No existing-user acceptance was backfilled.

## 2026-12-01 — Studio upload consistency and commerce pause

- Web Studio uses shared required-upload and related-release rows: filenames
  and empty states, full-width upload/replace controls, separate Uploads
  sections, and consistent New/Edit presentation. Sample Previews are optional
  and selected count controls their visibility.
- Cart/orders purchase entry points and paid-download controls were hidden;
  Beat paid licensing is disabled with Coming soon copy. Commerce history and
  protected files remain subject to existing access rules.
- Evidence: `cda561e9` (`Unify Studio upload and release workflows`) and
  current web commerce/source components; **Source-confirmed**. The owner
  accepted Studio appearance in this chat. Current completion and release status will be reviewed with the owner in Milestones.
- Release status: source recorded; no independent production artifact match
  performed during this consolidation.

## Earlier implementation history and source ledger

This preserved earlier working summary has no single explicit original date.
It describes the 1.1 development cycle, including features subsequently hidden
(such as Achievements/cart/pricing), and old build/deployment observations.
It is historical evidence, not current release scope or proof of shipping.
Open follow-ups and editorial research were moved to Milestones.

<details>
<summary>Earlier implementation summaries, verification notes, and source ledger</summary>

### 44OS Change Log

Internal, detailed product history for the 44OS 1.1 cycle and later work.

This is the working source for editorial summaries. It is intentionally more
complete than the public release notes at `src/lib/releases.ts`: public notes
should contain only customer-facing highlights, while this document records
the implementation scope, evidence, and follow-up decisions that help us
prepare the next release.


#### How to use this log

- Add entries here when a user-visible change is accepted or a meaningful
  server/platform change affects the product.
- Keep web and iOS entries together when they are one product change, but link
  each repository's commit separately.
- Label evidence precisely. A commit is **source-confirmed**; it is not proof
  that a build shipped. A simulator/device observation is **locally verified**;
  a production/App Store check requires **deployed and identity-matched**.
- Summarize this document into `src/lib/releases.ts` only when the product
  owner assigns the work to a public release.


#### Product-release boundary

##### 44OS 1.1 — working scope

The native repository identifies the app as marketing version **1.1**, build
**7** in the current Xcode project. This confirms the intended product
version/build in source, not an App Store submission or approval. The exact
Apple-submitted build still needs to be recorded from App Store Connect before
1.1 is called shipped.

The 1.1 working scope is the cross-platform alignment work completed after the
1.0 public baseline, including the native iOS surface pass and the web changes
that support it. The 1.1 list below is therefore a source-and-acceptance log,
not a claim that every item has already shipped to Apple.


#### 1.1 customer-visible change summary

##### Navigation, shell, and design language

- Unified the iOS toolbar, navigation, panel materials, rounded rows, spacing,
  and action controls across Home, Library, Account, Studio, Admin, Messages,
  Notifications, profiles, and detail pages.
- Matched mobile web toolbar behavior to the iOS navigation model while keeping
  browser navigation and native navigation platform-appropriate.
- Reworked shared action rows so related account/message/admin rows can sit in
  one connected list with clear hairline separators and consistent top/bottom
  rounding.
- Reworked the iOS account hub, settings surfaces, cards, and profile header.
- Added the layered application icon and refreshed share-sheet titles/thumbnails.

##### Home, Discover, and Library

- Added and reordered Discover tabs for Featured, Music, Videos, Books, Assets,
  Games, and Events/Merch where content exists.
- Added category-aware filters and sort choices, including recently added,
  creator, format, and release-date behavior where supported.
- Added Library search and aligned Library cards, playlist cards, artwork
  treatment, and category ordering with the web experience.
- Added Saved Tracks and unified playlist/release track-list behavior.
- Added playlist creation, editing, artwork, ordering, track counts, and the
  full-screen Add to Playlist picker with already-in-playlist state.
- Added release-date display in Calendar and expanded Library filters.
- Hardened the unified Library filter so sort, format, and creator choices persist
  for the browser session, Release Date remains selectable after format changes,
  invalid saved values fall back safely, and filter changes reset the collection
  scroll position. Local browser verification covered repeated sort/filter changes,
  route revisit, and visible-card counts.
- Restored the compact mobile toolbar geometry to 8px above and below its 44px
  controls with 16px horizontal insets. Home, Community, and Library keep the
  toolbar sticky while scrolling; item-detail routes retain their existing
  treatment.
- Kept Home/Discover, Community, and Library toolbars transparent over the
  fixed ambient app shell so they continue the page’s color naturally at rest
  and while sticky-scrolling. Item-detail toolbars remain transparent for
  ambient artwork backgrounds.
- Added a scroll-aware ambient toolbar state: hub toolbars are transparent at
  the top, then reuse the viewport-sized shell gradient once content scrolls
  underneath them, avoiding overlap without introducing a gray or black block.
- Added a consistent 16px mobile opening rail beneath the toolbar before the
  first content surface on Community, Library, Notifications, Messages, Studio,
  and Admin. Desktop layout remains unchanged.
- Increased the mobile Studio and Admin overview-card grid gap to 16px for both
  columns and rows so adjacent cards use the shared spacing rhythm.
- Standardized mobile Studio create/edit routes to a 16px toolbar-to-artwork
  opening inset across music, video, book, asset, game, and event forms; Studio
  overview cards use an 8px gap while Admin remains at 16px.
- Unified the mobile Home/Discover and Library filter controls around the 16px
  system inset, including menu edges, icon-to-select spacing, select padding,
  and the dropdown caret’s trailing alignment.
- Unified the mobile filter panel’s vertical and horizontal edge inset at 20px
  while retaining 48px row hit areas.
- Kept the mobile filter’s internal panel padding at 8px top/bottom and added a
  4px trigger-to-panel gap; panel-edge-to-square gaps are 21px with 48px rows
  and 22px icon boxes.
- Tightened the mobile filter’s top/bottom panel padding to 4px so the visible
  panel-edge-to-square gap is 17px while horizontal insets remain 20px.
- Set the mobile filter select height to 48px with 12px vertical padding so
  labels remain fully visible and vertically centered beside their icons.
- Removed the vertical gap between mobile Home/Discover and Library filter rows
  while retaining the shared 16px menu and control insets.
- Replaced the Home/Discover and Library filters’ native option sheets with an
  accessible in-app paper menu aligned from the icon rail to the caret rail;
  live localhost verification covered opaque rendering and sort selection.
- Restored the filter icons and caret, and made the custom menus flat across the
  top with no top border while retaining rounded lower corners.
- Aligned custom filter option labels with the selected-value text rail using
  the same icon-to-text offset as the filter rows.
- Expanded custom filter menus to the full parent-popover width and added a
  selected-option checkbox in the icon rail.
- Changed the selected filter indicator to a traditional checkmark and restored
  a straight top divider on the dropdown menu while retaining flat top corners.
- Made filter icons and carets stay white while menus are open; only non-default
  selections use the accent blue indicator. Removed Clear Filters actions and
  renamed the default creator choice to “All Creators.”
- Kept the outer filter button neutral when filters are active, colored only its
  three filter lines, removed caret accent coloring, and widened the filter
  surface so “Recently Added” remains on one line.
- Made filter-popover width selection-aware: Release Date keeps the narrow
  geometry, while Recently Added expands the shared popover and menu to fit.
- Made creator/format filters contextual: changing format preserves the
  selected creator when matching items exist, otherwise resets only that
  creator selection to All Creators.
- Corrected the custom dropdown’s horizontal geometry by one pixel so both
  borders align exactly with the parent popover.
- Added the Events and Calendar experience, including Studio event management,
  public-profile events, event artwork, and calendar alignment.

##### Studio, music, and publishing

- Reworked Studio shelves and the Add Music/Edit Music flow.
- Added track-count selection, streamlined track rows, upload-audio states,
  and aligned External Links, Visuals, Achievements, and Paid Download
  sections.
- Reordered Studio categories to Music, Videos, Books, Assets, Games, and
  Events; combined Beats and Sample Packs into the Assets experience where
  appropriate.
- Updated Studio summary cards to use Library Saves and Total Plays.
- Added creator-owned video management, including Add New/Edit flows,
  release attachment, YouTube title/thumbnail metadata, upload-date sorting,
  and lazy-loaded embeds in Home, Library, and release pages.
- Added shared video attach/selection UI with real thumbnails and release
  artwork.

##### Profiles, Community, Messages, and Notifications

- Reordered public-profile tabs so Posts leads the profile, followed by the
  remaining content categories in the shared order.
- Added photo and link attachments to Community posts and improved draft
  cleanup and hit-testing.
- Reworked Community mentions and moved Members/Posts filtering into Search.
- Unified Messages and Notifications row presentation while preserving the
  intentionally separate Community lists.
- Added durable notification history, push-token registration, achievement
  notifications, and improved notification/achievement icon treatment.
- Added the unified Achievements destination, fixed achievement ordering, level
  progress, Trophy naming, and clearer achievement copy.

##### Playback, commerce, and account lifecycle

- Redesigned Radio playback and aligned Add to Playlist and Share actions.
- Added live currency conversion, Studio shelves, Orders downloads, and
  infinite-scroll notifications.
- Moved Add to Library into the Downloads section and aligned protected-file
  access with server capabilities.
- Made the iOS storefront digital-only for the 1.1 scope and gated external
  checkout to the supported storefront.
- Added account deletion handling, including login disablement, profile
  anonymization where protected transaction history prevents a hard delete,
  and public/admin directory exclusion.
- Added server-side visibility rules so deleted/anonymized profiles cannot be
  returned to public or authenticated client queries or used as message
  recipients.

##### Mobile Home parity audit

- **2026-12-19 — Align native Home shelves with mobile web:** removed the
  iOS-only Browse Music shelf so Home proceeds from New Creators to Browse
  Videos, and removed the eight-release cap from New Releases while retaining
  one latest non-featured music release per creator. `HomeContentBuilder` still
  excludes the featured release, preventing duplicate presentation. Added a
  regression assertion covering more than eight eligible creators. Swift
  syntax passed; the focused simulator test could not launch because
  CoreSimulator reported the app as busy, so runtime acceptance remains open.

- **2026-12-19 — Mobile shell contract evidence:** the responsive mobile-safe-area
  contract passed across the 320–430px acceptance matrix, including Search/Back,
  Account, notch, and player spacing. The broader experience-polish contract is
  currently blocked by a stale Home rail regex that predates the current
  `toolbarSpacing` prop; the current source still renders the shared dockable
  rail. No product code was changed for this test-only discrepancy.

- **2026-12-19 — Live launch smoke:** `SMOKE_BASE_URL=https://app.44os.com
  npm run test:smoke` passed for root, Store, auth/recovery, Support, legal,
  health, compatibility redirects, and hidden moderation. This verifies HTTP
  readiness only; authenticated mobile interaction and native device parity
  remain open.

- **2026-12-19 — Repair web playlist create/add baseline:** the mobile playlist
  picker now attaches the requested track or release immediately after creating
  a playlist, then returns to the originating surface. New-playlist cancellation
  now returns through `/library/playlists` (which intentionally lands in the
  Music Library category). Updated playlist contract expectations for the
  current Radio picker and legacy route behavior; playlist and music-library
  contracts pass. Web `npm run typecheck` also passed afterward.
  Focused ESLint passes for the changed picker, Topbar, and contract files.

- **2026-12-20 — Add radius comparison preview:** added `/ui-test`, a preview-only
  page that visualizes the current mobile-web radius families next to the
  proposed hierarchy, including usage notes and a current-to-proposed
  consolidation map. The preview consumes the active neutral border and Glass
  material tokens without changing product behavior or production radius tokens.


#### Evidence and release status

| Area | Evidence | Status |
| --- | --- | --- |
| iOS marketing version | `44OS.xcodeproj/project.pbxproj` sets `MARKETING_VERSION = 1.1` and `CURRENT_PROJECT_VERSION = 7` for the app target. | Source-confirmed; App Store submission still needs identity confirmation. |
| iOS feature work | Main-line commits from 2026-09-02 through 2026-09-12 cover the Studio, Library, video, profile, account, notification, achievements, Calendar, and commerce scope above. | Source-confirmed. |
| Web 1.1 support | `4f636b08`, `66272f7f`, `c8efb834`, `3c439da9`, and related commits cover playlist, video, parity, and deleted-account work. | Source-confirmed; deployment identity should be recorded per production release. |
| YouTube metadata | The deployed `youtube-video-lookup` function now stores title, thumbnail, and published date when available. | User-accepted in local testing; production identity should be recorded with the deployment. |
| Deleted-account containment | RLS/RPC migration `20261123010000_block_deleted_profiles_publicly.sql`. | Local source added; apply to Supabase and verify with an authenticated/anonymous query. |


#### Source ledger

These are the most relevant source references behind the summary. They are
grouped by product area so a future editor can trace a public sentence without
turning the public notes into a commit dump.

##### Native iOS

| Area | Representative commits |
| --- | --- |
| Account, Messages, Notifications, shared rows | `1ca5d8e`, `0fa5f0c`, `c037285`, `8c7fa4e`, `6b3b6c3` |
| Home, Library, categories, Assets, artwork | `f2933ee`, `bff804d`, `c976be4`, `3336513`, `6b3b6c3` |
| Playlists and Saved Tracks | `0af50da`, `1673a2c`, `2652b51`, `d57cd75` |
| Studio, videos, YouTube metadata | `367cd18`, `e2c3377`, `a13d43f`, `a1d1138`, `ec6684a`, `facede6` |
| Profiles, Community, mentions, attachments | `40c195b`, `81f1e33`, `4ceabda`, `a13258c`, `7a48c78` |
| Achievements and notification presentation | `743bb94`, `402207c`, `9e91e5e`, `73223b1`, `5b9686f`, `bc31991` |
| Calendar and Events | `c0200b2`, `0c0551b`, `3336513`, `facede6` |
| Commerce, deletion, App Store readiness | `1955a86`, `b464fe1`, `b2e9d11`, `cb2efd8`, `e834733`, `8663032`, `86fb009` |

##### Web/platform

| Area | Representative commits |
| --- | --- |
| Public 1.0 release-note baseline | `5cd03526` |
| Playlist and Saved Tracks parity | `ed027b42`, `0048f375`, `92640223`, `66272f7f`, `f884da8a` |
| Video library, embeds, metadata, and attach flows | `b7e19982`, `8b7a7337`, `58e3bfd6`, `c8efb834` |
| Home/item/profile/community parity | `cf773825`, `655a8d55`, `13a5d93f`, `690af789`, `21062935` |
| Assets, beat licensing, and catalog categories | `bbfe57b6`, `ec2f9e1`, `13d924ea`, `5967c9df` |
| Account deletion and public/admin exclusion | `f82ce88e`, `81c8b75e`, `3c439da9` |
| Native app contract and deployment support | `80d44554`, `12c20d43`, `ea4adef9`, `ce5b3c01` |


#### Editorial workflow

When preparing a public 44 West/44OS update:

1. Choose only changes that are actually shipped for the public release.
2. Group them into a few plain-language sections rather than listing every
   implementation commit.
3. Keep this internal log as the complete record and link the relevant commit
   or verification evidence.
4. Add the public summary to `src/lib/releases.ts` only after the product
   owner confirms the web/iOS release boundary.

</details>
