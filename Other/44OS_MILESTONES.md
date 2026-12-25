# 44OS MILESTONES

Updated: 2026-12-23. Owner: 44OS product owner.

Read [System](44OS_SYSTEM.md) for shared rules and [Change Log](44OS_CHANGE_LOG.md)
for completed significant work.

The [mobile design values reference](44OS_MOBILE_DESIGN_VALUES.md) collects
web spacing, radius and component measurements for native review. Record
accepted iOS changes and device evidence in the active tasks below.

## Current focus

- [ ] **Mobile web panel, artwork, Admin, and Account updates — owner review
  pending.** Standard Glass panels and row lists, form/control panels, dialogs,
  and Paper menus use the 22px Community post-card radius. Large Studio
  artwork/video previews, Radio covers, release/item detail covers, and the
  Home featured artwork use 22px. Compact picker rows remain 14px, other
  floating/catalog artwork remains unchanged, and nested Community content
  remains on its 22px content token. Studio and Admin first content start 16px
  below the toolbar; Admin Users and Releases place their lists 16px below
  search. The Admin Featured editor uses full-width artwork, centered 22px
  release title and linked artist, the shared Select Release picker with
  immediate update, and a 32px gap before Change Log. Account rows show only
  icons, titles, and chevrons, with Support above Log Out and Settings in the
  toolbar. The Library landing includes Playlists, Releases, Creators, and
  Tracks; Creators opens the saved-creator circle grid. Localhost is running
  on port 3000 for owner review. Recently Added uses the same horizontal
  release shelf and swipe behavior as Home, showing the eight latest saved
  releases, with exactly two covers in the visible viewport. Studio shows
  Total Plays and Total Saves; Total Saves uses a durable event table and
  requires owner-applied migration `20261225010000_creator_lifetime_save_metrics.sql`.
  Studio starts the stat cards 16px below the toolbar, matching Community, and
  keeps the catalog list 32px below the cards. Its hidden mobile page header
  requires an explicit top margin on the stats grid.
  Final checks are pending. iOS has not changed.
- [ ] **Mobile web Library collections — owner review pending.** The Library
  landing uses title-only account-style rows in the order Playlists, Releases,
  Creators, Tracks, followed by Recently Added with the eight latest saved
  releases.
  Collection pages use the toolbar title and a 16px top inset, matching
  Community. Releases and Tracks default to Recently Added. Creators includes
  profiles from all saved music releases and defaults to the latest saved
  release per creator, with Alphabetical as an
  alternate sort. Releases are now grouped from each user's saved tracks.
  Every visible saved music release is backfilled into Tracks. The owner
  confirmed the backfill restored the existing Releases view. The trigger for
  automatic sync on future Library saves has not been confirmed. Removing one
  track preserves the rest; removing the last track removes that release from
  Releases. The owner applied the backfill and sync trigger, and confirmed a
  single-track release disappears from both Releases and Tracks after removal.
  Multi-track partial removal remains the final owner check. iOS is unchanged
  pending web approval. Music ownership on Home follows saved-track membership:
  Save to Library saves every release track, and Remove from Library clears the
  release tracks. Home and Library release menus show Save/Remove Release,
  Add to Playlist, Add to Queue, Share in the same order. Track menus use
  Favorite, Add/Remove Track, Add to Queue, Add to Playlist. The landing row
  uses a vinyl icon for Releases and a single-note
  icon for Tracks, with all collection symbols vertically centered. A follow-up
  SQL migration refreshes track save timestamps when a release is re-saved so
  it returns to the top of Recently Added; the owner reported it succeeded. New
  Playlist artwork now uses the same shared square UploadField and outer
  content inset as Studio Add Release.

- [ ] **Favorite track action — migration and owner review pending.** Release
  track menus on web and iOS offer Favorite or Unfavorite, Add to Queue,
  Add to Playlist in order. The owner reported the migration succeeded.
  Add to Playlist excludes system Favorites, which sorts by date added.
  The owner reported the database migration succeeded. Confirm the toggle
  and picker on the phone after the web release.

- [ ] **Protected Favorites — migration and acceptance pending.** Web and iOS
  use the shared system playlist key and pin Favorites first. TypeScript,
  focused lint, Swift syntax checks, the web build and the iOS Release
  simulator build passed. Database security tests require local Supabase.
  Confirm the live migration before acceptance.

- [ ] **Mobile Library playlists — owner review pending.** Playlist appears
  between EP and Mixtape in the format filter. Unset covers use the dark
  headphones placeholder and playlist detail toolbars overlay the artwork.
  TypeScript, focused lint, the mobile shell contract and an isolated webpack
  production build passed. The playlist
  contract is blocked by an existing Radio label assertion.
  The local mobile-width browser confirmed the no-cover shell background.
  Review the uploaded-cover atmosphere on a playlist with custom artwork.

- [ ] **Mobile release toolbar and shelf — owner review pending.** Home and
  Library release pages overlay the toolbar on the artwork atmosphere.
  Release and profile controls scroll out with the page start.
  More from uses two cards within the 16px side insets. The mobile shell
  contract passed. Phone visual review remains pending.

- [ ] **Mobile compact catalog cards — owner review pending.** Home, Library,
  profile grids and More from use the shared catalog card typography and
  spacing. New Creators waits for the initial release shelf query to settle.
  TypeScript, focused lint and an isolated webpack production build passed.
  Mobile visual verification remains pending.

- [ ] **Mobile Home artwork preloading — device review pending.** Visible
  shelf cards load first, followed by the remaining Home cards in a
  concurrency-limited queue. Images remain mounted and appear after decoding.
  TypeScript, focused lint and an isolated webpack production build passed.
  Verify cold load and scrolling back up on an iPhone before acceptance.
  Stored artwork variants and backfill remain outside this change.

- [ ] **Mobile page-end spacing — owner review pending.** Trial a shared 48px
  gutter above the dock on scrolling PageShell pages. Full-screen Radio,
  reader, launch and capture views retain their layouts.

- [ ] **Mobile Settings panels — owner review pending.** Appearance, Account,
  Notifications and Legal use shared panels. Password has a separate page,
  email is read-only, and account deletion remains available below Legal.
  Native Settings is unchanged. Web notification delivery preferences require
  the new migration. Database tests and signed-in visual review are pending.

- [ ] **Mobile Admin navigation — owner review pending.** One panel replaces
  the Administration and Resources sections. The browser confirmed the row
  order and 32px gap below the summary cards.

- [ ] **Mobile Studio delete styling and visibility — owner review pending.**
  Delete actions use red with white text. Beats and sample packs are hidden
  from the mobile overview. The 402 × 810 browser showed no matching rows
  and confirmed the release delete button colors.

- [ ] **iOS mobile web spacing and Studio alignment — owner review pending.**
  Messages, Notifications and Admin use a 24pt opening inset. Admin uses
  8pt grid gaps and displays the loaded zero request count. Studio combines
  releases, videos and events by creation date in one connected list.
  Music, Video and Event editors use 24pt artwork insets and bottom actions.
  Video and release attachments use compact removable rows and shared pickers.
  The iPhone 17 build and focused Studio editor UI test passed. The full
  unit suite passed 433 of 436 tests, with remaining Account, root
  navigation and Cart fixture failures. No production release was made.

- [ ] **Mobile web Studio overview and create actions — owner review pending.**
  Studio combines visible content in one panel, newest added first, with
  Video and Sample Pack subtitles. The mobile browser showed one panel with
  20 rows; its toolbar gap is now 16px to match Community. New Music, Video and Event
  forms use full-width Publish actions at the bottom. Event release selection
  uses the shared attachment row and picker. The discard dialog has equal
  buttons, 16px side insets and a red Discard action.
  Studio editor artwork starts 24px below the toolbar on mobile. New Music,
  Video and Event and existing Music and Video editors were measured locally.
  Messages and Notifications panels start at 24px. Admin summary cards now
  start at 16px and retain 8px row and column gaps.

- [ ] **Mobile web Studio attachments and scrolling — owner review pending.**
  Selected releases and videos now use the Community mention styling with
  a removable X. Video rows show only the title and use a square-filling
  thumbnail. The release row retains the creator subtitle.
  Music Visuals uses the shared attachment control and video picker with
  a thumbnail-plus New Video option. Video uses the existing release picker
  with a single attachment. The mobile shell confines scrolling to its
  content pane and keeps navigation in the viewport. The mobile browser
  showed the updated video picker. At 402 × 810, scrolling to the bottom
  left the document at 810px and the navigation at y=748–810. Native file-picker behavior on a phone
  remains to be confirmed. Desktop and iOS are unchanged.

- [ ] **iOS Studio alignment with mobile web — owner visual review pending.**
  Studio creation menus now offer Music, Video and Event only. Asset
  creation is hidden pending a future version. Existing asset editing remains.
  The focused menu test failed to find Add Music with its preview fixture.
  Its fixture was updated to use live Studio navigation and awaits a rerun.
  The owner closed the Sample Pack upload and creation-menu task.
  Sample Pack ZIP and preview audio uploads now use the compact upload
  controls used by Music on web and iOS.
  The collaborator picker now shows circular profile avatars beside names
  and usernames using the shared native avatar component.
  The video release picker now queries published items only. Existing video
  attachments remain available for editing.
  Studio overview and Music, Video, Asset and Event editors now use the
  mobile web layouts and validation rules. Music track collaborators and
  encrypted device-local recovery for Music, Assets and Events are included.
  The focused iPhone 17 UI test opened all four editors using offline fixtures.
  The full unit suite passed 433 of 436 tests, with unrelated account, cart
  and root navigation fixture failures. Swift syntax and both Git diff checks
  passed. No production writes or release were made.
  Edited document links resolve. The documentation-reading music-library
  contract check fails on its existing Library sort assertion.
  The Release build launched on the existing iPhone 17 simulator without
  resetting it. Build log `build_run_sim_2026-12-23T14-38-10-921Z_pid40730_e8de53a0.log`.

- [ ] **Mobile web inbox previews and swipe removal — owner review pending.**
  Conversation previews wrap to two lines. Swiping left reveals the red
  removal action, and a full swipe opens confirmation. Removal applies to
  the current member's inbox only. The mobile browser showed the updated
  previews and swipe styling. iOS remains unchanged.

- [x] **Notification row presentation — iOS and mobile web owner accepted.**
  Social rows combine the actor and action and show a two-line preview of
  visible post or reply text. Achievements are excluded from the web list
  and filter.
  The authenticated local browser showed combined titles and clipped previews.
  Mobile web titles use 14px semibold and previews use 14px regular.
  iOS uses 14pt titles and previews with Dynamic Type scaling. Both platforms
  use 32pt/px avatars, 8pt/px trailing row insets, 8pt/px title gaps, and
  centered titles. Mobile web uses a 16px viewport gutter and 16px row
  padding on both sides inside the panel. The mobile browser showed the
  inset panel and aligned avatars and chevrons. iOS uses a 16pt leading
  row inset and omits Mark All as Read.
  The signed Release build launched on the existing iPhone 17 simulator.
  The authenticated notification screen showed social rows and two-line
  previews. The owner confirmed both platforms look good.

- [x] **Notifications — owner accepted.**
  OLSTEN44's 170 hidden notification IDs were restored with the owner's
  authorization. A read-only check found three social notifications pointing
  to missing posts. Both clients now omit unavailable destinations and iOS
  supports right-swipe dismissal. The owner accepted the notification UI.
  The focused iPhone 17 notification swipe UI test and dismissal unit test passed.

- [ ] **Notification database cleanup — release follow-up.**
  The prepared forward migration removes linked social notifications when
  posts or replies are deleted and cleans existing orphans. The migration
  and pgTAP tests await a running local Supabase instance. It has not been
  applied to production.

- [x] **iOS Home artist shelves — owner accepted.**
  Home uses Featured, Music, Videos and Creators. Artist shelves rank by
  latest release date, including the featured release for ranking, and omit
  that release from the shelf. Each shelf shows up to ten releases and links
  to the artist profile. New Creators remains at the bottom.
  The focused iPhone 17 tab UI smoke passed. The owner confirmed the
  running app and Home tabs look good.

- [ ] **iOS Library formats and Studio mobile visibility — review pending.**
  Library hides books and games and offers Album, Single, Mixtape and EP
  alongside All Formats. Studio hides the overview metrics and book/game
  creation actions. Verify the signed Release build on iPhone 17.

- [ ] **iOS Library collections and saved-track actions — owner review pending.**
  Added Playlists, Releases, Creators and Tracks destinations, an eight-release
  Recently Added shelf, creator sorting, and release filters for Album, Single,
  EP and Mixtape. Tracks filters by Recently Added and All Creators. Release
  and track menu actions use the existing saved-music RPCs. Release membership
  and recency derive from saved tracks, including individually saved tracks.
  Generic iOS app, unit-test and UI-test builds plus Swift syntax check passed.
  Test execution and simulator UI review remain pending because CoreSimulator
  is unavailable; no simulator was restarted. Web track menus say Save Track
  for unsaved tracks; Tracks no longer filters by format. Focused ESLint and
  web typecheck passed. The web Library navigation now exposes Playlists,
  Releases and Tracks; the existing Creators collection implementation stays
  available but is not linked there. Its Playlist icon is three horizontal
  lines and its Track note stem joins the notehead. Recently Added uses the
  same 44px centered heading box, 28px title line and 12px box-to-artwork gap
  as Home shelves, matching the measured 20px linebox-to-artwork distance
  despite Home's chevron control. Tracks now displays its title in the mobile
  toolbar. Owner visual and behavior
  review remains pending.

- [ ] **Mobile web track-list action rail and Library row icons — review pending.**
  Shared track-list overflow buttons use a 44px centered trailing column, so
  their dots align under the toolbar filter/control. Playlist glyph lines are
  vertically centered; the single-note stem overlaps its notehead. Verify
  saved Tracks, playlist details and release-page track lists on mobile.

- [ ] **Installed iPhone web app Home artwork — device review pending.**
  Home now requests 600px WebP covers for eligible public catalog items and
  defers distant artist-shelf covers and retains each source after loading.
  A local mobile-sized browser verified zero source removals while scrolling
  down and back. Confirm
  on the affected iPhone web app.

- [ ] **Mobile Creators sorting and shelf headings — owner review pending.**
  The shared loader and sort popover are in place. Browser checks verified
  both sort options and the New from headings.
  Mobile Home now retains only New Creators below the artist shelves.

- [ ] **Restored mobile browse tabs — owner review pending.** Featured,
  Music, Videos and Creators tabs and release-date card ordering are local.
  The shared stretched tab styling and accent underline are restored.
  At 402px the first label starts near 30px. The 24px content gap was
  verified on all four pages.
  Artist shelf ranking now uses the latest release date, including featured
  releases, and refreshes while Home is visible.
  Mobile Home omits Browse Music. Typecheck, lint and isolated mobile
  tab spacing and shelf-order checks passed.

- [ ] **Mobile artist discovery shelves — owner review pending.** Local
  browser checks verified six qualifying artists, up to ten cards each and
  profile links. Typecheck and scoped lint passed.

- [ ] **Mobile Home category cards — owner review pending.** Four links
  appear beneath the featured release. Local mobile layout, typecheck and
  scoped lint were verified.

- [ ] **Mobile Creators directory — owner review pending.** Browse Creators
  appears below Browse Assets and links to `/creators`. Local browser checks
  confirmed shelf order and the circular directory grid. Typecheck and scoped
  lint passed.

- [ ] **Mobile Home browse navigation — local trial awaiting owner review.**
  Home opens dedicated Music, Videos and Assets pages from shelf arrows.
  Typecheck, scoped lint, CSS generation, route responses and an isolated
  mobile Home preview passed. Desktop retains its Home tabs. No deployment
  has been performed.

- [ ] **Mobile web book retirement — local UI ready for owner review.**
  Discover, Library, Search, profile tabs and Studio hide Books on mobile.
  Library filters use music release types and creator choices follow the
  selected format. iOS and desktop UI were left unchanged.
  The owner authorized the free-book cleanup. Supabase migration
  `20261222060000` was executed and recorded as applied. Read-only
  verification found zero book Library rows, active entitlements and active
  offers. Archived catalog and entitlement audit history remain.
  Typecheck, scoped lint, production build, smoke, hardening and the mobile
  catalog contract passed. Isolated headless Chrome verified the Discover
  tabs as Featured, Music, Videos and Assets. Authenticated mobile Library
  and Studio visual review remains with the owner.

- [ ] **Full-frame web profile photos — Release verification pending.**
  New uploads retain a full-frame profile image and a separately selected
  square avatar. Existing profiles retain their current framing. Local crop
  geometry, typecheck, scoped lint, an isolated production build, smoke,
  hardening, observability, surface checks and a synthetic portrait
  preview/export passed. Apply the forward migration before deploying the web
  change.
  The owner handles production pushes from their terminal. No production
  migration or deployment was performed in this pass.

- [ ] **Notification integrity — Local implementation ready, owner database review pending:**
  The supplied production audit found no duplicate source keys. TELLALI's
  four distinct canonical replies share a body fingerprint and root parent
  within six seconds. The owner reported successful targeted notification
  cleanup. Talia's five IDs span nine seconds and only one was found in the
  canonical table. The supplied results do not establish whether the other
  four exist in legacy storage or were deleted. The original client or
  retry mechanism is unproven.
  Both clients now exclude messages from in-app history and badges, retain
  device delivery, and use All, Likes, Replies, Mentions, Achievements.
  Visible queries exclude internal events and check reply availability in
  the canonical table. The audit also checks legacy records. Achievement IDs and social source IDs are
  deduplicated for display. Native pagination also checks previously loaded
  source IDs.
  Pending SQL protects repeated replies within ten seconds and deduplicates
  identified social events while preserving read state. Review migration
  history before applying anything because the owner previously ran SQL
  manually. The [source integrity audit](../supabase/diagnostics/notification_source_integrity_audit.sql)
  is read-only and checks source relationships, repeated replies, achievement
  identities and delivery fanout. The
  [duplicate audit](../supabase/diagnostics/notification_duplicate_audit.sql)
  checks deployed triggers and source keys. Do not remove distinct source
  replies based on text alone. The targeted
  [TELLALI cleanup](../supabase/diagnostics/cleanup_verified_tellali_notifications.sql)
  validates exact IDs and intentionally fails if already cleaned.
  Web typecheck, scoped lint and build and the focused iPhone 17 notification
  UI test passed. Full web lint has five unrelated errors. Native unit tests
  passed 427/432 with existing Account, Studio, cart and toolbar failures.
  Local PostgreSQL was unavailable, so SQL tests remain unverified. Owner
  review and production audit results are required before any production
  changes. No production data was modified in this pass.

- [x] **Account home alignment — Owner accepted 2026-12-22:**
  The main hub uses Profile, Inbox, Studio, Admin for admins, Support and
  Log Out on both platforms. Native Log Out signs out directly from the hub.
  Admin reads “Manage people and releases” on both. Web leading symbols
  are white at 22px, matching the native 22pt size. Notification and chevron
  styling and all subpages remain unchanged. Web scoped lint, typecheck and
  isolated production build passed. Swift syntax and the focused iPhone 17
  logout UI test passed using offline fixtures. The latest Debug build
  launched on the existing simulator. The Account rows were inspected in
  a separate browser tab.
  The latest Account pass aligns the 56pt avatar, 8pt name gap and 20pt
  panel gap. Shared mobile web list panels use a 22px radius and a smaller
  tertiary chevron matching the native glyph. Native connected-list dividers
  now use the web's 7% hairline. Account symbols were updated for Profile,
  Inbox, Admin and Log Out, with 26px artwork in a 28px slot. Inbox content
  and Notifications remain for separate review. The regenerated CSS, web
  production build, typecheck, scoped lint, Swift syntax, focused iPhone 17
  logout test and Debug launch passed. Browser Account content was verified
  at desktop width. The owner accepted the Account hub.

- [ ] **Notifications mobile web chevron and loading — Review pending:**
  Notifications now inherits the shared mobile chevron size and color.
  The route shows the standard spinner until the initial fetch completes.
  Empty copy appears only after a successful empty result.
  Web also hides notifications from unavailable sender profiles. The
  `20261222010000_remove_deleted_actor_notifications.sql` migration
  removes identifiable deleted-sender events and blocks new ones. Browser
  review confirmed the reported sender disappeared. Lint, typecheck and
  build passed. Local SQL verification remains pending because Postgres
  was unavailable. Production migration requires owner approval.

- [x] **Community main feed and filters — User-accepted 2026-12-22:**
  Added My Posts below All Posts on iOS and aligned the option popover,
  card spacing, action symbols and mobile release title. The final mobile
  web card gap and native stack spacing are both 8. Mobile web loads
  80 posts initially and 50 on subsequent pages. Feed avatars are 32 with
  a 10-unit author gap, and mobile web has no avatar border. Web typecheck
  and production build passed, with one existing lint warning. Swift syntax
  and the focused iPhone 17 My Posts UI test passed. The unit suite passed
  426 of 431 tests, with five failures in Studio, account, root toolbar and
  cart checks. The owner accepted the main feed.
  The latest spacing pass uses 16-unit card insets and content gaps,
  10 units from avatar to name, and 26 units from release to action
  icon boxes.
  The latest action layout aligns the heart with the avatar and places
  its center 32 units from the content above and card bottom. Native
  symbols now use the mobile web shapes and stroke width.
  The filled native reply is explicitly white, and the menu and bookmark
  columns are aligned. Mobile web menu dots are white and thicker.
  The latest iPhone 17 Debug build launched successfully for owner review.
  The owner also accepted the empty thread height on mobile web and iOS.
  Both use the single-line reply composer layout for sizing. A separate
  mobile web review tab measured both states at 149.5px. Web lint and
  typecheck, Swift syntax and the iPhone 17 Debug build passed.

- [x] **Mobile web post page — Owner accepted 2026-12-22:**
  The root post shares the Community feed's mobile spacing, avatar and action
  styles while retaining connected corners. The inline reply author matches
  the card header. Reply behavior and iOS are unchanged. Scoped lint,
  typecheck and build passed. The example thread and composer opened in a
  separate browser tab. The owner accepted the mobile web presentation.
  The root now shares the feed's 4px icon-to-count and 24px action-group gaps.
  Mobile thread reply actions show Reply in place of the reply count, with
  the same heart and speech bubble shapes on the root and reply rows.
  Thread speech bubbles remain outlined, with an 8px label gap and 17px text
  raised 1px on both root and reply rows.
  Action spacing follows the heart or its count, and reply headers center
  the name, date and menu vertically with the avatar.

- [x] **iOS Community Post parity — Owner accepted 2026-12-22:**
  The thread uses inline, target-specific reply composers with retained drafts
  and retry-safe submission. Root and reply actions share 20pt symbols and
  17pt labels. Nested composers connect avatars with a 2pt hairline. The
  thread retains its 22pt outer surface and 16pt insets. Swift syntax and the
  iPhone 17 Debug build passed. The unit suite passed 426 of 431 tests, with
  five existing failures in account, cart, root toolbar and Studio checks.
  The focused iPhone 17 inline-reply UI test passed using offline fixtures.
  Its screenshots verified the root and nested composer layouts. The broader
  Community journey reached the thread successfully and then failed on an
  unrelated New Post editor assertion. The latest Debug build was relaunched
  on the existing iPhone 17 simulator for owner review.
  The final polish uses the accent for the open Reply action and a 16pt
  toolbar-to-card inset matching mobile web. Swift syntax, the focused
  iPhone 17 reply UI test and both whitespace checks passed again. The unit
  suite remains at 426/431 passing.
  The owner also accepted the final Community composer spacing and nested
  reply chain. New Post fields use 8pt spacing, and the thread root has a
  bookmark aligned below its menu on mobile web and iOS. The focused native
  mention-selection and inline-reply/bookmark UI tests passed on iPhone 17.
  Community is complete.

- [x] **Library collection and filters — User-accepted 2026-12-22:** The
  native main Library now uses the Search, Library and Filter Library toolbar
  without category tabs. Sort, Format and Creator use one filter menu.
  Format changes retain matching creators and reset incompatible selections.
  Saved items and playlists share a two-column grid with 16pt side insets,
  14pt gaps, square 18pt artwork without borders, and 12pt/4pt text spacing.
  Playlist creation remains in the add-to-playlist flow. The iPhone 17 Debug
  build displayed the signed-in account's Library. Swift syntax and the
  focused main-filter UI test passed. The unit suite passed 426 tests with
  five existing failures in Studio, account, root toolbar and cart checks.
  Detail pages remain deferred.

- [x] **Library search — User-accepted 2026-12-22:** Search opens a dedicated
  native destination with a left search field, right Close control and live
  flat Library cards. Empty queries show no suggestions. Search ignores
  collection filters while open and restores them on close. The focused
  iPhone 17 UI test verified matching saved items and Close. Home search is
  unchanged.

- [x] **Radio artwork press feedback — User-accepted 2026-12-22:** Web now uses
  the native 0.97 scale and 150ms ease-out timing. Short taps remain visible
  and reduced-motion users get opacity feedback. Typecheck and lint passed.
  The owner accepted Radio and moved to Library. The iPhone 17 Debug rebuild
  launched with platform configuration and displayed the signed-in Library.

- [ ] **Mobile web navigation — Owner review pending:** The 62px bar retains
  its height with a 5px symbol-to-label gap. Home, Community, Radio, Library
  and Account use custom symbols in a shared 23px frame. Selected symbols
  and labels use primary text, with the tab rail's secondary gray for
  unselected items. Symbol shapes remain filled in both states. Home is
  visually scaled to 122%. The vintage Radio uses
  148% horizontal and 122% vertical scaling for comparison. Library now
  uses the same scale with a solid front rectangle. Account uses Home's
  uniform scale and shares the bottom baseline.
  Community is scaled to 148%
  horizontally and 122% vertically to widen its silhouette.
  Review symbol proportions and spacing on mobile.

- [x] **Radio mobile alignment — User-accepted 2026-12-22:** Native Radio now
  places Play/Stop at the leading toolbar position and Add to Playlist and
  Share in the trailing options menu. The centered hero uses the web's
  64pt side inset, 18pt artwork radius, 32pt artwork-to-title gap and 4pt
  title-to-artist gap. Titles stay on one line and scroll during playback
  when needed. The title and artist retain their destination links.
  iPhone 17 Debug build and focused Radio UI test passed. Swift syntax
  passed. Native artwork now follows the track with a blurred backdrop matching
  web. Artwork taps toggle Play/Stop on both platforms with press feedback.
  Both players follow the station clock and periodically correct drift.
  Web build, typecheck, lint and contracts passed. Native unit tests passed
  426 with five existing account, shell and Studio failures. Browser controls
  and focused native Radio UI checks passed. The owner accepted the visual
  changes. Direct cross-device audio timing remains unmeasured.

- [ ] **Radio Add to Playlist — save verification:** iOS opens the shared
  playlist sheet for the current station track. A signed-in simulator fixture
  verified the picker opens. Signed-out listeners see a sign-in explanation.
  The Radio options use an anchored iOS popover with equal side padding.
  Mobile web uses a 16px edge-to-text inset for Radio options. Verify a save
  and resulting Library entry with an authorized test account before marking
  the live save flow verified.

- [x] **Mobile Discover alignment — User-accepted 2026-12-22:** Home tabs use Featured, Music, Videos,
  Assets and Books in that order. Games remain available on desktop web and
  are hidden from mobile discovery and Library. Web Videos uses the shared
  Discover rail and filter, with the same content inset as catalog tabs.
  Native Home and profile rails scroll to the screen edges with 16pt content
  insets. Home now distributes tabs across the available width when they fit,
  and uses natural widths when scrolling is needed. Mobile web uses a 3px
  selected underline and retains gray unselected labels. The owner accepted the
  web video spacing. The focused iPhone 17
  Discover UI test passed. The native unit suite passed 422 and failed five
  existing account, shell and Studio assertions. The owner completed the
  side-by-side mobile web and iOS Home review.

- [x] **Calendar mobile alignment — User-accepted 2026-12-22:** Web calendar now uses the shared 16px
  outer inset without a second inner inset. Month controls align with toolbar
  control centers, and weeks run Monday through Sunday. Browser measurements
  confirmed 16px edges and 44px control alignment. Native weeks now start
  Monday, and month controls have 44pt frames. Both clients show single-line
  calendar row titles and emphasize today. Native rows use the 16pt mobile
  web panel radius. Focused iPhone 17 calendar UI test passed. The owner
  completed the side-by-side mobile web and iOS Calendar review.

- [ ] **Circular avatar framing:** Shared iOS avatars and notification avatars
  use top-centered cover framing to match web. Web circular identity styles
  use the same positioning. Browser computed styles confirmed cover and top
  center. Native visual acceptance remains open.

- [x] **Global Search mobile alignment — User-accepted 2026-12-22:** Web live results replace suggested
  searches. Web and iOS use the Members heading for all published account
  roles. Native category headings, artwork grids and search controls are
  implemented. Both clients use 32pt/px between sections and 12pt/px from
  headings to content. Browser measurements confirmed the section gap.
  Focused native Search UI verification passed. The owner completed the
  side-by-side mobile web and iOS Search review.
  Native search now includes visible published posts by matching author ID
  when searching a member name, handle or slug.

  Acceptance covers Home, Search and Calendar on mobile web and iPhone 17
  Simulator, using the local working trees based on web `1edef8a2` and iOS
  `dda7393` (Debug 1.1, build 7). The owner confirmed visual and interaction
  symmetry after the fixes. Production deployment and Apple submission remain
  separate approval gates.

- [x] **Home / Discover iOS alignment:** Home layout, category tabs, filters,
  square artwork and shelves are implemented in the native working tree.
  Videos show one full-width preview per scroll page. Web Home Books, Assets
  and Games now use type subtitles to match iOS. Debug build launched on
  iPhone 17, and the focused primary-navigation UI test passed. Swift syntax,
  web typecheck, build and catalog contract passed. The unit scheme passed
  421 tests and failed five account, shell and Studio assertions. On
  2026-12-22 the owner accepted Home after confirming card counts and requested
  exclusion of the 44 identity from web New Creators. Web now uses the same
  exclusion as iOS. Production release remains unapproved.
  Circular web toolbar symbols use 24px frames for closer visual alignment
  with iOS. Contextual ellipses and symbols outside the toolbar retain their
  sizes. Mobile browser review is available.
  The Home Calendar symbol now includes a date grid for closer visual
  alignment with the native toolbar.
  The owner accepted the 24px web toolbar symbol size in the mobile preview.

- [ ] **Mobile web experience inventory and iOS comparison** — The
  [page-by-page audit](44OS_MOBILE_WEB_EXPERIENCE_AUDIT.md) records the
  current source baseline and phone-width observations. Conditional states,
  remaining visual checks and native comparison decisions are open.

- [ ] **Track collaborator credits:** Web Studio now supports per-track creator
  selection using the release-mention picker and compact audio controls. The
  Studio-only fields use aligned 52px controls, locally reviewed in the open
  Edit Music page on 2026-12-21. Typecheck and production build passed. The
  migration validates credits and preserves them through review snapshots.
  Local rollback fixture tests passed. Public Store and Library track credits,
  profile navigation, and the shared creator carousel are implemented locally.
  Store display and link navigation were checked in the browser. Mobile shows
  two Home cards and two collaborator cards per view. Release 0001 has a
  display-order override. Legacy portrait framing now matches Community.
  Production release verification remains open. The owner reported successful production
  migration execution. A read-only query confirmed track 4 retained its audio;
  the open local draft was restored and the name-only rows were verified.

- [x] **Implement review achievement retirement:** Web templates and server migration
  remove Left Your Mark, its unlocks and notifications, and recompute Trophy
  eligibility. Local fixture tests passed with rollback, including unlock removal
  and Trophy award. The owner reported successful production SQL execution.
  Independent production verification and web deployment identity remain unconfirmed.

There are exactly two active milestones, in order:

1. [44OS 1.1 Mobile](#44os-11-mobile) — finish mobile web and native iOS together.
2. [44OS 1.1 Desktop](#44os-11-desktop) — review desktop after the mobile pass
   and Apple submission. Desktop preparation may continue while Apple reviews.

Start with Studio, then review the other mobile pages one by one with the owner.
Fix confirmed differences, record acceptance, and prepare the iOS release.
This reorganization does not certify old checklist claims or authorize submission.

### Checklist and evidence rules

- A checked item means the work named by that item is complete. Implementation,
  owner review, runtime verification, and production release are separate checkpoints.
- Use **Source-confirmed**, **User-accepted**, **Locally verified**, and
  **Deployed and identity-matched** when recording evidence.
- Record the platform, revision/build, scenario, result, and date beside an accepted
  page. Preserve deliberate native differences and existing local changes.
- Significant completed changes go in Change Log; lasting contracts go in System.
- Older plans and checked audit rows below are historical evidence. Reconcile them
  during the page review before marking the corresponding current checkpoint complete.

### iOS release-readiness parity audit — active goal

This is the A-to-Z comparison plan for the native iOS release. The web app is the
behavioral reference unless an intentional native difference is recorded. Each
row must include: web source/runtime evidence, iOS source/runtime evidence,
UI/layout comparison, action/data/permission comparison, severity, proposed
iOS change or accepted difference, owner decision, and verification evidence.

**Scope clarification — owner reaffirmed 2026-12-19:** “Web” means the mobile
web experience
(responsive/mobile viewport) for visual and interaction parity with iOS. Desktop
web is not a current visual parity target because it has not yet been updated;
desktop routes and functionality are inventoried only as a future compatibility
reference. Any desktop-only mismatch is documented separately and is not a
release blocker for this iOS audit unless it exposes a shared product contract.
Responsive ownership is explicit per surface: a control or panel counts as a
parity finding only when it is rendered in the mobile web viewport. Desktop-only
rails, side panels, and discovery affordances must be labeled as desktop-only
and excluded from the iOS/mobile-web release gate. This is intentional because
the web product serves both a native-like mobile shell and a separate desktop
workspace.

- [x] **Phase 0 source inventory baseline — 2026-12-15:** web currently exposes
  99 `page.tsx` routes and 52 API routes under `src/app`; native iOS exposes six
  shell destinations (`home`, `community`, `radio`, `library`, `search`, and
  `account`) through `44OS/App/AppDestination.swift` and five primary tabs
  through `44OS/App/AppShellView.swift` (Search and Calendar are pushed
  destinations). The native feature tree contains 126 Swift files. This is an
  inventory baseline only; route-by-route behavior and parity remain to be
  audited below.
- [x] Native syntax baseline: `bash scripts/swift_syntax_check.sh` passed with
  200 Swift files checked. This is build-health evidence only; it does not
  substitute for unit, UI, or device acceptance.
- A generic `xcodebuild build -scheme 44OS -destination 'generic/platform=iOS'`
  was attempted on 2026-12-19 but hung in Xcode package/build-service
  operations and was interrupted after no progress; it is not build evidence.
- [x] iOS simulator Debug build passed on 2026-12-19 after the item-detail
  parity changes: `xcodebuild -project 44OS.xcodeproj -scheme 44OS
  -sdk iphonesimulator -configuration Debug build CODE_SIGNING_ALLOWED=NO`.
- [x] Web mobile shell contract: `npm run test:mobile-safe-area` passed for the
  320/360/375/390/412/430px acceptance matrix, route-aware Search/Back states,
  Account destination, notch override, and player spacing. The separate
  `test:experience-polish` suite currently stops on a stale source assertion
  for the Home rail (it expects the older `SectionTabs` prop sequence); this is
  recorded as a contract-test maintenance item, not as evidence that the rail
  is absent. The current `StoreApp.tsx` does render the shared dockable rail.
- [x] Live launch smoke against `https://app.44os.com` passed on 2026-12-19:
  root, Store, Login, Recovery, Support, legal routes, health, compatibility
  redirects, and the hidden moderation route all returned their expected
  responses within the configured smoke budget. This is HTTP/readiness
  evidence, not a substitute for authenticated mobile interaction testing.
- [ ] **Phase 0 — Inventory:** enumerate every web route, iOS destination, shared
  journey, toolbar/menu, modal/sheet, and role-gated surface; identify missing
  or unreachable counterparts.
- [ ] **Phase 1 — Shell and navigation:** compare app shell, safe areas, tabs,
  back behavior, toolbar actions, menus, loading transitions, signed-in and
  signed-out routing, and deep links.
- [x] **Phase 1 source comparison — shell controls:** the five primary dock
  labels match (`Home`, `Community`, `Radio`, `Library`, `Account`) across
  `src/components/Sidebar.tsx` and `44OS/App/AppShellView.swift`. Source also
  shows the expected root actions: Home Search/Calendar, Community New Post /
  filter, Radio Add to Playlist / Share, Library Search / filter, and Account
  Notifications / Settings. This source comparison is complete; runtime parity
  remains open until device/browser checks cover hit targets, safe areas,
  back-stack reset, and signed-in/out transitions.
- [ ] **Phase 2 — Core discovery:** compare Home/Discover, Home Search,
  categorized results, creators, releases, videos, books, assets, merch, and
  empty/error/loading states.
- [x] **Phase 2 implementation — normalize Discover mobile spacing — 2026-12-20:**
  set the shared mobile section-gap token to 32px, matching the 16px page rail;
  made Discover's 32px section rhythm and 12px heading/shelf gaps explicit;
  unified the narrow creator shelf gap to 12px while preserving its full-bleed
  rail. CSS regeneration, strict web typecheck, ESLint, and whitespace checks
  passed. Runtime owner visual review remains open.
- [x] **Phase 2 implementation — align toolbar-led mobile routes — 2026-12-20:**
  removed the duplicate mobile opening offset from Notifications, Inbox, Studio,
  and Admin so their first card/list content begins directly below the toolbar.
  Account and Community were already aligned; Library, Search, Calendar, and
  Radio retain documented route-specific opening layouts. Local route geometry,
  CSS regeneration, typecheck, and whitespace checks passed.
- [x] **Phase 2 implementation — normalize Studio/Admin mobile spacing — 2026-12-20:**
  set adjacent summary cards to a 4px gap, metric-card interiors to 16px,
  Admin major-section rhythm to 32px, Admin heading-to-list spacing to 16px,
  and Admin user-row artwork/text spacing to 16px. Studio’s existing 32/16/16
  section and row rhythm remains unchanged. Local geometry, CSS regeneration,
  typecheck, and whitespace checks passed.
- [x] **Phase 2 implementation — unify Account navigation rows — 2026-12-20:**
  set Account rows to 16px padding on every side and a 16px icon-to-copy gap;
  moved Log Out into the navigation surface as the final row with a door/exit
  icon and trailing chevron, removing the standalone logout button; the profile
  avatar now begins directly below the toolbar. CSS regeneration, strict web
  typecheck, lint, whitespace checks, and localhost Account verification are
  the release evidence for this local-only change.
- [x] **Phase 2 implementation — unify navigable row affordances — 2026-12-20:**
  added shared `Ui44RowChevron`/`Ui44RowCopy` primitives and migrated Account,
  Studio, Admin, Inbox, and Notifications rows to a 26px neutral SVG chevron
  with a 16px row rhythm. Attachment cards and paging controls remain separate;
  the redundant Notifications header description was removed to prevent a
  pre-load text flash. CSS regeneration, strict typecheck, focused lint,
  whitespace checks, and localhost route verification passed.
- [x] **Phase 2 implementation — move Discover filter into shared toolbar — 2026-12-20:**
  registered the mobile Discover catalog filter through `TopbarContext`, removed
  the duplicate route-header trigger on mobile, and kept the menu in a fixed
  portal. The menu now opens 8px below the shared 44px toolbar button while the
  category rail remains an in-page row. Local mobile geometry, CSS regeneration,
  strict typecheck, and whitespace checks passed; owner visual review remains
  open.
- [x] **Phase 2 implementation — unify the Library surface — 2026-12-20:**
  removed the Library category tabs and legacy sort control, keeping one
  `/library` collection view with the shared toolbar filter. The filter offers
  Recently Added (default), Release Date when available, formats found in the
  account, and creators found in the account. Existing playlists remain in the
  unified collection ordered with the rest of the library; the New Playlist
  tile/action is removed. Legacy category routes redirect to `/library`.
  CSS regeneration, strict typecheck, focused lint, whitespace checks, and
  localhost mobile browser verification covered toolbar visibility, zero
  opening gap, sort/format/creator filtering, and playlist behavior.
- [x] **Phase 2 implementation — contextual Library creator/format filters and search layout — 2026-12-21:**
  preserve a selected creator when the newly selected format still contains
  that creator's saved item, and reset to All Creators only when the format
  excludes the selected creator. Library search now presents one filterable
  result grid without category headings, aligned to the same 16px opening rail
  as the normal Library collection; focused search hides the placeholder text,
  keeps result titles to one ellipsized line, and uses an explicit stable caret.
  CSS regeneration, strict typecheck, focused lint, and whitespace checks
  passed. Local browser verification remains the final evidence.
- [x] **Phase 2 implementation — align main search toolbar and remove mobile artwork hover — 2026-12-21:**
  included `/search` in the shared scroll-state toolbar shell so its background
  becomes the app environment when results scroll underneath, matching Home,
  Community, and Library. Restricted catalog artwork lift/scale hover rules to
  desktop widths; mobile artwork remains stationary. Local browser verification
  confirmed the scrolled toolbar class/background at a 420px viewport and no
  mobile artwork transform.
- [x] **Phase 2 implementation — remove Studio analytics summary — 2026-12-21:**
  removed the Library Saves and Total Plays cards from Studio, stopped the
  overview from querying those analytics sources, and opened the Music section
  at a 24px toolbar-to-section gap. Local mobile browser verification confirmed
  the Music heading position and absence of both analytics labels.
- [x] **Phase 2 implementation — simplify Radio playback controls — 2026-12-21:**
  moved Radio play/stop into the shared toolbar’s leading control, replaced the
  right-side Share button with the standard three-dot context menu containing
  Add to Playlist and Share, removed the redundant hero play button, and
  vertically centered the artwork/title/artist group in the available mobile
  viewport. Local 420px browser verification confirmed the toolbar labels,
  menu actions, centered hero bounds, and absence of the old lower control.
- [x] **Phase 2 implementation — standardize Radio hero media and title — 2026-12-21:**
  changed the mobile artwork from a 32px to a 64px side rail (356px to 292px
  at the 420px viewport) and reused `Ui44OverflowTrackTitle` so long current
  titles remain on one line and animate with the established paused marquee
  rhythm instead of pushing the artwork or overflowing the hero.
- [x] **Phase 2 implementation — unify mobile option and Video filters — 2026-12-21:**
  introduced shared `PaperMenu`, `OptionPopover`, and `ActionPopover` primitives
  on top of `FilterPopover`. Discover Videos now uses the standard filter rows
  instead of native selects; Community, Notifications, Admin Users, Admin
  Releases, and Admin Social Media now use the shared single-option popover
  with 16px panel insets, 48px rows, checkmarks, and content-driven width.
  CSS regeneration, strict typecheck, focused lint on the new primitives,
  whitespace checks, and localhost browser verification covered Videos and
  Community. Contextual action-menu migrations remain a later pass.
- [ ] **Phase 2 review — Community post editing in composer — 2026-12-21:**
  Source-confirmed on web. Local browser verification opened Edit Post and its
  release picker on an unreferenced post. Owner review and save verification
  after applying the two forward migrations remain pending. Replies are unchanged.
  Mobile composer gaps are 8px. Local browser verification confirmed the My
  Posts option and filtered feed; owner review remains pending.
  The mobile thread now uses a 16px opening gap and connected panels. Local
  browser inspection confirmed the corners, divider and toolbar controls.
  The text-only reply composer now appears inline after its target. Local
  mobile browser inspection confirmed root placement and styling. Submission
  and nested reply review remain pending.
  The composer now uses a plain 16px-inset row with cancel/save circles and a
  divider before the next reply. Local browser verification confirmed the row.
  The latest row shows the author, an auto-growing one-line field and a Reply
  button. Owner review and submission verification remain pending.
  Mobile nested composers now include the avatar connector.
  Connector endpoints, nested spacing and transparent button padding were
  refined in source. Owner review remains pending.
  The connector now uses the row-divider color and Reply has a border and
  white text.
  Reply now uses the mention card’s material, border and compact radius.
  The connector now uses the post divider’s width and tint.
  Its width is now 2px, retaining the post divider’s tint.
- [x] **Phase 2 implementation — share mobile contextual menus — 2026-12-21:**
  `ContextualPopover` now renders mobile toolbar, track, and Community post
  actions. Local mobile Community verification confirmed the menu and its
  Share, Edit Post, and Delete Post actions. Owner review of other surfaces
  remains open.
- [ ] **Phase 2 implementation — prepare artist-balanced Radio rotation — 2026-12-21:**
  added `supabase/migrations/20261221010000_radio_round_robin_rotation.sql`.
  It enrolls eligible published Music tracks, preserves Admin-disabled entries,
  and rebuilds the active playlist as shuffled one-track-per-artist rounds with
  catalog cycling for artists who have fewer tracks. The linked project is
  current through the prior migrations but has this migration pending; owner
  must run the Radio-only SQL in Supabase before this is marked deployed.
- [x] **Phase 2 implementation — standardize book artwork as square — 2026-12-20:**
  changed book cards on Home, Library, and catalog/profile surfaces to use the
  square artwork family; changed book item-detail covers and Studio book upload
  surfaces to square geometry as well. Physical merchandise retains its
  portrait treatment. CSS regeneration, strict typecheck, focused lint, and
  localhost book-detail geometry verification passed.
- [x] **Phase 2 implementation — soften shared row hairlines — 2026-12-20:**
  introduced a dedicated 7% `--44ui-row-divider` token for adjacent shared
  list rows in both themes, leaving the 14% enclosing panel border unchanged.
  CSS regeneration, strict typecheck, focused lint, and whitespace checks
  passed; owner visual review remains open.
- [x] **Phase 2 source findings — Home section parity — 2026-12-19:** mobile
  web and iOS now expose the same six Home rail tabs (Featured, Music, Videos,
  Books, Assets, Games); the Merch tab and Browse Merch shelf are removed from
  both clients. New Releases remains one newest published music release per
  creator with the featured item excluded; the native landing contract no
  longer truncates that shelf at eight creators. New Creators continue to show
  avatar-backed published creator profiles (the shared landing contract allows
  the current creator set), and Browse Videos is aligned to eight preview cards
  on both clients. Books, Assets, and Games shelves remain capped at eight.
  Source comparison also found the intentional remaining differences: web
  loads New Releases through a paginated creator query while iOS receives the
  landing payload, and category filters use responsive web controls versus a
  native iOS menu; sort/format/creator semantics match. Runtime comparison
  and Supabase migration application remain open release evidence.
- [ ] **Phase 2 research — Home category filter copy audit — 2026-12-19:**
  source comparison found the following copy differences before any
  standardization change is made:
  - Web category filters label the sort group **Sort by** and use sentence-case
    options `Release date` / `Recently added`. iOS uses the native menu title
    `Sort catalog` (Videos uses `Sort videos`) and title-case options
    `Release Date` / `Recently Added`.
  - Web uses **Release type** for Music and **Type** for Books, Assets, and
    Games, with the empty option `Any type`. iOS uses **Format** and the empty
    option `All Formats` for all catalog categories.
  - Tags are no longer exposed as a Home category filter on either client;
    historical tag values, if present in stored catalog data, are not used by
    the active filter UI.
  - Creator filtering is semantically aligned, but web displays `Any creator`
    while iOS displays `Any Creator`. Video filters expose only sort and
    creator on both platforms; the same capitalization differences apply.
  - The toolbar filter labels also differ: web says `Filter <surface>` (for
    example `Filter Music`), while iOS says `Filter catalog` or `Filter videos`.
  Recommended canonical copy for the next owner-approved pass: **Sort by**,
  `Release date`, `Recently added`, **Format**, `All Formats`, **Creator**,
  `Any Creator`; the Tags control has now been removed on both clients. The
  remaining capitalization and label standardization is still pending owner
  approval.
- [x] **Phase 2 implementation — remove Home Tags filters — 2026-12-19:**
  removed the Tags selector and its active-filter state from responsive web
  Home category filters and native iOS Home category filters. Type, creator,
  sort, and beat-specific controls remain unchanged. No simulator refresh or
  production deployment was performed for this focused change.
- [x] **Phase 2 implementation — align web Music filter controls — 2026-12-19:**
  removed the visible field headings from the web's standard Home catalog
  selectors, added leading sort/format/creator icons, and aligned the selected
  copy with native iOS (`Release Date`, `Recently Added`, `All Formats`, and
  `Any Creator`). The same standard selector presentation now applies across
  the responsive web catalog categories; beat-specific controls retain their
  descriptive labels. CSS regeneration, strict typecheck, and local mobile
  browser verification passed. No simulator refresh or production deployment
  was performed.
- [x] **Phase 2 implementation — lighten web filter selectors — 2026-12-19:**
  removed the nested gray fill and border from the standard web catalog
  selectors while retaining the surrounding floating filter panel, leading
  icons, caret, and keyboard focus treatment. The arrows remain aligned to a
  common right edge while the text-to-caret spacing follows the native layout;
  the browser's rectangular focus ring is suppressed in favor of the row icon
  and caret state. CSS regeneration, strict typecheck, whitespace checks, and
  localhost mobile browser verification passed. No simulator refresh or
  production deployment was performed.
- [x] **Phase 2 implementation — compact web filter menu width — 2026-12-19:**
  reduced the responsive Home filter panel from 280px to 216px, allowing the
  native option lists and their parent rows to stay compact while preserving
  the full `Recently Added`, `All Formats`, and creator-name choices. CSS
  regeneration, strict typecheck, whitespace checks, and localhost mobile
  browser verification passed. No simulator refresh or production deployment
  was performed.
- [x] **Phase 2 implementation — extend filter parity to all mobile catalog tabs — 2026-12-19:**
  applied the shared icon-and-selector treatment to Videos, Books, Assets, and
  Games. Their web copy now matches iOS (`Release Date`, `Recently Added`, and
  `Any Creator`), and Format is omitted when a category exposes only one
  format. Local checks confirmed Books, Assets, and Games show only sort and
  creator, while Videos shows the same two controls with its video data. No
  simulator refresh or production deployment was performed.
- [x] **Phase 2 implementation — hide single-format iOS filters — 2026-12-19:**
  native Home now only presents the Format submenu when the selected category
  has more than one available item type, matching responsive web. Sort and
  Creator remain available with the existing iOS copy and icons. Native Swift
  syntax and whitespace checks passed; the simulator was not restarted, per
  owner direction, and no production deployment was performed.
- [x] **Phase 2 implementation — align mobile web shell geometry with iOS — 2026-12-19:**
  standardized responsive web mobile gutters at 16px, toolbar controls at
  44px inside a 60px toolbar band, and symmetric search-overlay and Community
  feed edges. This matches iOS's 16pt content margin, 44pt touch target, and
  60pt toolbar contract. Application CSS was regenerated and strict typecheck
  plus whitespace checks passed; no simulator refresh or production deployment
  was performed.
- [x] **Phase 2 implementation — equalize mobile toolbar vertical rails — 2026-12-20:**
  increased the responsive mobile toolbar content band from 60px to 76px so
  its 44px controls have a symmetric 16px top and bottom rail, while retaining
  the 16px left and right page inset. Mobile `.app-main` now owns the page
  scroll, so the toolbar remains in normal flow and scrolls away with the
  content; users return to the top to see it again. Store and Library item
  pages use the same behavior while retaining transparent toolbar surfaces.
  CSS regeneration, strict web typecheck, whitespace checks, and localhost
  mobile geometry verification passed. No production deployment was performed.
- [x] **Phase 2 implementation — remove Community opening gap — 2026-12-20:**
  removed the responsive Community page's additional 24px grid gap after the
  in-flow mobile toolbar. The first post surface now begins immediately after
  the toolbar's 16px bottom rail; the toolbar controls and post-card insets are
  unchanged. CSS regeneration, strict web typecheck, whitespace checks, and
  localhost mobile geometry verification passed. No production deployment was
  performed.
- [x] **Phase 2 implementation — align item artwork side inset — 2026-12-20:**
  expanded responsive Store/Library item artwork to use a 16px viewport inset
  on both sides, including book and physical-item artwork, while preserving the
  existing vertical gaps. CSS regeneration, strict web typecheck, whitespace
  checks, and localhost geometry verification passed. No production deployment
  was performed.
- [x] **Phase 2 implementation — normalize no-link tracklist spacing — 2026-12-20:**
  removed the duplicate mobile tracklist section inset when Store/Library item
  pages have no external platform links, leaving a 32px metadata-to-first-track
  rhythm while preserving the action-aware spacing for linked items. CSS
  regeneration, strict web typecheck, whitespace checks, and localhost geometry
  verification passed. No production deployment was performed.
- [x] **Phase 2 implementation — refine item artwork inset — 2026-12-20:**
  set responsive Store/Library artwork to 32px horizontal insets and restored a
  16px toolbar-to-artwork top rail while preserving the artwork-to-title and
  lower content spacing. CSS regeneration, strict web typecheck, whitespace
  checks, and localhost geometry verification passed. No production deployment
  was performed.
- [x] **Phase 2 implementation — flatten playing track rows — 2026-12-20:**
  removed the paper-like background from active/playing rows in the shared
  release and playlist track-list component while preserving active title and
  control feedback. CSS regeneration, strict web typecheck, whitespace checks,
  and localhost geometry verification passed. No production deployment was
  performed.
- [x] **Phase 2 implementation — add playing-track equalizer — 2026-12-20:**
  replaced the playing track number with the shared animated equalizer inside
  the existing leading number column; paused rows retain their number and
  reduced-motion users receive a static state. CSS regeneration, strict web
  typecheck, whitespace checks, and localhost geometry verification passed. No
  production deployment was performed.
- [x] **Phase 2 implementation — align playing-track equalizer — 2026-12-20:**
  right-aligned the equalizer within the existing track-number column so it
  shares the numeric column's visual edge. CSS regeneration, strict web
  typecheck, whitespace checks, and localhost geometry verification passed. No
  production deployment was performed.
- [x] **Phase 2 implementation — center track-number column anchors — 2026-12-20:**
  centered single- and double-digit track numbers and the playing equalizer in
  the shared leading column. CSS regeneration, strict web typecheck, whitespace
  checks, and localhost geometry verification passed. No production deployment
  was performed.
- [x] **Phase 2 implementation — keep mobile track numbers centered — 2026-12-20:**
  removed the later mobile right-alignment override so the shared `2ch` track
  column remains centered for both single- and double-digit labels. CSS
  regeneration, strict web typecheck, whitespace checks, and localhost geometry
  verification passed. No production deployment was performed.
- [x] **Phase 2 implementation — remove Community category rail and new-post tags — 2026-12-19:**
  removed the Updates/Questions/Showcase/Collaboration category rail from
  responsive web and native iOS Community, and removed the Post Tag picker
  from both web composers and the native composer. Existing post intent data,
  decoding, and deep-link filtering remain intact for historical content; new
  posts are submitted as General while mentions and Item references remain
  available. The mobile web feed now starts 16px below the toolbar opening, and
  iOS applies a matching 16pt top content margin. CSS regeneration, strict web
  typecheck, native Swift syntax checks (200 files), and whitespace checks
  passed. No simulator refresh or production deployment was performed.
- [x] **Phase 2 source findings — Home/Discover:** iOS `HomeView.featuredContent`
  now goes from New Creators directly to Browse Videos, matching mobile web;
  the Music tab/category remains available. `HomeContent` now returns the
  latest non-featured music release per creator without an eight-card cap, so
  every eligible creator is represented and the featured release is not
  duplicated. Source implementation is complete; simulator launch was blocked
  by CoreSimulator reporting the app as busy. The native regression suite now
  asserts that a ninth eligible creator is still represented, so phone/browser
  runtime evidence remains the only open evidence for this parity item.
- [ ] **Phase 2 source findings — Search:** mobile web `/search` renders
  separate sections for Creators, Music, Videos, Books/Assets/Merch/Games,
  Posts, and Help; product/video/post results are capped per section and use
  the shared product/video/post cards, with creator rows linking to profiles
  and post likes wired inline. iOS `SearchView` instead exposes a filter menu
  (`Members`, `Items`, `Posts`, `Help`) and renders one generic `Items` list
  with dividers; it has no separate Videos section, no category-specific
  release sections, and no inline Help/creator/post ordering equivalent to
  mobile web. iOS also has explicit offline-cache, minimum-query, retry, and
  filter-empty states that need runtime comparison against web's loading,
  load-error, and no-results states. Treat the missing media/category/card
  parity as P1 pending owner-approved design choice; treat state-copy and
  result-limit differences as P2 until mobile runtime evidence is collected.
- [ ] **Phase 3 source findings — Community:** the mobile web viewport and iOS
  now omit the category rail (All, Updates, Questions, Showcase,
  Collaboration) and keep only New Post, audience filtering (All, People You
  Follow, Saved Posts), and inline post cards with like/save/reply/edit/delete/
  report actions. Historical intent values and deep-link filters remain
  readable, but new posts are General because the Post Tag picker was removed.
  The New Members discovery panel is desktop-only and must not be treated as a
  mobile-web or iOS parity gap. iOS adds cached-data banners and explicit Load
  More pagination while mobile web currently renders the loaded feed directly.
  Verify mobile visual parity, feed pagination, signed-out
  gating, and empty/error copy. Keep the desktop-only New Members panel in the
  deferred desktop inventory, not the iOS release gate; interaction and auth
  state differences remain P1/P2 until runtime-tested.
  Source evidence for the responsive split is `src/styles/44-ui/canonical-system.css`:
  `.community-v11-aside` is explicitly `display: none` below 1100px and the
  New Members panel is only laid out in the wide desktop grid. This confirms the
  owner’s clarification that New Members is a desktop feature, not a missing
  mobile-web/iOS capability.
- [ ] **Phase 3 research — Community main-feed parity audit — 2026-12-20:**
  source-only comparison of the main `/community` feed and native `CommunityView`
  (not thread/detail pages; no product code changed) found these verified
  differences and matches:
  - **Date copy differs (P1):** responsive web uses `compactDate`: `now`,
    minutes/hours, and `1d`–`6d` for posts younger than seven days, then an
    `en-US` abbreviated month/day. iOS uses `CommunityRelativeDate`: `now`,
    minutes/hours, then an abbreviated month/day after 24 hours. This explains
    web `1d`/`3d` versus iOS `Dec 18`; web now uses the iOS calendar-date rule
    (the web formatter remains explicitly `en-US`, while iOS uses device
    locale). Runtime locale verification remains open.
  - **Avatar geometry (P1):** web Community and iOS now use a 34×34px/pt
    circular author avatar with cover-cropped artwork. Runtime comparison with
    the same author image is still required for loader/downsampling parity.
  - **Card geometry is close but not identical (P2):** web mobile posts use a
    22px radius, 1px border, 12px vertical card margins, and row padding
    `18px 16px 16px`; iOS uses the 22pt `OSSectionSurface(.card)`, 1pt hairline,
    16pt surface padding, and an 8pt `LazyVStack` gap. Left/right content
    margins are both 16, but vertical card rhythm is not the same.
  - **Post body typography has different contracts (P2):** web mobile declares
    17px/24px body text and has competing secondary-ink and primary-ink rules in
    the generated/canonical layers; iOS uses Dynamic Type `.body` with explicit
    `.primary` foreground. Author metadata is fixed web typography (15px/20px
    in the mobile Community override, 700 name weight) versus iOS Dynamic Type
    `.subheadline` semibold. This should be visually checked at default and
    larger accessibility text sizes before standardizing.
  - **Post images (P1):** both clients now render attachments at their natural
    aspect ratio within the content width, using a 16px/pt corner radius and
    contain-style presentation. iOS now adds the same 18pt image-to-body gap as
    web. Both clients lazy/defer remote image work, but their loaders and
    failure placeholders differ.
  - **Attached release cards (P2):** both clients now use 48px/48pt artwork,
    an 8px/pt inset, 12px/pt text gap, 14px/pt outer radius, and 8px/pt
    artwork radius. Both clients render only one attached release, with a
    20px/pt chevron and the same 8px/pt trailing inset. iOS also renders a separate
    220pt LinkPresentation card when `linkURL` is present, while the web
    main-feed row has no equivalent `link_url` card.
  - **Reaction/action geometry is broadly aligned but icon contracts differ
    (P2):** web uses explicit 20px SVG icons, 44px hit targets, a fixed 60px
    like slot, 4px inner action gaps, and a 24px mobile action-group gap. iOS
    uses SF Symbols inside 44pt metric frames and a 24pt HStack gap; the
    bookmark now uses a 20pt visual box with the same six-point trailing offset
    as web.
  - **Overflow menu copy/order/styling (P1):** the visible three-dot menus now
    use `Edit Post` (owner only), `Delete Post` (owner only, white menu row),
    use `Share` first, then `Edit Post` and `Delete Post` on both clients. The
    Report entry and Copy Link entry were removed from these menus. Web and iOS retain delete confirmation
    before mutation; iOS's confirmation action remains destructive while the
    menu row itself is not red. Report plumbing remains available in the
    repository/thread moderation paths for a later moderation decision.
  - **Feed loading/pagination (P2):** web requests up to 80 published posts in
    one `loadCommunityFeed()` call and has no cursor/load-more UI. iOS now
    requests 80 posts in its initial feed snapshot as well and suppresses the
    legacy cursor/load-more affordance, while retaining the repository contract
    for other callers. Cached snapshots also discard legacy cursors.
  - **Matches:** both main feeds sort newest first; use one author/avatar row,
    body text, optional attached release, like/reply/save actions, owner-only
    edit/delete, and retain report plumbing; both keep post-body mentions tappable and keep the
    feed card itself navigable without swallowing explicit control taps. Web
    suppresses the author handle on this feed, matching iOS’s display-name-only
    identity row.
  Implementation source changes are now present in `src/lib/social.ts`,
  `src/components/Social.tsx`, `CommunityPostPresentation.swift`,
  `CommunityView.swift`, and `CommunityStore.swift`. Runtime screenshot/device
  checks are still required for actual crop, color, Dynamic Type, loading, and
  menu presentation. No release decision is implied by this audit.
- [ ] **Phase 3 source findings — Public profiles:** mobile web
  `PublicProfileApp` and iOS `PublicProfileView` both sample the profile image
  into a page-wide ambient field, expose the same conditional tab order
  (Posts, Music, Videos, Books, Assets, Events), and hide empty category tabs.
  Both provide profile sharing, owner edit controls, follow/message for other
  members, post cards with like/delete actions, release/video navigation, and
  explicit loading/error/empty states. The web profile's `merch`/`games`
  render branches are not added to the mobile tab rail, so they are not a
  mobile parity gap; retain them only in the desktop/future catalog inventory.
  Verify hero safe-area positioning, sampled-colour fallback, tab hit targets,
  post actions, event suppression when the payload is empty, and signed-out
  owner/visitor behavior on a phone before accepting this source match.
- [ ] **Phase 3 source findings — Post thread parity — 2026-12-20:** the
  responsive web `/community/thread/[id]` route now follows the native Post
  contract without changing the shared main-feed card: the toolbar is titled
  `Post`, uses Back + Share, removes the Community filter/divider treatment,
  and the root/reply headers use display names with calendar dates. The web
  thread no longer shows a Replies count heading or a text `Reply` action;
  replies use icon actions and attach to the root surface on the same gutter as
  the main Community feed. Reply copy stays in the avatar content column so
  nested rows retain an avatar connector and only the final reply closes the
  card.
  iOS thread replies now use the same display-name identity treatment instead
  of rendering the handle. Runtime comparison of the web thread at the mobile
  acceptance widths and the native Post screen remains open; the web thread
  also keeps the date immediately after the name, restores the right-aligned
  white reply overflow menu, connects parent/child avatar centers without a
  dangling last-reply line, removes internal reply card borders, and uses the
  same visible divider color as native. These refinements are responsive
  mobile-web only; iOS remains unchanged. No deployment is implied by this
  source update.
- [x] **Phase 3 implementation — native New Post composer presentation —
  2026-12-20:** iOS Community and item-page New Post entry points now use a
  full-screen composer instead of a medium/large bottom sheet. The native
  composer uses the same `New Post` toolbar contract as mobile web (X/cancel on
  the left and checkmark/post on the right), the web-matched 18pt prompt and
  240pt editor, and the shared `Mention Release` / `Select a release
  (Optional)` copy with a single down-chevron affordance. The release picker
  data flow and selection sheet remain unchanged. Swift syntax and whitespace
  checks passed; simulator runtime verification remains open.
- [ ] **Phase 3 follow-up — composer background and release mention picker —
  2026-12-20:** the iOS full-screen composer now explicitly paints the shared
  ambient app background so a full-screen cover cannot fall back to opaque
  black. Mobile web now replaces the native release select with a searchable
  Studio-style artwork list showing release title and creator; tapping the
  composer field opens a full-screen picker with the same search affordance,
  locks page scrolling, and keeps its list as the only scrollable region.
  The shared panel-material audit is now recorded in System: web composer
  editor and controls use the Community hairline token, and the web attached
  image preview is borderless; native source already uses the matching hairline
  recipe. Source checks pass; owner visual acceptance remains open. No
  deployment is implied by this source update.
- [ ] **Phase 4 source findings — Release/item detail:** both mobile surfaces
  render artwork atmosphere, title/creator (creator link), type/year metadata,
  track playback, release videos, related releases, community posts, share,
  library save/remove, and loading/error/empty states. iOS additionally renders
  a music short-description block before the track list, while the mobile web
  release page does not render that description; decide whether the description
  is part of the shared mobile contract. Track actions also differ: mobile web
  offers Add to Playlist, Add to Queue, and Share per track, while iOS exposes
  Add to Playlist for the whole release and only Queue/Share per track. The
  2026-12-19 parity pass now adds release-level Add to Queue, per-track Add to
  Playlist, and the shared Share label/order on iOS; source parity is addressed,
  with runtime verification still open. The follow-up item-page comparison now
  suppresses post artwork and attached release cards on the detail surface,
  while preserving those references in general Community; mobile-web release
  track rows also remain flat on hover and visible covers receive only a light
  saturation/contrast correction to match native artwork. Simulator runtime
  verification remains open.
  iOS intentionally shows a digital-only unavailable notice for merch while
  mobile web has the commerce purchase surface; treat that as an explicit
  commerce-scope decision, not a visual parity defect. Runtime-verify track
  links, queue state, playlist mutation, creator navigation, videos, comments,
  and signed-in/out actions.
- [ ] **Phase 4 source findings — Radio and Library:** Radio source behavior is
  substantially aligned: both platforms derive an artwork ambient background,
  expose Add to Playlist and Share toolbar actions, link the current release
  and artist, and provide loading/error/empty states. The expanded on-demand
  player also matches in control intent (shuffle, previous, play/pause, next,
  queue), while both omit those controls for synchronized live Radio and retain
  only the meaningful stop/resume action. Both use artwork-backed ambient
  surfaces and keep the queue as a separate surface. iOS has an explicit
  unavailable state, while web can expose a Radio Setup card linking to Studio;
  verify signed-out behavior, cold playback, progress/seek, queue mutation,
  shuffle/next/previous, background/foreground recovery, and accessibility on a
  mobile device.
  Library is also structurally aligned for music, books, assets, and games:
  both expose search, category navigation, sort controls, user playlists,
  card navigation, removal, and loading/error/empty states. The former
  Saved Tracks playlist shelf entry has been removed from both clients; saved
  track-derived releases remain part of Music. iOS exposes
  a Merch category (`HomeCategory.merch`/`LibraryFilter.merch`) that the web
  `LibraryCategory` route contract does not expose, and iOS's signed-out state
  says “Library unavailable” without the web's direct Log In action. Resolve
  those contract differences before the release gate; compare dynamic-type
  row fallback, search clearing, sort persistence, playlist editing, and
  Add-to-Playlist behavior at runtime.
- [ ] **Phase 4 source findings — Playlists:** mobile web `PlaylistApp.tsx`
  supports playlist share, rename, delete, add-track browsing, edit-mode
  reorder/remove, and per-track play/queue/share actions. iOS
  `PlaylistDetailView.swift` supports the same playlist lifecycle and edit-mode
  reorder/remove/add flow, but its normal playlist track menu exposes only
  Remove from Playlist; it does not expose the web's per-track Queue and Share
  actions. Decide whether those actions are required in the native playlist
  view (P2 capability parity), then verify create/add, duplicate handling,
  rename/delete, reorder persistence, empty/error states, and playback queue
  behavior with a disposable account. The web picker baseline is now repaired:
  creating from `/library/add-to-playlist` attaches the requested track/release
  before returning to the originating surface, and canceling the standalone
  new-playlist route returns through the legacy `/library/playlists` route to
  the Music library category. The playlist and music-library contracts pass;
  authenticated interaction and iOS action parity remain open.
- [ ] **Phase 5 source findings — Authentication and Account:** The current
  mobile web `AuthExperience` and iOS `AuthWelcomeView` share the same staged
  email discovery flow, existing-account password step, Create Account fields,
  creator-profile toggle, age/Terms checkboxes, password reset, and confirmation
  states. Both keep the existing-account email fixed on the password step and
  expose a back path to email. The remaining source-level difference is the
  country control (web native select versus iOS searchable country sheet), which
  is a deliberate interaction difference only if runtime accessibility and
  validation behavior match. Account navigation is structurally aligned:
  Profile, Inbox, Studio, Support, and role-gated Admin are rows; Settings and
  Notifications are toolbar actions on both platforms. Verify signed-out
  redirects, recovery links, account deletion, notification permissions, and
  profile/settings deep links on device before accepting parity.
- [ ] **Phase 6 source findings — Account, Inbox, Notifications, and Support:**
  mobile web Account exposes Profile, Inbox, Studio, role-gated Admin, and
  Support, with Settings/Notifications in the toolbar; iOS exposes the same
  visible mobile destinations and toolbar actions. iOS also contains dormant
  destination cases for Payouts, Achievements, Orders, and Calendar that are
  not in its shipped `visibleDestinations` list or the mobile web Account rows;
  keep these out of the parity gate unless an owner enables them. Signed-out
  behavior differs intentionally at the shell boundary (web redirects to
  `/login?source=account`; iOS renders the staged sign-in panel inside Account)
  and needs a runtime acceptance decision. Inbox and Support have matching
  search/compose/thread/archive, help-search/article, retry, and empty-state
  capabilities; iOS uses native sheets/NavigationStack while mobile web uses
  route overlays. Verify notification read/filter behavior, push/device alert
  permission handling, message pagination, archive, support deep links, and
  signed-out redirects on a phone.
- [ ] **Phase 7 source findings — Accessibility and mobile behavior:** mobile
  web uses semantic controls, `aria-label`/`role`/`aria-live`, keyboard-focusable
  links, and a responsive CSS split that hides desktop rails below the mobile
  breakpoint. iOS supplies VoiceOver labels, accessibility identifiers, minimum
  touch targets, and Dynamic Type branches across the audited views. Source
  evidence is not a substitute for a device pass: verify VoiceOver order,
  Dynamic Type at accessibility sizes, reduced motion, contrast, keyboard/
  hardware focus, safe-area insets, bottom-dock occlusion, rotation, and
  offline/slow-network announcements before App Store submission.
- [ ] **Phase 6 source findings — Studio:** Both platforms group creator work
  into Music, Videos, Books, Assets, Games, and Events, with a create menu and
  owner-scoped editing/upload/publish paths. Web additionally exposes a
  role-gated Merch Studio section; iOS's live create destinations and catalog
  grouping do not expose Merch, so merch creator/admin parity is unresolved.
  The iOS upload policy previously capped `.trackAudio`, `.beatPreview`, and
  `.samplePreview` at **200 MiB**; the native source is now raised to **500 MiB**
  (`StudioUploads.maximumBytes`) to match the web server contract and Supabase
  Storage. This removes the source-level P0 mismatch, but the paired iOS commit,
  device upload, and release evidence are still pending. The current 44OS-Unit
  run built successfully and the focused upload tests (including the exact
  500 MiB boundary regression) passed; five unrelated existing
  fixture/contract tests failed in the dirty iOS worktree (account destinations,
  root shell/cart, and Studio fixture expectations), so they must be reconciled
  before the release gate. The full-run result bundle is
  `/tmp/44os-audit-derived/Logs/Test/Test-44OS-Unit-2026.12.19_19-09-50--0600.xcresult`.
  Also verify the iOS resumable-upload path, rights
  attestation, draft/publish/review states, delete/archive behavior, event
  removal, video attachment, and creator/admin permissions against each web
  Studio editor.
- [ ] **Phase 3 — Social and profiles:** compare Community feeds, post cards,
  post actions, comments/replies, public profiles, profile tabs, profile media,
  event visibility, and owner-only controls.
- [ ] **Phase 4 — Playback and Library:** compare Radio, music player, queue,
  shuffle/repeat/next/previous, release detail, track lists, artist links,
  Library, saved tracks, playlists, and Add to Playlist.
- [ ] **Phase 5 — Studio:** compare Music, Video, Book, Beat/Sample Pack, Game,
  and Event creation/editing, uploads/replacements, metadata, rights, related
  releases, publishing, archive/delete, permissions, and failure recovery.
- [ ] **Phase 6 — Account and commerce:** compare signup/login/recovery,
  account/settings, creator profile, orders/cart/checkout, support/legal,
  notifications, and role-specific destinations.
- [ ] **Phase 7 — Release gates:** prioritize P0/P1 mismatches, implement only
  owner-approved iOS fixes, run focused device checks plus the full regression
  pass, record the exact Xcode/archive/build identity, and prepare App Store
  metadata, screenshots, release notes, and submission approval.

Use the following parity row format in this section as findings are discovered:

`Surface | Web behavior/evidence | iOS behavior/evidence | Status (match / mismatch / intentional) | Severity | iOS action or accepted difference | Owner decision | Verification/build evidence`

#### Current source parity matrix — mobile scope

This matrix is source-backed and deliberately excludes desktop-only presentation
from the mobile release gate. “Pending” means source evidence exists but a
phone/browser runtime check or owner decision is still required.

| Surface | Mobile web evidence | iOS evidence | Status | Severity / next action |
|---|---|---|---|---|
| Shell/navigation | `Sidebar.tsx`, `Topbar.tsx`, five mobile dock tabs, responsive desktop rails hidden | `AppShellView.swift`, `DesignSystem/OSExperienceComponents.swift`, five tabs | Source match; runtime pending | P1 runtime safe-area/back-stack/deep-link pass |
| Home/Discover | `StoreApp.tsx`: New Creators → Browse Videos; latest non-featured music per creator | `HomeView.swift` now removes Browse Music; `HomeContent.swift` returns one latest non-featured release per creator without a cap | Source aligned; runtime pending | P1 phone/browser and release-candidate verification |
| Home Search | `/search`: Creators, Music, Videos, category sections, Posts, Help; shared cards | `SearchView.swift`: Members/Items/Posts/Help filters and generic item rows | Mismatch | P1 choose category/card parity and implement approved iOS change |
| Calendar | `/calendar/page.tsx`: mobile agenda or month grid, creator events plus release dates, previous/next month, day selection, loading/error/empty states | `Features/Calendar/CalendarView.swift` + `CalendarStore.swift`: same agenda/grid, event/release feed, month navigation, day selection, pagination and native event detail/add-to-calendar | Source match; runtime pending | P1 verify timezone/date grouping, deep links, add-to-calendar permission, and slow/error states |
| Community | `community/page.tsx`; mobile feed/actions; New Members aside hidden below 1100px | `CommunityView.swift`; same mobile feed/actions plus cache/load-more | Intentional desktop panel; other runtime pending | P1/P2 pagination/auth/empty-state decision |
| Radio/player | `radio/page.tsx`, shared `MusicPlayer`, artwork ambient surface, live-radio stop/resume, on-demand shuffle/previous/play/next/queue, queue/share | `RadioView.swift`, `PlayerStore`, artwork ambient surface, same live-radio and on-demand control intent, queue/share | Source match; runtime pending | P1 cold-load/playback, seek, queue/shuffle, background recovery, and accessibility device pass |
| Library/playlists | `LibraryApp.tsx`, `libraryRoutes.ts`, `PlaylistApp.tsx`; search/category/sort/playlists/Saved Tracks and per-track queue/share. Picker create/add and cancellation routing are contract-green. | `LibraryView.swift`/`LibraryContent.swift`/`PlaylistDetailView.swift`; same core flows plus iOS Merch filter, but playlist track menu lacks web Queue/Share | Mismatch | P1 resolve Merch/signed-out contract; P2 decide playlist track actions and complete runtime parity |
| Auth/recovery | `AuthExperience.tsx`; staged email/password/signup/reset | `Auth/AuthWelcomeView.swift`; same staged flow and fixed existing email | Mostly match | P2 country-control/runtime accessibility decision |
| Profiles | `PublicProfileApp.tsx`; sampled hero, conditional tabs, post/media/event states | `PublicProfileView.swift`; same tab order, hero and states | Source match | P1 phone hero/tab/action/empty verification |
| Release/item detail | `store/item/[identifier]/page.tsx`; track actions, creator link, visuals, community, related | `ItemDetailView.swift`; same core surface, whole-release playlist action | Mismatch | P1 playlist granularity and music-description decision |
| Studio | `studio/page.tsx`; Music/Videos/Books/Assets/Games/Events and role-gated Merch | `CreatorStudioView.swift`, `StudioUploads.swift`; no live Merch surface; audio cap now 500 MiB | Source contract aligned; runtime/build gate pending | P0 device upload and dirty-worktree test reconciliation; P1 Merch scope decision |
| Account/settings | `YouApp.tsx`, `/settings`, `/notifications`, `/inbox`, `/support` | `AccountView.swift`, `AccountDestinationHost.swift`, native settings/messages/support | Mostly match; signed-out boundary differs | P1 runtime redirects, notification, message and deletion checks |
| Commerce/orders | `/store`, `/cart`, `/checkout`, `/orders`; commerce currently feature-gated | iOS item detail shows digital-only unavailable for merch; order routes dormant | Intentional scope pending owner sign-off | P1 document native commerce scope and test free/library flows |
| Accessibility/mobile states | Semantic web ARIA + responsive CSS; explicit loading/error/empty states | VoiceOver labels/identifiers, Dynamic Type, native loading/error/empty states | Source match; runtime pending | P1 device accessibility and slow/offline pass |

#### Requirement coverage ledger — mobile release gate

The source matrix above is supplemented by this ledger so each required parity
dimension is explicit. “Runtime open” means the source contract is known but a
real phone/browser interaction has not yet supplied acceptance evidence.

| Surface | UI/layout | Data | Actions and permissions | Loading/error/empty/edge states | Evidence state |
|---|---|---|---|---|---|
| Shell/navigation | Five-tab dock, top bar, safe-area spacing, back/deep-link stack | Destination and session state | Search, Calendar, Notifications, Account; signed-in/out routing | Notch, rotation, reselect/reset, deep links | Source + safe-area contract; runtime open |
| Home/Discover | Rail order, shelves, artwork ratios, creator/release cards | Featured item, creator profiles, latest non-featured release per creator | Open creator/release/video, category navigation | Empty catalog, slow catalog, featured exclusion, >8 creators | Source + regression/contract evidence; runtime open |
| Home Search | Section ordering, shared cards, creator-first results | Search query and category-specific result sets | Creator/profile, release/video, post-like, Help links | Minimum query, no results, loading, retry, offline | Source mismatch documented; iOS owner decision open |
| Calendar | Agenda/month grid, date selection, event rows | Creator events and release dates, timezone grouping | Month navigation, detail, add-to-calendar permission | Empty month, loading/error, timezone boundary | Source match; runtime open |
| Community | Category/audience rails, post cards, mobile-only layout | Feed, follows, saved posts, cached snapshot | Like/save/reply/edit/delete/report, compose, audience filter | Signed-out gating, pagination, cached banner, empty/error; desktop New Members excluded | Source match; runtime open |
| Radio/player | Ambient artwork, controls, queue surface | Station snapshot, rotation version, current track, playback anchor | Play/seek/shuffle/next/previous, Queue, Add to Playlist, Share | Cold start, retry/coalescing, live-radio controls, background recovery, unavailable | Contracts + source match; device runtime open |
| Library/playlists | Search, category rail, sort, cards, playlist detail | Saved items/tracks, playlist rows, ownership | Save/remove, create/add/rename/delete/reorder, Queue/Share | Signed-out, missing category, duplicate add, empty/error, cancellation | Web contracts pass; iOS action decision/runtime open |
| Auth/recovery | Staged email/password/signup/reset screens | Session, account existence, agreement version | Sign-in, account creation, recovery, Terms/Privacy | Unknown email, invalid password, resend, validation, signed-out | Source match; runtime/accessibility open |
| Profiles | Ambient hero, conditional tabs, shared post/media cards | Profile, releases, videos, events, follow/message state | Share, edit, follow/message, tab navigation, post actions | Image fallback, hidden empty tabs, deleted events, owner/visitor states | Source match; phone runtime open |
| Release detail | Artwork hero, metadata, tracklist, visuals, related/community sections | Release, tracks, creator, ownership/library state | Track playback, playlist/queue/share, save/remove, creator link | Missing content, loading/retry, signed-out actions, merch unavailable | P1 action/description decisions; runtime open |
| Studio | Role-gated create/edit forms and upload controls | Creator-owned drafts, tracks, files, publication state | Upload, edit, publish/review, archive, creator authorization | 500 MiB boundary, partial save, retry, protected access, role denial | Source + focused upload tests; device/runtime open |
| Account/settings | Account rows, settings sections, native swatches, toolbar actions | Profile, notification, inbox, support preferences | Profile, Inbox, Studio/Admin, Settings, Notifications, deletion | Signed-out boundary, notification permission, message retry, deletion confirmation | Source + contracts; runtime open |
| Commerce/orders | Mobile store/cart/checkout surfaces and native unavailable notice | Product price/market, library/order state | Save/library and free flows; paid actions gated | Commerce paused, unavailable merch, checkout/auth errors | Contract pass; owner scope decision/runtime open |
| Accessibility/mobile behavior | ARIA/VoiceOver labels, touch targets, Dynamic Type, contrast | Loading/cache/offline state | Keyboard/focus, VoiceOver navigation, reduced motion | Slow/offline announcements, zoom, rotation, safe-area/dock occlusion | Source match; device accessibility open |

#### Desktop-only inventory (excluded from the iOS/mobile gate)

| Surface | Desktop web | Mobile web | iOS treatment | Audit decision |
|---|---|---|---|---|
| Community New Members | Right-rail `community-v11-aside` with member panel | CSS hides the aside at `max-width: 1099px` | No corresponding native panel | Intentional desktop-only feature; do not file as a parity defect |
| Desktop navigation rails | Sidebar/right-rail workspace chrome | Native-like top bar and five-tab dock | Native shell/top bar and five-tab dock | Compare only the mobile shell against iOS; desktop layout is a separate follow-up |
| Admin/team/operations workspace | `/admin/*`, `/team/*`, and wide operational pages | Not part of the mobile product surface | Not part of the iOS customer app | Keep as compatibility inventory, not a release blocker |

#### Current iOS release-gate snapshot

Ready or source-aligned:

- Mobile scope is explicit: desktop-only rails/panels, including Community New
  Members, are excluded from the iOS parity gate.
- The responsive web shell contract passes the 320/360/375/390/412/430px
  matrix.
- Native Swift syntax passes for all 200 checked files.
- Native Studio audio/preview validation is aligned to the shared 500 MiB
  per-file contract, with exact-boundary regression coverage.
- Native Home source now matches the approved mobile web shelf rules: no Browse
  Music shelf and no eight-release cap on one-per-creator New Releases.
- Radio rotation, surface-isolation, domain-migration, commerce, playlist, and
  music-library contracts pass. Playlist behavior is now a trustworthy web
  baseline; iOS track-menu action parity and runtime verification remain open.
- The 2026-12-19 rerun of `npm run test:native-ios-contract`,
  `test:mobile-safe-area`, `test:playlist-contract`, and
  `test:music-library-contract` passed. The New Members decision remains
  explicit: it is verified only as a desktop right-rail capability and is
  excluded from the mobile-web/iOS gate.
- Additional mobile-baseline contracts passed in the same audit pass:
  `test:email-contract`, `test:catalog-query-contract`,
  `test:domain-contract`, and `test:surface-isolation`.
- The loading-performance contract passed: Radio recovery/coalescing, playback
  anchors and transitions, version revalidation, canonical durations, and
  complete per-creator New Releases coverage are source-tested. This is not a
  substitute for a real phone cold-load/playback pass.
- A live mobile-user-agent smoke check returned HTTP 200 for `/`, `/community`,
  `/radio`, `/library/music`, `/search`, `/support`, and `/calendar` on
  `https://app.44os.com`. This confirms route readiness only; it does not
  replace authenticated interaction or visual phone verification.
- Web `npm run typecheck` passed after the playlist fix (Next route types
  generated successfully and `tsc --noEmit` completed with no diagnostics).
- Focused ESLint passes for the changed playlist picker, Topbar, and playlist
  contract files.
- Settings/Studio currency contract now passes against the current accessible
  Theme/Accent swatches, shared Studio pricing fields, responsive product
  details, and currency conversion rules. Local database security tests remain
  unverified because `supabase status` cannot connect to the Docker daemon;
  RLS evidence is pending a running local database or CI result.

#### Owner decision register — mobile parity

These are the remaining product choices surfaced by the source audit. The
recommendation is a proposed mobile canonical behavior, not an owner decision;
do not implement the row until it is approved and then record the approval and
runtime evidence beside it.

| Decision | Current difference | Recommended mobile behavior |
|---|---|---|
| Home Search | iOS has one generic Items list and filter menu; mobile web has Creators first, category-specific release/video cards, Posts, and Help sections. | Match mobile web ordering and shared cards on iOS; retain native retry/offline states. |
| Release track actions | Mobile web offers Add to Playlist, Add to Queue, and Share per track; iOS currently exposes whole-release Add to Playlist plus Queue/Share. | Add the same per-track Add to Playlist action to iOS. |
| Music description | iOS renders a short description before the track list; mobile web does not. | Remove the native-only description unless the owner wants it added to mobile web as a shared contract. |
| Library Merch | iOS has a Merch category; mobile web Library exposes Music, Books, Assets, and Games. | Hide Merch on iOS until the mobile web Library contract exposes it, or explicitly expand both surfaces together. |
| Playlist track menu | Web exposes Queue and Share from playlist rows; iOS exposes Remove only. | Add Queue and Share to the iOS playlist row menu. |
| Studio Merch | Web has a role-gated Merch Studio surface; iOS has no shipped mobile Merch destination. | Keep Merch out of the iOS release gate unless the owner explicitly enables a native mobile flow. |
| Commerce scope | Mobile web commerce is feature-gated/paused; iOS shows a digital-only unavailable notice for Merch. | Accept the unavailable native notice while commerce is paused and verify free/library flows only. |

Still required before an iOS release candidate:

- Re-run the focused Home and Studio tests after CoreSimulator is healthy; the
  last Home launch failed because the simulator reported the app as busy.
- Reconcile the five unrelated failures in the dirty `44OS-Unit` checkout
  (`accountDestinationsPreserveStableOrderAndGateAdminWithoutOrders`,
  `cartAppearsBeforePageActionsAndOpensAsPullDownSheet`,
  `everyRootTabUsesTheSharedTopBarAndPutsItsTitleInContent`,
  `newMusicReleaseUsesProductionMappedStudioComponents`, and
  `studioLifecycleAndFinanceReadsStayCreatorScoped`) before treating a full
  unit run as release evidence. These are stale/dirty-checkout contract
  failures, not evidence that the five mobile surfaces are absent.
- Complete phone/browser runtime checks for every matrix row, including
  signed-in/out, loading/error/empty, deep links/back stack, playback/queue,
  permissions, Dynamic Type, and VoiceOver.
- Resolve the open P1 decisions: Home Search card/category parity, Library
  Merch and playlist track actions, release-detail playlist granularity and
  music description, Studio Merch scope, and commerce/order scope.
- Record the exact iOS commit, marketing version/build, archive, App Store
  Connect build association, and owner approval. Do not submit or deploy from
  this audit until those identities are captured.

#### Page-level audit inventory — mobile gate versus desktop inventory

The following route groups are the page-by-page checklist for the audit. A
mobile-web route is compared with its native iOS feature when one exists; the
verification column remains open until a phone/browser pass records the exact
build and state. Routes listed as desktop/admin inventory are not iOS release
blockers unless they share a server contract or consumer-facing data path.

| Route group | Mobile web pages in scope | Native iOS surface | Gate treatment |
|---|---|---|---|
| Shell/Home | `/`, `/calendar`, `/search`, `/community/*`, `/radio` | `AppShellView`, `Home`, `Calendar`, `Search`, `Community`, `Radio` | Mobile parity gate; verify each toolbar, deep link, empty/error, and back-stack path |
| Library | `/library`, `/library/[category]`, `/library/search`, `/library/music/[id]`, `/library/item/[id]`, `/library/music/saved-tracks`, `/library/playlists/*`, `/library/add-to-playlist` | `LibraryView`, `LibraryContent`, `LibraryItemDetailView`, `PlaylistDetailView`, playlist/add sheets | Mobile parity gate; Merch and per-track action decisions remain open |
| Public profiles | `/profile`, `/profile/edit`, `/profile/[username]`, `/videos/[id]`, `/events/[id]` | `AccountProfileView`, `PublicProfileView`, item/video/calendar detail views | Mobile parity gate; verify owner/visitor, conditional tabs, empty events, and ambient artwork |
| Release detail | `/store`, `/store/[category]`, `/store/item/[identifier]` | `ItemDetailView`, `ItemVideoCard`, related/community sections | Mobile parity gate; verify creator links, track actions, library state, and commerce boundary |
| Auth/recovery | `/welcome`, `/login`, `/signup`, `/account/recovery`, `/account/confirmation` | `AuthWelcomeView` and credential/recovery sheets | Mobile parity gate; verify existing-account, signup, reset, validation, and signed-out returns |
| Account/member | `/you`, `/settings`, `/notifications`, `/inbox`, `/conversation/[id]`, `/support`, `/support/[slug]` | `AccountView`, `AccountDestinationHost`, notification/message/support views | Mobile parity gate; verify permissions, push/device alerts, archive, delete, and deep links |
| Studio | `/studio`, `/studio/onboarding`, `/studio/products/*`, `/studio/updates/*`, `/studio/videos/*`, `/studio/assets/*`, `/studio/beats/*`, `/studio/events/*`, `/studio/radio`, `/studio/earnings`, `/studio/payouts`, `/studio/orders` | `CreatorStudioView`, native Studio editors/upload/review views | Mobile parity gate for creator-owned workflows; Merch and dormant/admin-only rows require owner decision |
| Commerce | `/cart`, `/checkout`, `/orders` and feature-gated store purchase paths | `CartView`, checkout/order models exist but merch is unavailable in item detail | Explicit scope decision; test free/library flows regardless of paid-commerce decision |
| Admin/team/desktop inventory | `/admin/*`, `/team/*`, `/marketing-surface/*`, `/launch/*`, desktop contextual rails including Community New Members | Native Admin helper only; no shipped Team/Admin workspace | Excluded from iOS/mobile visual gate; audit only shared authorization/data contracts |

#### Route-manifest reconciliation — mobile versus desktop scope (2026-12-19)

The source route count remains 99 `page.tsx` files (74 customer/shared routes
and 25 desktop/admin/development routes). For the iOS release gate,
the mobile web route set is the customer-facing shell and its reachable detail
surfaces: `/`, `/calendar`, `/search`, `/videos`, `/community/*`, `/radio`,
`/library/*`, `/reader/*`, `/profile/*`, `/events/*`, `/store/*`, `/login`,
`/welcome`, `/signup`, `/account/*`, `/you`, `/settings`, `/notifications`,
`/inbox`, `/conversation/*`, `/support/*`, `/cart`, `/checkout`, `/orders`,
and `/studio/*`. The legal routes are also mobile-reachable from auth/support
and remain part of the link/redirect check.

The following source route groups are intentionally **not** mobile/iOS visual
parity targets: `/admin/*`, `/team/*`, `/marketing-surface/*`, `/launch/*`,
`/dev/*`, and `/44OS_UI`. This includes `/admin/social-media/*` and other
desktop/admin workflows. They remain in the compatibility inventory only; a
failure there enters the iOS gate only when it changes a shared authorization,
data, or public API contract. The Community New Members rail follows the same
rule and is independently verified as hidden below the mobile breakpoint.

## 44OS 1.1 Mobile

**Status: In progress — current priority.** Covers responsive mobile web and the
native iOS app. Goal: consistent UI, functionality, and user outcomes across both.

### Implementation checkpoints already recorded

#### 2026-12-08 — Accepted search and performance release

- [x] Owner accepted Home and live Library search on mobile web. Shared ambient
  background, right-side close, no inner clear button, categorized content cards,
  creator-first Home results, and Community post presentation are implemented.
- [x] Library wording is Search Library. Home goes from New Creators directly to
  Browse Videos. New Releases includes the latest published upload of every music
  creator, including the featured creator, across all catalog pages. Hosted count
  was 10 creators, including spiiriit.
- [x] Radio now opens from the iOS snapshot RPC and expands its versioned queue
  in the background. Canonical duration eligibility replaces browser audio probes.
  Release headers render before supplemental data. Local production build and
  launch smoke checks passed.
- [ ] Verify production source 896f3af4 after the owner-approved deployment.
  Five pre-existing lint errors and stale Analytics/experience/Music Library
  source expectations are recorded in Change Log. Live like-state testing still
  requires approval after automatic review rejected the mutation.

#### 2026-12-09 — Profile hero transition fix

- [x] Locally verified the mobile web profile transition fallback for public
  avatars that cannot use the hosted optimizer. Anonymous CORS is preserved for
  direct Supabase images, and cached hero images are sampled after hydration.
- [x] Deployed and identity-matched source
  `f2e49f8d76b7bbf5069dc87de6a10bc09c881e63` on `https://app.44os.com`.

#### 2026-12-10 — Artwork optimizer fallback

- [x] Source-confirmed and locally verified on mobile web. Public Supabase
  artwork bypasses Vercel's quota-limited optimizer for cards, release
  atmospheres, Radio, and the music player. The affected ADDICTION release
  rendered its artwork-derived background locally; the hosted optimizer returned
  `402 OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED` for the same valid image.
- [ ] Owner-approved production deployment and phone verification remain open.

#### 2026-12-10 — Admin social-media capture view

- [x] Source-confirmed and locally verified on mobile web. Admin Resources now
  includes Social Media, which lists catalog releases and opens an admin-gated
  full-viewport capture view with the shared artwork atmosphere, centered cover,
  Home-item typography, metadata, and the standard toolbar back control.
- [x] Deployed and identity-matched source `63307ad3e0fef80a3ca91c20869ac9804644b891`
  on `https://app.44os.com`; production health and launch smoke checks passed.

- [x] Added the artist filter to the Social Media picker. The selected creator
  is stored in the URL and carried through capture-view navigation, preserving
  the filtered release list on return. Local mobile verification passed.

#### 2026-12-08 — Library and navigation quality pass

- [x] Source-confirmed and locally verified on web. Music combines visible
  whole-release Library entries with saved-track albums, removes duplicates,
  preserves each album's appropriate detail route, and includes whole releases
  in Library search. The signed-in localhost collection showed 21 releases after
  navigation and refresh. Opened 0001 with its ten tracks and found Feel Better?
  through Library search.
- [x] Locally verified Library search layout. The page uses the shared Library
  toolbar, one shared search input, and the same artwork/title/creator cards used
  by Discover. General search also omits the Items heading and opening divider.
  Removed the duplicate Search Library heading and both extra back controls.
- [x] Source-confirmed on iOS. Whole-release Library rows remain visible when
  the saved-track query succeeds with an empty or partial result. Recency uses
  the later whole-release acquisition or track save date. Swift syntax and the
  Library saving/filtering unit tests passed within the 170-test native unit
  suite. That run passed 169 tests and failed the existing Account destination
  ordering expectation.
- [x] Locally verified on web. Library opens its Music route directly, public
  release taxonomy comes from one joined catalog read, paused commerce avoids
  paid-sale enrichment on that read, and creator headers appear before content
  hydration completes. Verified creator content and Radio-to-release links.
- [x] Source-confirmed Radio optimization. Playlist, tracks, releases, and creator
  metadata use one joined read. Successful audio duration probes are reused
  while their audio URLs remain in the playlist. Playback uses the completion
  time of the load for its initial synchronization.
- [ ] Complete cold Radio acceptance. A read-only hosted check found 36 of 388
  eligible tracks without a positive stored duration. First-load metadata probes
  still delay station assembly. Resolve canonical duration data with an owner
  decision before production writes and compare cold/warm playback timings.
  The joined read returned all 431 active playlist entries in roughly 233ms in
  one sample. The old multi-request timing failed during its large track-ID
  request, so no end-to-end speedup percentage is established.
- [ ] Complete a new-save/remove acceptance with a disposable account and verify
  iOS on device. The focused existing iOS Library UI smoke reached Library but
  failed its outdated library-options-menu assertion at line 129. Broader iOS
  unit failures concern Studio component fixtures, shared navigation/cart
  fixtures, and account destination ordering. Web Music Library and experience
  scripts fail existing playlist-cancel and Home category-rail expectations.
- [ ] Owner review and independent release decisions. This pass is local
  worktree code based on web 66c3cd39. Web production build, strict typecheck,
  Radio rotation, catalog query checks, and diff whitespace checks passed.
  Targeted ESLint has two existing PublicProfileApp warnings.

These checkmarks describe the recorded implementation work, not final cross-platform
acceptance or a verified App Store release.

#### 2026-12-15 — Remove app-specific audio upload ceilings

- [x] Source-confirmed: the public Studio path used the `uploads` bucket's 50 MiB
  bucket limit, while the optional private audio pipeline separately rejected
  sources above 500 MiB. Both web and native clients already use resumable
  transfers for larger files.
- [x] Raised the public `uploads` bucket to 500 MiB, matching the existing
  private audio-pipeline and API validation limit. Authenticated creator access
  and supported audio extension/MIME validation remain unchanged.
- [x] Local diff, typecheck, lint, hardening contract, and production build
  checks passed; owner approved the production migration/deployment. Commit
  `85a964c8` is pushed to GitHub and migrations through
  `20261215010000_raise_uploads_audio_limit.sql` are applied to the linked
  Supabase project. iOS source is unchanged because it already uses the shared
  resumable `uploads` bucket.

- [x] **Web Studio baseline:** shared upload/replace controls, filename/empty-state
  fields, separate Uploads sections, and related-release rows recorded in
  `cda561e9`. Final page acceptance remains below.
- [x] **Web authentication/navigation baseline:** December 5 policy/signup changes,
  confirmation UI, login redirects, and four-column signed-out/five-column
  signed-in mobile dock recorded in `6c72385f`, `918a0424`, and `beb0f073`.
  Final production and iOS parity checks remain below.

### 1. Studio — resume here

Review New and Edit on mobile web and iOS using the same representative content.

- [ ] Music.
- [ ] Video, including embedded Add New Video.
- [ ] Book.
- [ ] Asset — Beat and Sample Pack.
- [ ] Game.
- [ ] Event.
- [ ] Confirm shared buttons, spacing, artwork, Details, upload filename/empty
  states, full-width Upload/Replace controls, and Related Release rows.
- [ ] Verify save/checkmark, discard/cancel, upload replacement/cancellation,
  loading/error states, and edit delete/archive behavior.
- [ ] Confirm the agreed cart/paid-download/licensing restrictions and preserved
  protected data/access on both clients; verify older live iOS cannot complete checkout.
- [ ] Record owner acceptance for Studio on both platforms.

### 2. Remaining pages — review one by one

- [x] **Shared web ambient background implementation — 2026-12-07:** native-style
  accent gradients without the global shell tint/blur, enlargement, or noise.
  Local browser shell checks passed at phone and desktop widths.
- [ ] Compare the updated background with iOS for all four accents in dark/light
  themes, including safe areas, navigation, and intentional artwork overrides.
- [x] **Welcome presentation implementation — 2026-12-07:** shared Welcome to 44OS heading,
  email-to-continue copy, Email placeholder, and centered content. The owner
  subsequently restored the welcome logo; implementation is recorded below.
  Web computed-style/geometry check passed; iOS simulator acceptance and owner
  review are recorded separately from implementation completion.
- [x] **Welcome logo/shared web text buttons — 2026-12-07:** copied native
  Brand44 SVG exactly, matched 92 × 68 frame/12px gap, and restored the pending
  iOS welcome logo. Shared web buttons/links use the native welcome reference:
  50px height, 14px radius, 17px semibold type, no broad shadow. Phone/desktop
  computed-style checks passed; final owner acceptance and simulator update remain open.
- [x] **Existing-account sign-in implementation — 2026-12-07:** native and web
  show Brand44, an editable discovered email, Password placeholder, and Sign in;
  web's extra login-link action is removed. Edited email is rechecked before
  sign-in; unknown email transitions to signup. Source reviewed; simulator and
  account-auth runtime verification remain open.
- [ ] Welcome, login, signup, email confirmation, recovery, Terms/Privacy links,
  required acceptance, and accepted-version recording.
- [x] **Signup form implementation — 2026-12-08:** iOS now matches web's visible
  field labels, editable email, country picker, Creator switch below Country,
  and required 18+ and Terms checkboxes. The Creator switch has no description
  and uses Studio section-heading typography. Age and agreement text use regular
  weight; only the accent-colored Terms link is bold and the agreement remains
  on one line. Required-row spacing matches between clients; iOS keeps the
  native 44pt touch targets without extra space between those rows, and the
  Terms copy aligns with its checkbox. Extra space remains before Create
  account. Reset feedback clears after leaving sign-in. Web
  typecheck/lint and the focused iOS signup UI test passed; owner review remains open.
- [ ] Account and Settings, including optional Creator profile, role-specific
  destinations, and hidden Achievements entry as agreed.
- [ ] Navigation/toolbars and signed-in/signed-out transitions.
- [ ] Home/Discover: category order, artwork ratios, Merch ordering and destinations.
- [ ] Item/release details: metadata, artwork, playback, related content, and access.
- [ ] Library, Saved Tracks, playlists, and Add to Playlist.
- [ ] Community and public/owner profiles.
  - **Panel material implementation — 2026-12-08:** shared web glass fill now
    uses iOS opacity values (26% light, 7% dark); standard web and iOS panel
    radii are 22. Web stylesheet was regenerated; localhost computed styles
    confirmed the dark Community card at 7% fill and 22px radius. Owner accepted
    the appearance as matching iOS. Swift syntax check passed; the iOS simulator
    was left unchanged. Existing explicit surface overrides remain.
  - **Event visibility/deletion fix — 2026-12-08:** web and iOS profile queries
    now include only visible, non-removed events. The local migration makes
    Studio removal physically delete the event and cascade its related-release
    link. The two already-removed `olsten44` rows matching the screenshot were
    deleted from Supabase. Production migration application remains a release
    step; verification is in Change Log.
  - **Profile video presentation — 2026-12-08:** web public-profile Videos now
    uses the same shared thumbnail/play card as Home and Videos browse. Local
    browser verification on `/profile/olsten44` and strict typecheck passed;
    targeted lint had no errors. iOS remains to be reviewed.
  - **Release video presentation — 2026-12-08:** shared release Visuals now use
    that same card for Home and Library release details. Home `/store/item/0001`
    and focused checks passed. The same section powers Library music and item
    details; visual confirmation there remains pending because the sample release
    is not in the current account's Music Library.
  - **Mobile web music player — 2026-12-08:** Now Playing and Queue fill the
    viewport and cover the app toolbar/navigation. Now Playing uses a blurred
    current-artwork backdrop, a solid white Play control, and floating
    Previous/Next controls with the iOS triangle-and-bar track icons. Artwork
    uses the iOS 320px maximum and 22px corners; title and artist typography
    match iOS sizing. Shuffle and Queue match when inactive and use accent color
    alone when selected. Queue retains Paper.
    Local phone-browser visual checks confirmed the full-screen states; iOS
    source dimensions and typography were checked. iOS behavior was not changed;
    web commit `66c3cd39c92562669aa77ec222a0bdbd204da0ff` is deployed to
    production and identity-matched through `/api/health`. Native iOS review and
    release remain open. The separate currency-default and physical-event-delete
    database migrations were not applied; see Change Log for the approval gate.
  - **iOS video presentation — 2026-12-08:** Home, profile Videos, and Home and
    Library release Visuals now use the shared native `VideoThumbnailPreviewCard`.
    Swift syntax passed for 200 files and Xcode compiled the targets. The unit
    suite has unrelated existing failures. The focused iPhone 17 smoke stopped
    before Visuals on the earlier missing `item-add-to-playlist` assertion;
    manual visual review remains open.
- [ ] Messages and Notifications.
- [ ] Radio: playback, displayed-track targeting, Add to Playlist, and Share.
- [ ] Calendar, Search, Support, and role-specific pages reachable on mobile.
- [ ] Record accepted differences and close confirmed UI/functionality gaps as each
  page is reviewed. Historical typography and Studio research below support this pass.

### 3. Final mobile verification

- [ ] Confirm the final 1.1 scope and record source/build identities for both clients.
- [ ] Complete relevant web lint/type/build/contract checks and phone-browser smoke tests.
- [x] Resolve the playlist-cancel contract failure recorded in the
  consolidation verification notes: the picker now returns through
  `/library/playlists`, the route redirects to the Music category, and both
  playlist/music-library contracts pass.
- [ ] Complete iOS syntax, unit, focused UI/simulator checks, and physical-iPhone acceptance.
- [ ] Exercise roles, saved/unsaved content, login/logout, publishing/uploads,
  playback, permissions, loading/empty/error/retry states, and protected access.
- [ ] Check Dynamic Type/browser zoom, VoiceOver/focus, contrast, and touch targets.
- [ ] Verify policy/signup rollout configuration and compatibility with older live iOS;
  do not backfill agreement receipts. Record remaining policy-review requirements.

### 4. Prepare and submit iOS 1.1 to Apple

- [ ] Confirm the Xcode marketing version/build matches the App Store Connect 1.1 draft.
- [ ] Prepare release notes, rights-cleared screenshots, and required App Store metadata.
- [ ] Obtain the owner's final submission decision after mobile acceptance.
- [ ] Archive/upload the selected build and verify it is attached to the 1.1 draft.
- [ ] **Submit iOS 1.1 to Apple** and record the submitted commit/build and submission date.

### 5. Release and close Mobile

- [ ] Address Apple review feedback and record the outcome.
- [ ] Release the approved iOS build on the owner's decision.
- [ ] Verify the released iOS app and production mobile web against the accepted scope;
  record exact deployment/build identities and any separately approved web rollout.
- [ ] Publish the assigned 1.1 release notes, log completion, and retain follow-up evidence.

## 44OS 1.1 Desktop

**Status: Queued — follows the mobile review and Apple submission.** Covers the
desktop web layout and Mac/Windows Tauri shells. The detailed desktop gap list
will be established during its review; this is not a promise of an uploaded desktop build.

### 1. Desktop page review and UI alignment

- [ ] Compare the accepted mobile product behavior with the wide desktop presentation.
- [ ] Review sidebar/navigation, toolbars, content width, side panels, and contextual actions.
- [ ] Review Home/Discover, item details, Library/playlists, Community/profiles,
  Messages/Notifications, Radio, Account/Settings, and Studio.
- [ ] Check desktop upload/attachment controls, shared buttons, dialogs, pickers,
  artwork, typography, spacing, empty/loading/error states, and role access.
- [ ] Verify keyboard navigation, focus, resizing, and actions previously exposed
  only through mobile controls.

### 2. Desktop application behavior

- [ ] Review Mac/Windows window controls, navigation, deep links, and notification bridge.
- [ ] Confirm each shell loads the intended live web origin and preserves authentication
  and supported media behavior.
- [ ] Identify and record platform-specific fixes and deliberate desktop differences.

### 3. Desktop testing and release

- [ ] Run relevant web checks, wide-viewport browser acceptance, and required shell checks.
- [ ] Complete representative Mac/Windows acceptance and release packaging where applicable.
- [ ] Record the owner's deployment/distribution decision and exact artifacts.
- [ ] Verify the released desktop surfaces and log completion.

## Work outside these two milestones

Payments/creator payouts and paid Beat licensing remain future scope for separate
approval. Android and later product releases are also outside this 1.1 checklist.
Existing-user email/re-acceptance work is not automatically added by this restructuring.

### Deferred iOS parity

Use the current Mobile page checklist for unfinished parity. Historical source
audits below are supporting research; their old pricing, upload, and completion
claims do not create additional active milestones.

## Research and supporting evidence

The sections below preserve earlier source audits and planning evidence. They are **historical research**, not a second active task list. Their statements about current builds, pricing, deployment, and completed checks apply only to their original inspections. Resolve disagreements with the owner in the next plan review, using current source and runtime evidence; record any resulting decisions above.

- [Earlier operating-plan snapshot](#earlier-operating-plan-snapshot)
- [Studio research](#studio-research)
- [Studio checklist snapshot](#studio-checklist-snapshot)
- [Typography research](#typography-research)
- [Earlier change-log research](#earlier-change-log-research)


## Studio research

Original source: `docs/studio-web-ios-audit.md`; no explicit audit date in the original. Preserved during consolidation on 2026-12-07. Paid-download/license requirements, inline uploads, and old attachment designs are superseded by the current checklist.

<details>
<summary>Detailed Studio web/iOS source audit</summary>

### Studio Web–iOS Audit

Status: completed source audit; implementation is intentionally not included.

Canonical platform: completed web Studio experience. The iOS side is compared as it exists in the production live editor routes. DEBUG/preview-only editors are called out separately and are not treated as the production baseline.

#### 1. Scope and methodology

This audit covers New and Edit flows for Music, Video, Book, Asset (Beat and Sample Pack), Game, and Event.

The audit was performed by tracing route entry points, render trees, shared components, state defaults, validation, upload handlers, picker data sources, and repository/domain calls in both repositories. Visible copy is recorded from source wherever possible. Behavior that cannot be established statically is marked **Needs verification**.

No application code, CSS, database schema, Supabase data, deployment target, or backend contract is changed by this document.

##### Route and source map

| Platform | Entry points | Primary implementation |
|---|---|---|
| Web | `/studio/products/new?section=music|books|games`, `/studio/products/[id]` | `src/app/studio/products/new/page.tsx`, `src/app/studio/products/[id]/page.tsx` |
| Web | `/studio/videos/new`, `/studio/videos/[id]` | `src/components/StudioVideoEditor.tsx` |
| Web | `/studio/assets/new`, `/studio/assets/[id]`; beats routes redirect here | `src/components/AssetStudioForm.tsx` |
| Web | `/studio/events/[id]` where `id=new` is the create case; `/studio/events` redirects to `/studio` | `src/app/studio/events/[id]/page.tsx` |
| iOS | Studio `+` menu and catalog edit destinations | `44OS/Features/Studio/CreatorStudioView.swift`, `StudioLiveItemEditorView.swift` |
| iOS | Dedicated video flow | `44OS/Features/Studio/StudioVideoEditorView.swift` |
| iOS | Dedicated event flow | `44OS/Features/Studio/StudioEventEditorView.swift` |

#### 2. Cross-platform conventions

These are the web expectations used for every comparison:

- Artwork is the first content control, with the shared artwork surface, consistent aspect ratio, padding, and upload behavior.
- New pages use `New …`; edit pages use `Edit …`. The toolbar uses the shared close/back control and checkmark save action.
- Editors should open at the top. Loading should not briefly show misleading zero-value cards or empty content. Exact iOS scroll restoration is **Needs verification**.
- Digital Studio pricing exposes one visible `Price (USD)` field. Market/global/local selectors are hidden. Existing local pricing remains preserved in backend data and is not silently discarded on edits. Merch pricing remains a separate case.
- Related Release uses the standardized section title and description, toggle defaults, paper picker, release artwork, single selection where defined, `Change` after selection, and truncation within available width.
- Video previews use a landscape YouTube thumbnail. Long titles use ellipsis rather than overflowing.
- Rights confirmation is explicit on creation flows where applicable. Existing rights, file paths, attachment relationships, and Supabase/RPC contracts remain unchanged.
- Delete actions are contextual, full-width/floating where applicable, and do not retain obsolete management panels or duplicate bottom save/cancel controls.
- Date-only and date-time pickers use the standardized visual treatment. Event date/time requires time; other content types use date only.

#### 3. Music audit

##### Web canonical behavior

**New route:** `/studio/products/new?section=music` → `products/new/page.tsx`.

Order and copy:

1. Artwork upload.
2. `Details` — `Add the item’s core details.`
3. `Title` — `Enter release title`.
4. `Item Type` — `Select item type`.
5. `Release Date` — custom date-only picker, `Select release date`.
6. `Track Count` — 1–30, default `1`.
7. `Tracks` — `Add each track title and audio file.`
8. Track cards: `Track 1`, `Enter title`, `Upload audio`; cards share the glass panel and divider treatment.
9. `Links` toggle — `Link to this release on other platforms.`
10. `Visuals` toggle — `Add YouTube videos to this release.`; select existing or add new video.
11. `Achievements` toggle — `Enable achievements for this release.`.
12. `Paid Download` toggle — `Set prices for downloadable files.`; visible `Price (USD)` when paid.
13. Rights confirmation.

Toolbar: `New Music`/`Edit Music`; close/back on the leading side and a checkmark save action on the trailing side. Artwork is square and uploaded through the shared image upload surface. Validation requires a non-empty title, supported item type, release date, track metadata/files, and rights confirmation as applicable. The date field is date-only. Track uploads use the public/audio pipeline and accept the configured audio formats. Music has no Related Release section; its related-content behavior is the `Visuals` section for attached YouTube videos. Loading uses the shared Studio loading state; exact initial scroll position is **Needs verification**.

The New form starts with one track row; Edit hydrates the existing count and rows. Paid Download is optional/off by default for New and shows one `Price (USD)` input when enabled. Existing local price/currency values remain backend data but are not visible in the digital form.

**Edit route:** `/studio/products/[id]` with music item. It keeps the same artwork/details/tracks/links/visuals/achievements/paid-download ordering, loads existing values, opens at the top, and uses the top checkmark to save. Delete/archive is a contextual floating action; obsolete bottom Cancel/Save controls and management panels are not part of the canonical web layout.

##### iOS current behavior

Production uses `StudioLiveItemEditorView` with `New Music`/`Edit Music`, artwork first, shared `StudioFormSection`, native graphical date sheet, track count/tracks, links, videos, achievements, pricing, rights, and edit archive action. iOS uses a checkmark toolbar in this live editor, but pricing still exposes `Market`, `Global Price`, and optional `Local Price`. Track rows currently use `Enter track title` and the shared iOS file picker. Edit uses an archive action rather than the canonical contextual delete treatment. Exact top-scroll behavior is **Needs verification**. DEBUG preview uses a separate legacy Form and bottom save controls.

DEBUG preview editors in `CreatorStudioView.swift` use an older Form-based layout with separate download/market controls and bottom actions; they are legacy unless a DEBUG build is intentionally in scope.

##### Music mismatches

| Area | Web canonical behavior | iOS current behavior | Required iOS change | Reusable component candidate | Priority |
|---|---|---|---|---|---|
| Pricing | One visible USD price; local values hidden/preserved | Market selector plus Global/Local fields | Hide market/local controls while preserving stored values | Shared digital pricing section | P0 |
| Track copy | `Enter title`, `Upload audio` | `Enter track title` and native picker title | Match web copy and spacing | Shared track row | P1 |
| Section styling | Standard web glass/divider panels | Native `StudioFormSection` styling differs | Align spacing, panel/divider, and labels | Shared Studio section/card | P1 |
| Edit delete | Contextual floating delete/archive action | Music archive action is separate from other edit archive panels | Match contextual full-width action and copy | Shared edit destructive action | P1 |
| Initial scroll | Starts at top | `ScrollView` has no explicit reset contract | Verify and add top reset if reproducible | Editor scroll coordinator | P2 |
| DEBUG surface | Not applicable | Legacy Form editor remains in DEBUG | Confirm whether DEBUG preview is supported; otherwise label legacy | N/A | P2 |

#### 4. Video audit

##### Web canonical behavior

**Standalone routes:** `/studio/videos/new` and `/studio/videos/[id]` → `StudioVideoEditor.tsx`.

Order and copy:

1. Landscape `Video thumbnail preview` surface. Empty URL shows the glass landscape placeholder; valid YouTube URL resolves `maxresdefault.jpg` with `hqdefault.jpg` fallback.
2. `Details` — `Add the video’s core details.`.
3. `YouTube link` — `Paste a YouTube video URL`; HTTPS YouTube validation.
4. `Related Release` — `Attach this video to a related release.` with toggle, optional single selection, `Select Release`, selected artwork/title, and `Change`.
5. Edit-only full-width `Delete Video`; no `Video Management` panel.

The picker is the paper `StudioReleasePicker`, artwork-first with truncated title/type. Standalone video selection is restricted to creator Music and Game items. Embedded “Add New Video” from release Visuals locks the current release, hides the change affordance, and keeps the same Related Release visual section. Metadata enrichment is asynchronous and does not block save.

Toolbar titles are `New Video` and `Edit Video`; standalone forms use close/back plus a checkmark. There is no user-editable date field; YouTube published metadata is enriched asynchronously. There is no file upload or rights checkbox. Loading shows a centered status before the editor; editor scroll should start at the top.

##### iOS current behavior

`StudioVideoEditorView` has `New Video`/`Edit Video`, Details, HTTPS-like YouTube URL validation, and edit-only `Attached Releases`. New standalone creation can select from `attachableItems`; the source does not establish the same Music/Game filter as web. No landscape thumbnail preview is rendered. New related release uses `Attach this video to a release (optional).`; embedded release context is locked, but copy and row styling differ. Edit uses a potentially multi-row attachment section with detach buttons and `Attach to a Release`. Delete is inside `Video Management`. Dedicated iOS toolbar uses text `Save`, and discard uses the native confirmation dialog. There are no file uploads or rights controls. Loading and initial scroll are **Needs verification**.

##### Video mismatches

| Area | Web canonical behavior | iOS current behavior | Required iOS change | Reusable component candidate | Priority |
|---|---|---|---|---|---|
| Thumbnail | Landscape thumbnail/placeholder above Details | No thumbnail surface | Add URL-driven landscape preview with fallback | Shared YouTube thumbnail view | P0 |
| Related Release edit | One toggle-controlled related release | `Attached Releases` list with attach/detach controls | Use one standardized toggle and single selected release | Shared Related Release section | P0 |
| Picker filter | Music and Game items only | `attachableItems` source is broader/unclear | Filter to Music and Game | Shared attachable-release query | P0 |
| Picker design | Paper picker, artwork-first, truncation | Native List sheet, square thumbnails | Match artwork, truncation, and selection presentation | Shared release picker | P1 |
| Embedded context | Related Release section shown; release locked; no Change | Locked row exists but copy/layout differs | Match section title, description, and locked row | Locked Related Release variant | P1 |
| Edit delete | Floating `Delete Video` | `Video Management` panel | Remove management panel; use contextual action | Shared edit destructive action | P1 |
| Toolbar/discard | Checkmark toolbar and standardized discard | Text `Save`, native Keep Editing/Discard Changes dialog | Match toolbar and discard treatment | Shared editor chrome/dialog | P1 |

#### 5. Book audit

##### Web canonical behavior

**Routes:** `/studio/products/new?section=books` and `/studio/products/[id]`.

Order and copy:

1. Artwork, book aspect ratio.
2. `Details` — `Add the item’s core details.`.
3. `Title` — `Enter book title`.
4. `Item Type` — `Select item type`.
5. `Release Date` — `Select release date`.
6. `Description` — `Enter description`.
7. `Book file (PDF)` with `Upload`.
8. `Related Release` — `Attach this item to a related release.`; toggle, single music release, paper picker, `Select Release`/`Change`.
9. `Paid Download` — `Set prices for downloadable files.`; one visible `Price (USD)` when enabled.
10. Rights confirmation for New.

No obsolete bottom Cancel/Save pair or management section appears on Edit. The legacy Native Reader fields in `StudioNativeContentFields.tsx` are not part of the canonical web Book form unless a route explicitly invokes them; status is **Needs verification**.

Toolbar titles are `New Book` and `Edit Book`; artwork uses the book aspect ratio and the shared image upload surface. Title, item type, description, and PDF are required/validated according to the form; the date is date-only. Related Release is optional and single-select. Paid Download is optional/off by default and exposes only `Price (USD)` when enabled. Rights confirmation is New-only. Edit opens at the top and uses the contextual delete action.

##### iOS current behavior

Production uses `StudioLiveItemEditorView` with artwork, Details, item type/date/description, inline protected book file, optional related items, pricing, and creation rights. Existing books retain optional video editing because of the current `showsVideosSection` rule; this differs from the canonical scope and needs confirmation. Existing books use the shared non-music archive panel. iOS pricing exposes Market/local controls. The native date sheet is date-only; the protected PDF picker is private. Toolbar is checkmark-based in this live editor, while edit deletion remains an archive-panel action.

##### Book mismatches

| Area | Web canonical behavior | iOS current behavior | Required iOS change | Reusable component candidate | Priority |
|---|---|---|---|---|---|
| Pricing | One visible USD price | Market plus local pricing | Hide selector/local field; preserve data | Shared digital pricing section | P0 |
| Related Release | Standard single-release toggle/picker | Related item section with native sheet | Match copy, toggle, picker, artwork, truncation | Shared Related Release section | P1 |
| Existing videos | Canonical Book flow does not add unrelated video controls | Existing books retain optional video section | Confirm whether legacy video editing is required; otherwise hide | Conditional media section | P1 |
| Edit delete | Contextual delete action | Shared archive management panel for non-music edits | Replace panel with contextual full-width action | Shared edit destructive action | P1 |
| Native Reader | Not visible in canonical web form | Native content state/model exists | Keep backend capability, hide UI unless explicitly required | Native content gate | P2 |

#### 6. Asset audit (Beat and Sample Pack)

##### Web canonical behavior

**Routes:** `/studio/assets/new`, `/studio/assets/[id]`; `/studio/beats/*` redirects to the asset routes. Implementation: `AssetStudioForm.tsx`.

Common order:

1. Artwork.
2. `Details` — `Add the item’s core details.`.
3. `Title` — `Enter asset title`.
4. `Item Type` — `Select item type`.

###### Beat variant

- `BPM`, numeric and validated 40–240.
- `Beat Pricing` with `Select beat pricing`, `Free`, and `Paid license`.
- Free: `Audio File` and `Upload file`; no license tier section.
- Paid: `Audio Preview` and `Upload file`.
- `Licenses` — `Choose the license tiers and prices to offer.`.
- Tiers are Basic License — `Non-exclusive license (MP3)`, Premium License — `Non-exclusive license (WAV)`, and Exclusive License — `Exclusive license (WAV + stems)`.
- Each enabled tier has `Price (USD)` and one upload: `MP3 file`, `WAV file`, or `WAV + Stems (ZIP)` with `Upload file`.
- Trackout remains backend-compatible but is not a visible tier.
- Key, Mode, and Time Signature are not visible in the canonical web UI.

###### Sample Pack variant

- `Sample Pack Pricing` with `Select sample pack pricing`, `Free`, and `Paid`.
- `Price (USD)` appears only for Paid.
- `Sample Preview Count` appears only for Sample Pack item type.
- `Sample Pack File (ZIP)` with `Upload file` appears after pricing is chosen.
- `Sample Previews` cards use the shared track-card panel/divider treatment: `Sample Preview 1`, `Enter title`, `Upload audio`.
- Beat-only fields and Beat Pricing do not render for Sample Pack.
- Sample Pack-only fields do not render for Beat.
- Rights confirmation closes the form.

Toolbar titles are `New Asset` and `Edit Asset`; artwork is the first upload. The current web Asset Details form has no visible date picker. Beat BPM is numeric and constrained to 40–240. Sample Pack pricing/count/file controls render only for Sample Pack. Beat and Sample Pack uploads are private where specified. There is no Related Release or Paid Download toggle section separate from the asset pricing model. Loading uses `Loading Asset Studio…`; initial scroll is **Needs verification**.

##### iOS current behavior

Production `CreatorStudioView` routes Add Asset to `StudioAssetPlaceholderView`, so the live Asset form is unavailable from the production `+` menu. `StudioLiveItemEditorView` contains partial Beat/Sample Pack support when reached through `.beats`/`.samplePacks`: Beat has a separate Sound section with BPM, Key, Mode, Time Signature, Samples, and disclosure; Preview and Private Files are separate sections; `StudioBeatTier` still includes Free and Trackout. Sample Pack has an item subtype/date flow, protected archive, and `Sample Previews` with `Enter sample title`, `Public Audio`, reorder/remove controls, and an `Add Preview` action. This also means iOS currently exposes a Release Date in the asset editor that the current web Asset Details form does not. iOS pricing and old DEBUG asset forms expose market selectors. Toolbar is checkmark-based in the live editor; loading and scroll behavior are **Needs verification**.

##### Asset mismatches

| Area | Web canonical behavior | iOS current behavior | Required iOS change | Reusable component candidate | Priority |
|---|---|---|---|---|---|
| Add Asset route | Functional New Asset form | Production route is placeholder | Route Add Asset to functional Beat/Sample Pack editor | Shared asset editor entry | P0 |
| Beat fields | BPM only from sound metadata; no Key/Mode/Time Signature UI | Sound exposes BPM, Key, Mode, Time Signature, Samples | Remove Key, Mode, Time Signature from UI while retaining backend fields | Beat details section | P0 |
| Beat pricing | `Beat Pricing`: Free/Paid license | License section includes Free and Trackout tiers | Move Free/Paid choice above uploads; hide Free tier and Trackout tier | Beat pricing state machine | P0 |
| Beat preview | Free uses Audio File; Paid uses Audio Preview | Tagged Preview section | Match contextual labels and upload controls | Contextual audio upload | P1 |
| License tiers | Basic/Premium/Exclusive only | Basic/Premium/Trackout/Exclusive/Free | Show only canonical three paid tiers; preserve old data server-side | License tier cards | P0 |
| License files | MP3, WAV, WAV + stems ZIP, one upload each | Premium requires MP3+WAV; Exclusive/Trackout require all files | Match visible labels and per-tier upload model | License upload row | P1 |
| Sample Pack pricing | Conditional `Sample Pack Pricing`, Free/Paid | Pricing model is not aligned with web | Add conditional pricing dropdown and USD field | Asset pricing section | P0 |
| Preview count | Only Sample Pack; count drives cards | Preview list with Add Preview and no canonical count control | Add Sample Preview Count and synchronize card count | Shared track/sample list | P1 |
| Preview cards | Glass panel/dividers, `Enter title`, `Upload audio` | `Enter sample title`, `Public Audio`, reorder/remove actions | Match labels, panel, divider, spacing, and upload button | Shared preview card list | P1 |
| Conditional visibility | Beat fields and Sample Pack fields never overlap | Subtype logic exists but entry route is unavailable | Verify all conditional transitions in live editor | Asset subtype renderer | P0 |
| Pricing visibility | One USD field; local hidden | Market/local fields remain in live/legacy forms | Hide selectors and preserve local backend values | Shared digital pricing section | P0 |

#### 7. Game audit

##### Web canonical behavior

**Routes:** `/studio/products/new?section=games`, `/studio/products/[id]`.

Order and copy:

1. Artwork.
2. `Details` — `Add the item’s core details.`.
3. `Title` — `Enter game title`.
4. `Release Date` — `Select release date`.
5. `Description` — `Enter description`.
6. `Unity WebGL export (ZIP)` with `Upload file`.
7. `Related Release` — `Attach this item to a related release.`; single music release picker.
8. Paid Download remains visibly disabled/off because games are not sold through the item-level digital pricing control.
9. Rights confirmation on New.

Edit uses the same fields, top checkmark save, related-release component, and contextual `Delete Game`; no Item Tags, game-state preview text, bottom Cancel/Save pair, or management panel.

Game title/date/description are validated as text/date inputs; the date picker is date-only. The WebGL ZIP is a private upload. Games have no rights section on Edit and no Related Release picker change affordance after selection beyond the standardized component. Loading and initial scroll should match the shared editor contract.

##### iOS current behavior

Production uses `StudioLiveItemEditorView` with game title/date/description, Unity WebGL ZIP, Related Release, disabled Paid Download, creation rights, and a non-music archive management panel on edit. The source also contains legacy DEBUG Game UI with Item Tags and the “desktop-only and free during this private submission phase” text. The live editor uses a checkmark toolbar and native date sheet; the private file picker currently uses shared iOS button copy that needs comparison with web.

##### Game mismatches

| Area | Web canonical behavior | iOS current behavior | Required iOS change | Reusable component candidate | Priority |
|---|---|---|---|---|---|
| Edit delete | Floating `Delete Game` | `Release Management` archive panel | Replace panel with contextual delete action | Shared edit destructive action | P1 |
| Related Release | Standard single-release picker | Similar data model, native picker styling | Match web toggle, picker, artwork, truncation | Shared Related Release section | P1 |
| Legacy fields | No Item Tags or game-state preview text | DEBUG editor still exposes both | Remove from supported production surface; document DEBUG status | N/A | P1 |
| File control | Inline `Unity WebGL export (ZIP)` / `Upload file` | Protected download field exists but button copy uses `Add` in shared picker | Match title and button copy | Shared protected-file field | P1 |
| Pricing | Disabled/off paid download | Disabled/off section exists | Confirm exact copy and disabled state | Shared game pricing state | P2 |

#### 8. Event audit

##### Web canonical behavior

**Route:** `src/app/studio/events/[id]/page.tsx`, with `id=new` for creation.

Order and copy:

1. Event artwork upload.
2. `Details` — `Add the event’s core details.`.
3. `Title` — `Enter event title`, max 120.
4. `Description` — `Enter description`, max 280.
5. `Start date and time` — custom paper date/time picker.
6. `End date and time` — same component; end must be after start.
7. `Event location` — `Select event location`, Venue or Online; legacy Hybrid is retained only when already stored.
8. Venue address or Online URL appears conditionally.
9. `Related Release` — `Attach this item to a related release.`; optional toggle, single music release, standardized picker.
10. Edit-only contextual full-width `Delete Event`; no Event Management heading.

Event persistence uses the existing creator-event domain/RPC functions. The web route does not add a rights confirmation section.

Toolbar titles are `New Event` and `Edit Event`; close/back and checkmark save are shared. Artwork is an event-cover upload. Title and description are text inputs with 120/280-character limits. Start/end use date-time pickers, unlike every other content type. There are no event file uploads and no rights checkbox. Loading is route-level and must not expose empty event cards; initial scroll is **Needs verification**.

##### iOS current behavior

`StudioEventEditorView` has New/Edit titles, artwork, Details, title/description limits, start/end `StudioDateTimeSelector`, location choice, conditional venue/online fields, Related Release, and edit-only `Event Management`. Date/time uses a native graphical SwiftUI sheet with `.date` and `.hourAndMinute`. Dedicated toolbar uses text `Save`; discard/delete use native confirmation dialogs. There are no event uploads or rights controls. Loading related releases and initial scroll are **Needs verification**.

##### Event mismatches

| Area | Web canonical behavior | iOS current behavior | Required iOS change | Reusable component candidate | Priority |
|---|---|---|---|---|---|
| Date/time picker | Standardized paper calendar with vertically integrated time controls | Native graphical DatePicker sheet | Match shared visual treatment while retaining date+time semantics; confirm platform feasibility | Shared date-time picker | P1 |
| Related Release | Standard toggle/picker and copy | Similar toggle, native picker | Match picker artwork, truncation, spacing, and defaults | Shared Related Release section | P1 |
| Delete | Floating `Delete Event` | `Event Management` panel | Remove management heading/panel | Shared edit destructive action | P1 |
| Toolbar/discard | Checkmark toolbar and standardized discard | Text `Save` and native confirmation | Match editor chrome/dialog behavior | Shared editor chrome/dialog | P1 |
| Location conditionals | Venue address or Online URL with current web labels | Same broad branches; Hybrid legacy retained | Verify exact copy and legacy Hybrid handling | Shared conditional location fields | P2 |

#### 9. Shared component and data-model inventory

##### Web components

- `UploadField`, artwork surfaces, and private-item storage controls.
- `StudioDateInput` and `StudioDateTimeInput` for paper date/time pickers.
- `StudioReleasePicker` and `StudioRelatedItemsField` for single-release selection, artwork, truncation, and `Change`.
- `StudioVideoEditor` and `StudioVisualsEditor` for YouTube URL validation, thumbnail preview, and embedded locked-release creation.
- `StudioNativeContentFields` for tracks/sample previews.
- `StudioPricingFields` for USD-only digital pricing presentation.
- `StudioRightsPanel` for rights confirmation.
- Domain functions in `studioPublishing`, `nativeContent`, `releaseFeatures`, `creatorCommerce`, and `events`.

##### iOS components

- `StudioLiveItemEditorView` for Music/Book/Asset/Game live forms.
- `StudioVideoEditorView`, `StudioEventEditorView` for dedicated flows.
- `StudioFormSection`, `StudioField`, `StudioDropdown`, `StudioDateSelector`, and `StudioDateTimeSelector`.
- `StudioArtworkPicker`, `StudioFilePicker`, and resumable/private upload types.
- `SelectReleaseForVideoSheet`, `StudioReleaseArtworkThumbnail`, and related-item picker code.
- `StudioMarketPricing`, `StudioBeat`, `StudioNativeContent`, `StudioTracks`, and `StudioRepository`.

##### Backend invariants to preserve

- Existing Supabase tables, RPCs, storage buckets, private file paths, release/video/event attachment relationships, track/sample preview persistence, and local pricing columns.
- iOS repository calls and web domain functions remain contract-compatible.
- Existing local prices may remain in storage even when their UI is hidden.
- Legacy Trackout/local/native-reader records must not be destructively migrated as part of UI alignment.

#### 10. Prioritized implementation sequence

1. Shared editor chrome, USD-only pricing presentation, Related Release component, artwork/title truncation, and loading/top-scroll primitives.
2. Music New/Edit.
3. Video New/Edit and embedded Add New Video.
4. Book New/Edit.
5. Asset New/Edit, Beat first and Sample Pack second.
6. Game New/Edit.
7. Event New/Edit and date-time picker styling.
8. Full cross-content regression and backend-preservation verification.

#### 11. Acceptance criteria

##### Music

- New/Edit iOS matches web order, copy, artwork, tracks, links, visuals, achievements, paid download, rights, toolbar, and delete behavior.
- Only USD is visible for digital pricing; local values survive edits.
- Track rows use `Enter title` and `Upload audio`.

##### Video

- New/Edit shows the landscape YouTube preview and validates HTTPS YouTube URLs.
- Related Release is optional, single-select, Music/Game-filtered, truncated, and uses the same picker for standalone and embedded flows.
- Embedded release is locked; edit without a release shows `Select Release` instead of opening a picker automatically.
- Delete and discard match the shared editor behavior.

##### Book

- Artwork/details/date/description/PDF/Related Release/paid download/rights match web.
- No obsolete market selector, management panel, duplicate bottom actions, or unsupported legacy fields appear.

##### Asset

- Add Asset is functional in production.
- Beat and Sample Pack controls are mutually conditional.
- Beat shows BPM, Beat Pricing, Audio File/Audio Preview, and only Basic/Premium/Exclusive paid tiers.
- Sample Pack shows Sample Pack Pricing, Sample Preview Count, ZIP upload, and panelized preview cards.
- Key, Mode, Time Signature, Free License tier, and Trackout tier are not visible.

##### Game

- WebGL ZIP is inline with the Details fields; Related Release is standardized and single-select.
- Paid Download remains disabled/off as canonical.
- Item Tags, preview-state prose, management panels, and duplicate bottom actions are absent.

##### Event

- Artwork, details, date/time, location conditionals, Related Release, save, discard, and delete match web.
- Date-only forms remain date-only; Event alone supports time.
- End time must follow start time.

#### 12. Risks, dependencies, and confirmation items

- The iOS repository contains substantial pre-existing uncommitted work. Implementation must avoid resetting, cleaning, or attributing unrelated edits to this audit.
- Confirm whether DEBUG preview editors must remain supported. They are materially behind the production web canonical forms.
- Confirm whether iOS should use a custom paper date/time surface or a carefully styled native sheet where platform conventions constrain parity.
- Verify local-price preservation after hiding the iOS selector; do not clear stored local values merely because the field is no longer shown.
- Verify whether any existing Book video attachments require edit-only preservation despite being absent from the canonical New Book flow.
- Verify initial scroll position on every iOS editor after navigation and after returning from a picker.

#### 13. Proposed GOAL breakdown

Each GOAL should implement one content type, run focused tests, and wait for user verification before moving on:

1. **Music parity:** New/Edit Music, shared pricing/toolbar/scroll foundations, tracks, links, visuals, achievements, rights, delete.
2. **Video parity:** thumbnail preview, URL validation, Related Release single-selection/filtering, embedded locked context, edit/delete/discard.
3. **Book parity:** artwork/details/PDF, Related Release, paid download, rights, edit actions.
4. **Asset parity:** production Add Asset route; Beat state machine and license tiers; Sample Pack pricing/count/previews; conditional rendering.
5. **Game parity:** WebGL upload, Related Release, disabled paid download, rights, edit/delete cleanup.
6. **Event parity:** date/time picker, location conditionals, Related Release, toolbar/discard/delete.
7. **Regression goal:** cross-platform smoke verification, local-price preservation, attachment/file persistence, truncation, loading, and top-scroll checks.

Recommended verification after each GOAL: Swift syntax check, focused unit/UI tests for the touched flow, `git diff --check`, and manual New/Edit verification in the iOS simulator. No schema, Supabase-data, or deployment changes are included.

</details>

## Studio checklist snapshot

Original checklist had no explicit date and marked all categories complete. Those checks are historical implementation claims and do not close the current acceptance tasks. Route mappings and data-preservation notes remain useful.

<details>
<summary>Earlier Studio add/edit checklist</summary>

### 44OS Studio add/edit parity checklist

Working reference: the completed web create flows in `/studio/products/new`,
`/studio/videos/new`, and `/studio/events/new`.

#### Route map

| Category | Web add | Web edit | iOS add/edit surface |
| --- | --- | --- | --- |
| Music | `studio/products/new?section=music` | `studio/products/[id]?section=music` | `StudioLiveItemEditorView` (`.music`) |
| Video | `studio/videos/new` | `studio/videos/[id]` | `StudioVideoEditorView` |
| Book | `studio/products/new?section=books` | `studio/products/[id]?section=books` | `StudioLiveItemEditorView` (`.books`) |
| Game | `studio/products/new?section=games` | `studio/products/[id]?section=games` | `StudioLiveItemEditorView` (`.games`) |
| Event | `studio/events/new` | `studio/events/[id]` | `StudioEventEditorView` |

#### Shared parity requirements

- Artwork is the first content block, with the category artwork ratio and the
  same horizontal inset on add and edit.
- Details follows artwork and uses the same title, item type, date, and
  description labels/placeholders on both platforms.
- Optional sections are ordered consistently and start disabled on add; edit
  restores the persisted enabled state.
- Related-release fields use the single-select picker and selected-release row.
- Date/date-time controls use the shared picker components and empty-state
  placeholders.
- Add uses cancel/discard plus save/publish; edit keeps back/delete actions but
  uses the same content layout and save control.
- Rights confirmation appears on every applicable create flow and is retained
  as an edit-only acknowledgement where required by the existing contract.

#### Category audit (implementation pass)

##### Music

- Web add: artwork, Details, tracks, Links, Visuals, Achievements, Paid
  Download, rights confirmation.
- Web edit: artwork, Details, Track Count/Tracks, Links, Visuals, Achievements,
  and Paid Download now use the same add-form structure. Edit-only lifecycle
  controls remain below the shared content.
- iOS: artwork, Details, Tracks, Links, Visuals, Achievements, and Paid
  Download share `StudioLiveItemEditorView`; the Music title placeholder is
  standardized to “Enter release title”.

##### Video

- Web add/edit share `StudioVideoEditor`; edit additionally exposes attachment
  management and delete controls by design.
- iOS uses `StudioVideoEditorView`; its single-release picker uses square
  artwork, a primary title, and a secondary item type, with edit-only
  attachment management retained.

##### Book

- Web add uses artwork, Details, inline Book file (PDF), Related Release, Paid
  Download, and rights confirmation.
- Web edit now places artwork, Details, and the inline Book file (PDF) upload
  in the same order as add; Paid Download uses the same toggle/pricing layout.
- iOS uses the shared live editor; Book file (PDF) is inline in Details and
  Related Release uses the same single-select picker as Video/Game.

##### Game

- Web add uses artwork, Details, inline Unity WebGL export (ZIP), Visuals,
  Related Release, locked Paid Download, and rights confirmation.
- Web edit now matches add for artwork, Details, and inline Unity WebGL export
  (ZIP); the edit-only delete action remains without a management panel.
- iOS uses the shared live editor; the Game build file is inline in Details,
  Related Release uses the single-select picker, and Paid Download remains
  intentionally locked off.

##### Event

- Web add/edit share `studio/events/[id]` with artwork, Details, date/time,
  conditional location fields, Related Release, and edit-only management.
- iOS uses `StudioEventEditorView`; artwork, Details sizing, date/time,
  conditional location fields, and the single music-release Related Release
  picker now mirror web. Event relation persistence uses the dedicated
  `creator_event_related_items` RPC/table contract.

#### Verification checklist

- [x] Web Music add/edit
- [x] Web Video add/edit
- [x] Web Book add/edit
- [x] Web Game add/edit
- [x] Web Event add/edit
- [x] iOS Music add/edit
- [x] iOS Video add/edit
- [x] iOS Book add/edit
- [x] iOS Game add/edit
- [x] iOS Event add/edit
- [x] Typecheck and production build
- [x] Confirm no data or permission contract regressions (only existing
  owner-checked RPCs and the already-migrated event relation RPC are used)

#### Intentional differences

- Edit pages retain delete/archive, review-state, and attachment-management
  controls that do not belong on a clean add form.
- Video edit retains multi-release attachment management because an existing
  video can already be attached to more than one release; add remains a
  single-release flow.
- Game paid download is displayed but locked off by the existing product rule.
- Event edit retains only the standalone Delete Event action; create retains
  the cancel/discard guard. The former `/studio/events` management page now
  redirects to `/studio`.

</details>

## Typography research

Original inspection: **2026-11-18**. Its source counts, full font/CSS index,
platform references, and runtime limitations are preserved. These are historical
observations; review them before treating them as current design guidance.

<details>
<summary>Detailed iOS/mobile-web typography audit and source inventory</summary>

### 44OS iOS Typography

#### Purpose and audit boundary

This is a source audit of the current native iOS and mobile-web typography. It records current behavior for later parity work; it does not propose or implement a new scale.

**Snapshot:** 2026-11-18. The iOS checkout is `/Users/miro/Developer/44OS-iOS`; the web checkout is `/Users/miro/Developer/44OS`. Both working trees had unrelated uncommitted changes during this audit. Findings therefore describe those checkouts as inspected, not a released binary or the deployed website.

##### Verification limits

- The iOS source scan covered all 175 `44OS/**/*.swift` files. It found 485 `.font(...)` modifiers in 52 Swift files.
- The web source scan covered both authored application stylesheets, `src/app/globals.css` and `src/styles/44-ui/canonical-system.css`, plus the page/component source using those classes. The stylesheets contain 652 `font` or `font-size` declarations, including repeated component rules and scoped overrides.
- The CoreSimulator service could not be contacted, and no booted simulator could be enumerated. The iOS “Large” Dynamic Type baseline below is the documented SwiftUI system-style baseline, not a live simulator measurement. Device model and simulator text-size setting are **unverified**.
- No browser runtime/DevTools session was available for computed-style sampling. The web comparison is based on source declarations at the mobile rules (`max-width: 768px` and narrower), not a measured browser viewport. A specific viewport/device width is **unverified**.
- Colors expressed through system semantic colors or CSS variables are recorded semantically unless the source defines an exact value. Platform rendering, user theme/accent preferences, font fallback, and font rasterization can change the final pixels.

#### Findings at a glance

| Topic | Native iOS | Web mobile |
| --- | --- | --- |
| Primary font | SwiftUI system font (SF on iOS); no app custom font was found in Swift source | `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` |
| Main body text | SwiftUI `.body`, nominally 17 pt at the standard `.large` Dynamic Type size | Shared `os-type-body`: 13 px / 18 px, weight 400 |
| Main page title | Usually SwiftUI semantic title styles; screen-level choices vary | Shared `os-type-page-title`: 26 px / 32 px, weight 700 |
| Text scaling | Semantic styles participate in Dynamic Type; raw `.system(size:)` values are fixed unless explicitly made relative | CSS sizes are fixed CSS px; no app-wide browser text scaling equivalent is configured in these stylesheets |
| Spacing/leading | `OSSpacing` and `OSMetric` provide layout gaps; text mostly uses native font leading, with no app-wide explicit line-spacing/tracking modifier found | CSS declares line-height and margins/gaps at many component scopes; type tokens coexist with many direct selector overrides |
| Mentions and links | Person mentions and detected URLs use the selected accent and strong emphasis in Community | Links/mentions have component-specific selectors; person mention accent is a CSS rule, while many other text styles are defined independently |

**Overall:** iOS primarily composes semantic system text styles and selectively overrides them. The web has a semantic role set, but its role values are compact and many production areas still use screen/component-specific font declarations. They are not currently one shared, one-to-one scale.

#### Native iOS typography

##### Font family and semantic styles

The app uses the platform system font through SwiftUI. No `Font.custom(...)` usage was found in the 175 Swift files. These are the standard iOS Dynamic Type `.large` reference values for SwiftUI text styles; semantic styles scale with the user’s Dynamic Type preference. The weights shown are the default style weight unless the code adds `.weight(...)`, `.bold()`, or an attributed emphasis.

| SwiftUI style | Standard reference size | Typical default weight | Notes |
| --- | ---: | --- | --- |
| `.largeTitle` | 34 pt | regular | Often explicitly bold/semibold for welcome or feature headings. |
| `.title` | 28 pt | regular | Infrequent. |
| `.title2` | 22 pt | regular | Frequently bold for detail titles. |
| `.title3` | 20 pt | regular | Often semibold for section or card headings. |
| `.headline` | 17 pt | semibold | Used for row titles and labels. |
| `.body` | 17 pt | regular | General reading text; can be semibold/bold at call sites. |
| `.callout` | 16 pt | regular | Used less often. |
| `.subheadline` | 15 pt | regular | Common for secondary row text; often semibold for controls and tabs. |
| `.footnote` | 13 pt | regular | Common for supporting copy, timestamps, and secondary details. |
| `.caption` | 12 pt | regular | Common for compact metadata; sometimes semibold. |
| `.caption2` | 11 pt | regular | Compact metadata. |

Values above are a baseline reference, not a guarantee that a label renders at that point size in every setting. SwiftUI style metrics are system-defined and can vary with Dynamic Type, platform release, and accessibility settings.

##### Explicit point-size overrides

Raw `.font(.system(size: ...))` modifiers occur throughout view code. They are not a single semantic family and should be read with their call-site context. Observed literal sizes include **11, 12, 13, 16, 17, 20, 21, 22, 24, 28, 32, 34, 42, 44, 54, and 56 pt**. Some are icons/placeholders or large feature values, not ordinary paragraph styles. Unless a relative text-style API is supplied, raw system-size fonts do not automatically behave like `.body`/`.headline` Dynamic Type styles.

The most intentional shared raw-size contract is `StudioForm`:

| Role | Size / weight | Line-height | Spacing |
| --- | --- | --- | --- |
| Studio section heading | 22 pt / bold (700) | Native font leading | 16 pt heading-to-panel gap; 28 pt between sections |
| Form field label | 15 pt / semibold (600) | Native font leading | 8 pt label-to-control gap |
| Form input | 16 pt / regular (400) | Native control/text-field behavior | 16 pt field gap; 16 pt panel padding |

These are explicit fixed sizes in `Features/Studio/StudioFormComponents.swift` (`StudioForm`). The comments state they were measured from production web computed styles; that comment is source evidence of intent, not an independent runtime comparison in this audit.

##### Dynamic Type and layout adaptation

- `AppShellView` passes the environment’s Dynamic Type size through unchanged in normal use. It only forces `.accessibility3` or `.accessibility5` for UI-test launch arguments.
- Semantic text styles scale with the system text-size setting. A smaller set of views checks `dynamicTypeSize.isAccessibilitySize` to change wrapping, row layout, or spacing. Examples are Home, Community, Item detail, Library, Messages, Notifications, Profile, and Radio.
- Raw numeric `.system(size:)` modifiers and `StudioForm` sizes are not equivalent to scaled semantic text styles. They are potential parity/accessibility exceptions.
- `minimumScaleFactor`, `lineLimit`, and `allowsTightening` occur in constrained titles and rows. They can shrink or reflow text without changing its base font declaration.
- No production `lineSpacing(...)`, `.tracking(...)`, `.kerning(...)`, or `Font.custom(...)` usage was found by source search. Most multiline leading is therefore SwiftUI’s font/layout default. This does not assert that UIKit/SwiftUI controls have zero internal padding or that every composed `Text` has identical paragraph geometry.
- `.textCase(...)` was not found as a shared typography rule. Uppercase labels are generally literal or are set by a particular component.

##### Native color and emphasis

| Treatment | Source behavior |
| --- | --- |
| Primary | SwiftUI `.primary`; adapts to the active light/dark color scheme. The app’s `OSColor` surface palette also defines exact environment/material colors. |
| Secondary / tertiary | `.secondary` / `.tertiary`; system semantic foreground hierarchy, not a hard-coded universal gray. |
| Accent | `OSColor.accent`, resolved from `OSAppearancePreference`. Defined base accent values include Ocean `#60A5FA`, Amber `#F59E0B`, Sage `#7CFF4F`, and Violet `#B56CFF`. |
| Person mention | `CommunityView` creates an `AttributedString` with `foregroundColor = OSColor.accent` and `.stronglyEmphasized`; thus accent + emphasized weight, and it may be linked to the profile. |
| Detected URL | Also accent-colored and strongly emphasized in Community body text. |
| Item mention in post body | Rendered as ordinary primary text; the attached-item card is the actionable display. |

Exact color definitions and semantic resolution are in `DesignSystem/OSDesignSystem.swift` (`OSColor`); mention rendering is in `Features/Community/CommunityView.swift` (`styled(_:)`).

##### Native layout spacing relevant to text

`OSSpacing` defines 4, 8, 12, 16, 20, 24, 32, 40, and 48 pt increments. `OSMetric.sectionSpacing` is 28 pt, and shared screen margins are 16 pt. These are layout constants, not line-height values. Components choose among them, and many use their own `VStack`/`HStack` spacing. `StudioForm` defines the specific label/control/field/section gaps above. Text line height otherwise follows the selected SwiftUI font style unless a view supplies a custom layout modifier.

Primary references: [`OSDesignSystem.swift`](../../44OS-iOS/44OS/DesignSystem/OSDesignSystem.swift#L1), [`OSAppHeader.swift`](../../44OS-iOS/44OS/DesignSystem/OSAppHeader.swift), [`StudioFormComponents.swift`](../../44OS-iOS/44OS/Features/Studio/StudioFormComponents.swift#L10), [`AppShellView.swift`](../../44OS-iOS/44OS/App/AppShellView.swift#L152).

#### Web mobile typography

##### Font family and semantic role values

The production stylesheet declares `--44ui-font-app: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`; `--os-font-app` aliases it. On iOS Safari this resolves to the browser’s available system face, but it is not a literal guarantee of the same SwiftUI font metrics or glyph rasterization.

The canonical production token table below is defined in `canonical-system.css`. The mobile media block at `max-width: 768px` repeats these values, so the role sizes do not become larger on phone-width web layouts.

| Production web role | Size / line-height | Weight | Tracking |
| --- | --- | ---: | ---: |
| Display / page title | 26 px / 32 px | 700 | 0 |
| Panel title | 22 px / 26 px | 700 | 0 |
| Card title | 13 px / 16 px | 600 | 0 |
| Field title | 12 px / 15 px | 600 | 0 |
| Body | 13 px / 18 px | 400 | 0 |
| Small body | 12 px / 15 px | 500 | 0 |
| Metadata | 10 px / 13 px | 400 | 0 |
| Button | 13 px / 16 px | 600 | 0 |

Selectors such as `.os-type-page-title`, `.os-type-panel-title`, `.os-type-body`, `.os-type-body-small`, `.os-type-meta`, and `.os-type-field-title` apply these roles. This token set is documented as compact/macOS defaults in the stylesheet and is retained at mobile widths. It is not equivalent to the separate large-size examples on the UI reference page.

There is also a `ui44-type-*` API and `--44ui-type-*` token family. Its production base roles are similar (page 26/32; section 22/26; subsection 17/22; headline/body 13/16 or 13/18; callout 12/15; subheadline 11/14; metadata/caption 10/13; field 12/15; control 13/16). The `.ui-audit-page-mobile` example deliberately changes these roles to larger sample values (e.g. page 34/41, section 28/34, body 17/24). Those demo-only values are **not** the production mobile scale.

##### Direct component rules and overrides

The semantic roles do not cover all production text. The two application stylesheets contain 651 `font`/`font-size` declarations. Many components directly set `font-size`, `font-weight`, `line-height`, or the `font` shorthand. Some also set local margins/gaps and responsive overrides. Therefore the effective font on a real page must be traced through its component class, later canonical rules, theme, and viewport media query; the token table alone does not describe every label.

Examples of source-confirmed local behavior:

| Area / component | Current web source behavior | Source |
| --- | --- | --- |
| Community text | `.social-row-body`: 15 px, line-height 1.5 (22.5 px), secondary ink. `.social-rich-link`: weight 760; mention color is accent in the community mobile scope and the canonical person-reference rule. | `src/app/globals.css` `.social-row-body` / `.social-rich-link`; `src/styles/44-ui/canonical-system.css` Community references section |
| Profile identity | Profile name, handle, bio, links, and tabs have profile-scoped declarations; bio is primary ink in the current profile override. The profile header is not simply the generic page-title role. | `src/styles/44-ui/canonical-system.css` profile rules; `src/components/PublicProfileApp.tsx` |
| Forms | Shared `ui44-form-field` uses an 8 px label/control gap; individual form components can set their own fonts, line heights, and colors. Studio has its own fields and form styles. | `canonical-system.css` `.ui44-form-field`; Studio form components |
| Admin | Admin rows, metadata, badges, and detailed labels use multiple local sizes, including 10–16 px values and distinct weights. | `src/app/globals.css` admin selectors, including `.admin-person-detail-facts` and `.admin-content-metadata-row` |
| Buttons and controls | Shared button geometry is tokenized, but text inherits or is locally specified in component rules. Native-looking controls do not all use the same font role. | `canonical-system.css` `.os-button`; `src/app/globals.css` button variables and `.os-button` |
| Search, legal, support, inbox, settings | Many use semantic `os-type-*` classes; other children retain native heading/control defaults or scoped class rules. | Route/component sources in coverage table below |

Most canonical role rules explicitly use `letter-spacing: 0`. Exceptions exist: compact eyebrow/record labels use positive tracking, and some numeric/stat titles use negative tracking. They are local treatments, not a shared body-text rule. CSS leading is explicit where `line-height` is declared; otherwise the browser’s normal line-height applies. CSS sizes are fixed CSS pixels and do not automatically follow iOS Dynamic Type.

##### Web color roles

| Role | Current tokens |
| --- | --- |
| Primary ink | Dark theme `#F4F3EE`; light theme `#151515` |
| Secondary ink | Dark `rgba(255,255,255,.60)`; light `rgba(0,0,0,.58)` |
| Muted ink | Dark `rgba(255,255,255,.38)`; light `rgba(0,0,0,.42)` |
| Accent | User-selected Ocean `#60A5FA`, Amber `#F59E0B`, Sage `#7CFF4F`, or Violet `#B56CFF` |

Production text classes generally use `var(--os-color-ink)`, `--os-color-ink-secondary`, `--os-color-ink-muted`, and `--os-color-accent`; specific controls may use additional state colors. These token values are from `src/app/globals.css` and accent declarations. Theme and accent selection can change the rendered values.

##### Web responsive behavior

- The main canonical mobile rules begin at `max-width: 768px`; most semantic type values are restated unchanged there. Some mobile-only selectors begin at 767, 720, 700, 520, or 420 px.
- Viewport-specific rules often change width, layout, truncation, wrapping, or visibility without changing shared font tokens. Some then override type locally.
- There are many independent `@media` blocks in the canonical stylesheet. A source audit of a component should search all of its selector occurrences, not only the first declaration.
- CSS uses CSS pixels. A 16 px CSS font-size on mobile is not a point-size guarantee; device pixel ratio and browser scaling affect physical pixels, while text autosizing/zoom can also affect runtime presentation.

Primary references: [`canonical-system.css`](../src/styles/44-ui/canonical-system.css#L1399), [`globals.css`](../src/app/globals.css#L2304), [`PublicProfileApp.tsx`](../src/components/PublicProfileApp.tsx), [`Typography.tsx`](../src/components/ui44/Typography.tsx).

#### Side-by-side role comparison

The “difference” column is a source-level comparison, not a claim that every screen uses that role.

| Concept | iOS baseline | Web production mobile role | Source-level comparison |
| --- | --- | --- | --- |
| Page/display heading | Semantic `.largeTitle` 34 pt or title styles; call sites vary | 26 px / 32 px, 700 | Different base metrics and scaling model. |
| Section heading | Often `.title2` 22 pt or `.title3` 20 pt; screen-specific | Panel title 22/26 px, 700; subsection 17/22 px, 700 | Closest nominal size is 22, but weight, line box, scaling, and call site differ. |
| Main body | `.body` 17 pt / regular, Dynamic Type | 13/18 px / 400 | Web role is smaller at its token baseline and fixed-size. Community is a local exception at 15 px / 22.5 px. |
| Form labels | Shared Studio form 15 pt / semibold; other controls use semantic styles | Canonical field 12/15 px / 600; many local forms override it | Not a general match; Studio iOS’s 15 pt was intended to match measured web form labels, but canonical role is 12 px. |
| Inputs | Studio form 16 pt fixed; other native fields may use system control style | Often 16 px or inherited/local role | Similar-looking numbers do not establish metric or scaling parity. |
| Metadata | `.footnote` 13 pt or `.caption` 12 pt, depending on view | 10/13 px canonical metadata; local examples 11–13 px | Generally smaller web token baseline; app-specific exceptions exist. |
| Mentions | Accent + strongly emphasized | Accent + bold/link-specific rules where selector applies | Semantics align when the correct web component scope applies; CSS specificity/order and class coverage must be verified per surface. |
| Leading | System font leading unless a custom layout is introduced | Role line-height is tokenized; many other selectors declare their own or use `normal` | No universal conversion; compare computed line boxes for each shared component. |

#### Screen and component coverage checklist

The following is the feature-level source coverage completed. Data-only models/repositories with no rendered text were scanned but have no independent typography entry. “Checked” means source declarations and relevant shared component styles were inspected; it does not mean visual simulator/browser validation.

| Area | iOS source inspected | Web source inspected | Coverage |
| --- | --- | --- | --- |
| Shared design system, app header, navigation | `DesignSystem/OSDesignSystem.swift`, `OSAppHeader.swift`, `OSExperienceComponents.swift`, `App/AppShellView.swift` | `canonical-system.css` shared type/button rules; `ApplicationShell.tsx`, `Topbar.tsx`, `Sidebar.tsx`, `SectionTabs.tsx` | Checked; runtime metrics unavailable |
| Authentication and onboarding | `Auth/AuthWelcomeView.swift`, auth-related rendered views | `components/AuthExperience.tsx`, `/login`, `/welcome`, account callback/recovery pages | Checked |
| Home / Discover | `Features/Home/HomeView.swift`, `HomeContent.swift` | `/`, Home components, catalog cards and shared type selectors | Checked |
| Community and posts | `Community/CommunityView.swift`, `CommunityPostPresentation.swift`, `CommunityBodyReferences.swift`, `ItemCommunitySection.swift` | `/community` routes, `components/Social.tsx`, `.social-row-*`, `.social-rich-*` | Checked; mention treatment traced |
| Public and owner profiles | `Features/Profile/PublicProfileView.swift`, `AccountProfileView.swift`, profile edit views | `/profile/[username]`, `/profile`, `PublicProfileApp.tsx`, profile CSS | Checked |
| Store, catalog, item details, videos | `Features/Item/ItemDetailView.swift`, `ItemVideoCard.swift`, `VideoDetailView.swift`, shared catalog cards | `/store`, category/item routes, `/videos`, catalog and artifact components | Checked |
| Library, playlists, reader, achievements | `Features/Library/LibraryView.swift`, `LibraryItemDetailView.swift`, `PlaylistDetailView.swift`, `LibraryExperienceViews.swift`, `AchievementsPanel.swift` | `/library`, category/search/playlists/reader routes, library detail components | Checked |
| Radio and player | `Features/Radio/RadioView.swift`, `Playback/PlaybackPresentationView.swift` | `/radio`, `components/GlobalMiniPlayer.tsx`, player controls | Checked |
| Calendar and events | `Features/Calendar/CalendarView.swift`, `EventDetailView.swift`, `EventRowCard.swift` | `/calendar`, `/events/[id]`, event components | Checked |
| Cart and checkout | `Features/Cart/CartView.swift`, `CartCheckoutSection.swift` | `/cart`, `/checkout`, checkout components | Checked |
| Account, settings, orders, admin | `Features/Account/AccountView.swift`, `OrdersView.swift`, `AdminView.swift`, `AppMenuDrawer.swift`, `AccountAchievementsView.swift` | account/you/settings/orders/admin routes and admin CSS selectors | Checked |
| Messages and notifications | `Features/Messages/MessageView.swift`, `Features/Notifications/NotificationView.swift` | `/inbox`, `/conversation/[id]`, `/notifications`, message and notification components | Checked |
| Studio and creator forms | `Features/Studio/CreatorStudioView.swift`, `StudioFormComponents.swift`, `StudioLiveItemEditorView.swift`, `StudioSupportingViews.swift`, event/video editors, artwork/tag/file pickers | `/studio` routes, Studio form components, music/book/game/asset/event/video forms | Checked; high density of local styles |
| Search | `Features/Search/SearchView.swift` | `/search`, search result components | Checked |
| Support and legal | `Features/Utilities/MemberUtilityViews.swift` | `/support`, support articles, `/legal/*`, `LegalPage.tsx` | Checked |
| Shared error and transient states | `OSExperienceComponents.swift`, auth/community feedback views | `src/app/error.tsx`, dialogs, status/empty/loading components | Checked |

##### Complete Swift explicit-font modifier index

This is a grouped index of every explicit `.font(...)` call found in the 175 Swift files. Each entry gives the source-relative file, modifier expression, count, and source line(s). Semantic modifiers appear alongside raw sizes; preview fixture calls are included so they are not mistaken for live production UI. Line references correspond to the inspected checkout and can shift with later edits.

- `44OS/Auth/AuthWelcomeView.swift`: 1× `.font(.largeTitle.bold())` at L58; 1× `.font(.body)` at L63; 1× `.font(.subheadline.weight(.semibold))` at L84; 4× `.font(.title2.bold())` at L100, L300, L319, L341; 2× `.font(.footnote)` at L112, L369; 1× `.font(.subheadline)` at L133; 3× `.font(.system(size: 44))` at L299, L318, L340
- `44OS/DesignSystem/CatalogItemArtwork.swift`: 1× `.font(.system(size: 34, weight: .semibold))` at L44
- `44OS/DesignSystem/OSAppHeader.swift`: 2× `.font(.body.weight(.semibold))` at L92, L107
- `44OS/DesignSystem/OSDesignSystem.swift`: 1× `.font(.subheadline.weight(.semibold))` at L162
- `44OS/DesignSystem/OSExperienceComponents.swift`: 1× `.font(.title3.weight(.semibold))` at L249; 3× `.font(.subheadline)` at L253, L399, L767; 3× `.font(.body.weight(.semibold))` at L296, L345, L763; 7× `.font(.subheadline.weight(.semibold))` at L304, L314, L353, L500, L506, L687, L1225; 4× `.font(.footnote)` at L308, L357, L554, L692; 5× `.font(.body)` at L397, L828, L836, L851, L857; 3× `.font(.caption.weight(.semibold))` at L405, L769, L775; 2× `.font(.headline)` at L473, L485; 1× `.font(.headline.weight(.semibold))` at L549; 1× `.font(.footnote.weight(.semibold))` at L563; 1× `.font(.system(size: 22, weight: .regular))` at L589; 1× `.font(size > 60 ? .title3.bold() : .caption.bold())` at L650; 1× `.font(.subheadline.monospacedDigit())` at L801; 1× `.font(.footnote.monospacedDigit())` at L809; 1× `.font(.subheadline.weight(.semibold).monospacedDigit())` at L1128
- `44OS/DesignSystem/OSFeatureFoundationView.swift`: 1× `.font(.system(size: 28, weight: .semibold))` at L15; 1× `.font(.largeTitle.bold())` at L20; 1× `.font(.body)` at L26; 1× `.font(.caption.weight(.semibold))` at L31; 1× `.font(.footnote)` at L41
- `44OS/DesignSystem/OSM19PreviewFixtures.swift`: 1× `.font(.largeTitle)` at L32; 1× `.font(.title2.bold())` at L34; 1× `.font(.subheadline)` at L35; 1× `.font(.body)` at L99; 1× `.font(.title2)` at L102
- `44OS/DesignSystem/OSPlatformLinks.swift`: 1× `.font(.system(size: 12, weight: .bold))` at L77; 1× `.font(.system(size: 21, weight: .medium))` at L95
- `44OS/DesignSystem/OSRemoteImage.swift`: 1× `.font(.body.weight(.semibold))` at L79
- `44OS/Features/Account/AccountAchievementReleaseView.swift`: 1× `.font(.title2.weight(.bold))` at L100; 1× `.font(.subheadline)` at L120; 2× `.font(.headline)` at L145, L153
- `44OS/Features/Account/AccountAchievementsView.swift`: 1× `.font(.title3)` at L157; 1× `.font(.headline)` at L160; 2× `.font(.subheadline.weight(.semibold))` at L163, L230; 1× `.font(.body.weight(.semibold))` at L220; 1× `.font(.subheadline)` at L225; 1× `.font(.footnote.weight(.semibold))` at L239
- `44OS/Features/Account/AccountCredentialChange.swift`: 1× `.font(.system(size: StudioForm.labelSize, weight: .semibold))` at L55; 1× `.font(.footnote.weight(.semibold))` at L62; 2× `.font(.footnote)` at L165, L169
- `44OS/Features/Account/AccountView.swift`: 1× `.font(.title.bold())` at L183; 1× `.font(.largeTitle.bold())` at L205; 1× `.font(.title3)` at L209; 1× `.font(.subheadline)` at L231; 7× `.font(.subheadline.weight(.semibold))` at L238, L253, L290, L581, L595, L749, L770; 2× `.font(.title2.bold())` at L310, L332; 4× `.font(.footnote)` at L314, L627, L631, L871; 1× `.font(.footnote.weight(.semibold))` at L505; 1× `.font(.caption.bold())` at L609; 1× `.font(.caption)` at L773; 1× `.font(.footnote.bold())` at L780; 2× `.font(.body.weight(.semibold))` at L869, L876; 1× `.font(.system(size: StudioForm.labelSize, weight: .semibold))` at L924; 1× `.font(.caption.weight(.semibold))` at L937; 1× `.font(.title2)` at L989
- `44OS/Features/Account/AdminView.swift`: 1× `.font(.title.bold())` at L139
- `44OS/Features/Account/AppMenuDrawer.swift`: 2× `.font(.system(size: 17))` at L75, L154; 2× `.font(.system(size: 16, weight: .medium))` at L78, L158; 1× `.font(.system(size: 16, weight: .semibold))` at L117; 1× `.font(.system(size: 13))` at L121; 2× `.font(.system(size: 24, weight: .light))` at L128, L166; 1× `.font(.system(size: 12))` at L160
- `44OS/Features/Account/OrdersView.swift`: 1× `.font(.headline)` at L126; 1× `.font(.subheadline)` at L128; 1× `.font(.caption.weight(.semibold))` at L133; 2× `.font(.subheadline.weight(.semibold))` at L144, L169; 2× `.font(.caption)` at L146, L157; 1× `.font(.subheadline.monospacedDigit())` at L151; 1× `.font(.headline.monospacedDigit())` at L161
- `44OS/Features/Calendar/CalendarView.swift`: 3× `.font(.headline)` at L98, L202, L309; 1× `.font(.title2.bold())` at L134; 1× `.font(.caption.weight(.semibold))` at L152; 1× `.font(.subheadline.weight(isToday ? .bold : .regular))` at L177; 1× `.font(.subheadline)` at L311
- `44OS/Features/Calendar/EventDetailView.swift`: 1× `.font(.title2.weight(.bold))` at L119; 1× `.font(.body.weight(.bold))` at L143; 1× `.font(.headline)` at L234; 1× `.font(.subheadline)` at L238
- `44OS/Features/Calendar/EventRowCard.swift`: 1× `.font(.headline)` at L17; 1× `.font(.subheadline)` at L21
- `44OS/Features/Cart/CartCheckoutSection.swift`: 1× `.font(.headline)` at L48; 4× `.font(.footnote)` at L50, L79, L91, L142; 1× `.font(.subheadline.weight(.semibold))` at L191
- `44OS/Features/Cart/CartView.swift`: 3× `.font(.subheadline)` at L43, L137, L179; 3× `.font(.headline)` at L126, L172, L191; 1× `.font(.caption)` at L142; 1× `.font(.subheadline.weight(.semibold))` at L152; 1× `.font(.headline.monospacedDigit())` at L176; 1× `.font(.footnote)` at L193
- `44OS/Features/Community/CommunityPostPresentation.swift`: 2× `.font(.body)` at L190, L374; 1× `.font(.system(size: StudioForm.labelSize, weight: .semibold))` at L370; 2× `.font(.caption.weight(.semibold))` at L500, L572; 1× `.font(.subheadline.weight(.semibold))` at L563; 1× `.font(.caption)` at L567
- `44OS/Features/Community/CommunityView.swift`: 6× `.font(.subheadline.weight(.semibold))` at L242, L430, L915, L1371, L1935, L2193; 5× `.font(.subheadline)` at L443, L1729, L1939, L2199, L2342; 5× `.font(.body)` at L497, L712, L1948, L2215, L2238; 2× `.font(.system(size: StudioForm.labelSize, weight: .semibold))` at L877, L1964; 3× `.font(.caption)` at L917, L1373, L1696; 5× `.font(.footnote)` at L981, L1462, L1468, L1770, L1786; 1× `.font(.body.weight(.semibold))` at L1187; 1× `.font(.caption.weight(.semibold))` at L1281; 1× `.font(.title3)` at L1292; 1× `.font(.headline)` at L1727; 2× `.font(.footnote.weight(.semibold))` at L1777, L1793
- `44OS/Features/Community/ItemCommunitySection.swift`: 2× `.font(.subheadline.weight(.semibold))` at L51, L69; 1× `.font(.title2)` at L66; 1× `.font(.footnote)` at L72
- `44OS/Features/Home/HomeView.swift`: 5× `.font(.subheadline.weight(.semibold))` at L268, L643, L721, L822, L906; 4× `.font(.footnote)` at L416, L425, L442, L454; 1× `.font(.caption.weight(.bold))` at L812; 1× `.font(.title2.bold())` at L814
- `44OS/Features/Item/ItemDetailView.swift`: 1× `.font(.title.bold())` at L247; 3× `.font(.body)` at L250, L520, L535; 2× `.font(.footnote)` at L260, L585; 1× `.font(.title2.weight(.bold))` at L301; 1× `.font(.subheadline.monospacedDigit())` at L312; 2× `.font(.body.weight(.bold))` at L336, L344; 2× `.font(.body.weight(.semibold))` at L505, L749; 2× `.font(.headline)` at L580, L959; 1× `.font(.subheadline)` at L582; 1× `.font(.caption.weight(.semibold))` at L593; 1× `.font(.title2.bold())` at L914; 1× `.font(.title2)` at L956; 1× `.font(.caption)` at L960; 1× `.font(.footnote.bold())` at L964
- `44OS/Features/Item/ItemVideoCard.swift`: 2× `.font(.subheadline.weight(.semibold))` at L55, L141; 1× `.font(.system(size: 54))` at L95
- `44OS/Features/Library/AchievementsPanel.swift`: 2× `.font(.title3)` at L74, L102; 3× `.font(.headline)` at L77, L105, L108; 1× `.font(.subheadline)` at L79
- `44OS/Features/Library/AddCatalogTrackToPlaylistSheet.swift`: 1× `.font(.body.weight(.semibold))` at L94; 1× `.font(.subheadline)` at L97; 1× `.font(.footnote)` at L107
- `44OS/Features/Library/LibraryExperienceViews.swift`: 3× `.font(.footnote)` at L28, L48, L71
- `44OS/Features/Library/LibraryItemDetailView.swift`: 1× `.font(.title2.weight(.bold))` at L630; 2× `.font(.subheadline)` at L645, L904; 2× `.font(.body.weight(.bold))` at L666, L674; 1× `.font(.body)` at L870; 2× `.font(.footnote)` at L897, L909; 1× `.font(.subheadline.weight(.semibold))` at L901; 2× `.font(.headline)` at L917, L976; 2× `.font(.caption)` at L919, L977; 1× `.font(.caption.weight(.semibold))` at L924; 1× `.font(.title2)` at L973; 1× `.font(.footnote.bold())` at L981
- `44OS/Features/Library/LibraryView.swift`: 2× `.font(.footnote)` at L370, L554; 1× `.font(.system(size: 32, weight: .semibold))` at L537; 1× `.font(.subheadline.weight(.semibold))` at L549; 1× `.font(.system(size: 20, weight: .semibold))` at L591; 1× `.font(.body.weight(.semibold))` at L602; 1× `.font(.subheadline)` at L606
- `44OS/Features/Library/PlaylistDetailView.swift`: 1× `.font(.system(size: 56, weight: .semibold))` at L176; 2× `.font(.title2.weight(.bold))` at L194, L202; 2× `.font(.subheadline)` at L209, L278; 1× `.font(.body.weight(.semibold))` at L274; 2× `.font(.footnote)` at L284, L298; 1× `.font(.subheadline.weight(.semibold))` at L329
- `44OS/Features/Messages/MessageView.swift`: 2× `.font(.footnote)` at L115, L407; 6× `.font(.caption)` at L139, L416, L453, L482, L486, L756; 2× `.font(.subheadline.weight(.semibold))` at L180, L441; 1× `.font(.caption.weight(.semibold))` at L251; 1× `.font(.body.bold())` at L265; 3× `.font(.subheadline)` at L268, L283, L716; 1× `.font(.body.weight(conversation.isUnread ? .bold : .semibold))` at L279; 2× `.font(.caption2)` at L504, L582; 2× `.font(.body.weight(.bold))` at L542, L787; 1× `.font(.body)` at L588
- `44OS/Features/Notifications/NotificationView.swift`: 1× `.font(.subheadline.weight(.semibold))` at L259; 1× `.font(.body.weight(.semibold))` at L433; 1× `.font(.subheadline)` at L444; 1× `.font(.caption.weight(.semibold))` at L502
- `44OS/Features/Profile/AccountProfileEditView.swift`: 1× `.font(.system(size: StudioForm.headingSize, weight: .bold))` at L123; 2× `.font(.subheadline)` at L126, L219; 1× `.font(.footnote.weight(.semibold))` at L137; 1× `.font(.caption)` at L172; 1× `.font(.system(size: 42, weight: .bold))` at L274
- `44OS/Features/Profile/ProfileAvatarCropView.swift`: 1× `.font(.footnote)` at L46
- `44OS/Features/Profile/PublicProfileView.swift`: 1× `.font(.title.bold())` at L508; 1× `.font(.subheadline.weight(.semibold))` at L788; 1× `.font(.footnote)` at L790
- `44OS/Features/Radio/RadioView.swift`: 1× `.font(.subheadline.weight(.bold))` at L165; 2× `.font(.title3.weight(.semibold))` at L182, L190; 2× `.font(.title3.weight(.medium))` at L209, L217; 1× `.font(.footnote)` at L230; 1× `.font(.title2.weight(.semibold))` at L251; 1× `.font(.largeTitle.weight(.light))` at L384
- `44OS/Features/Search/SearchView.swift`: 2× `.font(.title3)` at L307, L484; 3× `.font(.headline)` at L311, L465, L489; 4× `.font(.subheadline)` at L312, L441, L466, L493; 2× `.font(.caption.bold())` at L315, L469
- `44OS/Features/Studio/CreatorStudioView.swift`: 4× `.font(.system(size: 22, weight: .bold))` at L303, L326, L363, L448; 2× `.font(.title3.weight(.semibold))` at L533, L571; 1× `.font(.largeTitle.weight(.semibold))` at L586; 7× `.font(.subheadline.weight(.semibold))` at L593, L1294, L1616, L1621, L1692, L1697, L1702; 10× `.font(.footnote)` at L597, L680, L715, L1114, L1149, L1312, L1326, L1487, L2625, L2760; 1× `.font(.footnote.weight(.medium))` at L602; 5× `.font(.caption)` at L689, L984, L1123, L1299, L1844; 4× `.font(.body.weight(.semibold))` at L733, L907, L1297, L1815; 5× `.font(.subheadline)` at L741, L911, L1370, L1493, L1817; 2× `.font(.title3)` at L903, L1811; 3× `.font(.caption.weight(.semibold))` at L1019, L1363, L1626; 2× `.font(.largeTitle)` at L2580, L2676; 2× `.font(.largeTitle.bold())` at L2590, L2686; 1× `.font(.title2.bold())` at L2756
- `44OS/Features/Studio/StudioArtworkPicker.swift`: 3× `.font(.subheadline)` at L100, L108, L118; 2× `.font(.system(size: 34, weight: .medium))` at L104, L114; 2× `.font(.title3.weight(.bold))` at L106, L116
- `44OS/Features/Studio/StudioEventEditorView.swift`: 1× `.font(.subheadline)` at L104; 1× `.font(.subheadline.weight(.semibold))` at L292
- `44OS/Features/Studio/StudioFilePicker.swift`: 1× `.font(.subheadline.weight(.semibold))` at L42; 2× `.font(.footnote)` at L90, L94
- `44OS/Features/Studio/StudioFormComponents.swift`: 1× `.font(.system(size: StudioForm.headingSize, weight: .bold))` at L96; 2× `.font(.subheadline)` at L103, L353; 2× `.font(.footnote)` at L128, L391; 2× `.font(.caption.weight(.semibold))` at L244, L301; 1× `.font(.title3)` at L348; 1× `.font(.system(size: StudioForm.labelSize, weight: .semibold))` at L386
- `44OS/Features/Studio/StudioLiveItemEditorView.swift`: 6× `.font(.footnote)` at L1160, L1190, L1391, L1806, L1856, L1871; 8× `.font(.subheadline.weight(.semibold))` at L1236, L1382, L1611, L1621, L1683, L1700, L1804, L1841; 2× `.font(.footnote.weight(.semibold))` at L1446, L1521; 1× `.font(.subheadline)` at L1587; 1× `.font(.body)` at L1741; 1× `.font(.caption)` at L1743; 1× `.font(.title3)` at L1783
- `44OS/Features/Studio/StudioSupportingViews.swift`: 4× `.font(.headline)` at L15, L35, L108, L128; 1× `.font(.title2)` at L29; 6× `.font(.subheadline)` at L36, L129, L218, L267, L362, L633; 1× `.font(.caption.weight(.semibold))` at L37; 1× `.font(.footnote.bold())` at L40; 1× `.font(.caption.weight(.bold))` at L123; 4× `.font(.caption)` at L126, L302, L412, L617; 3× `.font(.body)` at L196, L259, L354; 2× `.font(.subheadline.monospacedDigit())` at L212, L223; 5× `.font(.body.weight(.semibold))` at L216, L296, L308, L407, L417; 3× `.font(.title2.bold())` at L272, L370, L616; 2× `.font(.footnote)` at L298, L409
- `44OS/Features/Studio/StudioTagField.swift`: 3× `.font(.subheadline)` at L31, L50, L57; 1× `.font(.caption2.weight(.semibold))` at L34
- `44OS/Features/Studio/StudioVideoEditorView.swift`: 3× `.font(.subheadline)` at L74, L172, L179; 2× `.font(.subheadline.weight(.semibold))` at L197, L218
- `44OS/Features/Studio/StudioVideoLibrarySheets.swift`: 2× `.font(.footnote)` at L120, L148
- `44OS/Features/Utilities/MemberUtilityViews.swift`: 1× `.font(.subheadline)` at L83; 1× `.font(.body.weight(.semibold))` at L102; 1× `.font(.footnote)` at L105; 1× `.font(.footnote.bold())` at L111; 1× `.font(.largeTitle.bold())` at L142; 1× `.font(.title3)` at L145; 1× `.font(.title3.bold())` at L151
- `44OS/Playback/PlaybackPresentationView.swift`: 1× `.font(.subheadline.weight(.semibold))` at L64; 2× `.font(.caption)` at L67, L410; 1× `.font(.caption2)` at L123; 2× `.font(.title2.bold())` at L188, L289; 1× `.font(.headline)` at L192; 1× `.font(.subheadline)` at L196; 1× `.font(.footnote)` at L207; 2× `.font(.body.weight(.semibold))` at L257, L313; 2× `.font(.title2)` at L270, L302; 1× `.font(.caption.monospacedDigit())` at L368; 1× `.font(.system(size: 34, weight: .semibold))` at L473

##### Web stylesheet typography-rule index

The following selector-level inventory expands the compact role summary above. It records every stylesheet rule with an explicit font declaration, plus its line-height, tracking, text treatment, color, and local text spacing declarations where present. Nested media conditions are shown so breakpoint overrides remain distinguishable. Rules without a font-related declaration are outside this index even if they only set layout spacing.

<details>
<summary>Expand the full selector inventory (804 rules)</summary>

- `src/app/globals.css:44` — `.team-hub-card`: padding: 28px; color: #fff; text-decoration: none.
- `src/app/globals.css:55` — `.team-hub-card > span`: color: #60a5fa; font-size: 12px; font-weight: 750; letter-spacing: .08em; text-transform: uppercase.
- `src/app/globals.css:56` — `.team-hub-card h2`: margin: 18px 0 10px; font-size: 28px.
- `src/app/globals.css:57` — `.team-hub-card p`: margin: 0; color: rgba(255,255,255,.62); line-height: 1.55.
- `src/app/globals.css:58` — `.team-hub-card strong`: margin-top: auto; padding-top: 26px; font-size: 14px.
- `src/app/globals.css:70` — `.team-filter-bar label > span`: color: rgba(255,255,255,.62); font-size: 13px; font-weight: 650.
- `src/app/globals.css:73` — `.team-creator-card`: gap: 18px; padding: 20px; color: #fff; text-decoration: none.
- `src/app/globals.css:85` — `.team-directory-avatar`: font-size: 28px; font-weight: 700.
- `src/app/globals.css:86` — `.team-creator-card h2`: margin: 2px 0 5px; font-size: 20px.
- `src/app/globals.css:87` — `.team-creator-card p`: margin: 0 0 10px; color: rgba(255,255,255,.56); font-size: 14px.
- `src/app/globals.css:88` — `.team-creator-card small`: margin: 0 0 12px; color: rgba(255,255,255,.7); line-height: 1.45.
- `src/app/globals.css:89` — `.team-creator-card strong`: color: #60a5fa; font-size: 12px.
- `src/app/globals.css:92` — `.team-release-card`: color: #fff; text-decoration: none.
- `src/app/globals.css:96` — `.team-release-art-empty`: color: rgba(255,255,255,.35); font-size: 32px; font-weight: 800.
- `src/app/globals.css:99` — `.team-release-card h2`: margin: 13px 3px 3px; font-size: 16px; white-space: nowrap.
- `src/app/globals.css:100` — `.team-release-card p`: margin: 0 3px 5px; color: rgba(255,255,255,.58); font-size: 14px; white-space: nowrap.
- `src/app/globals.css:101` — `.team-release-card small`: margin: 0 3px; color: rgba(255,255,255,.42); font-size: 12px.
- `src/app/globals.css:103` — `.team-brand-surface`: margin: 24px 0 80px; color: var(--brand-ink); font-family: 'Inter Variable', Inter, ui-sans-serif, system-ui, sans-serif.
- `src/app/globals.css:125` — `.team-brand-download`: padding: 0 19px; color: #fff; font: inherit; font-size: 14px; font-weight: 680.
- `src/app/globals.css:140` — `.team-brand-kit-message`: margin: 0; padding: 12px 32px; font-size: 13px.
- `src/app/globals.css:143` — `.team-brand-document h1`: margin: 0 0 18px; font-size: clamp(48px,7vw,82px); font-weight: 730; letter-spacing: -.045em; line-height: .98.
- `src/app/globals.css:144` — `.team-brand-document h1 + p`: margin-bottom: 48px; padding-bottom: 30px; color: rgba(26,26,26,.52); font-size: 14px.
- `src/app/globals.css:145` — `.team-brand-document h2`: margin: 90px 0 22px; padding-top: 10px; font-size: clamp(32px,4vw,48px); font-weight: 700; letter-spacing: -.035em; line-height: 1.03.
- `src/app/globals.css:146` — `.team-brand-document h3`: margin: 42px 0 14px; font-size: 22px; letter-spacing: -.02em.
- `src/app/globals.css:147` — `.team-brand-document p, .team-brand-document li`: font-size: 17px; line-height: 1.65.
- `src/app/globals.css:152` — `.team-brand-document code`: padding: .12em .35em; font-family: ui-monospace,SFMono-Regular,Menlo,monospace; font-size: .9em.
- `src/app/globals.css:158` — `.team-brand-logo-card figcaption`: gap: 16px; padding: 16px 18px 18px; font-size: 13px.
- `src/app/globals.css:159` — `.team-brand-logo-card figcaption span`: text-align: right.
- `src/app/globals.css:160` — `.team-brand-dev-reference`: margin: 8px 0 42px; color: #f4f3ee; font-family: system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif.
- `src/app/globals.css:172` — `.team-brand-dev-reference > header span`: font-size: 13px; font-weight: 760.
- `src/app/globals.css:173` — `.team-brand-dev-reference > header strong`: color: rgba(255,255,255,.48); font-size: 11px; font-weight: 600.
- `src/app/globals.css:175` — `.team-brand-dev-reference .team-brand-dev-section h3`: margin: 0 0 18px; color: #f4f3ee; font-size: 13px; font-weight: 650; letter-spacing: 0.
- `src/app/globals.css:176` — `.team-brand-dev-reference code`: padding: 0; color: rgba(255,255,255,.46); font: 400 10px/13px ui-monospace,SFMono-Regular,Menlo,monospace.
- `src/app/globals.css:180` — `.team-brand-dev-accents strong`: font-size: 12px.
- `src/app/globals.css:185` — `.team-brand-dev-material strong`: font-size: 13px.
- `src/app/globals.css:186` — `.team-brand-dev-material small`: color: rgba(255,255,255,.48); font-size: 10px; line-height: 13px.
- `src/app/globals.css:195` — `.team-brand-dev-radii span`: color: rgba(255,255,255,.72); font-size: 10px.
- `src/app/globals.css:200` — `.team-brand-dev-elevation strong`: font-size: 12px.
- `src/app/globals.css:201` — `.team-brand-dev-elevation small`: color: rgba(255,255,255,.46); font-size: 10px.
- `src/app/globals.css:204` — `.team-brand-dev-type > div > span`: color: rgba(255,255,255,.46); font-size: 10px.
- `src/app/globals.css:206` — `.team-brand-dev-type-page`: font: 700 26px/32px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif.
- `src/app/globals.css:207` — `.team-brand-dev-type-section`: font: 700 22px/26px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif.
- `src/app/globals.css:208` — `.team-brand-dev-type-card`: font: 600 13px/16px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif.
- `src/app/globals.css:209` — `.team-brand-dev-type-body`: font: 400 13px/18px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif.
- `src/app/globals.css:210` — `.team-brand-dev-type-meta`: font: 400 10px/13px system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif.
- `src/app/globals.css:227` — `.team-release-card h2` (@media (max-width: 700px)): font-size: 14px.
- `src/app/globals.css:236` — `.team-brand-document h1` (@media (max-width: 700px)): font-size: 44px.
- `src/app/globals.css:238` — `.team-brand-document h2` (@media (max-width: 700px)): margin-top: 68px; font-size: 34px.
- `src/app/globals.css:239` — `.team-brand-document p, .team-brand-document li` (@media (max-width: 700px)): font-size: 16px.
- `src/app/globals.css:259` — `.admin-stat-link`: color: inherit; text-decoration: none.
- `src/app/globals.css:264` — `.admin-stat-label`: color: var(--os-color-ink-secondary); font-size: 12px; font-weight: 650.
- `src/app/globals.css:265` — `.admin-stat-card strong`: margin-top: 12px; color: var(--os-color-ink); font-size: 28px; letter-spacing: -.03em.
- `src/app/globals.css:266` — `.admin-stat-detail`: margin-top: 3px; color: var(--os-color-ink-secondary); font-size: 12px.
- `src/app/globals.css:268` — `.admin-hub-row`: text-decoration: none.
- `src/app/globals.css:269` — `.admin-hub-row-meta`: gap: 13px; color: var(--os-color-ink-secondary); font-size: 13px.
- `src/app/globals.css:270` — `.admin-hub-row-meta span`: color: var(--os-color-accent); font-size: 22px.
- `src/app/globals.css:275` — `.admin-system-status-row strong`: color: var(--os-color-ink); font-size: 13px.
- `src/app/globals.css:276` — `.admin-system-status-row small`: color: var(--os-color-ink-secondary); font-size: 11px.
- `src/app/globals.css:282` — `.admin-user-request-pill`: padding: 3px 10px; color: var(--os-color-ink-secondary); font-size: 11px; font-weight: 600; line-height: 1.
- `src/app/globals.css:294` — `.admin-filter-bar label > span`: color: var(--os-color-ink-secondary); font-size: 11px; font-weight: 650.
- `src/app/globals.css:297` — `.admin-record-heading`: color: var(--os-color-ink-secondary); font-size: 10px; font-weight: 700; letter-spacing: .05em; text-transform: uppercase.
- `src/app/globals.css:298` — `.admin-record-row`: color: var(--os-color-ink-secondary); font-size: 12px; text-decoration: none.
- `src/app/globals.css:306` — `.admin-releases-load-more`: padding: 8px 0; color: var(--os-color-ink-secondary); font-size: 12px; text-align: center.
- `src/app/globals.css:307` — `.admin-release-artwork-empty`: color: var(--os-color-ink-secondary); font-size: 16px; font-weight: 700.
- `src/app/globals.css:312` — `.admin-user-copy strong`: color: var(--os-color-ink); font-size: 15px; font-weight: 650.
- `src/app/globals.css:313` — `.admin-user-copy small`: color: var(--os-color-ink-secondary); font-size: 13px.
- `src/app/globals.css:314` — `.admin-user-chevron`: color: var(--os-color-accent); font-size: 24px; line-height: 1; text-align: right.
- `src/app/globals.css:316` — `.admin-person-cell strong, .admin-content-cell strong`: color: var(--os-color-ink); font-size: 13px; white-space: nowrap.
- `src/app/globals.css:317` — `.admin-person-cell small, .admin-content-cell small, .admin-row-secondary small`: color: var(--os-color-ink-secondary); font-size: 11px; white-space: nowrap.
- `src/app/globals.css:319` — `.admin-avatar-empty`: color: var(--os-color-accent); font-size: 15px; font-weight: 700.
- `src/app/globals.css:324` — `.admin-row-count > span`: color: var(--os-color-accent); font-size: 21px.
- `src/app/globals.css:325` — `.admin-row-count > .admin-row-missing-date`: color: var(--os-color-ink-secondary); font-size: 11px.
- `src/app/globals.css:326` — `.admin-record-status`: padding: 5px 8px; color: var(--os-color-ink-secondary); font-size: 10px; font-weight: 700; line-height: 1; text-transform: capitalize; white-space: nowrap.
- `src/app/globals.css:332` — `.admin-pager > span`: color: var(--os-color-ink-secondary); font-size: 12px.
- `src/app/globals.css:335` — `.admin-back-row a`: color: var(--os-color-ink-secondary); font-size: 12px; text-decoration: none.
- `src/app/globals.css:339` — `.admin-person-hero h2, .admin-content-hero h2`: margin: 0; color: var(--os-color-ink); font-size: 21px.
- `src/app/globals.css:340` — `.admin-person-hero p, .admin-content-hero p`: margin: 5px 0 0; color: var(--os-color-ink-secondary); font-size: 12px.
- `src/app/globals.css:342` — `.admin-detail-eyebrow`: margin-bottom: 5px; color: var(--os-color-ink-secondary); font-size: 10px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase.
- `src/app/globals.css:346` — `.admin-fact-grid dt`: color: var(--os-color-ink-secondary); font-size: 10px; font-weight: 650.
- `src/app/globals.css:347` — `.admin-fact-grid dd`: margin: 0; overflow-wrap: anywhere; color: var(--os-color-ink); font-size: 12px.
- `src/app/globals.css:350` — `.admin-detail-note`: margin: 18px 0 0; padding-top: 16px; color: var(--os-color-ink-secondary); font-size: 12px; line-height: 1.5.
- `src/app/globals.css:351` — `.admin-review-description`: margin: 0 0 18px; color: var(--os-color-ink-secondary); font-size: 13px; line-height: 1.6.
- `src/app/globals.css:355` — `.admin-health-row strong`: color: var(--os-color-ink); font-size: 12px; text-transform: capitalize.
- `src/app/globals.css:356` — `.admin-health-row span`: color: var(--os-color-ink-secondary); font-size: 12px; text-align: right.
- `src/app/globals.css:358` — `.admin-history-row strong`: color: var(--os-color-ink); font-size: 12px; text-transform: capitalize.
- `src/app/globals.css:359` — `.admin-history-row p`: margin: 0; color: var(--os-color-ink-secondary); font-size: 12px; line-height: 1.45.
- `src/app/globals.css:360` — `.admin-history-row > span, .admin-history-row > time`: gap: 3px; color: var(--os-color-ink-secondary); font-size: 11px; text-align: right.
- `src/app/globals.css:361` — `.admin-history-row time`: color: var(--os-color-ink-secondary); font-size: 11px.
- `src/app/globals.css:363` — `.admin-copy-card p`: margin: 0; color: var(--os-color-ink-secondary); font-size: 13px; line-height: 1.65; white-space: pre-wrap.
- `src/app/globals.css:364` — `.admin-copy-card p strong`: margin-bottom: 5px; color: var(--os-color-ink); font-size: 11px.
- `src/app/globals.css:377` — `.admin-person-detail-page .admin-person-detail-facts dt`: color: var(--os-color-ink); font-size: 16px; font-weight: 600; line-height: 20px.
- `src/app/globals.css:378` — `.admin-person-detail-page .admin-person-detail-facts dd`: overflow-wrap: anywhere; color: var(--os-color-ink-secondary); font-size: 16px; line-height: 20px.
- `src/app/globals.css:381` — `.admin-content-detail-page .admin-content-detail-hero`: gap: 18px; padding: 0; text-align: center.
- `src/app/globals.css:386` — `.admin-content-detail-page .admin-content-detail-hero .view-album-title`: margin: 0; font-size: 34px; line-height: 1.08; text-align: center; white-space: normal.
- `src/app/globals.css:388` — `.admin-content-detail-page .admin-content-detail-hero .admin-content-detail-creator`: margin: 0; color: var(--os-color-ink); font-size: 22px; line-height: 28px; font-weight: 500.
- `src/app/globals.css:394` — `.admin-content-metadata-row dt`: color: var(--os-color-ink); font-size: 16px; font-weight: 600; line-height: 20px.
- `src/app/globals.css:395` — `.admin-content-metadata-row dd`: gap: 12px; margin: 0; color: var(--os-color-ink-secondary); font-size: 16px; line-height: 20px.
- `src/app/globals.css:397` — `.admin-content-metadata-row dd small`: color: var(--os-color-ink-secondary); font-size: 12px; line-height: 16px; text-align: right.
- `src/app/globals.css:400` — `.admin-content-metadata-rows-tracks .admin-content-metadata-row dt`: color: var(--os-color-ink-secondary); font-size: 15px; font-weight: 500.
- `src/app/globals.css:401` — `.admin-content-metadata-rows-tracks .admin-content-metadata-row dd`: color: var(--os-color-ink); font-size: 16px; font-weight: 600.
- `src/app/globals.css:404` — `.admin-release-artwork-empty`: font-size: 13px; font-weight: 700.
- `src/app/globals.css:408` — `.admin-detail-group h3`: margin: 0 0 8px; color: var(--os-color-ink); font-size: 14px.
- `src/app/globals.css:409` — `.admin-detail-group > p`: color: var(--os-color-ink-secondary); font-size: 12px.
- `src/app/globals.css:412` — `.admin-detail-group-row strong`: color: var(--os-color-ink); font-size: 12px.
- `src/app/globals.css:413` — `.admin-detail-group-row span`: color: var(--os-color-ink-secondary); font-size: 11px; text-align: right.
- `src/app/globals.css:415` — `.admin-detail-group-row > div span`: text-align: left.
- `src/app/globals.css:421` — `.admin-log-entry header strong`: color: var(--os-color-ink); font-size: 13px.
- `src/app/globals.css:422` — `.admin-log-entry time, .admin-log-entry footer`: color: var(--os-color-ink-secondary); font-size: 10px.
- `src/app/globals.css:423` — `.admin-log-entry code`: margin-top: 12px; color: var(--os-color-accent); font-size: 12px; overflow-wrap: anywhere.
- `src/app/globals.css:424` — `.admin-log-entry p`: margin: 10px 0; color: var(--os-color-ink-secondary); font-size: 12px; line-height: 1.5.
- `src/app/globals.css:426` — `.admin-log-entry footer button`: color: var(--os-color-accent); font: inherit.
- `src/app/globals.css:431` — `.admin-dialog h2`: margin: 0; color: var(--os-color-ink); font-size: 20px.
- `src/app/globals.css:432` — `.admin-dialog > p`: margin: 8px 0 20px; color: var(--os-color-ink-secondary); font-size: 13px; line-height: 1.55.
- `src/app/globals.css:434` — `.admin-dialog-field span`: color: var(--os-color-ink-secondary); font-size: 11px; font-weight: 650.
- `src/app/globals.css:435` — `.admin-dialog-field textarea, .admin-dialog-field input`: padding: 11px 12px; color: var(--os-color-ink); font: inherit.
- `src/app/globals.css:466` — `.admin-stat-card strong` (@media (max-width: 520px)): margin-top: 9px; font-size: 23px.
- `src/app/globals.css:476` — `.admin-health-row span, .admin-history-row > span, .admin-history-row > time` (@media (max-width: 520px)): text-align: left.
- `src/app/globals.css:510` — `.interactive-launch-close`: color: #f4f3ee; font-size: 27px; line-height: 1; text-decoration: none.
- `src/app/globals.css:534` — `.interactive-launch-state, .interactive-launch-overlay`: gap: var(--os-space-4); padding: var(--os-space-7); text-align: center.
- `src/app/globals.css:556` — `.interactive-launch-state h1`: margin: 0; font-size: clamp(1.75rem, 4vw, 3.25rem); line-height: 1.05.
- `src/app/globals.css:557` — `.interactive-launch-state ul`: margin: 0; padding-left: 1.25rem; text-align: left.
- `src/app/globals.css:592` — `.beat-tier-row small`: color: var(--os-color-ink-secondary); font-weight: 500.
- `src/app/globals.css:611` — `.beat-license-copy > strong`: color: var(--os-color-ink); font-size: 16px; line-height: 21px.
- `src/app/globals.css:612` — `.beat-license-copy > span`: color: var(--os-color-ink-secondary); font-size: 14px; line-height: 20px.
- `src/app/globals.css:614` — `.beat-license-price`: color: var(--os-color-ink); font-size: 18px; line-height: 24px; text-align: right.
- `src/app/globals.css:626` — `.information-dialog-header h2`: margin: 0; overflow-wrap: anywhere; color: var(--os-color-ink); font-size: 21px; line-height: 27px.
- `src/app/globals.css:627` — `.information-dialog-close`: padding: 0; color: var(--os-color-ink); font: 300 25px/1 var(--os-font-app).
- `src/app/globals.css:629` — `.information-dialog-body`: gap: 16px; padding: 20px; color: var(--os-color-ink-secondary); font-size: 15px; line-height: 22px.
- `src/app/globals.css:638` — `.beat-license-price` (@media (max-width: 700px)): text-align: left.
- `src/app/globals.css:645` — `input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), select, textarea, [contenteditable="true"]` (@media (max-width: 768px)): font-size: 16px !important.
- `src/app/globals.css:663` — `.legal-document p`: line-height: 1.75; color: var(--os-color-ink-secondary).
- `src/app/globals.css:683` — `.analytics-consent-copy p, .analytics-preferences-status`: margin: 0; color: var(--os-color-ink-secondary); font-size: 13px; line-height: 1.5.
- `src/app/globals.css:684` — `.analytics-consent-copy a`: color: var(--os-color-accent); font-size: 12px.
- `src/app/globals.css:697` — `.legal-links a, .login-status a`: color: inherit; text-decoration: underline.
- `src/app/globals.css:763` — `a, a:link, a:visited, a:active`: text-decoration: none; color: inherit.
- `src/app/globals.css:770` — `a:hover` (@media (hover: hover) and (pointer: fine)): text-decoration: none; color: inherit.
- `src/app/globals.css:890` — `.sidebar-logo`: text-decoration: none.
- `src/app/globals.css:897` — `.sidebar-clock`: font-family: var(--os-font-app); font-size: 15px; font-weight: 700; letter-spacing: 0; color: var(--os-color-ink); line-height: 1.
- `src/app/globals.css:929` — `.sidebar-item`: gap: 14px; text-align: left; padding: 10px 14px; color: var(--os-color-ink-secondary); text-decoration: none; font-size: 16px; font-weight: 540; letter-spacing: 0; text-transform: none.
- `src/app/globals.css:965` — `.sidebar-item-active`: color: var(--os-color-ink); font-weight: 620.
- `src/app/globals.css:1049` — `.sidebar-item-label`: line-height: 1.1.
- `src/app/globals.css:1159` — `.sidebar-section-label`: padding: 10px 14px 5px; color: var(--os-color-ink-muted); font-family: var(--os-font-app); font-size: 11px; font-weight: 740; letter-spacing: 0.08em; line-height: 1; text-transform: uppercase.
- `src/app/globals.css:1237` — `.music-player-open-target`: padding: 0; color: inherit; font: inherit; text-align: left.
- `src/app/globals.css:1280` — `.music-player-title, .music-player-subtitle, .music-player-sheet-copy a`: text-decoration: none.
- `src/app/globals.css:1300` — `.music-player-title, .music-player-subtitle`: white-space: nowrap; letter-spacing: 0.
- `src/app/globals.css:1309` — `.music-player-title`: color: var(--os-color-ink); font-size: 14px; font-weight: 720.
- `src/app/globals.css:1315` — `.music-player-subtitle`: color: var(--os-color-ink-secondary); font-size: 12px; font-weight: 560.
- `src/app/globals.css:1336` — `.music-player-button`: color: var(--os-color-ink-secondary); font-family: var(--os-font-app); font-size: 12px; font-weight: 680; letter-spacing: 0; padding: 0 12px.
- `src/app/globals.css:1384` — `.music-player-progress`: gap: 9px; color: var(--os-color-ink-muted); font-size: 11px; font-weight: 650; letter-spacing: 0.
- `src/app/globals.css:1649` — `.music-player-sheet-copy`: gap: 4px; text-align: center.
- `src/app/globals.css:1656` — `.music-player-sheet-copy h2, .music-player-sheet-copy p`: margin: 0; white-space: nowrap; letter-spacing: 0.
- `src/app/globals.css:1666` — `.music-player-sheet-copy h2`: font-size: 24px; line-height: 1.08; font-weight: 780.
- `src/app/globals.css:1672` — `.music-player-sheet-copy p`: color: var(--os-color-ink-secondary); font-size: 15px; font-weight: 560.
- `src/app/globals.css:1683` — `.music-player-sheet-times`: color: var(--os-color-ink-muted); font-size: 12px; font-weight: 650.
- `src/app/globals.css:1759` — `.music-player-queue-head`: gap: 12px; color: var(--os-color-ink-muted); font-size: 12px; font-weight: 720.
- `src/app/globals.css:1769` — `.music-player-queue-head span:first-child`: color: var(--os-color-ink); font-size: 14px; font-weight: 780.
- `src/app/globals.css:1795` — `.music-player-queue-play`: gap: 10px; color: inherit; font: inherit; text-align: left; padding: 7px 8px.
- `src/app/globals.css:1833` — `.music-player-queue-copy span:first-child`: color: var(--os-color-ink); font-size: 13px; font-weight: 720.
- `src/app/globals.css:1839` — `.music-player-queue-copy span:last-child`: color: var(--os-color-ink-muted); font-size: 12px; font-weight: 560.
- `src/app/globals.css:2078` — `.hub-section-title`: font-family: var(--os-font-app); font-size: var(--os-type-panel-title-size); line-height: var(--os-type-panel-title-line); font-weight: var(--os-type-panel-title-weight); color: var(--os-color-ink).
- `src/app/globals.css:2145` — `.achievement-toast-icon`: color: var(--os-color-ink); font-size: 12px; font-weight: 850; letter-spacing: 0.
- `src/app/globals.css:2163` — `.achievement-toast-eyebrow`: margin-bottom: 3px; font-size: 10px; font-weight: 850; letter-spacing: 0.13em; text-transform: uppercase; color: var(--os-color-accent).
- `src/app/globals.css:2172` — `.achievement-toast-copy strong`: color: var(--os-color-ink); font-size: 15px; line-height: 1.15; font-weight: 780.
- `src/app/globals.css:2180` — `.achievement-toast-copy p`: margin-top: 4px; color: var(--os-color-ink-secondary); font-size: 12px; line-height: 1.4.
- `src/app/globals.css:2216` — `.os-type-display, .os-type-page-title, .os-type-panel-title, .os-type-card-title, .os-type-body, .os-type-body-small, .os-type-meta, .os-type-eyebrow, .os-type-pill`: font-family: var(--os-font-app).
- `src/app/globals.css:2228` — `.os-type-display`: font-size: var(--os-type-display-size); line-height: var(--os-type-display-line); font-weight: var(--os-type-display-weight); letter-spacing: var(--os-type-display-track).
- `src/app/globals.css:2235` — `.os-type-page-title`: font-size: var(--os-type-page-title-size); line-height: var(--os-type-page-title-line); font-weight: var(--os-type-page-title-weight); letter-spacing: var(--os-type-page-title-track).
- `src/app/globals.css:2242` — `.os-type-panel-title`: font-size: var(--os-type-panel-title-size); line-height: var(--os-type-panel-title-line); font-weight: var(--os-type-panel-title-weight); letter-spacing: var(--os-type-panel-title-track).
- `src/app/globals.css:2249` — `.os-type-card-title`: font-size: var(--os-type-card-title-size); line-height: var(--os-type-card-title-line); font-weight: var(--os-type-card-title-weight); letter-spacing: var(--os-type-card-title-track).
- `src/app/globals.css:2256` — `.os-type-field-title`: font-size: var(--os-type-field-title-size); line-height: var(--os-type-field-title-line); font-weight: var(--os-type-field-title-weight); letter-spacing: var(--os-type-field-title-track); color: var(--os-color-ink).
- `src/app/globals.css:2264` — `.os-type-body`: font-size: var(--os-type-body-size); line-height: var(--os-type-body-line); font-weight: var(--os-type-body-weight); letter-spacing: var(--os-type-body-track).
- `src/app/globals.css:2271` — `.os-type-body-small`: font-size: var(--os-type-body-small-size); line-height: var(--os-type-body-small-line); font-weight: var(--os-type-body-small-weight); letter-spacing: var(--os-type-body-small-track).
- `src/app/globals.css:2278` — `.os-type-meta`: font-size: var(--os-type-meta-size); line-height: var(--os-type-meta-line); font-weight: var(--os-type-meta-weight); letter-spacing: var(--os-type-meta-track).
- `src/app/globals.css:2285` — `.os-type-eyebrow`: font-size: var(--os-type-eyebrow-size); line-height: var(--os-type-eyebrow-line); font-weight: var(--os-type-eyebrow-weight); letter-spacing: var(--os-type-eyebrow-track); text-transform: uppercase.
- `src/app/globals.css:2293` — `.os-type-pill`: font-size: var(--os-type-pill-size); line-height: var(--os-type-pill-line); font-weight: var(--os-type-pill-weight); letter-spacing: var(--os-type-pill-track); text-transform: uppercase.
- `src/app/globals.css:2492` — `.os-input-field`: padding: 0 var(--os-space-4); color: var(--os-input-text); font-family: var(--os-font-app).
- `src/app/globals.css:2557` — `.os-input-textarea`: padding: var(--os-space-4); color: var(--os-input-text); font-family: var(--os-font-app).
- `src/app/globals.css:2611` — `.os-button`: padding: 0 var(--os-button-pad-x); gap: var(--os-space-2); font-family: var(--os-font-app); font-size: var(--os-type-button-size); line-height: var(--os-type-button-line); font-weight: var(--os-type-button-weight); letter-spacing: var(--os-type-button-track); text-decoration: none; white-space: nowrap.
- `src/app/globals.css:2776` — `.os-pill`: padding: 0 var(--os-pill-pad-x); gap: var(--os-space-2); color: var(--os-pill-text); font-family: var(--os-font-app); font-size: var(--os-type-pill-size); line-height: var(--os-type-pill-line); font-weight: var(--os-type-pill-weight); letter-spacing: var(--os-type-pill-track); text-transform: uppercase; white-space: nowrap.
- `src/app/globals.css:2897` — `.product-tile`: text-decoration: none; color: inherit.
- `src/app/globals.css:2941` — `.product-tile-title`: font-size: 15px; font-weight: 620; color: var(--os-color-ink); line-height: 1.25.
- `src/app/globals.css:2952` — `.product-tile-subtitle`: font-size: 13px; font-weight: 520; color: var(--os-color-ink-secondary); line-height: 1.3; white-space: nowrap.
- `src/app/globals.css:2975` — `.app-empty-text`: padding: 48px 0; color: var(--os-color-ink-secondary); font-size: 15px; font-weight: 520; line-height: 1.5; text-align: center; margin: 0 auto.
- `src/app/globals.css:2990` — `.view-section-title`: font-family: var(--os-font-app); font-size: var(--os-type-panel-title-size); line-height: var(--os-type-panel-title-line); font-weight: var(--os-type-panel-title-weight); color: var(--os-color-ink); margin: 0 0 var(--os-space-7).
- `src/app/globals.css:3033` — `.view-track-number`: font-family: var(--os-font-app); font-size: 12px; font-weight: 680; color: var(--os-color-ink).
- `src/app/globals.css:3044` — `.view-track-play`: color: var(--os-color-ink-secondary); font-size: 11px.
- `src/app/globals.css:3184` — `.view-track-title`: font-size: 14px; font-weight: 650; color: var(--os-color-ink); white-space: nowrap.
- `src/app/globals.css:3197` — `.view-track-duration`: font-family: var(--os-font-app); font-size: 12px; font-weight: 620.
- `src/app/globals.css:3205` — `.library-empty-text`: color: var(--os-color-ink-muted); font-size: 15px; font-weight: 520; line-height: 1.5.
- `src/app/globals.css:3222` — `.library-achievement-icon`: color: var(--os-color-ink); font-size: 11px; font-weight: 760.
- `src/app/globals.css:3343` — `.os-topbar-tab`: padding: 0 18px; color: color-mix(in srgb, var(--os-color-ink) 74%, var(--os-color-ink-secondary)); font-family: var(--os-font-app); font-size: 14px; font-weight: 680; letter-spacing: 0; text-decoration: none; white-space: nowrap.
- `src/app/globals.css:3372` — `.os-topbar-tab-active`: color: var(--os-color-ink); font-weight: 760.
- `src/app/globals.css:3418` — `.os-topbar-back`: padding: 0; color: var(--os-color-ink); font-family: var(--os-font-app); font-size: 14px; font-weight: 680; text-decoration: none; gap: 6px.
- `src/app/globals.css:3447` — `.os-topbar-icon-button`: color: var(--os-color-ink); text-decoration: none.
- `src/app/globals.css:3512` — `.os-topbar-search-input`: font: inherit; font-size: 14px; color: var(--os-color-ink); padding: 0.
- `src/app/globals.css:3529` — `.os-topbar-search-clear`: color: var(--os-color-ink-muted); font-size: 15px; line-height: 1.
- `src/app/globals.css:3573` — `.page-search-control input`: padding: 0; color: var(--os-color-ink); font: inherit; font-size: 14px.
- `src/app/globals.css:3667` — `.store-filter-label`: color: var(--os-color-ink-muted); font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase.
- `src/app/globals.css:3681` — `.page-filter-option`: padding: 7px 10px; color: var(--os-color-ink-secondary); font: inherit; font-size: 14px; text-align: left.
- `src/app/globals.css:3706` — `.os-topbar-avatar`: font-size: 15px; font-weight: 700; color: var(--os-color-ink); text-decoration: none; padding: 0.
- `src/app/globals.css:3738` — `.os-topbar-notification-count`: padding: 0 5px; color: #fff; font-size: 10px; font-weight: 800; line-height: 1.
- `src/app/globals.css:3816` — `.os-topbar-cart-count`: padding: 0 7px; color: var(--os-color-canvas); font-size: 12px; font-weight: 760; line-height: 1.
- `src/app/globals.css:3851` — `.os-popover-item`: gap: 14px; padding: 11px 12px; color: var(--os-color-ink); text-decoration: none; font-size: 14px; font-weight: 650; text-align: left.
- `src/app/globals.css:3892` — `.os-copy-toast`: text-align: center.
- `src/app/globals.css:3936` — `.os-notification-item`: padding: 12px 14px; text-decoration: none; color: inherit.
- `src/app/globals.css:3951` — `.os-notification-title`: font-size: 13.5px; font-weight: 620; color: var(--os-color-ink); margin-bottom: 3px.
- `src/app/globals.css:3958` — `.os-notification-body`: font-size: 12px; font-weight: 520; color: var(--os-color-ink-secondary); line-height: 1.4.
- `src/app/globals.css:3965` — `.os-notification-empty`: padding: 32px 20px; text-align: center; color: var(--os-color-ink-muted); font-size: 13px.
- `src/app/globals.css:3979` — `.os-popover-text-button`: padding: 0; color: var(--os-color-ink-secondary); font-family: var(--os-font-app); font-size: 12px; font-weight: 700.
- `src/app/globals.css:4015` — `.os-notification-remove`: margin-top: 8px; color: var(--os-color-ink-muted); font-size: 18px; line-height: 1.
- `src/app/globals.css:4035` — `.os-popover-heading`: font-size: 15px; font-weight: 700; letter-spacing: 0; color: var(--os-color-ink).
- `src/app/globals.css:4042` — `.os-popover-footer-link`: padding: 10px 14px; text-align: center; font-size: 13px; font-weight: 620; color: var(--os-color-ink-secondary); text-decoration: none; margin-top: 4px.
- `src/app/globals.css:4078` — `.route-error-screen`: padding: 32px 24px; text-align: center.
- `src/app/globals.css:4239` — `.cart-row-price`: font-weight: 720; color: var(--os-color-ink); text-align: right.
- `src/app/globals.css:4246` — `.cart-row-remove-button`: padding: 0; color: var(--os-color-ink-secondary); font: inherit; font-size: 20px; line-height: 1.
- `src/app/globals.css:4321` — `.cart-row-item .dashboard-row-title` (@media (max-width: 780px)): font-size: 15px.
- `src/app/globals.css:4324` — `.cart-row-item .dashboard-row-subtitle` (@media (max-width: 780px)): font-size: 12px.
- `src/app/globals.css:4327` — `.cart-row-price` (@media (max-width: 780px)): font-size: 14px; text-align: right.
- `src/app/globals.css:4342` — `.cart-summary-actions .os-button` (@media (max-width: 780px)): white-space: normal; text-align: center; line-height: 1.15.
- `src/app/globals.css:4363` — `.sample-download-action`: color: var(--os-color-ink); font: inherit; text-decoration: none.
- `src/app/globals.css:4411` — `.native-reader-close`: color: inherit; font: inherit; font-size: 26px; line-height: 1; text-decoration: none.
- `src/app/globals.css:4416` — `.native-reader-page-count`: color: color-mix(in srgb, var(--reader-ink) 72%, transparent); font-size: 14px; white-space: nowrap.
- `src/app/globals.css:4436` — `.native-reader-bookmark-menu > span`: padding: 8px 6px; color: color-mix(in srgb, var(--reader-ink) 64%, transparent); font-size: 13px.
- `src/app/globals.css:4438` — `.native-reader-bookmark-row button`: text-align: left; padding: 0 10px.
- `src/app/globals.css:4439` — `.native-reader-bookmark-row button:last-child`: padding: 0; text-align: center.
- `src/app/globals.css:4440` — `.native-reader-controls button`: color: inherit; font: inherit.
- `src/app/globals.css:4448` — `.native-reader-controls button`: font-size: 22px.
- `src/app/globals.css:4449` — `.native-reader-offline`: padding: 8px 20px; color: #fff; text-align: center.
- `src/app/globals.css:4452` — `.native-reader-state`: gap: 20px; padding: 32px; text-align: center.
- `src/app/globals.css:4567` — `.checkout-summary-title`: font-weight: 720; font-size: 15px; color: var(--os-color-ink); line-height: 1.2.
- `src/app/globals.css:4593` — `.project-status-pill`: padding: 8px 16px; color: var(--os-color-ink); font-weight: 700; font-size: 13px; letter-spacing: 0.
- `src/app/globals.css:4639` — `.studio-item-row > .dashboard-row-copy`: text-align: left.
- `src/app/globals.css:4676` — `.dashboard-row-title`: font-size: 18px; font-weight: 720; line-height: 1.15.
- `src/app/globals.css:4682` — `.dashboard-row-subtitle, .dashboard-row-meta`: font-size: 13px; color: var(--os-color-ink-muted).
- `src/app/globals.css:4688` — `.dashboard-row-meta`: font-size: 14px; color: var(--os-color-ink-secondary).
- `src/app/globals.css:4702` — `.dashboard-status-pill`: padding: 7px 12px; color: var(--os-color-ink-secondary); font-size: 12px; font-weight: 700; text-transform: capitalize.
- `src/app/globals.css:4742` — `.dashboard-overview-card .dashboard-overview-card-inner, .dashboard-metric-card .dashboard-overview-card-inner`: text-align: center.
- `src/app/globals.css:4749` — `.dashboard-overview-card .os-type-page-title, .dashboard-metric-card .os-type-page-title`: line-height: 1.
- `src/app/globals.css:4754` — `.dashboard-overview-card .os-type-meta, .dashboard-metric-card .os-type-meta`: color: var(--os-color-ink-secondary); text-transform: uppercase.
- `src/app/globals.css:4785` — `.studio-create-button > span`: color: currentColor; font-size: 27px; font-weight: 360; line-height: 1.
- `src/app/globals.css:4818` — `.dashboard-empty`: color: var(--os-color-ink-secondary); font-size: 15px; font-weight: 520; line-height: 1.5; padding: 24px 26px.
- `src/app/globals.css:4854` — `.dashboard-field-label`: font-size: 12px; letter-spacing: 0.06em; text-transform: uppercase; font-weight: 640; color: var(--os-color-ink-muted).
- `src/app/globals.css:4867` — `.dashboard-price-input > .dashboard-price-prefix`: color: var(--os-color-ink-muted); font-weight: 700.
- `src/app/globals.css:5016` — `.dashboard-form-note`: color: var(--os-color-ink-secondary); font-size: 14px.
- `src/app/globals.css:5021` — `.dashboard-status`: padding: 14px 16px; font-size: 14px; font-weight: 650.
- `src/app/globals.css:5058` — `.radio-hero-copy`: text-align: center.
- `src/app/globals.css:5071` — `.radio-hero-title`: margin-left: auto; margin-right: auto; font-size: clamp(28px, 2.35vw, 34px); line-height: 1.06.
- `src/app/globals.css:5113` — `.radio-now-title-link`: color: inherit; text-decoration: none.
- `src/app/globals.css:5118` — `.radio-playlist-index`: color: var(--os-color-ink-muted); font-weight: 700; text-align: center.
- `src/app/globals.css:5157` — `.os-modal-title`: font-size: 28px; font-weight: 760; letter-spacing: 0.
- `src/app/globals.css:5163` — `.os-modal-copy`: color: var(--os-color-ink-secondary); font-size: 16px; line-height: 1.5.
- `src/app/globals.css:5290` — `.view-album-eyebrow`: gap: 11px; font-size: 12px; font-weight: 720; letter-spacing: 0.14em; text-transform: uppercase; color: rgba(255, 255, 255, 0.72).
- `src/app/globals.css:5308` — `.view-album-title`: font-size: clamp(32px, 3vw, 42px); font-weight: 780; letter-spacing: 0; line-height: 1.04; color: #fff; margin: 6px 0 4px.
- `src/app/globals.css:5330` — `.library-detail-header .view-album-title`: white-space: nowrap; font-size: 40px; line-height: 1.08; margin: 0.
- `src/app/globals.css:5364` — `.library-creator-chip`: gap: var(--os-space-3); color: rgba(255, 255, 255, 0.9); text-decoration: none; font-size: 15px; font-weight: 680.
- `src/app/globals.css:5379` — `.library-creator-avatar`: color: #fff; font-size: 12px; font-weight: 760.
- `src/app/globals.css:5420` — `.admin-content-detail-page .admin-content-detail-hero .view-album-title` (@media (max-width: 780px)): font-size: 22px; line-height: 27px; font-weight: 700.
- `src/app/globals.css:5421` — `.admin-content-detail-page .admin-content-detail-hero .admin-content-detail-creator` (@media (max-width: 780px)): font-size: 17px; line-height: 22px.
- `src/app/globals.css:5432` — `.view-album-title` (@media (max-width: 780px)): font-size: 40px.
- `src/app/globals.css:5480` — `body:is(.theme-dark, .theme-light) .os-topbar .os-topbar-tab.os-topbar-tab-section`: padding: 0 14px; color: var(--os-color-ink-secondary); font-weight: 600.
- `src/app/globals.css:5578` — `.social-profile-page .social-profile-main`: gap: 14px; margin: -34px auto 0; padding: 0 24px; text-align: center.
- `src/app/globals.css:5611` — `.social-profile-page .social-profile-name`: font-size: clamp(24px, 6vw, 34px); line-height: 1.12; letter-spacing: -0.02em; text-align: center.
- `src/app/globals.css:5621` — `.social-profile-page .social-profile-text .social-handle`: font-size: 16px; line-height: 1.3; text-align: center.
- `src/app/globals.css:5629` — `.social-profile-page .social-profile-bio`: margin: 0; line-height: 1.45.
- `src/app/globals.css:5635` — `.social-profile-page .social-profile-bio-center`: text-align: center.
- `src/app/globals.css:5639` — `.social-profile-page .social-profile-bio-left`: text-align: left.
- `src/app/globals.css:5760` — `body:is(.theme-dark, .theme-light) .store-app-page .app-header .ui44-type-page-title` (@media (max-width: 768px)): font-size: clamp(24px, 8vw, 32px); line-height: 1.1; white-space: nowrap.
- `src/app/globals.css:5787` — `.os-topbar .os-topbar-tab.os-topbar-tab-section`: padding: 0 14px; color: var(--os-color-ink-secondary); font-weight: 600.
- `src/app/globals.css:5838` — `.discover-feature`: color: #fff; text-decoration: none.
- `src/app/globals.css:5877` — `.discover-feature-eyebrow`: font-size: 11px; font-weight: 800; letter-spacing: .12em.
- `src/app/globals.css:5883` — `.discover-feature-copy > strong`: font-size: clamp(32px, 5vw, 68px); font-weight: 760; letter-spacing: -.045em; line-height: .96.
- `src/app/globals.css:5890` — `.discover-feature-copy > span:not(.discover-feature-eyebrow, .discover-feature-link)`: color: rgba(255, 255, 255, .82); font-size: clamp(14px, 1.3vw, 18px); line-height: 1.45.
- `src/app/globals.css:5897` — `.discover-feature-link`: margin-top: 6px; font-size: 13px; font-weight: 750.
- `src/app/globals.css:5930` — `.discover-creator-card`: color: var(--os-color-ink); text-decoration: none.
- `src/app/globals.css:5954` — `.discover-creator-main strong`: font-size: 15px; white-space: nowrap.
- `src/app/globals.css:5982` — `.admin-home-history-title`: color: var(--os-color-ink); font-size: 12px; line-height: 15px; font-weight: 700.
- `src/app/globals.css:5983` — `.admin-home-history-creator`: color: var(--os-color-ink-secondary); font-size: 12px; line-height: 17px.
- `src/app/globals.css:5984` — `.admin-home-history-meta`: color: var(--os-color-ink-secondary); font-size: 11px; line-height: 14px.
- `src/app/globals.css:5985` — `.admin-home-history-meta strong`: color: var(--os-color-ink-secondary); font-size: inherit; font-weight: 650.
- `src/app/globals.css:6002` — `.admin-home-preview-empty`: color: #fff; font-size: 28px; font-weight: 800.
- `src/app/globals.css:6119` — `.social-reply-drawer-row .social-avatar`: font-size: 13px.
- `src/app/globals.css:6152` — `.social-row`: padding: 20px 0 22px; color: inherit; text-decoration: none.
- `src/app/globals.css:6188` — `.social-avatar`: color: var(--os-color-ink); font-weight: 760.
- `src/app/globals.css:6208` — `.social-avatar-large`: font-size: 34px.
- `src/app/globals.css:6227` — `.social-author-name`: color: var(--os-color-ink); font-weight: 720.
- `src/app/globals.css:6232` — `.social-handle, .social-time`: color: var(--os-color-ink-muted); font-weight: 560.
- `src/app/globals.css:6243` — `.social-row-title`: margin: 0; color: var(--os-color-ink); font-size: 17px; font-weight: 720; line-height: 1.25; letter-spacing: 0.
- `src/app/globals.css:6252` — `.social-row-title-lg`: font-size: 26px; line-height: 1.15; font-weight: 760.
- `src/app/globals.css:6258` — `.social-row-body`: margin: 0; color: var(--os-color-ink-secondary); white-space: pre-wrap; line-height: 1.5; font-size: 15px.
- `src/app/globals.css:6266` — `.social-rich-link`: color: var(--os-color-ink); font-weight: 760; text-decoration: none.
- `src/app/globals.css:6285` — `.social-action`: color: inherit; font: inherit; font-weight: 620; font-size: 13px; gap: 6px.
- `src/app/globals.css:6320` — `.social-mention-option`: gap: 10px; padding: 10px 14px; text-align: left.
- `src/app/globals.css:6344` — `.social-mention-option .social-avatar`: font-size: 12px.
- `src/app/globals.css:6355` — `.social-mention-name`: color: var(--os-color-ink); font-size: 14px; font-weight: 680.
- `src/app/globals.css:6361` — `.social-mention-handle`: color: var(--os-color-ink-muted); font-size: 12px; font-weight: 620.
- `src/app/globals.css:6439` — `.profile-edit-label`: font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--os-color-ink-muted); font-weight: 620.
- `src/app/globals.css:6447` — `.profile-edit-input`: color: var(--os-color-ink); padding: 12px 14px; font: inherit; font-size: 16px.
- `src/app/globals.css:6481` — `.profile-edit-username-prefix`: padding-left: 14px; color: var(--os-color-ink-secondary); font: inherit; font-size: 16px.
- `src/app/globals.css:6489` — `.profile-edit-username-input`: padding: 12px 14px 12px 2px; color: inherit; font: inherit; font-size: 16px.
- `src/app/globals.css:6501` — `.profile-edit-textarea`: line-height: 1.5.
- `src/app/globals.css:6563` — `.item-community-composer-body`: color: var(--os-color-ink); font: inherit; font-size: 15px; line-height: 1.5; padding: 4px 2px.
- `src/app/globals.css:6618` — `.product-review-author`: gap: 9px; color: var(--os-color-ink-muted); font-size: 13px; font-weight: 640; text-decoration: none.
- `src/app/globals.css:6636` — `.product-review-avatar`: color: var(--os-color-ink-secondary); font-size: 10px; font-weight: 760.
- `src/app/globals.css:6657` — `.product-domain-meta`: gap: 10px; margin-top: 5px; color: var(--os-color-ink-muted); font-size: 13px; font-weight: 620; text-decoration: none.
- `src/app/globals.css:6668` — `.product-domain-meta a`: color: inherit; text-decoration: none.
- `src/app/globals.css:6778` — `.social-profile-text .app-detail-eyebrow, .social-profile-text .os-type-eyebrow`: font-size: 11px; letter-spacing: 0.14em; color: var(--os-color-ink-muted); margin: 0 0 2px.
- `src/app/globals.css:6786` — `.social-profile-name`: margin: 0; color: var(--os-color-ink); font-size: 56px; line-height: 0.9; letter-spacing: 0; font-weight: 780.
- `src/app/globals.css:6795` — `.social-profile-text .social-handle`: font-size: 15px; color: var(--os-color-ink-muted).
- `src/app/globals.css:6808` — `.social-profile-bio`: margin: 0; color: var(--os-color-ink-secondary); font-size: 15px; line-height: 1.55.
- `src/app/globals.css:6826` — `.social-profile-tabs button`: padding: 14px 16px; margin-bottom: -1px; font: inherit; font-size: 14px; font-weight: 620; color: var(--os-color-ink-muted); white-space: nowrap.
- `src/app/globals.css:6860` — `.social-artifact-card`: gap: 12px; color: inherit; text-decoration: none.
- `src/app/globals.css:6907` — `.social-inbox-conversation-row`: gap: 14px; padding: 12px 16px; text-align: left.
- `src/app/globals.css:6937` — `.social-inbox-row-copy strong`: color: var(--os-color-ink); font-size: 16px; font-weight: 650; line-height: 1.25; white-space: nowrap.
- `src/app/globals.css:6947` — `.social-inbox-unread .social-inbox-row-copy strong`: font-weight: 750.
- `src/app/globals.css:6951` — `.social-inbox-row-copy > span`: color: var(--os-color-ink-secondary); font-size: 14px; line-height: 1.35; white-space: nowrap.
- `src/app/globals.css:6961` — `.social-inbox-chevron`: color: var(--os-color-ink-secondary); font-size: 24px; line-height: 1.
- `src/app/globals.css:6994` — `.social-message`: padding: 10px 14px; color: var(--os-color-ink); line-height: 1.38; overflow-wrap: anywhere.
- `src/app/globals.css:7031` — `.social-compose-mobile-header h2`: margin: 0; font-size: 18px; line-height: 1.2.
- `src/app/globals.css:7037` — `.social-inbox-row-aside`: gap: 8px; color: var(--os-color-ink-secondary); font-size: 13px; font-weight: 650; white-space: nowrap.
- `src/app/globals.css:7047` — `.social-inbox-chevron`: font-size: 24px; line-height: 1.
- `src/app/globals.css:7070` — `.social-compose-result`: gap: 14px; padding: 10px 14px; color: inherit; text-align: left; font: inherit.
- `src/app/globals.css:7102` — `.social-compose-result-copy strong`: color: var(--os-color-ink); font-size: 15px; font-weight: 650; white-space: nowrap.
- `src/app/globals.css:7111` — `.social-compose-result-copy > span`: color: var(--os-color-ink-secondary); font-size: 13px; white-space: nowrap.
- `src/app/globals.css:7119` — `.social-compose-empty`: gap: 8px; padding: 20px; color: var(--os-color-ink-secondary); text-align: center.
- `src/app/globals.css:7134` — `.social-compose-empty strong`: color: var(--os-color-ink); font-size: 15px.
- `src/app/globals.css:7139` — `.social-compose-empty > span`: font-size: 13px.
- `src/app/globals.css:7188` — `.social-inbox-list .social-author-name` (@media (max-width: 860px)): font-size: 16px.
- `src/app/globals.css:7194` — `.social-inbox-list .social-note` (@media (max-width: 860px)): color: var(--os-color-ink-secondary); font-size: 14px; white-space: nowrap.
- `src/app/globals.css:7208` — `.social-row.social-message-thread-header` (@media (max-width: 860px)): gap: 6px; padding: 4px 0 12px; text-align: center.
- `src/app/globals.css:7348` — `.search-page-form input`: font-weight: 560.
- `src/app/globals.css:7357` — `.search-profile-row`: gap: var(--os-space-4); padding: var(--os-space-5); color: inherit; text-decoration: none.
- `src/app/globals.css:7385` — `.notification-art`: color: var(--os-color-ink); font-size: 18px; font-weight: 760.
- `src/app/globals.css:7442` — `.settings-swatch`: gap: var(--os-space-2); padding: 8px 16px 8px 10px; color: var(--os-color-ink-secondary); font-family: var(--os-font-app); font-size: 13px; font-weight: 560.
- `src/app/globals.css:7553` — `.welcome-eyebrow`: margin: 0; color: var(--os-color-accent); font: 700 12px/16px var(--os-font-app); letter-spacing: 0.12em.
- `src/app/globals.css:7560` — `.welcome-hero h1`: margin: 0; font: 720 clamp(38px, 5vw, 66px)/0.98 var(--os-font-app); letter-spacing: -0.045em.
- `src/app/globals.css:7567` — `.welcome-intro`: margin: 0; color: var(--os-color-ink-secondary); font: 500 clamp(17px, 1.8vw, 21px)/1.45 var(--os-font-app).
- `src/app/globals.css:7574` — `.welcome-status`: margin: 0; padding: 9px 12px; color: var(--os-color-ink-secondary); font: 600 13px/18px var(--os-font-app).
- `src/app/globals.css:7604` — `.welcome-guide-item h2, .welcome-desktop-note h2`: margin: 0; color: var(--os-color-ink); font: 700 22px/1.15 var(--os-font-app); letter-spacing: -0.025em.
- `src/app/globals.css:7612` — `.welcome-guide-item > p:last-child, .welcome-desktop-note > div > p:last-child`: margin: 0; color: var(--os-color-ink-secondary); font: 500 15px/1.55 var(--os-font-app).
- `src/app/globals.css:7636` — `.welcome-text-link`: color: var(--os-color-ink); font: 700 14px/20px var(--os-font-app); text-decoration: none.
- `src/app/globals.css:7652` — `.welcome-hero h1` (@media (max-width: 768px)): font-size: clamp(36px, 12vw, 50px).
- `src/app/globals.css:7703` — `.onboarding-tip-dismiss`: padding: 0; color: var(--os-color-ink); font: inherit; font-weight: 650.
- `src/app/globals.css:7772` — `.support-quick-card`: gap: var(--os-space-2); padding: var(--os-space-5); padding-right: calc(var(--os-space-5) + 24px); color: var(--os-color-ink); text-decoration: none.
- `src/app/globals.css:7785` — `.support-quick-title`: font-size: 18px; font-weight: 750; line-height: 1.25.
- `src/app/globals.css:7791` — `.support-card-arrow`: font-size: 28px; font-weight: 350; line-height: 1.
- `src/app/globals.css:7833` — `.support-category-copy h3`: font-size: 20px.
- `src/app/globals.css:7837` — `.support-category-copy p`: color: var(--os-color-ink-secondary); line-height: 1.5.
- `src/app/globals.css:7850` — `.support-category-links a, .support-related nav a`: gap: var(--os-space-3); padding: 13px 0; color: var(--os-color-ink); font-size: 14px; font-weight: 650; line-height: 1.35; text-decoration: none.
- `src/app/globals.css:7876` — `.support-article-row`: gap: var(--os-space-4); padding: var(--os-space-4) var(--os-space-5); color: var(--os-color-ink); text-decoration: none.
- `src/app/globals.css:7892` — `.support-article-row-title`: font-size: 17px; font-weight: 750.
- `src/app/globals.css:7949` — `.support-article-intro`: margin: 0; padding-bottom: var(--os-space-5); color: var(--os-color-ink-secondary); font-size: 18px; line-height: 1.55.
- `src/app/globals.css:7972` — `.support-article-section h2`: font-size: 21px; line-height: 1.25.
- `src/app/globals.css:7977` — `.support-article-section p, .support-article-section li`: color: var(--os-color-ink-secondary); font-size: 16px; line-height: 1.65.
- `src/app/globals.css:7999` — `.support-related h2`: margin: 0; font-size: 18px.
- `src/app/globals.css:8067` — `.social-compose-to-label`: color: var(--os-color-ink-muted); font-weight: 700.
- `src/app/globals.css:8072` — `.social-compose-to-input`: color: var(--os-color-ink); font: inherit.
- `src/app/globals.css:8081` — `.social-compose-recipient`: padding: 7px 12px; color: var(--os-color-ink); font: inherit; font-weight: 700.
- `src/app/globals.css:8099` — `.support-breadcrumbs`: gap: var(--os-space-2); margin: calc(var(--os-space-5) * -1) 0 var(--os-space-5); color: var(--os-color-ink-secondary); font-size: 13px; font-weight: 700.
- `src/app/globals.css:8138` — `.upload-preview-remove`: color: var(--os-color-canvas); font-size: 17px; line-height: 1.
- `src/app/globals.css:8163` — `.upload-state`: color: var(--os-color-ink-muted); font-size: 13px; font-weight: 700.
- `src/app/globals.css:8184` — `.studio-publication-status`: padding: 0; font-size: 13px; font-weight: 650; line-height: 1.2; text-transform: none.
- `src/app/globals.css:8280` — `.library-video-card`: gap: 10px; color: inherit; text-decoration: none.
- `src/app/globals.css:8305` — `.library-video-card-title`: font-weight: 600; white-space: nowrap.
- `src/app/globals.css:8318` — `.studio-visual-video-title`: font-size: 17px; font-weight: 600; white-space: nowrap.
- `src/app/globals.css:8319` — `.studio-visual-video-service`: color: var(--os-color-secondary); font-size: 15px; line-height: 1.25.
- `src/app/globals.css:8330` — `.studio-video-drawer-header h2`: margin: 0; font-size: 19px; text-align: center; white-space: nowrap.
- `src/app/globals.css:8339` — `.studio-video-picker-row`: gap: 14px; padding: 10px 12px; color: inherit; text-align: left.
- `src/app/globals.css:8342` — `.studio-video-picker-row > span:last-child`: color: var(--os-color-accent); font-weight: 600; white-space: nowrap.
- `src/app/globals.css:8343` — `.studio-video-picker-empty`: padding: 18px 8px; text-align: center.
- `src/app/globals.css:8396` — `.studio-video-release-title`: font-size: 15px; font-weight: 550; white-space: nowrap.
- `src/app/globals.css:8664` — `.login-email-summary`: gap: 16px; padding-bottom: 2px; color: var(--os-color-ink-secondary); font-size: 14px.
- `src/app/globals.css:8685` — `.login-email-summary button`: padding: 4px 0; color: var(--os-color-accent); font: inherit; font-weight: 650.
- `src/app/globals.css:8709` — `.account-confirmation-shell`: text-align: center.
- `src/app/globals.css:8713` — `.account-confirmation-eyebrow`: margin: 0 0 10px; color: var(--os-color-accent); font-size: 12px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase.
- `src/app/globals.css:8754` — `.login-copy .os-type-page-title` (@media (max-width: 768px)): font-size: clamp(30px, 8.75vw, 34px); line-height: 1.05; letter-spacing: -0.035em; white-space: nowrap.
- `src/app/globals.css:8865` — `.os-mobile-toolbar-menu button` (@media (max-width: 768px)): padding: 0 14px; color: var(--os-color-ink); font: 600 15px/20px var(--os-font-app); text-align: left; white-space: nowrap.
- `src/app/globals.css:8886` — `.os-mobile-toolbar-title` (@media (max-width: 768px)): margin: 0; color: var(--os-color-ink); font: 700 16px/20px var(--os-font-app); letter-spacing: -0.01em; text-align: center; white-space: nowrap.
- `src/app/globals.css:8923` — `.os-topbar-tab` (@media (max-width: 768px)): padding: 0 13px; font-size: 13px.
- `src/app/globals.css:8930` — `.os-topbar-back` (@media (max-width: 768px)): padding: 0; font-size: 13px; white-space: nowrap.
- `src/app/globals.css:9001` — `.app-header .ui44-type-page-title` (@media (max-width: 768px)): font-size: 22px; line-height: 28px; letter-spacing: 0.
- `src/app/globals.css:9036` — `.search-page > .app-empty-text` (@media (max-width: 768px)): padding: 6px 0 0; white-space: nowrap; font-size: 14px.
- `src/app/globals.css:9065` — `.product-tile-title` (@media (max-width: 768px)): font-size: 13px; line-height: 1.3; font-weight: 520.
- `src/app/globals.css:9071` — `.social-artifact-info .os-type-card-title` (@media (max-width: 768px)): font-size: 13px; line-height: 1.3; font-weight: 520.
- `src/app/globals.css:9077` — `.view-album-header` (@media (max-width: 768px)): gap: 16px; padding: 22px var(--os-detail-inset) 12px; text-align: center.
- `src/app/globals.css:9158` — `.view-album-title, .library-detail-header .view-album-title` (@media (max-width: 768px)): white-space: normal; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Arial, sans-serif; font-size: 34px; line-height: 41px; font-weight: 800; margin: 2px 0 0; text-align: center.
- `src/app/globals.css:9172` — `.library-creator-chip` (@media (max-width: 768px)): gap: 8px; font-size: 22px; line-height: 28px; font-weight: 500; color: rgba(255, 255, 255, 0.7).
- `src/app/globals.css:9184` — `.view-album-eyebrow` (@media (max-width: 768px)): gap: 8px; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif; font-size: 17px; line-height: 22px; font-weight: 500; letter-spacing: 0; margin-top: 0; text-transform: none.
- `src/app/globals.css:9213` — `.view-album-actions .os-button` (@media (max-width: 768px)): padding-left: 14px; padding-right: 14px; font-size: 17px; font-weight: 720; white-space: nowrap.
- `src/app/globals.css:9261` — `.view-track-number` (@media (max-width: 768px)): font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif; font-size: 20px; line-height: 25px; font-weight: 400; color: rgba(60, 60, 67, 0.64).
- `src/app/globals.css:9284` — `.view-track-title` (@media (max-width: 768px)): font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif; font-size: 22px; line-height: 28px; font-weight: 400.
- `src/app/globals.css:9291` — `.view-track-duration` (@media (max-width: 768px)): font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif; font-size: 15px; line-height: 20px; font-weight: 400; color: rgba(60, 60, 67, 0.64).
- `src/app/globals.css:9312` — `.radio-hero-title` (@media (max-width: 768px)): font-size: clamp(24px, 7vw, 31px).
- `src/app/globals.css:9346` — `.view-album-header .view-album-title` (@media (max-width: 768px)): font-size: 22px; line-height: 27px; font-weight: 700; margin-top: 0.
- `src/app/globals.css:9353` — `.view-album-header .library-creator-chip` (@media (max-width: 768px)): font-size: 17px; line-height: 22px; font-weight: 500.
- `src/app/globals.css:9359` — `.view-album-header .view-album-eyebrow` (@media (max-width: 768px)): font-size: 15px; line-height: 20px.
- `src/app/globals.css:9402` — `.view-tracklist-section .view-track-number` (@media (max-width: 768px)): font-size: 15px; line-height: 20px.
- `src/app/globals.css:9407` — `.view-tracklist-section .view-track-title` (@media (max-width: 768px)): font-size: 17px; line-height: 22px.
- `src/app/globals.css:9412` — `.view-tracklist-section .view-track-duration` (@media (max-width: 768px)): font-size: 15px; line-height: 20px.
- `src/app/globals.css:9419` — `.view-detail-single > .view-section:not(.view-tracklist-section) .view-section-title, .view-detail-single > .view-section:not(.view-tracklist-section) .item-community-header .view-section-title` (@media (max-width: 768px)): font-size: 22px; line-height: 28px; font-weight: 700; margin-bottom: 18px.
- `src/app/globals.css:9477` — `.notification-page-row .dashboard-row-title` (@media (max-width: 768px)): font: 600 13px/16px var(--os-font-app); letter-spacing: 0.
- `src/app/globals.css:9564` — `.music-player-title` (@media (max-width: 768px)): font-size: 15px.
- `src/app/globals.css:9568` — `.music-player-subtitle` (@media (max-width: 768px)): font-size: 13px.
- `src/app/globals.css:9636` — `.music-player-sheet-copy h2` (@media (max-width: 768px)): font-size: clamp(24px, 7vw, 34px).
- `src/app/globals.css:9640` — `.music-player-sheet-copy p` (@media (max-width: 768px)): font-size: 17px.
- `src/app/globals.css:9721` — `.mobile-dock-item` (@media (max-width: 768px)): gap: 3px; color: var(--os-color-ink-secondary); text-decoration: none.
- `src/app/globals.css:9747` — `.mobile-dock-label` (@media (max-width: 768px)): font-size: 10px; font-weight: 600; line-height: 12px; white-space: nowrap.
- `src/app/globals.css:9757` — `.mobile-dock-item-active .mobile-dock-label` (@media (max-width: 768px)): font-weight: 760.
- `src/app/globals.css:9767` — `.os-mobile-logo` (@media (max-width: 768px)): color: var(--os-color-ink); text-decoration: none.
- `src/app/globals.css:9815` — `.os-topbar-search-mobile-input` (@media (max-width: 768px)): padding: 0; color: var(--os-color-ink); font: 500 15px/20px var(--os-font-app).
- `src/app/globals.css:10066` — `.view-detail-single .hub-section-title, .view-detail-single .view-section-title` (@media (max-width: 768px)): font-size: 22px; line-height: 28px; font-weight: 700; letter-spacing: 0.
- `src/app/globals.css:10201` — `.music-player-queue-empty` (@media (max-width: 768px)): padding: 40px 16px; color: var(--os-color-ink-secondary); font-size: 15px; text-align: center.
- `src/app/globals.css:10258` — `.os-topbar-cart-count` (@media (max-width: 768px)): padding: 0 7px; font-size: 13px.
- `src/app/globals.css:10347` — `.dashboard-page > .settings-segment[role="tablist"] .settings-segment-item` (@media (max-width: 768px)): padding: 7px 9px; font-size: 12px; text-align: center.
- `src/app/globals.css:10558` — `body.theme-dark .community-app-page .social-author-name, body.theme-dark .social-thread-page .social-author-name` (@media (max-width: 768px)): font-weight: 760.
- `src/app/globals.css:10616` — `.music-player-radio-stop, .music-player-sheet-radio-stop`: color: var(--os-color-ink); font: inherit; font-weight: 700.
- `src/app/globals.css:10787` — `.search-page .hub-section-title` (@media (max-width: 768px)): font-size: 22px; line-height: 28px; font-weight: 700; letter-spacing: 0.
- `src/app/globals.css:10898` — `.profile-crop-header h2`: margin: 0; font-size: 16px; text-align: center.
- `src/app/globals.css:10904` — `.profile-crop-text-button`: padding: 7px 0; color: var(--os-color-ink-secondary); font: inherit; font-size: 14px; font-weight: 680.
- `src/app/globals.css:10958` — `.profile-crop-instruction`: margin: 0; color: var(--os-color-ink-muted); font-size: 13px; text-align: center.
- `src/app/globals.css:10965` — `.profile-crop-controls label`: gap: 14px; color: var(--os-color-ink-secondary); font-size: 13px; font-weight: 620.
- `src/app/globals.css:11038` — `.social-profile-name` (@media (max-width: 768px)): font-size: clamp(30px, 8.7vw, 34px); line-height: 1.1; letter-spacing: -0.025em; overflow-wrap: anywhere.
- `src/app/globals.css:11054` — `.social-profile-tabs button` (@media (max-width: 768px)): padding: 8px 14px; margin: 0; font-size: 14px.
- `src/app/globals.css:11694` — `body:is(.theme-dark, .theme-light) .page-compose-button > span` (@media (min-width: 769px)): font-size: 27px; font-weight: 360; line-height: 1.
- `src/app/globals.css:11923` — `body:is(.theme-dark, .theme-light) .studio-item-row` (@media (min-width: 769px)): color: inherit; text-decoration: none.
- `src/app/globals.css:12047` — `.external-link-service-name`: font-size: 12px; font-weight: 620.
- `src/app/globals.css:12102` — `.external-link-action`: gap: 7px; text-decoration: none.
- `src/app/globals.css:12109` — `.external-link-action-icon`: font-size: 0.9em.
- `src/app/globals.css:12120` — `.tag-select-control input`: color: var(--os-input-text); font: inherit.
- `src/app/globals.css:12122` — `.tag-select-pill`: gap: 6px; padding: 0 8px 0 11px; color: var(--os-pill-text); font-size: 13px; font-weight: 680.
- `src/app/globals.css:12123` — `.tag-select-pill button`: color: inherit; font-size: 17px; line-height: 1.
- `src/app/globals.css:12127` — `.tag-select-menu button`: padding: 0 12px; color: var(--os-color-ink); text-align: left; font: inherit.
- `src/app/globals.css:12130` — `.tag-select-empty`: padding: 10px 12px; color: var(--os-color-ink-muted); font-size: 13px.
- `src/app/globals.css:12132` — `body:is(.theme-dark, .theme-light) .store-clear-filters`: text-align: center.
- `src/app/globals.css:12289` — `.radio-page .radio-hero-title` (@media (min-width: 769px)): font-size: clamp(22px, 1.75vw, 26px).
- `src/app/globals.css:12321` — `.section-tab` (@media (min-width: 769px)): padding: 0 18px; color: var(--os-color-ink-secondary); font: 600 14px/18px var(--os-font-app); text-decoration: none.
- `src/app/globals.css:12564` — `.section-tab` (@media (max-width: 768px)): padding: 0 14px; color: var(--os-color-ink-secondary); font: 600 13px/16px var(--os-font-app); text-decoration: none.
- `src/app/globals.css:12642` — `body:is(.theme-dark, .theme-light) .store-app-page .app-header .ui44-type-page-title` (@media (max-width: 768px)): font: 700 22px/28px var(--os-font-app); letter-spacing: 0.
- `src/app/globals.css:12647` — `body:is(.theme-dark, .theme-light) .store-app-page > .app-section .hub-section-title` (@media (max-width: 768px)): font-size: 22px; line-height: 28px; letter-spacing: 0.
- `src/app/globals.css:12699` — `.radio-page .radio-hero-title` (@media (max-width: 768px)): font-size: clamp(22px, 6vw, 28px).
- `src/app/globals.css:12703` — `.store-shelf-action.os-button` (@media (max-width: 768px)): padding: 0; color: var(--os-color-ink); font-size: 0.
- `src/app/globals.css:12793` — `.dashboard-page :is(.dashboard-overview-card, .dashboard-metric-card) .os-type-meta` (@media (max-width: 768px)): font-size: 9px; line-height: 1.1; letter-spacing: 0.04em; white-space: nowrap.
- `src/app/globals.css:12800` — `.dashboard-page :is(.dashboard-overview-card, .dashboard-metric-card) .os-type-page-title` (@media (max-width: 768px)): font-size: clamp(24px, 8vw, 32px).
- `src/app/globals.css:12804` — `.studio-item-row .studio-publication-status` (@media (max-width: 768px)): padding: 0; font-size: 13px; line-height: 1.1; margin-top: 2px.
- `src/app/globals.css:12844` — `:is(.hub-section-title, .view-section-title)` (@media (max-width: 768px)): font-size: 24px; line-height: 29px; letter-spacing: -0.02em.
- `src/app/globals.css:12850` — `.store-app-page .hub-section-title, .admin-section-panel .hub-section-title, .view-detail-single .hub-section-title, .view-detail-single .view-section-title` (@media (max-width: 768px)): font-size: 24px; line-height: 29px.
- `src/app/globals.css:12879` — `.store-item-detail-page .view-track-row .view-track-more` (@media (max-width: 768px)): padding: 0; color: var(--os-color-ink); font: 700 16px/1 var(--os-font-app); letter-spacing: 2px.
- `src/app/globals.css:12914` — `.store-item-detail-page .item-community-new-post` (@media (max-width: 768px)): color: var(--os-color-accent); font: 600 17px/22px var(--os-font-app); text-decoration: none; white-space: nowrap.
- `src/app/globals.css:13018` — `.dashboard-form-section > .hub-section-head .hub-section-title` (@media (max-width: 768px)): font-size: 32px; line-height: 1.12.
- `src/app/globals.css:13267` — `.event-studio-row .dashboard-row-copy`: text-decoration: none.
- `src/app/globals.css:13272` — `.calendar-toolbar h2`: margin: 0; text-align: center.
- `src/app/globals.css:13277` — `.calendar-weekdays span`: padding: 10px; color: var(--os-color-ink-secondary); font-size: 12px; text-align: center.
- `src/app/globals.css:13281` — `.calendar-day-number`: margin-bottom: 6px; font-size: 12px.
- `src/app/globals.css:13283` — `.calendar-entry > a`: gap: 3px; color: inherit; text-decoration: none.
- `src/app/globals.css:13284` — `.calendar-month .calendar-entry`: padding: 5px 6px; margin-bottom: 5px; font-size: 12px.
- `src/app/globals.css:13286` — `.calendar-entry-source`: color: var(--os-color-ink-secondary); font-size: 11px.
- `src/app/globals.css:13288` — `.calendar-entry-cancelled strong`: text-decoration: line-through.
- `src/app/globals.css:13290` — `.calendar-state`: padding: 40px; text-align: center; color: var(--os-color-ink-secondary).
- `src/app/globals.css:13292` — `.calendar-entry-actions a`: color: var(--os-color-accent); text-decoration: underline.
- `src/app/globals.css:13314` — `.calendar-mobile-month-heading h2` (@media (max-width: 700px)): margin: 0; text-align: center; font-size: 22px; line-height: 1.25; font-weight: 700.
- `src/app/globals.css:13321` — `.calendar-mobile-month-heading button` (@media (max-width: 700px)): padding: 0; color: var(--os-color-ink); font-size: 34px; line-height: 1.
- `src/app/globals.css:13339` — `.calendar-mobile-weekdays span` (@media (max-width: 700px)): color: var(--os-color-ink-secondary); font-size: 12px; font-weight: 600.
- `src/app/globals.css:13358` — `.calendar-mobile-day` (@media (max-width: 700px)): padding: 0; color: var(--os-color-ink); font-size: 16px.
- `src/app/globals.css:13382` — `.calendar-mobile-selected-day h2, .calendar-mobile-date-group h2` (@media (max-width: 700px)): margin: 0; color: var(--os-color-ink-secondary); font-size: 16px; line-height: 1.35; font-weight: 650.
- `src/app/globals.css:13393` — `.calendar-mobile-row` (@media (max-width: 700px)): gap: 16px; padding: 16px; color: var(--os-color-ink); text-decoration: none.
- `src/app/globals.css:13415` — `.calendar-mobile-row-copy strong` (@media (max-width: 700px)): color: var(--os-color-ink); font-size: 16px; line-height: 1.35; font-weight: 650.
- `src/app/globals.css:13425` — `.calendar-mobile-row-copy > span` (@media (max-width: 700px)): color: var(--os-color-ink-secondary); font-size: 14px; line-height: 1.35; white-space: nowrap.
- `src/app/globals.css:13435` — `.calendar-mobile-view .calendar-state` (@media (max-width: 700px)): padding: 32px 12px; text-align: center; color: var(--os-color-ink-secondary).
- `src/app/globals.css:13458` — `body:is(.theme-light, .theme-dark) .studio-create-popover .page-filter-option` (@media (max-width: 768px)): padding: 7px 10px; font-size: 14px.
- `src/app/globals.css:13582` — `.view-merch-purchase-header .view-album-title`: font-size: clamp(34px, 4vw, 58px); line-height: 1.02.
- `src/app/globals.css:13630` — `.merch-options-unavailable`: color: var(--os-color-ink-secondary); font-size: 14px; line-height: 1.65.
- `src/app/globals.css:13734` — `.merch-option-group legend`: margin-bottom: 10px; color: var(--ui44-text-secondary, #a9a9a9); font-size: 0.82rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em.
- `src/app/globals.css:13743` — `.merch-option-group legend strong`: margin-left: 8px; color: var(--ui44-text-primary, #fff); text-transform: none; letter-spacing: normal.
- `src/app/globals.css:13756` — `.merch-option-button`: padding: 9px 13px; color: var(--ui44-text-primary, #fff); font: inherit.
- `src/app/globals.css:13819` — `.merch-variant-selection span`: font-weight: 650.
- `src/app/globals.css:13830` — `.view-merch-purchase-header` (@media (max-width: 900px)): gap: 28px; padding: 24px var(--os-detail-inset) 42px; text-align: left.
- `src/app/globals.css:13871` — `body:is(.theme-dark, .theme-light) .dashboard-page .studio-item-row > .studio-item-copy`: text-align: left.
- `src/app/globals.css:13885` — `body:is(.theme-dark, .theme-light) .dashboard-page .studio-item-row > .studio-item-copy > *`: text-align: left.
- `src/app/globals.css:13939` — `.social-inbox-conversation-route .social-message`: padding: 9px 13px; font-size: 15px; line-height: 20px.
- `src/app/globals.css:14013` — `body:is(.theme-dark, .theme-light) .os-topbar .os-topbar-tab.os-topbar-tab-section`: padding: 0 14px; color: var(--os-color-ink-secondary); font-weight: 600.
- `src/styles/44-ui/canonical-system.css:159` — `.playlist-index-heading h1, .playlist-add-heading h1`: margin: 0; font-size: clamp(1.5rem, 5vw, 2rem).
- `src/styles/44-ui/canonical-system.css:197` — `.playlist-tile`: gap: 6px; padding: 14px; color: inherit; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:319` — `.playlist-create-title`: padding: 10px 0; color: var(--os-text-primary); font-size: 1.5rem.
- `src/styles/44-ui/canonical-system.css:330` — `.playlist-detail-hero`: gap: 8px; padding: 8px 0 24px; text-align: center.
- `src/styles/44-ui/canonical-system.css:351` — `.playlist-detail-hero h1`: font-size: clamp(1.5rem, 5vw, 2rem).
- `src/styles/44-ui/canonical-system.css:353` — `.playlist-edit-helper`: margin-top: 18px !important; text-align: left.
- `src/styles/44-ui/canonical-system.css:387` — `.playlist-track-more`: letter-spacing: 2px.
- `src/styles/44-ui/canonical-system.css:412` — `.playlist-detail-page .playlist-track-row .view-track-number`: color: var(--os-text-secondary); text-align: left.
- `src/styles/44-ui/canonical-system.css:427` — `.playlist-detail-page .playlist-track-more`: color: var(--os-text-primary); text-align: right.
- `src/styles/44-ui/canonical-system.css:440` — `.playlist-remove-button`: color: white; font-size: 1.25rem.
- `src/styles/44-ui/canonical-system.css:450` — `.playlist-catalog-track > button`: color: var(--os-accent, #4da3ff); font-size: 2rem.
- `src/styles/44-ui/canonical-system.css:464` — `.playlist-add-track-link`: color: var(--os-accent, #4da3ff); font-weight: 700; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:482` — `.playlist-picker-heading h2`: margin: 0; font-size: 1.25rem.
- `src/styles/44-ui/canonical-system.css:483` — `.playlist-picker-heading button`: color: inherit; font-size: 1.6rem.
- `src/styles/44-ui/canonical-system.css:485` — `.playlist-picker-list button`: padding: 12px 14px; color: inherit; text-align: left.
- `src/styles/44-ui/canonical-system.css:528` — `.ui44-input`: padding: 0 16px; color: var(--44ui-input-text); font-family: var(--os-font-app); font-size: 16px; line-height: 1.2.
- `src/styles/44-ui/canonical-system.css:641` — `.ui44-button`: padding: 0 22px; color: var(--44ui-button-text); font: 700 15px/1 var(--os-font-app).
- `src/styles/44-ui/canonical-system.css:746` — `.ui44-button-audit-item > span, .ui44-symbol-audit-item > span`: color: var(--os-color-ink-secondary); font-size: 12px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase.
- `src/styles/44-ui/canonical-system.css:809` — `.ui44-symbol-plus`: font-size: 27px; font-weight: 360; line-height: 1.
- `src/styles/44-ui/canonical-system.css:837` — `.ui44-symbol-menu-item`: gap: 12px; padding: 0 14px; color: var(--44ui-input-text); font: 500 14px/1.2 var(--os-font-app); text-align: left; white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:871` — `.ui44-symbol-menu-check`: color: var(--os-color-accent); font-weight: 800.
- `src/styles/44-ui/canonical-system.css:996` — `.ui44-panel-content-form-field > span`: color: var(--44ui-text-secondary); font: 600 var(--44ui-type-field-label-size)/var(--44ui-type-field-label-line) var(--44ui-font-app); letter-spacing: normal; text-transform: none.
- `src/styles/44-ui/canonical-system.css:1003` — `.ui44-list-row`: padding: var(--44ui-row-y) var(--44ui-row-x); color: var(--os-color-ink); font: inherit; text-align: left.
- `src/styles/44-ui/canonical-system.css:1112` — `.ui44-row-artwork`: color: rgba(255, 255, 255, 0.78); font-size: 13px; font-weight: 800.
- `src/styles/44-ui/canonical-system.css:1132` — `.ui44-row-achievement-icon`: font-size: 19px.
- `src/styles/44-ui/canonical-system.css:1148` — `.ui44-row-check`: color: var(--44ui-button-text); font-size: 15px; font-weight: 850.
- `src/styles/44-ui/canonical-system.css:1206` — `.ui44-row-action`: gap: 6px; padding: 0 10px; color: var(--os-color-ink-secondary); font: 650 12px/1 var(--os-font-app).
- `src/styles/44-ui/canonical-system.css:1287` — `.ui44-review-avatar`: color: var(--os-color-ink); font-size: 10px; font-weight: 800.
- `src/styles/44-ui/canonical-system.css:1308` — `.ui44-detail-value`: color: var(--44ui-text-primary); overflow-wrap: anywhere; text-align: right.
- `src/styles/44-ui/canonical-system.css:1319` — `.ui44-track-number`: color: var(--44ui-text-secondary); font: 400 var(--44ui-type-meta-size)/var(--44ui-type-meta-line) var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:1328` — `.ui44-track-play`: font-size: 13px.
- `src/styles/44-ui/canonical-system.css:1365` — `.ui-audit-page-mobile .ui44-track-number`: font-size: var(--44ui-type-subheadline-size); line-height: var(--44ui-type-subheadline-line).
- `src/styles/44-ui/canonical-system.css:1370` — `.ui44-track-title`: font-weight: 400.
- `src/styles/44-ui/canonical-system.css:1379` — `.ui-audit-page-mobile .ui44-detail-value`: text-align: left.
- `src/styles/44-ui/canonical-system.css:1389` — `.ui44-detail-value` (@media (max-width: 520px)): text-align: left.
- `src/styles/44-ui/canonical-system.css:1405` — `.ui44-type-audit`: font-family: var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:1478` — `.ui44-type`: margin: 0; font-family: var(--44ui-font-app); font-kerning: normal; letter-spacing: normal; overflow-wrap: anywhere.
- `src/styles/44-ui/canonical-system.css:1487` — `.ui44-type-page-title`: font-size: var(--44ui-type-page-title-size); line-height: var(--44ui-type-page-title-line); font-weight: 700.
- `src/styles/44-ui/canonical-system.css:1488` — `.ui44-type-section-title`: font-size: var(--44ui-type-section-title-size); line-height: var(--44ui-type-section-title-line); font-weight: 700.
- `src/styles/44-ui/canonical-system.css:1489` — `.ui44-type-subsection-title`: font-size: var(--44ui-type-subsection-title-size); line-height: var(--44ui-type-subsection-title-line); font-weight: 700.
- `src/styles/44-ui/canonical-system.css:1490` — `.ui44-type-headline`: font-size: var(--44ui-type-headline-size); line-height: var(--44ui-type-headline-line); font-weight: 600.
- `src/styles/44-ui/canonical-system.css:1491` — `.ui44-type-body`: font-size: var(--44ui-type-body-size); line-height: var(--44ui-type-body-line); font-weight: 400.
- `src/styles/44-ui/canonical-system.css:1492` — `.ui44-type-callout`: font-size: var(--44ui-type-callout-size); line-height: var(--44ui-type-callout-line); font-weight: 500.
- `src/styles/44-ui/canonical-system.css:1493` — `.ui-audit-page-mobile .ui44-type-callout`: font-weight: 400.
- `src/styles/44-ui/canonical-system.css:1494` — `.ui44-type-subheadline`: font-size: var(--44ui-type-subheadline-size); line-height: var(--44ui-type-subheadline-line); font-weight: 400.
- `src/styles/44-ui/canonical-system.css:1495` — `.ui44-type-meta`: font-size: var(--44ui-type-meta-size); line-height: var(--44ui-type-meta-line); font-weight: 400.
- `src/styles/44-ui/canonical-system.css:1496` — `.ui44-type-caption`: font-size: var(--44ui-type-caption-size); line-height: var(--44ui-type-caption-line); font-weight: 500.
- `src/styles/44-ui/canonical-system.css:1497` — `.ui-audit-page-mobile .ui44-type-caption`: font-weight: 400.
- `src/styles/44-ui/canonical-system.css:1498` — `.ui44-type-field-label`: font-size: var(--44ui-type-field-label-size); line-height: var(--44ui-type-field-label-line); font-weight: 600.
- `src/styles/44-ui/canonical-system.css:1499` — `.ui44-type-control`: font-size: var(--44ui-type-control-size); line-height: var(--44ui-type-control-line); font-weight: 600.
- `src/styles/44-ui/canonical-system.css:1512` — `.ui44-type-audit .os-type-page-title`: font: 700 var(--44ui-type-page-title-size)/var(--44ui-type-page-title-line) var(--44ui-font-app); letter-spacing: normal.
- `src/styles/44-ui/canonical-system.css:1513` — `.ui44-type-audit .os-type-section-title`: font: 700 var(--44ui-type-subsection-title-size)/var(--44ui-type-subsection-title-line) var(--44ui-font-app); letter-spacing: normal.
- `src/styles/44-ui/canonical-system.css:1514` — `.ui44-type-audit .os-type-card-title`: font: 600 var(--44ui-type-headline-size)/var(--44ui-type-headline-line) var(--44ui-font-app); letter-spacing: normal.
- `src/styles/44-ui/canonical-system.css:1515` — `.ui44-type-audit .os-type-body, .ui44-type-audit .os-type-body-small`: font: 400 var(--44ui-type-body-size)/var(--44ui-type-body-line) var(--44ui-font-app); letter-spacing: normal; color: var(--44ui-text-secondary).
- `src/styles/44-ui/canonical-system.css:1517` — `.ui44-type-audit .os-type-meta`: font: 400 var(--44ui-type-meta-size)/var(--44ui-type-meta-line) var(--44ui-font-app); letter-spacing: normal; color: var(--44ui-text-secondary).
- `src/styles/44-ui/canonical-system.css:1519` — `.ui44-type-audit .ui44-button, .ui44-type-audit .ui44-symbol-menu-item, .ui44-type-audit .ui44-input`: font-family: var(--44ui-font-app); font-size: var(--44ui-type-control-size); line-height: var(--44ui-type-control-line).
- `src/styles/44-ui/canonical-system.css:1527` — `.ui44-type-audit .ui44-button, .ui44-type-audit .ui44-symbol-menu-item`: font-weight: 600.
- `src/styles/44-ui/canonical-system.css:1529` — `.ui44-type-audit .ui44-input`: font-weight: 400.
- `src/styles/44-ui/canonical-system.css:1616` — `.ui44-type-inventory-item code, .ui44-type-specimen-meta code`: color: var(--44ui-text-primary); font: 500 var(--44ui-type-caption-size)/var(--44ui-type-caption-line) ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; overflow-wrap: anywhere.
- `src/styles/44-ui/canonical-system.css:1623` — `.ui44-type-inventory-sources`: color: var(--44ui-text-secondary); font: 400 var(--44ui-type-caption-size)/var(--44ui-type-caption-line) var(--44ui-font-app); overflow-wrap: anywhere.
- `src/styles/44-ui/canonical-system.css:1638` — `.ui44-type-audit .ui-audit-foundation-variant > span, .ui44-type-audit .ui44-button-audit-item > span, .ui44-type-audit .ui44-symbol-audit-item > span, .ui44-type-audit .ui44-control-example > span`: color: var(--44ui-text-secondary); font: 600 var(--44ui-type-field-label-size)/var(--44ui-type-field-label-line) var(--44ui-font-app); letter-spacing: normal; text-transform: none.
- `src/styles/44-ui/canonical-system.css:1648` — `.ui44-type-audit code`: font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace.
- `src/styles/44-ui/canonical-system.css:1749` — `body`: font-family: var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:1866` — `.ui44-identity-avatar`: color: var(--44ui-text-primary, var(--os-color-ink)); font-size: 11px; font-weight: 700.
- `src/styles/44-ui/canonical-system.css:1912` — `.ui44-track-audit-list .view-track-row`: color: inherit; text-align: left.
- `src/styles/44-ui/canonical-system.css:1941` — `.ui44-player-sheet-audit > button`: color: var(--os-color-ink); font-size: 24px.
- `src/styles/44-ui/canonical-system.css:1992` — `.hub-section-title`: margin: 0; font: 700 22px/26px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2000` — `.view-section-title`: margin-bottom: var(--44ui-header-content-gap); font: 700 22px/26px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2042` — `:where(.dashboard-row-title, .social-row-title)`: color: var(--os-color-ink); font: 600 13px/16px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2048` — `:where( .dashboard-row-subtitle, .dashboard-row-meta, .social-row-meta, .product-review-author, .product-domain-meta, .product-domain-meta-link )`: color: var(--os-color-ink-secondary); font: 400 11px/14px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2061` — `:where( .social-row-body, .product-review-copy > p, .product-update-row > p, .view-description )`: color: var(--os-color-ink-secondary); font: 400 13px/18px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2072` — `.studio-publication-status`: margin: 0; font: 600 11px/14px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2175` — `.studio-paid-download-toggle strong`: color: var(--os-color-ink-primary); font: 600 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:2180` — `.studio-paid-download-toggle small`: color: var(--os-color-ink-secondary); font: 400 12px/17px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:2194` — `.studio-paid-download-required strong`: color: var(--os-color-ink-primary); font: 600 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:2199` — `.studio-paid-download-required small`: color: var(--os-color-ink-secondary); font: 400 12px/17px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:2219` — `:where( .dashboard-field-label, .profile-edit-label, .external-link-service-name )`: color: var(--os-color-ink-secondary); font: 600 12px/15px var(--44ui-font-app); letter-spacing: 0; text-transform: none.
- `src/styles/44-ui/canonical-system.css:2230` — `:where( .os-input-field, .profile-edit-input, .dashboard-field > input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), .dashboard-field > select, .dashboard-field > textarea, .social-message-form input, .social-message-form textarea, .item-community-composer input, .item-community-composer textarea, .social-feed-composer input, .social-feed-composer textarea, .social-reply-drawer-form input, .social-reply-drawer-form textarea )`: color: var(--44ui-input-text); font: 400 13px/18px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2306` — `.os-button, .os-button-compact, .os-button-large`: font: 600 13px/16px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2389` — `body:is(.theme-dark, .theme-light) :is(.os-type-display, .os-type-page-title)`: margin: 0; color: var(--44ui-text-primary); font: 700 var(--44ui-type-page-title-size)/var(--44ui-type-page-title-line)
    var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2398` — `body:is(.theme-dark, .theme-light) :is(.os-type-panel-title, .hub-section-title, .view-section-title)`: color: var(--44ui-text-primary); font: 700 var(--44ui-type-section-title-size)/var(--44ui-type-section-title-line)
    var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2406` — `body:is(.theme-dark, .theme-light) .os-type-section-title`: color: var(--44ui-text-primary); font: 700 var(--44ui-type-subsection-title-size)/var(--44ui-type-subsection-title-line)
    var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2413` — `body:is(.theme-dark, .theme-light) :is(.os-type-card-title, .dashboard-row-title, .social-row-title)`: font: 600 var(--44ui-type-headline-size)/var(--44ui-type-headline-line)
    var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2420` — `body:is(.theme-dark, .theme-light) .os-type-body`: font: 400 var(--44ui-type-body-size)/var(--44ui-type-body-line)
    var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2426` — `body:is(.theme-dark, .theme-light) .os-type-body-small`: font: 500 var(--44ui-type-callout-size)/var(--44ui-type-callout-line)
    var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2432` — `body:is(.theme-dark, .theme-light) .os-type-meta`: font: 400 var(--44ui-type-meta-size)/var(--44ui-type-meta-line)
    var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2438` — `body:is(.theme-dark, .theme-light) .os-type-field-title`: font: 600 var(--44ui-type-field-label-size)/var(--44ui-type-field-label-line)
    var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2490` — `body:is(.theme-dark, .theme-light) :is(.ui44-pill, .os-pill, .tag-select-pill)`: gap: 6px; padding: 0 10px; color: var(--44ui-text-secondary); font: 500 var(--44ui-type-caption-size)/var(--44ui-type-caption-line)
    var(--44ui-font-app); letter-spacing: 0; text-transform: none; white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:2510` — `body:is(.theme-dark, .theme-light) :is( .ui44-badge, .dashboard-status-pill, .project-status-pill, .admin-status-pill, .admin-section-badge )`: padding: 0 10px; color: var(--44ui-text-secondary); font: 500 var(--44ui-type-caption-size)/var(--44ui-type-caption-line)
    var(--44ui-font-app); letter-spacing: 0; text-transform: none; white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:2550` — `body:is(.theme-dark, .theme-light) :is(.ui44-swatch, .settings-swatch)`: padding: 0 14px 0 10px; color: var(--44ui-text-secondary); font: 600 var(--44ui-type-control-size)/var(--44ui-type-control-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:2625` — `body:is(.theme-dark, .theme-light) :is(.ui44-state, .app-empty-text, .dashboard-empty, .calendar-state)`: color: var(--44ui-text-secondary); font: 400 var(--44ui-type-body-size)/var(--44ui-type-body-line)
    var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:2636` — `body:is(.theme-dark, .theme-light) :is(.dashboard-empty, .calendar-state)`: padding: var(--44ui-panel-inset); text-align: center.
- `src/styles/44-ui/canonical-system.css:2650` — `body:is(.theme-dark, .theme-light) .ui44-state-loading`: color: transparent; font-size: 0; line-height: 0.
- `src/styles/44-ui/canonical-system.css:2754` — `body:is(.theme-dark, .theme-light) .community-v11-composer-heading h2`: margin: 0; color: var(--os-color-ink); font: 700 20px/24px var(--44ui-font-app); text-align: center.
- `src/styles/44-ui/canonical-system.css:2763` — `body:is(.theme-dark, .theme-light) :is(.community-v11-composer-cancel, .community-v11-composer-post)`: padding: 0 18px; color: var(--os-color-ink); font: 600 16px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:2789` — `body:is(.theme-dark, .theme-light) .community-v11-composer-field-label`: gap: 12px; color: var(--os-color-ink); font: 700 18px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:2821` — `body:is(.theme-dark, .theme-light) .community-v11-composer > textarea`: padding: 16px; font: 400 17px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:2838` — `body:is(.theme-dark, .theme-light) .community-v11-composer-label`: color: var(--os-color-ink); font: 700 18px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:2843` — `body:is(.theme-dark, .theme-light) .community-v11-composer-picker`: gap: 8px; padding: 0 14px; color: var(--os-color-ink-secondary); font: 400 17px/22px var(--44ui-font-app); text-align: left.
- `src/styles/44-ui/canonical-system.css:2869` — `body:is(.theme-dark, .theme-light) .community-v11-composer-picker-icon`: color: var(--os-color-ink-secondary); font-size: 22px; text-align: center.
- `src/styles/44-ui/canonical-system.css:2875` — `body:is(.theme-dark, .theme-light) .community-v11-composer-chevron`: color: var(--os-color-ink-secondary); font-size: 18px; letter-spacing: -5px.
- `src/styles/44-ui/canonical-system.css:2897` — `body:is(.theme-dark, .theme-light) .community-v11-composer-picker-menu input, body:is(.theme-dark, .theme-light) .community-v11-composer-picker-menu button`: padding: 10px 12px; color: var(--os-color-ink); font: 400 16px/20px var(--44ui-font-app); text-align: left.
- `src/styles/44-ui/canonical-system.css:2946` — `body:is(.theme-dark, .theme-light) .community-new-page-layer .community-new-composer > textarea`: margin: 0; padding: 16px; color: var(--os-color-ink); font: 400 17px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:2984` — `body:is(.theme-dark, .theme-light) .community-new-page-layer .community-v11-composer-clear`: padding: 0; color: var(--os-color-ink-secondary); font: 400 24px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:3019` — `body:is(.theme-dark, .theme-light) .community-new-page-layer .community-v11-composer-image-preview button`: color: #fff; font: 400 24px/28px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:3033` — `body:is(.theme-dark, .theme-light) .community-new-page-layer .community-v11-composer-upload-status`: color: var(--os-color-ink-secondary); font: 400 14px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:3038` — `body:is(.theme-dark, .theme-light) .community-new-page-layer .community-v11-composer-chevron`: letter-spacing: normal.
- `src/styles/44-ui/canonical-system.css:3067` — `body:is(.theme-dark, .theme-light) .community-v11-composer-picker-empty`: padding: 14px 12px; color: var(--os-color-ink-muted); font: 400 14px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:3147` — `body:is(.theme-dark, .theme-light) .social-profile-page .social-attached-item-card` (@media (max-width: 768px)): column-gap: 12px; margin-top: 4px; padding: 8px; color: var(--os-color-ink); text-decoration: none.
- `src/styles/44-ui/canonical-system.css:3191` — `body:is(.theme-dark, .theme-light) .social-profile-page .social-attached-item-title` (@media (max-width: 768px)): color: var(--os-color-ink); font: 600 15px/19px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:3196` — `body:is(.theme-dark, .theme-light) .social-profile-page .social-attached-item-type` (@media (max-width: 768px)): color: var(--os-color-ink-muted); font: 400 13px/17px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:3565` — `body:is(.theme-dark, .theme-light) :is(.ui44-status, .dashboard-status, .login-status, .settings-status)`: padding: 12px 14px; color: var(--44ui-text-secondary); font: 500 var(--44ui-type-callout-size)/var(--44ui-type-callout-line)
    var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:3616` — `body:is(.theme-dark, .theme-light) .ui44-calendar-entry`: color: var(--44ui-text-primary); font-family: var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:3621` — `body:is(.theme-dark, .theme-light) :is(.ui44-external-link, .external-link-action, .calendar-entry-actions a)`: color: inherit; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:3642` — `body:is(.theme-dark, .theme-light) :is(.ui44-pill, .os-pill, .tag-select-pill, .ui44-badge, .dashboard-status-pill, .project-status-pill)` (@media (max-width: 768px)): font: 400 var(--44ui-type-caption-size)/var(--44ui-type-caption-line)
      var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:3665` — `body:is(.theme-dark, .theme-light) :is(.ui44-button, .os-button)`: padding: 0 22px; color: var(--44ui-button-text); font: 600 13px/16px var(--44ui-font-app); letter-spacing: 0; text-align: center; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:3712` — `body:is(.theme-dark, .theme-light) :is( .ui44-symbol-button, .page-filter-button, .page-compose-button, .os-topbar-icon-button, .os-topbar-back, .os-icon-button )`: padding: 0; color: var(--os-color-ink); line-height: 1; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:3820` — `body:is(.theme-dark, .theme-light) :is(.ui44-button, .os-button)` (@media (max-width: 768px)): font: 600 17px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:3861` — `body:is(.theme-dark, .theme-light) .ui44-route-state`: padding: 80px var(--44ui-page-inset); color: var(--os-color-ink-muted); text-align: center.
- `src/styles/44-ui/canonical-system.css:3906` — `body:is(.theme-dark, .theme-light) :is( .dashboard-form-note, .dashboard-field > .os-type-body-small, .dashboard-form-step > .os-type-body-small, .settings-field-head > .os-type-body-small, .ui44-form-help )`: color: var(--os-color-ink-secondary); font: 400 12px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:3961` — `body:is(.theme-dark, .theme-light) .cart-item-link`: color: inherit; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:4098` — `body:is(.theme-dark, .theme-light) .ui44-community-content`: gap: 6px; color: inherit; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:4106` — `body:is(.theme-dark, .theme-light) :is( .dashboard-form-note, .dashboard-field > .os-type-body-small, .dashboard-form-step > .os-type-body-small, .settings-field-head > .os-type-body-small, .ui44-form-help )` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4142` — `body:is(.theme-dark, .theme-light) .ui44-catalog-card`: padding: 0; color: inherit; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:4190` — `body:is(.theme-dark, .theme-light) .ui44-catalog-title`: color: var(--os-color-ink); font: 600 13px/16px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:4207` — `body:is(.theme-dark, .theme-light) .ui44-catalog-subheadline`: color: var(--44ui-text-secondary, var(--os-color-ink-secondary)); font: 400 11px/14px var(--44ui-font-app); letter-spacing: 0; white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:4216` — `body:is(.theme-dark, .theme-light) .ui44-catalog-meta`: color: var(--44ui-text-secondary, var(--os-color-ink-secondary)); font: 400 10px/13px var(--44ui-font-app); letter-spacing: 0; white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:4259` — `body:is(.theme-dark, .theme-light) .ui44-catalog-title` (@media (max-width: 768px)): font: 600 13px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4263` — `body:is(.theme-dark, .theme-light) .ui44-catalog-subheadline` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4267` — `body:is(.theme-dark, .theme-light) .ui44-catalog-meta` (@media (max-width: 768px)): font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4417` — `body:is(.theme-dark, .theme-light) .social-row.ui44-list-row-community .ui44-community-author-line .social-avatar`: font-size: 10px.
- `src/styles/44-ui/canonical-system.css:4424` — `body:is(.theme-dark, .theme-light) .social-row.ui44-list-row-community .social-row-meta`: gap: 8px; font: 400 11px/14px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4429` — `body:is(.theme-dark, .theme-light) .social-row.ui44-list-row-community .social-author-name`: font-weight: 700.
- `src/styles/44-ui/canonical-system.css:4433` — `body:is(.theme-dark, .theme-light) .social-row.ui44-list-row-community .ui44-community-body`: margin: 0; color: var(--44ui-text-secondary); font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4445` — `body:is(.theme-dark, .theme-light) .social-row.ui44-list-row-community .ui44-row-action`: gap: 6px; margin: 0; padding: 0 10px; font: 650 12px/1 var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4498` — `body:is(.theme-dark, .theme-light) .community-app-page.community-v11-page .social-attached-item-card` (@media (min-width: 769px)): column-gap: 14px; margin-top: 4px; padding: 10px; color: var(--os-color-ink); text-decoration: none.
- `src/styles/44-ui/canonical-system.css:4554` — `body:is(.theme-dark, .theme-light) .community-app-page.community-v11-page .social-attached-item-title` (@media (min-width: 769px)): color: var(--os-color-ink); font: 650 16px/21px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4561` — `body:is(.theme-dark, .theme-light) .community-app-page.community-v11-page .social-attached-item-type` (@media (min-width: 769px)): color: var(--os-color-ink-muted); font: 400 14px/19px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4586` — `body:is(.theme-dark, .theme-light) .social-row.ui44-list-row-community .social-row-meta` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4590` — `body:is(.theme-dark, .theme-light) .social-row.ui44-list-row-community .ui44-community-body` (@media (max-width: 768px)): font: 400 17px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4627` — `body:is(.theme-dark, .theme-light) .ui44-input`: padding: 0 16px; color: var(--44ui-input-text); font: 400 13px/18px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:4731` — `body:is(.theme-dark, .theme-light) .ui44-native-input`: color: var(--44ui-input-text); font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4753` — `body:is(.theme-dark, .theme-light) .ui44-input` (@media (max-width: 768px)): font: 400 17px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4766` — `body:is(.theme-dark, .theme-light) .ui44-native-input` (@media (max-width: 768px)): font: 400 17px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:4784` — `:where( .os-popover-item, .page-filter-option, .library-filter-option, .tag-select-menu button )`: font: 500 13px/16px var(--44ui-font-app); letter-spacing: 0; white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:4899` — `.view-track-title, .ui44-overflow-track-title`: color: var(--os-color-ink); font: 400 13px/16px var(--44ui-font-app); letter-spacing: 0; white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:4910` — `.view-track-duration`: color: var(--os-color-ink-secondary); font: 400 10px/13px var(--44ui-font-app); text-align: right.
- `src/styles/44-ui/canonical-system.css:4953` — `.product-tile-title`: font: 600 13px/16px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:4958` — `.product-tile-subtitle`: font: 400 11px/14px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:4965` — `body:is(.theme-dark, .theme-light) .product-tile-creator.ui44-catalog-subheadline`: font: 400 12px/16px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:5064` — `body:is(.theme-dark, .theme-light) :is( .os-popover-item, .page-filter-option, .library-filter-option, .tag-select-menu button, .social-mention-option )`: font: 500 13px/16px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:5166` — `body:is(.theme-dark, .theme-light) .os-account-menu-copy strong`: color: var(--os-color-ink); font: 650 14px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5171` — `body:is(.theme-dark, .theme-light) .os-account-menu-copy span`: color: var(--os-color-ink-secondary); font: 400 12px/16px var(--44ui-font-app); white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:5328` — `body:is(.theme-dark, .theme-light) .login-creator-request strong`: color: var(--44ui-text-primary); font: inherit; font-weight: 650.
- `src/styles/44-ui/canonical-system.css:5334` — `body:is(.theme-dark, .theme-light) .login-creator-request small`: color: var(--44ui-text-secondary); font-size: var(--44ui-type-caption-size); line-height: var(--44ui-type-caption-line).
- `src/styles/44-ui/canonical-system.css:5740` — `.hub-section-title, .store-app-page .hub-section-title, .admin-section-panel .hub-section-title, .view-detail-single .hub-section-title, .view-detail-single .view-section-title, .dashboard-form-section > .hub-section-head .hub-section-title` (@media (max-width: 768px)): font: 700 28px/34px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:5750` — `.view-section-title` (@media (max-width: 768px)): font: 700 28px/34px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5754` — `:where(.dashboard-row-title, .social-row-title)` (@media (max-width: 768px)): font: 600 17px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5758` — `:where( .dashboard-row-subtitle, .dashboard-row-meta, .social-row-meta, .product-review-author, .product-domain-meta, .product-domain-meta-link )` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5769` — `:where( .social-row-body, .product-review-copy > p, .product-update-row > p, .view-description )` (@media (max-width: 768px)): font: 400 17px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5778` — `.studio-publication-status` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5787` — `:where( .dashboard-field-label, .profile-edit-label, .external-link-service-name )` (@media (max-width: 768px)): font: 600 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5795` — `:where( .os-input-field, .profile-edit-input, .dashboard-field > input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), .dashboard-field > select, .dashboard-field > textarea, .social-message-form input, .social-message-form textarea )` (@media (max-width: 768px)): font: 400 17px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5808` — `.os-button, .os-button-compact, .os-button-large` (@media (max-width: 768px)): font: 600 17px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5824` — `:where( .os-popover-item, .page-filter-option, .library-filter-option, .tag-select-menu button )` (@media (max-width: 768px)): font: 400 16px/21px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5857` — `.view-track-title, .view-tracklist-section .view-track-title, .ui44-overflow-track-title` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5863` — `.view-track-duration, .view-tracklist-section .view-track-duration` (@media (max-width: 768px)): font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5933` — `.music-player-sheet-copy h2` (@media (max-width: 768px)): font: 700 22px/28px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:5937` — `.music-player-sheet-copy p` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6000` — `body:is(.theme-dark, .theme-light) .ui44-track-index`: color: var(--os-color-ink-secondary); font: 500 10px/13px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:6007` — `body:is(.theme-dark, .theme-light) :is(.ui44-track-title, .ui44-overflow-track-title.ui44-track-title)`: color: var(--os-color-ink); font: 400 13px/16px var(--44ui-font-app); letter-spacing: 0; white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:6018` — `body:is(.theme-dark, .theme-light) .ui44-track-duration`: color: var(--os-color-ink-secondary); font: 400 10px/13px var(--44ui-font-app); letter-spacing: 0; text-align: right.
- `src/styles/44-ui/canonical-system.css:6076` — `body:is(.theme-dark, .theme-light) .ui44-track-index` (@media (max-width: 768px)): font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6080` — `body:is(.theme-dark, .theme-light) :is(.ui44-track-title, .ui44-overflow-track-title.ui44-track-title)` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6085` — `body:is(.theme-dark, .theme-light) .ui44-track-duration` (@media (max-width: 768px)): font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6129` — `body:is(.theme-dark, .theme-light) .ui44-composed-field.ui44-composed-field-editor > .ui44-textarea.ui44-input.ui44-input-bare`: padding: 0; color: var(--44ui-input-text); font: 400 13px/18px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:6220` — `body:is(.theme-dark, .theme-light) :is( .os-input-field, .os-input-textarea, .profile-edit-input, .ui44-input, .dashboard-field > input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), .dashboard-field > select, .dashboard-field > textarea, .social-message-form input, .social-message-form textarea )`: font: 400 13px/18px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:6242` — `body:is(.theme-dark, .theme-light) :is( .os-input-field, .os-input-textarea, .profile-edit-input, .ui44-input, .dashboard-field > input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), .dashboard-field > select, .dashboard-field > textarea, .social-message-form input, .social-message-form textarea )` (@media (max-width: 768px)): font: 400 17px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6256` — `body:is(.theme-dark, .theme-light) .ui44-composed-field.ui44-composed-field-editor > .ui44-textarea.ui44-input.ui44-input-bare` (@media (max-width: 768px)): font: 400 17px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6320` — `body:is(.theme-dark, .theme-light) .ui44-detail-list .view-row-label`: font: 600 13px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6324` — `body:is(.theme-dark, .theme-light) .ui44-detail-list .view-row-value`: font: 500 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6378` — `body:is(.theme-dark, .theme-light) .community-app-page .page-compose-button > span` (@media (max-width: 768px)): font-size: 27px; font-weight: 360; line-height: 1.
- `src/styles/44-ui/canonical-system.css:6426` — `body:is(.theme-dark, .theme-light) .product-details-section :is(.view-row-label, .view-row-value)` (@media (max-width: 768px)): margin: 0; text-align: left; white-space: normal; overflow-wrap: anywhere.
- `src/styles/44-ui/canonical-system.css:6437` — `body:is(.theme-dark, .theme-light) .ui44-detail-list .view-row-label, body:is(.theme-dark, .theme-light) .ui44-detail-list .view-row-value` (@media (max-width: 768px)): font-size: 15px; line-height: 20px.
- `src/styles/44-ui/canonical-system.css:6453` — `body:is(.theme-dark, .theme-light) .ui44-list-row`: gap: 16px; margin: 0; padding: var(--44ui-row-y) var(--44ui-row-x); color: inherit; font-family: var(--44ui-font-app); text-align: left; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:6535` — `body:is(.theme-dark, .theme-light) .ui44-list-row-title`: color: var(--os-color-ink); font: 600 13px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6540` — `body:is(.theme-dark, .theme-light) .ui44-list-row-secondary, body:is(.theme-dark, .theme-light) .ui44-list-row-body, body:is(.theme-dark, .theme-light) .ui44-row-status`: color: var(--os-color-ink-secondary); font: 400 11px/14px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6549` — `body:is(.theme-dark, .theme-light) .ui44-list-row:not(.ui44-list-row-achievement) :is( .dashboard-row-title, .view-row-value, .checkout-summary-title, .social-author-name, .product-review-author, .product-domain-head h3, .social-structured-title, .profile-event-row strong )`: color: var(--os-color-ink); font: 600 13px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6565` — `body:is(.theme-dark, .theme-light) .ui44-list-row:not(.ui44-list-row-achievement) :is( .dashboard-row-subtitle, .dashboard-row-meta, .view-row-label, .product-domain-meta, .social-handle, .social-note, .social-structured-metrics, .profile-event-row time, .profile-event-row span )`: color: var(--os-color-ink-secondary); font: 400 11px/14px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6582` — `body:is(.theme-dark, .theme-light) .ui44-list-row:not(.ui44-list-row-achievement) :is(.social-row-body, .product-domain-body, .profile-event-row p)`: color: var(--os-color-ink); font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6695` — `body:is(.theme-dark, .theme-light) .ui44-list-row-title` (@media (max-width: 768px)): font: 600 17px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6699` — `body:is(.theme-dark, .theme-light) .ui44-list-row-secondary, body:is(.theme-dark, .theme-light) .ui44-list-row-body, body:is(.theme-dark, .theme-light) .ui44-row-status` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6705` — `body:is(.theme-dark, .theme-light) .ui44-list-row:not(.ui44-list-row-achievement) :is( .dashboard-row-title, .view-row-value, .checkout-summary-title, .social-author-name, .product-review-author, .product-domain-head h3, .social-structured-title, .profile-event-row strong )` (@media (max-width: 768px)): font: 600 17px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6720` — `body:is(.theme-dark, .theme-light) .ui44-list-row:not(.ui44-list-row-achievement) :is( .dashboard-row-subtitle, .dashboard-row-meta, .view-row-label, .product-domain-meta, .social-handle, .social-note, .social-structured-metrics, .profile-event-row time, .profile-event-row span )` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6736` — `body:is(.theme-dark, .theme-light) .ui44-list-row:not(.ui44-list-row-achievement) :is(.social-row-body, .product-domain-body, .profile-event-row p)` (@media (max-width: 768px)): font: 400 17px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6813` — `body:is(.theme-dark, .theme-light) .ui44-achievement-icon`: color: var(--os-color-ink); font: 700 11px/14px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6832` — `body:is(.theme-dark, .theme-light) .ui44-achievement-copy`: gap: 4px; text-align: left.
- `src/styles/44-ui/canonical-system.css:6839` — `body:is(.theme-dark, .theme-light) .ui44-achievement-title`: color: var(--os-color-ink); font: 600 13px/16px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:6846` — `body:is(.theme-dark, .theme-light) .ui44-achievement-secondary`: color: var(--os-color-ink-secondary); font: 400 11px/14px var(--44ui-font-app); letter-spacing: 0.
- `src/styles/44-ui/canonical-system.css:6865` — `body:is(.theme-dark, .theme-light) .ui44-achievement-check`: color: var(--os-color-canvas); font: 600 15px/1 var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6928` — `body:is(.theme-dark, .theme-light) .ui44-achievement-toast-eyebrow`: margin: 0; color: var(--os-color-accent); font: 500 10px/13px var(--44ui-font-app); letter-spacing: 0; text-transform: none.
- `src/styles/44-ui/canonical-system.css:6936` — `body:is(.theme-dark, .theme-light) .ui44-achievement-toast-title`: color: var(--os-color-ink); font: 600 13px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6941` — `body:is(.theme-dark, .theme-light) .ui44-achievement-toast-body`: margin: 0; color: var(--os-color-ink-secondary); font: 400 11px/14px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6953` — `body:is(.theme-dark, .theme-light) .ui44-achievement-title` (@media (max-width: 768px)): font: 600 17px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6957` — `body:is(.theme-dark, .theme-light) .ui44-achievement-secondary` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6970` — `body:is(.theme-dark, .theme-light) .ui44-achievement-toast-eyebrow` (@media (max-width: 768px)): font: 500 12px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6974` — `body:is(.theme-dark, .theme-light) .ui44-achievement-toast-title` (@media (max-width: 768px)): font: 600 17px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6978` — `body:is(.theme-dark, .theme-light) .ui44-achievement-toast-body` (@media (max-width: 768px)): font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:6993` — `body:is(.theme-dark, .theme-light) :is(.dashboard-field-label, .profile-edit-label, .external-link-service-name)`: font: 600 12px/15px var(--44ui-font-app); letter-spacing: 0; text-transform: none.
- `src/styles/44-ui/canonical-system.css:7001` — `body:is(.theme-dark, .theme-light) :is(.dashboard-field-label, .profile-edit-label, .external-link-service-name)` (@media (max-width: 768px)): font: 600 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7025` — `body:is(.theme-dark, .theme-light) .ui44-paper-menu-item`: gap: 10px; padding: 0 14px; color: inherit; font: 500 13px/16px var(--44ui-font-app); letter-spacing: 0; text-align: left; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:7093` — `body:is(.theme-dark, .theme-light) .ui44-segmented-item`: padding: 0 14px; color: var(--os-color-ink-secondary); font: 600 13px/16px var(--44ui-font-app); text-align: center.
- `src/styles/44-ui/canonical-system.css:7144` — `body:is(.theme-dark, .theme-light) .ui44-segmented-tabs > [role="tab"]`: padding: 0 14px; color: var(--os-color-ink-secondary); font: 600 13px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7189` — `body:is(.theme-dark, .theme-light) .ui44-paper-menu-item` (@media (max-width: 768px)): font: 500 17px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7198` — `body:is(.theme-dark, .theme-light) .ui44-segmented-item, body:is(.theme-dark, .theme-light) .ui44-segmented-tabs > [role="tab"]` (@media (max-width: 768px)): font: 600 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7214` — `body:is(.theme-dark, .theme-light) .ui44-paper-menu .ui44-paper-menu-item` (@media (max-width: 768px)): font: 500 17px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7511` — `body:is(.theme-dark, .theme-light) .you-mobile-identity`: gap: 8px; padding-top: 16px; text-align: center.
- `src/styles/44-ui/canonical-system.css:7519` — `body:is(.theme-dark, .theme-light) .you-mobile-avatar-link`: color: var(--os-color-ink); text-decoration: none.
- `src/styles/44-ui/canonical-system.css:7529` — `body:is(.theme-dark, .theme-light) .you-mobile-avatar-link .social-avatar`: font-size: 16px.
- `src/styles/44-ui/canonical-system.css:7539` — `body:is(.theme-dark, .theme-light) .you-mobile-identity h1`: margin: 0; overflow-wrap: anywhere; color: var(--os-color-ink); font: 700 26px/32px var(--44ui-font-app); letter-spacing: -0.025em; text-align: center.
- `src/styles/44-ui/canonical-system.css:7572` — `body:is(.theme-dark, .theme-light) .you-navigation-copy strong`: color: var(--os-color-ink); font: 650 15px/20px var(--44ui-font-app); white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:7580` — `body:is(.theme-dark, .theme-light) .you-navigation-copy span`: color: var(--os-color-ink-secondary); font: 400 13px/18px var(--44ui-font-app); white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:7588` — `body:is(.theme-dark, .theme-light) .you-navigation-chevron`: color: var(--os-color-ink-muted); font: 300 26px/1 var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7648` — `body:is(.theme-dark, .theme-light) .os-popover-footer-link.ui44-paper-menu-item`: text-align: center.
- `src/styles/44-ui/canonical-system.css:7743` — `body:is(.theme-dark, .theme-light) .external-item-flat-link`: padding: 0; color: var(--os-color-ink-secondary); font: 500 13px/18px var(--44ui-font-app); letter-spacing: 0; text-transform: none.
- `src/styles/44-ui/canonical-system.css:7864` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-page-title`: font: 700 var(--44ui-type-page-title-size)/var(--44ui-type-page-title-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7869` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-section-title`: font: 700 var(--44ui-type-section-title-size)/var(--44ui-type-section-title-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7874` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-subsection-title`: font: 700 var(--44ui-type-subsection-title-size)/var(--44ui-type-subsection-title-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7879` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-headline`: font: 600 var(--44ui-type-headline-size)/var(--44ui-type-headline-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7884` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-body`: font: 400 var(--44ui-type-body-size)/var(--44ui-type-body-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7889` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-callout`: font: 500 var(--44ui-type-callout-size)/var(--44ui-type-callout-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7894` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-subheadline`: font: 400 var(--44ui-type-subheadline-size)/var(--44ui-type-subheadline-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7899` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-meta`: font: 400 var(--44ui-type-meta-size)/var(--44ui-type-meta-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7904` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-caption`: font: 500 var(--44ui-type-caption-size)/var(--44ui-type-caption-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7909` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-field-label`: font: 600 var(--44ui-type-field-label-size)/var(--44ui-type-field-label-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7914` — `body:is(.theme-dark, .theme-light) .ui44-type.ui44-type-control`: font: 600 var(--44ui-type-control-size)/var(--44ui-type-control-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:7961` — `body:is(.theme-dark, .theme-light) .dashboard-status-pill.studio-publication-status`: padding: 0; font: 400 var(--44ui-type-subheadline-size)/var(--44ui-type-subheadline-line)
    var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:8003` — `body:is(.theme-dark, .theme-light) :is(.ui44-type.ui44-type-callout, .ui44-type.ui44-type-caption, .os-type-body-small)` (@media (max-width: 768px)): font-weight: 400.
- `src/styles/44-ui/canonical-system.css:8037` — `body:is(.theme-dark, .theme-light) :is( .ui44-detail-list .ui44-list-row.ui44-list-row-detail .view-row-label, .ui44-list-row.ui44-list-row-detail .ui44-detail-label )`: color: var(--os-color-ink); font-weight: 600.
- `src/styles/44-ui/canonical-system.css:8048` — `body:is(.theme-dark, .theme-light) :is( .ui44-detail-list .ui44-list-row.ui44-list-row-detail .view-row-value, .ui44-list-row.ui44-list-row-detail .ui44-detail-value )`: color: var(--os-color-ink-secondary); font-weight: 400.
- `src/styles/44-ui/canonical-system.css:8274` — `body:is(.theme-dark, .theme-light) .social-thread-page .social-reply-view-all`: padding: 8px var(--os-row-inset-x) 14px
    calc(var(--os-row-inset-x) + var(--44ui-avatar-inline) + 14px); color: var(--os-color-ink); font-size: var(--os-font-size-body); font-weight: 600; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:8553` — `body:is(.theme-dark, .theme-light) .social-profile-page .social-profile-tabs > [role="tab"]`: margin: 0; padding: 0 18px; color: var(--os-color-ink-secondary); font: 600 14px/18px var(--44ui-font-app); white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:8729` — `body:is(.theme-dark, .theme-light) .social-profile-page .social-profile-tabs > [role="tab"]` (@media (max-width: 768px)): font-size: 15px.
- `src/styles/44-ui/canonical-system.css:8757` — `body:is(.theme-dark, .theme-light) .social-post-row.ui44-list-row-community .social-row-body` (@media (max-width: 768px)): font: 400 15px/21px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:8800` — `body:is(.theme-dark, .theme-light) .social-inbox-conversation-route .social-message-thread-header.ui44-list-row-profile`: gap: 6px; padding: 8px 12px 12px; text-align: center.
- `src/styles/44-ui/canonical-system.css:8812` — `body:is(.theme-dark, .theme-light) .social-inbox-conversation-route .social-message-thread-header .social-message-profile-link`: gap: 6px; text-align: center; color: inherit; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:8849` — `body:is(.theme-dark, .theme-light) .social-inbox-conversation-route .social-message-form .social-message-send`: padding: 0; color: #fff; font-size: 20px; line-height: 1.
- `src/styles/44-ui/canonical-system.css:9050` — `body:is(.theme-dark, .theme-light) .community-v11-members-panel h2` (@media (min-width: 1100px)): margin: 0 0 18px; color: var(--os-color-ink); font: 700 18px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9061` — `body:is(.theme-dark, .theme-light) .community-v11-member` (@media (min-width: 1100px)): gap: 12px; color: inherit; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:9089` — `body:is(.theme-dark, .theme-light) .community-v11-member-copy strong` (@media (min-width: 1100px)): color: var(--os-color-ink); font: 650 14px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9094` — `body:is(.theme-dark, .theme-light) .community-v11-member-copy small, body:is(.theme-dark, .theme-light) .community-v11-members-empty` (@media (min-width: 1100px)): margin: 0; color: var(--os-color-ink-muted); font: 400 13px/17px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9101` — `body:is(.theme-dark, .theme-light) .community-v11-members-view-all` (@media (min-width: 1100px)): margin-top: 20px; padding-bottom: 4px; color: var(--os-color-accent); font: 700 14px/20px var(--44ui-font-app); text-decoration: none.
- `src/styles/44-ui/canonical-system.css:9110` — `body:is(.theme-dark, .theme-light) .community-v11-members-view-all:hover` (@media (min-width: 1100px)): text-decoration: underline.
- `src/styles/44-ui/canonical-system.css:9154` — `body:is(.theme-dark, .theme-light) .community-v11-opening .community-intent-tab` (@media (min-width: 769px)): font: 600 14px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9186` — `body:is(.theme-dark, .theme-light) .community-intent-tab`: padding: 0 14px; color: var(--os-color-ink-secondary); font: 600 13px/16px var(--44ui-font-app); text-decoration: none.
- `src/styles/44-ui/canonical-system.css:9244` — `body:is(.theme-dark, .theme-light) .community-v11-composer-heading h2`: margin: 0; color: var(--os-color-ink); font: 700 22px/26px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9250` — `body:is(.theme-dark, .theme-light) .community-v11-composer-close`: color: var(--os-color-ink-secondary); font: 300 28px/1 var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9264` — `body:is(.theme-dark, .theme-light) .community-v11-composer > textarea`: padding: 14px 16px; color: var(--os-color-ink); font: 400 16px/23px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9290` — `body:is(.theme-dark, .theme-light) .community-composer-intent`: padding: 0 14px; color: var(--os-color-ink-secondary); font: 600 13px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9316` — `body:is(.theme-dark, .theme-light) .community-composer-helper, body:is(.theme-dark, .theme-light) .community-composer-audience`: margin: 0; color: var(--os-color-ink-muted); font: 500 12px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9353` — `body:is(.theme-dark, .theme-light) .community-reference-group-label`: padding: 9px 12px 5px; color: var(--os-color-ink-muted); font: 700 11px/14px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9380` — `body:is(.theme-dark, .theme-light) .community-intent-label`: color: var(--os-color-accent); font: 700 11px/14px var(--44ui-font-app); white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:9386` — `body:is(.theme-dark, .theme-light) .social-rich-reference[data-reference-kind="item"]`: color: var(--os-color-accent); text-decoration: none.
- `src/styles/44-ui/canonical-system.css:9395` — `body:is(.theme-dark, .theme-light) .social-rich-reference[data-reference-kind="person"]`: color: var(--os-color-accent); text-decoration: none.
- `src/styles/44-ui/canonical-system.css:9764` — `body:is(.theme-dark, .theme-light) .os-mobile-search-overlay-field input` (@media (max-width: 768px)): padding: 0; color: var(--os-color-ink); font: 500 16px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9790` — `body:is(.theme-dark, .theme-light) .os-mobile-search-suggestion` (@media (max-width: 768px)): gap: 12px; padding: 8px 4px; color: var(--os-color-ink); font: 500 16px/22px var(--44ui-font-app); text-align: left.
- `src/styles/44-ui/canonical-system.css:9826` — `body:is(.theme-dark, .theme-light) .os-mobile-search-suggestion-secondary` (@media (max-width: 768px)): color: var(--os-color-ink-muted); font-weight: 500.
- `src/styles/44-ui/canonical-system.css:9832` — `body:is(.theme-dark, .theme-light) .os-mobile-search-status` (@media (max-width: 768px)): padding: 18px 4px; color: var(--os-color-ink-muted); font: 500 14px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9839` — `body:is(.theme-dark, .theme-light) .community-edited-label`: margin-left: auto; color: var(--os-color-ink-muted); font: 500 11px/14px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9880` — `body:is(.theme-dark, .theme-light) .community-report-body h2`: color: var(--os-color-ink); font: 700 22px/27px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9885` — `body:is(.theme-dark, .theme-light) .community-report-body p, body:is(.theme-dark, .theme-light) .community-report-body label > span`: color: var(--os-color-ink-secondary); font: 500 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9896` — `body:is(.theme-dark, .theme-light) .community-report-body small`: color: var(--os-color-ink-muted); font: inherit.
- `src/styles/44-ui/canonical-system.css:9915` — `body:is(.theme-dark, .theme-light) .social-row-show-more`: padding: 0; color: var(--os-color-ink); font: 700 13px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:9931` — `body:is(.theme-dark, .theme-light) .community-v11-page .app-header .ui44-type-page-title` (@media (max-width: 768px)): font: 700 32px/36px var(--44ui-font-app); letter-spacing: -0.025em.
- `src/styles/44-ui/canonical-system.css:10094` — `body:is(.theme-dark, .theme-light) :is(.community-v11-page, .community-thread-v11) .social-avatar` (@media (max-width: 768px)): font-size: 11px.
- `src/styles/44-ui/canonical-system.css:10103` — `body:is(.theme-dark, .theme-light) :is(.community-v11-page, .community-thread-v11) .social-row-meta` (@media (max-width: 768px)): gap: 4px; font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10113` — `body:is(.theme-dark, .theme-light) :is(.community-app-page.community-v11-page, .community-thread-v11) .social-row.ui44-list-row-community .social-author-name` (@media (max-width: 768px)): font: 600 13px/18px var(--44ui-font-app); white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:10151` — `body:is(.theme-dark, .theme-light) :is(.community-v11-page, .community-thread-v11) .social-time` (@media (max-width: 768px)): margin-left: auto; font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10160` — `body:is(.theme-dark, .theme-light) :is(.community-v11-page, .community-thread-v11) .community-intent-label` (@media (max-width: 768px)): margin-left: 0; font: 600 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10197` — `body:is(.theme-dark, .theme-light) :is(.community-app-page.community-v11-page, .community-thread-v11) .social-row.ui44-list-row-community .ui44-community-body` (@media (max-width: 768px)): font: 400 15px/21px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10210` — `body:is(.theme-dark, .theme-light) :is(.community-app-page.community-v11-page, .community-thread-v11) .social-row.ui44-list-row-community .social-actions .ui44-row-action` (@media (max-width: 768px)): font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10231` — `body:is(.theme-dark, .theme-light) :is(.community-v11-page, .community-thread-v11) .ui44-community-body` (@media (max-width: 768px)): margin-top: 0; color: var(--os-color-ink); font: 400 16px/23px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10338` — `body:is(.theme-dark, .theme-light) .community-thread-replies-heading h1`: margin: 0; color: var(--os-color-ink); font: 700 24px/29px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10344` — `body:is(.theme-dark, .theme-light) .community-thread-replies-heading span`: color: var(--os-color-ink-muted); font: 600 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10390` — `body:is(.theme-dark, .theme-light) .community-thread-reply-context`: color: var(--os-color-accent); font: 600 12px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10395` — `body:is(.theme-dark, .theme-light) .community-thread-reply .social-row-body`: margin: 0; color: var(--os-color-ink); font: 400 15px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10465` — `body:is(.theme-dark, .theme-light) .community-thread-branch-controls button`: padding: 0 8px; color: var(--os-color-ink-secondary); font: 650 12px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10480` — `body:is(.theme-dark, .theme-light) .community-thread-empty`: gap: 7px; padding: 28px; text-align: center.
- `src/styles/44-ui/canonical-system.css:10490` — `body:is(.theme-dark, .theme-light) .community-thread-empty strong`: color: var(--os-color-ink); font: 700 17px/22px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10495` — `body:is(.theme-dark, .theme-light) .community-thread-empty span`: margin-bottom: 8px; color: var(--os-color-ink-muted); font: 400 14px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10501` — `body:is(.theme-dark, .theme-light) .community-thread-permalink`: color: var(--os-color-ink-muted); font: 600 11px/14px var(--44ui-font-app); text-decoration: none.
- `src/styles/44-ui/canonical-system.css:10534` — `body:is(.theme-dark, .theme-light) .community-thread-composer-context`: gap: 12px; padding: 2px 8px; color: var(--os-color-ink); font: 600 12px/16px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10549` — `body:is(.theme-dark, .theme-light) .community-thread-composer-context button`: color: var(--os-color-ink-secondary); font: 400 20px/1 var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10569` — `body:is(.theme-dark, .theme-light) .community-thread-composer-input.ui44-textarea`: padding: 11px 14px; color: var(--os-color-ink); font: 400 15px/21px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10591` — `body:is(.theme-dark, .theme-light) .community-thread-composer-gate`: color: var(--os-color-ink); font: 650 13px/18px var(--44ui-font-app); text-align: center; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:10669` — `body:is(.theme-dark, .theme-light) .community-thread-replies-heading h1` (@media (max-width: 768px)): font: 700 19px/24px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10890` — `body:is(.theme-dark, .theme-light) .community-thread-composer-input.ui44-textarea` (@media (max-width: 768px)): font-size: 16px.
- `src/styles/44-ui/canonical-system.css:10924` — `body:is(.theme-dark, .theme-light) .community-app-page.community-v11-page .social-rich-link` (@media (max-width: 768px)): color: var(--os-color-accent) !important; font-weight: 700.
- `src/styles/44-ui/canonical-system.css:10929` — `body:is(.theme-dark, .theme-light) .community-app-page.community-v11-page .social-attached-item-card` (@media (max-width: 768px)): column-gap: 12px; margin-top: 4px; padding: 8px; color: var(--os-color-ink); text-decoration: none.
- `src/styles/44-ui/canonical-system.css:10974` — `body:is(.theme-dark, .theme-light) .community-app-page.community-v11-page .social-attached-item-title` (@media (max-width: 768px)): color: var(--os-color-ink); font: 600 15px/19px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10979` — `body:is(.theme-dark, .theme-light) .community-app-page.community-v11-page .social-attached-item-type` (@media (max-width: 768px)): color: var(--os-color-ink-muted); font: 400 13px/17px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:10998` — `body:is(.theme-dark, .theme-light) .community-app-page.community-v11-page .community-post-tag` (@media (max-width: 768px)): gap: 4px; margin-left: auto; color: var(--os-color-ink-muted); font: 400 15px/20px var(--44ui-font-app); white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:11009` — `body:is(.theme-dark, .theme-light) .community-app-page.community-v11-page .community-post-tag .community-intent-label` (@media (max-width: 768px)): color: var(--os-color-ink-muted) !important; font: 400 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:11116` — `.library-sort-options .ui44-paper-menu-item`: gap: 10px; text-align: left.
- `src/styles/44-ui/canonical-system.css:11117` — `.library-sort-options .ui44-paper-menu-item > span`: text-align: center.
- `src/styles/44-ui/canonical-system.css:11179` — `.library-music-release-header h1` (@media (max-width: 700px)): font-size: 22px.
- `src/styles/44-ui/canonical-system.css:11207` — `body:is(.theme-dark, .theme-light) :is(.ui44-button, .os-button), body:is(.theme-dark, .theme-light) :is(.ui44-button, .os-button):is(:link, :visited)`: padding: 15px 16px !important; color: var(--os-color-ink) !important; font: 600 16px/22px var(--os-font-app) !important; letter-spacing: 0; text-align: center !important; text-decoration: none.
- `src/styles/44-ui/canonical-system.css:11273` — `body:is(.theme-dark, .theme-light) .calendar-toolbar .os-button` (@media (max-width: 700px)): padding: 0 !important; font-size: 0 !important.
- `src/styles/44-ui/canonical-system.css:11293` — `body:is(.theme-dark, .theme-light) .ui44-action-button, body:is(.theme-dark, .theme-light) .ui44-action-button:is(:link, :visited)`: padding: 0 16px !important; color: var(--os-color-ink) !important; font: 600 16px/22px var(--os-font-app) !important; text-align: center !important; text-decoration: none !important; white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:11408` — `body:is(.theme-dark, .theme-light) .ui44-flat-track-list .view-track-more`: padding: 0; color: var(--os-color-ink); font: 700 16px/1 var(--os-font-app); letter-spacing: 2px.
- `src/styles/44-ui/canonical-system.css:11464` — `body:is(.theme-dark, .theme-light) .item-community-section .item-community-new-post`: color: var(--os-color-accent); font: 600 15px/1.3 var(--os-font-app); text-decoration: none; white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:11471` — `body:is(.theme-dark, .theme-light) .item-community-empty-state`: gap: 8px; padding: 28px 18px; text-align: center.
- `src/styles/44-ui/canonical-system.css:11505` — `body:is(.theme-dark, .theme-light) .library-achievement-trophy-heading`: gap: 12px; color: var(--os-color-ink); font: 600 17px/1.25 var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:11587` — `body:is(.theme-dark, .theme-light) .library-achievement-row .ui44-achievement-title`: font: 600 16px/1.3 var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:11591` — `body:is(.theme-dark, .theme-light) .library-achievement-row .ui44-achievement-secondary`: margin-top: 3px; font: 400 13px/1.35 var(--44ui-font-app); white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:11642` — `body:is(.theme-dark, .theme-light) .studio-overview-copy`: gap: 3px; text-align: left.
- `src/styles/44-ui/canonical-system.css:11650` — `body:is(.theme-dark, .theme-light) .studio-overview-title`: color: var(--os-color-ink); font: 600 16px/20px var(--44ui-font-app); white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:11660` — `body:is(.theme-dark, .theme-light) .studio-overview-subtitle`: color: var(--os-color-ink-secondary); font: 400 13px/17px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:11670` — `body:is(.theme-dark, .theme-light) .studio-overview-secondary`: color: var(--os-color-ink-secondary); font: 400 12px/16px var(--44ui-font-app); white-space: nowrap.
- `src/styles/44-ui/canonical-system.css:11744` — `body:is(.theme-dark, .theme-light) .studio-artwork-prompt`: gap: 9px; padding: 24px; text-align: center.
- `src/styles/44-ui/canonical-system.css:11763` — `body:is(.theme-dark, .theme-light) .studio-artwork-prompt strong`: font: 700 22px/1.2 var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:11767` — `body:is(.theme-dark, .theme-light) .studio-artwork-prompt small`: color: var(--os-color-ink-secondary); font: 400 15px/1.3 var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:11852` — `body:is(.theme-dark, .theme-light) .studio-achievement-setting-copy strong`: color: var(--os-color-ink); font: 600 15px/20px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:11857` — `body:is(.theme-dark, .theme-light) .studio-achievement-setting-copy span`: color: var(--os-color-ink-secondary); font: 400 13px/18px var(--44ui-font-app).
- `src/styles/44-ui/canonical-system.css:11874` — `body:is(.theme-dark, .theme-light) .studio-overview-status`: color: var(--os-color-ink-secondary); font: 500 12px/16px var(--44ui-font-app); white-space: nowrap.

</details>

#### Source index

##### iOS

- Shared type conventions and spacing: `44OS/DesignSystem/OSDesignSystem.swift`, `OSAppHeader.swift`, `OSExperienceComponents.swift`.
- Dynamic Type environment and accessibility-test overrides: `44OS/App/AppShellView.swift`.
- Studio fixed typography and field gaps: `44OS/Features/Studio/StudioFormComponents.swift`.
- Community text segments, mentions, and URL emphasis: `44OS/Features/Community/CommunityBodyReferences.swift` and `CommunityView.swift`.
- Screen-level overrides are catalogued in the “Files with explicit Swift `.font(...)` modifiers” table above.

##### Web

- Authored CSS sources: `src/app/globals.css` and `src/styles/44-ui/canonical-system.css`.
- CSS assembly: `scripts/application-css.mjs` and `scripts/prepare-surface-css.mjs`; the generated public sheet is a build artifact and is not the source of truth.
- Shared typography component API: `src/components/ui44/Typography.tsx`.
- Rendered text components: `src/components/Social.tsx`, `PublicProfileApp.tsx`, `SectionTabs.tsx`, and feature-specific route/components listed in the screen coverage table.

#### Items to verify in a later parity pass

1. Re-run the iOS audit on a booted simulator with the normal **Large** text setting, recording the exact device/runtime and any accessibility-size comparison.
2. Capture computed styles on a matching iPhone-width browser viewport after the CSS is loaded. Record both viewport CSS pixels and device pixel ratio.
3. Compare page titles, body copy, form labels/inputs, list rows, metadata, buttons, profile text, and Community mentions as matched component pairs. Do not assume an equal point/pixel number means equal rendered size.
4. Keep semantic text scaling/accessibility behavior as a separate acceptance dimension from default-size visual matching.
5. Prefer consolidating local overrides only after each screen’s source values and visual role have been verified against the iOS baseline.

</details>

#### 2026-12-20 — Mobile web UI material audit

**Source-confirmed:** completed the source-only A–Z inventory requested for
mobile web borders, corner radii, panel/input/button materials, shadows, and
responsive overrides across the consumer shell, Home, Community, thread/item/
profile, Library, Store, Account, notifications, inbox, settings, and Studio.
The detailed evidence, selector references, token values, census, exclusions,
and deferred standardization proposal are in
[44OS_MOBILE_WEB_UI_AUDIT.md](44OS_MOBILE_WEB_UI_AUDIT.md). No product code or
generated CSS changed; no runtime acceptance, merge, or deployment was claimed.

#### 2026-12-20 — Apply approved mobile-web neutral border pass

**Source-confirmed:** applied the owner-approved border normalization to the
web styles: neutral panel, hairline, glass, paper, legacy input, canonical
input, button-hover, desktop control-surface, and desktop divider tokens now
use the 14% resting value in both themes; neutral focus borders use 18%. The
ordinary input focus ring was removed so focus is communicated by one border
and the existing background-opacity change. Semantic accent/danger/success/
disabled borders and intentionally borderless wrappers remain unchanged. The
rollback values are preserved in the audit document. Runtime review is still
pending; no merge or deployment was performed.

## Earlier change-log research

Open follow-ups, audit observations, editorial suggestions, and documentation gaps moved from the earlier log. These are historical candidates; current assigned work is above. The suggested public summary is not approved release copy.

<details>
<summary>Earlier change-log follow-ups and research</summary>

#### Web/platform follow-up after the 1.1 native pass

These changes support the current web experience and should be considered for
the first synchronized post-1.1 release rather than silently folded into the
Apple build:

- Web playlist picker and saved-track parity with iOS.
- Web video embeds, YouTube metadata lookup, lazy loading, and release/page
  attachment parity.
- Public and admin exclusion of accounts marked for deletion.
- Supabase RLS/RPC guard that makes deleted profiles behave as not-found to
  anon/authenticated clients and blocks new direct conversations.


#### Audit findings

##### Likely missing from the earlier summary

The repository audit found these user-visible changes that deserve explicit
entries in the internal record:

- Mentioned people and Items can resolve into tappable profile/Item cards
  instead of remaining plain `@` text, with the same destination behavior from
  Community and Search.
- Public profile navigation was simplified to lead with Posts, remove the
  Games tab where it was not part of the profile contract, and keep creator
  content tabs in a deliberate order.
- The Home/Library category model was clarified: Beats and Sample Packs can be
  presented as Assets, while Studio preserves the publishing categories needed
  by creators.
- Games were intentionally hidden from selected iOS Home/Library surfaces while
  desktop-open behavior and Library access remained supported.
- Sign-up now includes age confirmation, region selection is constrained to
  real countries, and the app privacy/disclosure work was recorded for the
  Apple submission path.
- The app icon was replaced with a layered Icon Composer treatment, and
  orientation was locked to portrait except for the book reader.
- Checkout was moved to the browser flow, external checkout was gated to the
  supported storefront, and the 1.1 native scope was made digital-only.
- Native account deletion was wired with a protected-history fallback: the
  login is disabled and the public identity is anonymized when a hard delete
  would damage order, payout, or moderation history.
- Home, Library, and detail surfaces received image-cache and artwork-sizing
  hardening, including smaller decoded images for grid/row contexts.
- Push-token registration, durable notification history, and achievement push
  notifications were added as separate pieces of the notification experience.
- Universal-link routing and Xcode 27 concurrency compatibility are present in
  the current iOS working branch, but their release assignment is not yet
  confirmed.

##### Uncertain or unverified release-history items

- The public web release archive still contains only 1.0. No 1.1 public entry
  should be added until the owner confirms that the Apple 1.1 build shipped.
- Local Xcode source says marketing version 1.1/build 7, while history also
  contains a build-2 resubmission change. The actual App Store Connect build,
  submission date, review result, and release date are not present in the
  repositories.
- The iOS working checkout is on `codex/universal-links-health-ios` with many
  uncommitted files. Those changes must not be presented as the submitted 1.1
  artifact without a clean commit/build identity.
- Web commits after the native 1.1 pass (including video embeds, playlist
  parity, and deleted-account filtering) are source-confirmed but their exact
  production deployment identity is not recorded here.
- User-accepted simulator screenshots establish visual acceptance for several
  surfaces, but they do not establish that the same revision shipped through
  Apple review.
- The editorial site could not be fetched from the current environment, so its
  live page structure was not independently verified. The repository’s
  `src/lib/releases.ts` remains the authoritative local source for public-note
  formatting.


#### Suggested public-facing 1.1 summary

**44OS 1.1 brings the iPhone experience into closer alignment with the web:**
new Studio and Library workflows, playlists and Saved Tracks, richer profiles
and Community interactions, video embeds with YouTube metadata, Calendar and
Events, improved notifications and achievements, a refreshed Account and
navigation system, and a more reliable digital checkout and deletion flow.


#### Documentation gaps to resolve

1. Record the exact App Store Connect version/build, submitted commit, review
   result, and release date for 1.1.
2. Record the web deployment commit/URL identity used for each paired release.
3. Add simulator/device evidence to the 1.1 acceptance checklist for each
   major surface and state (loading, empty, signed-out, error/retry, and role
   permissions where applicable).
4. Confirm whether the current universal-link and Xcode-compatibility commits
   belong to 1.1 or a later maintenance release.
5. Re-fetch the live 44 West editorial page when network access is available
   and compare its actual section/tone conventions with this internal log.
6. Add screenshots or short clips for the most editorially useful changes:
   playlist picker, video embed/lazy loading, mention cards, Assets category,
   Account/Studio rows, and Calendar.


#### Next review order

1. Apply and verify the deleted-account Supabase guard.
2. Start the page-by-page iOS simulator review with Profile/Search and
   Messages, then Account, Studio, Admin, Library, and Home.
3. Record each accepted simulator result here with the build, device, role,
   and data state.
4. Close the 1.1 checklist only after the Apple-submitted build and the web
   deployment identity are known.

</details>


## Consolidation verification notes — 2026-12-07

This documentation pass does not certify current product/task status. The
playlist-cancel assertion described by the original consolidation note has
since been repaired and is covered by the passing `test:playlist-contract` and
`test:music-library-contract` checks. The Printful contract check passes. The
remaining release-gate work is the authenticated mobile runtime audit and the
open owner decisions listed above.

## Completed milestones and historical records

### Documentation consolidation — completed 2026-12-07

- [x] Consolidate the primary references into System, Milestones, and Change Log.
- [x] Preserve the complete typography, Studio audit/checklist, and earlier planning evidence.
- [x] Update document references and repository instructions.
- [x] Organize active work into Mobile and Desktop, with Apple submission under Mobile.

### Earlier M0 — operating model — recorded complete 2026-11-19

The earlier Plan marked its documentation/operating-model work complete. Its
original checkmarks and evidence remain in the snapshot below. This is historical
completion, not sign-off for either current 1.1 milestone.

### Previous M1–M5 — superseded structure

Previous baseline/alignment/testing/release work is now grouped under Mobile;
desktop browser and Tauri work is grouped under Desktop. Future Android/later
release work remains outside these two milestones. The old statuses below are
preserved historical observations and do not define additional active milestones.

## Earlier operating-plan snapshot

Original operating snapshot: 2026-11-19, with later entries including December 5 signup evidence. Its release sequencing and status claims are retained for the upcoming owner review. Kept intact as historical evidence.

<details>
<summary>Earlier operating plan, research sources, and acceptance method</summary>

### 44OS Product & Engineering Operating Plan

**Status:** Active
**Documentation snapshot:** 2026-11-19
**Owner:** 44OS product owner
**Scope:** Product and engineering operations for the web/platform and native iOS products, with a structure that can later include additional software platforms.

This is the single active operating plan for 44OS. It defines how we plan, document, review, verify, and release software. It is not a general business plan. Marketing, legal operations, and customer support operations are outside its scope.

The durable product and architecture reference is [44OS_SYSTEM.md](44OS_SYSTEM.md). Keep the detailed source audit in [44OS_MILESTONES.md#typography-research](44OS_MILESTONES.md#typography-research). This Plan owns active release stages, milestones, decisions, evidence, and deferred engineering work. Do not create parallel System, UI, audit, roadmap, or operating-plan documents.

#### 1. Operating principles

1. **One product, native implementations.** Keep one shared product contract for meaning, access, actions, and user-visible outcomes. Let each platform use its native navigation, controls, accessibility APIs, and visual materials when those differences are intentional and recorded.
2. **One durable reference and one active plan.** Put stable behavior and architecture in the System. Put current work and evidence in this Plan. Code remains the authoritative implementation; document disagreements instead of quietly assuming the document or source is correct.
3. **Pair cross-platform work.** Give a shared product change one issue or milestone and linked work in each affected repository. A platform-only implementation detail can stay in its own repository when it does not change the shared contract.
4. **Preserve evidence and history.** Separate source presence, owner acceptance, local runtime checks, and deployed artifacts. Keep completed decisions and previous plans in Git history or the archive; do not repeat settled reviews without a meaningful change in code or contract.
5. **Release deliberately.** A merged change, GitHub check, deployment, or App Store draft is not by itself owner approval to release. Web deployment and Apple submission/release are separate gates.
6. **Protect existing work.** Before editing, review Git status in both repositories. Do not reset, clean, overwrite, or commit unrelated work. Preserve untracked files and local configuration.
7. **Keep scope small enough to verify.** Plan work by user journey or component contract, not by an unbounded rewrite. Accessibility, permissions, loading/error states, and data ownership are part of the contract, not later polish.

#### 2. Product versions and current release state

##### Version language

- **Product version** is the release name communicated to customers in the App Store and the 44OS public release notes. It is not a Git commit, build number, internal package version, or deployment ID.
- **1.0** is the released product baseline for this operating plan.
- **1.1** is the next planned product release. Its purpose is to bring the iOS experience up to the accepted 1.0 web/product state and ship the agreed iOS refinements. The precise 1.1 delta must be reviewed and approved before implementation is called complete.
- After 1.1 ships, later product work should be proposed as 1.2 or later. Do not silently move unreleased features into a release after its scope is accepted.
- The public 1.0 release notes should remain 1.0. Add public 1.1 notes after the 1.1 App Store release, using only customer-visible changes selected for that release.
- Xcode's marketing version and App Store Connect's app-version entry must identify the same iOS product release. The Apple build string distinguishes a particular uploaded artifact and is not the public product version.
- The web package manifest currently says 0.1.0 and is marked private. Do not present it as a customer release version. In a later implementation decision, determine whether it is internal package metadata or should be synchronized; do not change it as part of this documentation pass.
- For any release, record the exact source commit(s), platform build identifiers, public product version, environment, and release decision. If a repository uses a separate deployment ID, record it rather than treating it as a product version.

Apple distinguishes its user-visible version from the build string and says the version should match App Store Connect. App Store Connect presents its version as the customer-facing App Store version. Follow Apple's current constraints when preparing an archive; this Plan does not change any Xcode, package, App Store Connect, or release value.

##### Snapshot observed on 2026-11-19

These facts are intentionally separated by source and evidence. They do not all describe a shipped artifact.

| Surface | Observed value | Evidence and limit |
| --- | --- | --- |
| Public 44OS Release Notes at https://44os.com/releases | One visible entry: 44OS 1.0, dated July 23, 2026 | The page was fetched after the release-note update and showed the 1.0 heading/date. The platform source is src/lib/releases.ts; the update is in commit 5cd0352. The page content was checked, but the deployed artifact’s full commit identity was not independently matched. |
| App Store current version | 1.0 Ready for Distribution | Owner-provided App Store Connect version-list screenshot, 2026-11-19. |
| App Store Connect next version | 1.1 Prepare for Submission; Build section showed no build attached | Owner-provided App Store Connect screenshot, 2026-11-19. This proves the visible draft state at that time, not a later upload. |
| Xcode app target in local iOS checkout | Marketing version 1.1, build 7 | Source-confirmed in 44OS.xcodeproj/project.pbxproj in the local iOS worktree. That file is modified and the repository has many pre-existing uncommitted changes; this is not evidence that build 7 was uploaded or that 1.1 shipped. |
| Web package manifest | 0.1.0, private package | Source-confirmed in platform package.json; it is internal package metadata, not the public 1.0 release label. |
| Platform repository | main at 2106293 at inspection | Web working tree was clean before this documentation change. |
| iOS repository | Branch codex/universal-links-health-ios, with many modified/untracked files | Inspection found pre-existing work, including source, tests, project settings, and deleted local documentation. Preserve it. The repository was not changed for this Plan. |

Treat this table as a dated snapshot. Update it when a version, draft, build, branch, or deployed identity changes; do not turn the snapshot into a permanent claim.

##### Web deployment evidence — 2026-11-24

- Owner-approved web deployment source: platform commit `460d5f3b` (`main`), pushed to `origin/main`.
- Environment: production Vercel project serving `https://app.44os.com`; the domain returned HTTP 200 after the push.
- Supabase: migration `20261124030000_content_aware_studio_sections.sql` applied to the linked production database and confirmed in the remote migration list.
- Verification: strict TypeScript check and `next build` passed. Repository-wide lint still reports pre-existing React Compiler errors in unrelated files; no new lint error was introduced by the loading-state changes.
- Scope: Studio asset/section work, route-level loading states, and the accepted web Studio parity changes. iOS remains intentionally undeployed.

#### 3. Public research basis

The recommendations below adapt public guidance to a small, multi-platform product. They describe what the cited material publicly says; they do not claim access to any company's private operating process.

- **Apple Human Interface Guidelines:** Apple's public guidance emphasizes designing for the strengths and conventions of each supported platform, familiar components, accessibility, and consistent user expectations. 44OS should align core actions and outcomes while allowing iOS and web to use native presentation. [HIG design principles](https://developer.apple.com/design/human-interface-guidelines/design-principles) · [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)
- **Apple app versioning:** Apple's documentation distinguishes the user-visible version from the build string and says the bundle version should match the version entered in App Store Connect. [Version-number glossary](https://developer.apple.com/help/glossary/version-number/) · [Prepare an app for distribution](https://developer.apple.com/documentation/Xcode/preparing-your-app-for-distribution) · [App Store Connect version information](https://developer.apple.com/help/app-store-connect/reference/app-information/platform-version-information/)
- **Google platform translation:** Google's design guidance recommends translating user flows into the destination platform's conventions, considering the platform and its users before final styling. This supports documenting task outcomes separately from native presentation. [Translate iOS designs to Android](https://developer.android.com/design/ui/mobile/guides/foundations/translate-designs)
- **Spotify Encore public material:** Spotify describes a shared design-system foundation with local systems that can serve different product areas. This supports a 44OS contract plus documented platform-specific implementations, not an assumption that Spotify's internal process should be copied. [Spotify Engineering: Applying the Facade Pattern](https://engineering.atspotify.com/2024/02/applying-the-facade-pattern-on-spotify-for-artists)
- **USWDS public guidance:** the U.S. Web Design System documents token roles and accessibility guidance as parts of a design system. This supports documenting purpose and accessible use with tokens/components rather than recording isolated values only. [USWDS design tokens](https://designsystem.digital.gov/design-tokens/) · [USWDS accessibility](https://designsystem.digital.gov/documentation/accessibility/)
- **GitHub collaboration guidance:** GitHub documents branches and pull requests as a way to isolate, discuss, review, and validate changes before they enter a base branch. Use a lightweight paired-branch/PR practice for shared 44OS changes. [GitHub flow](https://docs.github.com/en/get-started/using-github/github-flow) · [About pull requests](https://docs.github.com/en/pull-requests/get-started/about-pull-requests)

#### 4. Documentation and repository ownership

##### Canonical documentation

| Artifact | Location | Owns |
| --- | --- | --- |
| Stable product and architecture reference | Platform repo: Other/44OS_SYSTEM.md | Product terms, shared behavior contracts, security/data authority, repository boundaries, stable design/accessibility rules, and intentional platform differences. |
| Active Product & Engineering Operating Plan | Platform repo: Other/44OS_MILESTONES.md | Current product version stage, engineering workflow, milestone status, parity records, decisions, evidence, release gates, and deferred work. |
| Detailed typography audit | Platform repo: Other/44OS_MILESTONES.md#typography-research | The prior source-level iOS/web typography inventory. Keep it as a linked specialist reference and refresh it only when a typography parity task calls for it. |
| Contributor instructions | AGENTS.md in each repository | Repository-specific safety, editing, test, branch, and release instructions. Keep each file pointed to the canonical System and Plan; do not copy the full product reference into each repository. |
| Implementation truth | Source files in the owning repository | What currently builds and runs. If source behavior differs from the accepted product contract, record a parity issue and resolve it; do not conceal the mismatch by editing only documentation. |
| Historical plans | Platform repo: Other/archive/ | Superseded planning context retained for reference. Archived material is not the current instruction. |

The stable System and active Plan remain in the platform repository because its contributor guidance names them as the canonical shared documents. The iOS AGENTS.md points contributors there. Update that ownership model only through a deliberate documentation change, not by creating a second iOS plan.

##### Repository responsibilities

| Repository | Owns | Does not own |
| --- | --- | --- |
| 44-platform at /Users/miro/Developer/44OS | Next.js web and mobile web, the Tauri web shell, Supabase schema/RLS/RPC, server/API contracts, email, payments, and production web behavior | SwiftUI implementation or Apple signing/submission settings |
| 44ios at /Users/miro/Developer/44OS-iOS | Native SwiftUI iPhone implementation, native playback/device behavior, iOS tests, signing, and App Store artifacts | Supabase production policy/schema or web application implementation |
| Future Android repository | Native Android presentation and device behavior, using shared 44OS product contracts and backend APIs | A separate product meaning or independent business rules |
| Future desktop browser/Tauri work | Desktop responsive web and shell-specific window/integration behavior | A second web product or a divergent source of business rules |

The platform repository remains authoritative for server data, authorization, business rules, protected assets, payments, and public API contracts. Each client owns its presentation and device-specific behavior. Desktop browser, Tauri, and Android remain deferred in the current 1.1 mobile/iOS effort.

#### 5. Shared product contract and platform expression

For each shared concept, document:

- User goal and entry points.
- Content/data meaning and authoritative source.
- Actions and expected outcomes.
- Access, role, entitlement, and permission rules.
- Loading, empty, signed-out, disabled, pending, success, failure, and retry states that apply.
- Accessibility: names, focus/VoiceOver behavior, Dynamic Type or browser zoom, contrast, target size, keyboard/switch access, and reduced-motion behavior as relevant.
- Shared design-token roles and constraints for color, typography, spacing, shape, motion, and layering.
- Web and Swift implementation entry points.
- Intentional platform differences and their rationale.
- Evidence and the specific revision/environment it applies to.

Describe component contracts by role, anatomy, inputs, actions, and states. Keep exact implementation details and code in source. Avoid duplicated screen-specific rules where a shared contract or component can express the same behavior, but do not force visually identical controls when the platform convention differs. A difference is intentional only when the task still works, the user-visible outcome remains coherent, and the rationale is documented.

##### Current cross-platform source map

Paths below were checked to exist in the current checkouts on 2026-11-19. They identify likely entry points, not complete implementation inventories or proof of parity.

| Product concept | Web entry points | Swift entry points | Contract and known comparison |
| --- | --- | --- | --- |
| Toolbar and primary navigation | src/components/Topbar.tsx, src/components/MobileToolbar.tsx | 44OS/DesignSystem/OSAppHeader.swift, 44OS/DesignSystem/OSDesignSystem.swift, 44OS/Features/Home/HomeView.swift | Same destinations and action intent; responsive web controls versus native navigation/materials. |
| Artwork cards and item detail | src/components/PublicArtwork.tsx, src/app/store/item/[identifier]/page.tsx, src/components/LibraryItemDetail.tsx | 44OS/Features/Home/HomeContent.swift, 44OS/Features/Item/ItemDetailView.swift, 44OS/Features/Library/LibraryItemDetailView.swift | Same item identity, artwork intent, content hierarchy, and actions; compare actual crop, ambient treatment, metadata, states, and spacing. |
| Track lists and playlists | src/components/PlaylistTrackList.tsx, src/components/PlaylistApp.tsx, src/components/SavedTracksLibrary.tsx, item route above | 44OS/Features/Library/LibraryExperienceViews.swift, 44OS/Features/Library/LibraryView.swift, 44OS/Features/Item/ItemDetailView.swift | Same track identity, artist destination, playback, row-menu outcome, and playlist editing; native menus and web hover/focus affordances may differ. |
| Community | src/app/community/page.tsx, src/app/community/thread/[id]/page.tsx | 44OS/Features/Community/CommunityView.swift, 44OS/Features/Community/ItemCommunitySection.swift | Same feed meaning, tags, mentions, post/reply actions, permissions, and error outcomes. |
| Profiles | src/app/profile/[username]/page.tsx | 44OS/Features/Profile/PublicProfileView.swift | Same public identity and relationship intent; verify owner/visitor, loading, empty, and error states. |
| Notifications | src/app/notifications/page.tsx, src/lib/achievementNotifications.ts | 44OS/Features/Notifications/NotificationView.swift, 44OS/Features/Notifications/NotificationStore.swift | Same event meaning, deduplication, read state, artwork/avatar, and destination; push permission/delivery is device-specific. |
| Library | src/components/LibraryApp.tsx, src/components/PlaylistApp.tsx, src/components/SavedTracksLibrary.tsx | 44OS/Features/Library/LibraryView.swift, 44OS/Features/Library/LibraryExperienceViews.swift, 44OS/Features/Library/LibraryItemDetailView.swift | Same save/ownership/history meaning and supported actions; grid/list layout can follow platform conventions. |
| Radio | src/app/radio/page.tsx | 44OS/Features/Radio/RadioView.swift | Same station/now-playing meaning and playback intent; system media controls, toolbar presentation, and materials may be native. |

Recheck paths when a component moves. Add a new row only when it represents a durable shared concept worth tracking; do not expand this into a file-by-file inventory.

#### 6. Evidence and parity review method

Use exactly these evidence labels in milestone records:

- **Source-confirmed:** named behavior or structure exists in a named repository revision. Does not prove runtime success.
- **User-accepted:** the product owner explicitly accepted the observed behavior or appearance. Record scenario/date if known. Does not prove parity or deployment.
- **Locally verified:** exercised on a named source revision/build, device or simulator, viewport, account role, data/entitlement state, and relevant success/failure path.
- **Deployed and identity-matched:** deployed behavior was checked and the live artifact was matched to a commit/build identifier. A URL, successful push, or screenshot alone is insufficient to prove that identity.

A parity record includes concept and journey, expected contract, account/role/data prerequisites, web revision and result, iOS revision and result, states exercised, evidence links/captures, intentional differences, reviewer/date, and outcome or follow-up. If proof is missing or incomplete, label it unverified rather than treating the lack of a reported bug as success.

##### Page-by-page review loop

1. Choose one journey/surface and define the user outcome before comparing pixels.
2. Confirm both repository states, revisions, app/build identity, account role, entitlement, content, and network assumptions. Preserve dirty work; never treat another branch's uncommitted source as a release.
3. Read the shared contract and relevant web/Swift entry points.
4. Exercise corresponding local builds through loading, success, empty, signed-out, permission-denied, failure/retry, and mutation states that apply. Include accessibility and text-size checks for the control being reviewed.
5. Record matches, differences, evidence, and accepted native exceptions. If the shared contract changes, update the System and linked work items in this Plan.
6. Create linked implementation tasks for each affected repo. Verify each platform separately and rerun only the relevant checks.
7. Close the parity item only when evidence supports the contract on both clients or the owner approves a documented exception. Link prior evidence so unchanged surfaces do not need to be re-audited without cause.

#### 7. Change, review, and release workflow

##### From proposal to merged implementation

1. **Describe the change:** user problem, desired outcome, affected surfaces, permissions/data implications, and acceptance criteria.
2. **Classify it:** shared contract change, platform-specific presentation, or server/data change. Identify repository owners from the System.
3. **Review state:** inspect both repositories' branches, diffs, and untracked files before editing. Ask the owner when existing local work creates a conflict; do not reset or overwrite it.
4. **Plan it:** add one milestone/issue in this Plan and linked implementation issues for affected repositories. Record dependencies and out-of-scope work.
5. **Implement by repository:** use paired milestone branches such as codex/<milestone>-platform and codex/<milestone>-ios when both clients change. Keep commits focused. Do not put SwiftUI in the platform repo or server policy in the iOS repo.
6. **Review before merge:** open a pull request for each repository with summary, contract change, screenshots/runtime evidence where relevant, checks, and paired PR/issue link. GitHub review/checks inform the decision but do not themselves authorize production release.
7. **Verify:** run the repository-required checks that fit the change, then the focused local scenario and accessibility pass. Record results against the exact revision.
8. **Update docs:** update the System if a durable product contract changed; update this Plan with current status/evidence. Update release notes only for customer-visible changes assigned to the upcoming product release.
9. **Merge separately from release:** merge approval does not mean deploy, submit to Apple, or announce the release. Obtain the owner's explicit release decision for each production action.

##### Quality gates

- **Web/platform:** relevant lint, strict typecheck, production build, contract/security checks, and a focused browser smoke/viewport review. Follow platform AGENTS.md and select checks appropriate to changed areas.
- **iOS:** bash scripts/swift_syntax_check.sh, the 44OS-Unit scheme, focused 44OS-UI smoke test on a representative iPhone, and physical-device acceptance for a release candidate. Follow iOS AGENTS.md.
- **Cross-platform behavior:** test matching account/content/network states on both implementations; record intentional platform differences.
- **Security/data:** server-side authorization and RLS/RPC contracts remain authoritative; never rely on hidden UI for access control. Run relevant database/security checks for backend changes.
- **Documentation-only work:** check links/references and git diff --check; do not edit application code or version settings as a side effect.
- **Release approval:** owner decides whether/when to deploy web or submit/release Apple artifacts. Record commit/build/version and outcome. For the current iOS sequence, respect the iOS repository gate: complete the device acceptance pass, record the submitted commit/build and App Store outcome, and do not deploy platform catch-up changes before the agreed Apple/device release gate.

#### 8. Milestones

Statuses refer to this operating snapshot and are not claims that code work has shipped.

##### M0 — Establish the operating model and reconcile documentation
**Status: Complete — 2026-11-19**

- [x] Update the canonical System to define stable ownership, version vocabulary, platform differences, and relationship to this Plan.
- [x] Replace the old parity-only Plan with this Product & Engineering Operating Plan at the canonical path.
- [x] Preserve the replaced Plan in Other/archive/ only after the replacement is complete and checked.
- [x] Record public research, repo ownership, current release/version evidence, source map, workflow, milestones, and deferred work.
- [x] Check all local document/source references, review the complete diff, and run git diff --check in the platform repo.
- [x] Confirm only documentation files changed; leave the dirty iOS checkout, app/package settings, database, code, and deployments untouched.

##### M1 — Lock the 1.0 baseline and agree the 1.1 delta
**Status: Open**

- [ ] Confirm the customer-visible 1.0 baseline across the public release notes and current App Store release, and capture the source/build/deployment identities where available.
- [ ] Reconcile the 1.1 draft in App Store Connect with the Xcode marketing version and the build string intended for the first upload; do not infer upload status from local build settings.
- [ ] Decide whether web package.json 0.1.0 is purely private package metadata or should be updated in a later implementation task. It is not the customer-facing product version today.
- [ ] Build the 1.1 surface-by-surface scope from accepted web changes and confirmed iOS gaps. Mark every candidate with evidence and an owner decision. Do not label incomplete or speculative work as “already in 1.0” or “done in 1.1.”
- [ ] Record a 1.1 acceptance checklist with shared journeys, deliberate native differences, data/role states, and accessibility checks.

##### M2 — Implement the approved iOS 1.1 alignment
**Status: Open; no code synchronization is part of M0**

- [ ] **Signup Terms, web and iOS 1.1.** December 5 policy revision and archived prior Terms, shared signup configuration, versioned opt-in, and atomic receipt are in the working copies. Locally verified on 2026-12-05: web build and legal routes, 20 rollback-only database assertions, 10 native auth unit tests, and the signup checkbox UI smoke on iPhone 17 simulator (iOS 26.5). Ship web signup with legacy Auth compatibility until 1.1 is available. Before production, confirm legal review, verify the release configuration and dated Terms URL in staging, and record the deployment and migration. The web Support article includes the signup route for older iOS. Leave existing-user email and re-acceptance out of this release.
- [ ] Implement only the accepted 1.1 delta in the iOS repository, preserving existing uncommitted work and following its contributor instructions.
- [ ] **Community New Post composer image parity.** Web and iOS now use the same embedded-image composer geometry: ambient shell surface, 22px outer radius, 11px image radius/inset, 12px image-to-caption gap, natural image aspect ratio, and compact 120px caption when an image is attached. Source-confirmed and locally verified on 2026-12-20; authenticated Xcode acceptance remains with the owner.
- [ ] Work through navigation/toolbars, artwork/item details, shared track lists and playlists, Community, profiles, notifications, Library, and Radio using the source map as a starting point.
- [ ] Review the web Add to Playlist full-screen paper picker on mobile and desktop: verify the shared Studio-style rows, Library plus artwork for Create New Playlist, Your Playlists section, playlist artwork and single-line titles with track counts, selection, and create-name-then-add flow across shared entry points. Source: `src/components/PlaylistPicker.tsx`, `src/components/ui44/Spacing.tsx`, `src/lib/domain/playlists.ts`, and `src/styles/44-ui/canonical-system.css`. Type-check passed on 2026-11-19; visual and interaction acceptance remains pending.
- [ ] Verify the Radio toolbar on web and iOS: icon-only Add to Playlist at left opens the existing picker for the synchronized station track, and standalone Share is at right. Check signed-out/no-track disabled states and that the target remains the displayed Radio track if another on-demand track is active. Source references: `src/app/radio/page.tsx`, `src/components/Topbar.tsx`, `44OS/Features/Radio/RadioView.swift`. Local iOS build/install passed on 2026-11-19; visual and interaction acceptance remains pending.
- [ ] Verify Discover’s shared Books/Merch 3:4 portrait cards (with square cards for other categories) and deterministic Merch ordering on both web and iOS using the same representative catalog items.
- [ ] Verify the seven Discover tabs appear in the shared order and Browse Merch opens the complete Merch list on both clients.
- [ ] Keep iOS-specific navigation, Liquid Glass/materials, native controls, Dynamic Type, system menus, and permission prompts native when behavior and outcomes still match the shared contract.
- [ ] For each mismatch, create linked web/iOS work where both platforms change. Do not introduce new product scope during catch-up without recording and approving it separately.
- [ ] Update the System and this Plan when accepted contracts or evidence change.

##### Radius test preview — 2026-12-20

- [x] Added the preview-only `/ui-test` route to compare the observed mobile-web radius families with the proposed consolidated ladder.
- [x] The page renders current and proposed specimens with the active 14% neutral border and Glass material, lists known usages, and shows the explicit consolidation decisions.
- [x] Route-level typecheck, targeted ESLint, `git diff --check`, and browser verification passed; no production behavior or token values are changed by the preview page.
- [x] Applied the owner-approved mobile-web radius hierarchy to the CSS bridge: 11px artwork/media, 12px nested fields, 14px compact surfaces, 16px system surfaces, 22px content/social surfaces, 999px pills, and 50px circles.
- [x] Matched the mobile New Post toolbar-to-editor opening gap to the shared 16px hub opening rail; CSS regeneration, strict typecheck, targeted lint, whitespace checks, and live mobile measurements passed.
- [x] Normalized the New Post composer’s unfocused and focused textarea states to the same 22px content radius; image-attached caption text remains transparent inside the 22px outer surface.
- [x] Extended the 11px artwork family to Admin Featured Release preview/history, Admin release detail, and Social Media capture; Admin user rows now use 16px outer padding while avatars remain circular. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Applied the mobile 16px inset cohesion pass to profile posts, Item Community empty states, detail-section rails, Admin editor/metadata interiors, Social Media capture sides, New Post image-preview spacing, Inbox conversation wrappers, and the playlist picker shell. The conversation route keeps its 16px fixed page rail without a duplicate inner horizontal inset. Full-bleed routes and compact control internals remain deliberate exceptions. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Increased mobile Item Community empty-state vertical padding to 32px while retaining the 16px side rail, and aligned shared track-row numbers to the leading edge with a 16px number-to-copy gap. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Sized the mobile track-number column to the active font’s `2ch` two-digit width, right-aligned the numeral, and kept the title/artist copy 16px afterward. The narrow-screen page rail is consistently 16px. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Unified Store/Library item-page cover and Radio hero artwork to the shared 11px artwork radius across responsive surfaces. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Split the artwork radius bridge into panel-direct, nested-panel, and floating-artwork families. All three remain 11px initially so the change is structural and visually non-breaking; each family can now be tuned independently. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Split published Community post image attachments into a fourth, independently tunable artwork family while keeping the current 11px value. The New Post composer preview remains panel-direct. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Applied the first independent artwork-family tuning pass: floating artwork and published Community post image attachments use 16px, nested-panel artwork uses 8px, and panel-direct artwork remains 11px. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Applied the second artwork-family tuning pass for review: floating artwork and Community post image attachments use 18px, nested-panel artwork uses 4px, and panel-direct artwork uses 8px. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Adjusted nested-panel artwork to 6px for review; floating artwork and Community post attachments remain 18px, and panel-direct artwork remains 8px. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Settled nested-panel artwork at 8px, matching panel-direct artwork; floating artwork and Community post attachments remain 18px. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Aligned the mobile Radio hero to item-page geometry: removed the visible Now Playing eyebrow, added the 16px toolbar-to-artwork rail and 32px side inset, restored 32px artwork-to-title, 4px title-to-artist, and 16px artist-to-play spacing, and reduced the play control to 56px. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Increased the Radio artist-to-play control spacing to 32px to match the major breathing rhythm. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Reduced the mobile Radio play control to 48px while retaining its 24px play glyph. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Enlarged the Radio triangle glyph to 32px inside the 48px play control. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Restored the Radio triangle glyph to 24px inside the 48px play control after review. Source-confirmed on 2026-12-20; owner visual acceptance remains open.
- [x] Applied the item-page vertical rhythm pass across Store and Library detail sections: 32px between major sections, 16px from section headings to content, 16px media-to-caption spacing, and 4px title-to-artist spacing. Regenerated application CSS, strict typecheck, playlist/mobile-safe-area contracts, and live localhost measurements passed; owner visual acceptance remains open.
- [x] Added one-track-ahead buffering to the shared web `MusicPlayerProvider` for standard queues used by Store/Library item pages, Home/Discover, and playlists. A second hidden audio element warms only the immediate next track and is adopted on automatic advance; Radio remains unchanged. Source-confirmed and contract/type checks passed on 2026-12-20; owner playback acceptance remains open.
- [x] Removed track-list hover presentation across mobile and desktop web: no hover row/paper highlight, no hover play/number swap, no hover-only overflow-title animation, and no browser title tooltip. Keyboard focus and explicit playing/selected states remain available. Regenerated application CSS; strict typecheck, playlist/mobile-safe-area contracts, ESLint, and whitespace checks passed on 2026-12-20; owner visual acceptance remains open.
- [x] Hardened the unified web Library filter: sort, format, and creator selections persist for the browser session, Release Date remains available across format changes, invalid saved selections fall back to All, and changing a filter returns the library scroller to the collection start. Repeated localhost browser checks covered filter reopen, route revisit, release-date sorting, format/creator filtering, and visible-card counts; typecheck, targeted ESLint, and whitespace checks passed on 2026-12-20.
- [x] Restored the compact mobile toolbar geometry to an 8px vertical rail (60px content band) with 16px horizontal insets. Home, Community, and Library retain a sticky toolbar on mobile; item-detail routes keep their existing toolbar treatment. CSS was regenerated and whitespace checks passed on 2026-12-20.
- [x] Kept the Home/Discover, Community, and Library toolbars transparent over the fixed ambient app shell so they read as a natural continuation of the page at rest and while sticky-scrolling; Store/Library item-detail toolbars remain transparent as before. Source history and fresh localhost route checks confirmed the shared treatment.
- [x] Added scroll-aware ambient toolbar treatment for Home/Discover, Community, and Library: the toolbar is transparent at scroll position zero, then paints the same viewport-sized ambient gradient once content moves underneath it. Browser verification confirmed both states on Community; typecheck, targeted lint, CSS regeneration, and whitespace checks passed on 2026-12-21.
- [x] Set a 16px mobile opening rail beneath the toolbar for Community, Library, Notifications, Messages, Studio, and Admin first content surfaces. Desktop layout remains unchanged; CSS was regenerated and strict typecheck/whitespace checks passed on 2026-12-21.
- [x] Set the mobile Studio and Admin overview-card grids to a 16px gap in both axes, replacing the cramped 4px card spacing. Desktop layout remains unchanged; CSS was regenerated and strict typecheck/whitespace checks passed on 2026-12-21.
- [x] Set mobile Studio create/edit routes to a 16px toolbar-to-artwork opening inset across music, video, book, asset, game, and event forms; Studio’s overview-card grid now uses an 8px gap while Admin remains at 16px. Desktop layout remains unchanged; CSS was regenerated and strict typecheck/whitespace checks passed on 2026-12-21.
- [x] Unified the mobile Home/Discover and Library filter menu to a 20px inset on all four edges and a 16px icon-to-select gap; its rows remain 48px tall. CSS was regenerated and strict typecheck/whitespace checks passed on 2026-12-21.
- [x] Kept the mobile filter’s internal panel padding at 8px top/bottom with 48px rows and 22px icon boxes, and set a 4px trigger-to-panel gap; visible panel-edge-to-square gaps resolve to 21px while the horizontal inset remains 20px.
- [x] Tightened the mobile filter’s top/bottom panel padding to 4px, making the visible panel-edge-to-square gap 17px while retaining 48px rows, 22px icon boxes, and 20px horizontal insets.
- [x] Set the mobile filter select height to 48px with 12px vertical padding so labels remain fully visible and vertically centered beside their icons.
- [x] Removed the vertical gap between mobile Home/Discover and Library filter rows while retaining the 16px system insets and control padding.
- [x] Replaced the Home/Discover and Library filter rows’ native select sheets with an accessible in-app paper menu aligned from the icon rail to the caret rail; live localhost verification confirmed opaque rendering, aligned bounds, and a working sort selection.
- [x] Restored the filter icons and caret after the geometry review; custom filter menus now have flat top corners with no top border and rounded lower corners.
- [x] Aligned custom filter option labels with the selected-value text rail by adding the icon-to-text offset inside the menu.
- [x] Expanded custom filter menus to the full parent-popover width and added an icon-rail selected-option checkbox, while preserving aligned option text and paper styling.
- [x] Changed the selected filter indicator to a traditional checkmark and restored a straight top divider on the dropdown menu while retaining flat top corners.
- [x] Made filter icons and carets stay white while a menu is open; only non-default selections use the accent blue indicator. Removed Clear Filters actions so each field can be reset independently, and renamed the default creator choice to “All Creators.”
- [x] Kept the outer filter button neutral when filters are active, colored only its three filter lines, removed caret accent coloring, and widened the filter surface so “Recently Added” remains on one line.
- [x] Made filter-popover width selection-aware: the default Release Date geometry stays narrow, while a Recently Added selection expands the shared popover and menu to the wider fit.
- [x] Made creator/format filters contextual: changing format preserves the selected creator when matching items exist, otherwise resets only that creator selection to All Creators.
- [x] Corrected the custom dropdown’s horizontal geometry by shifting its left edge one pixel and preserving the right-edge alignment with the parent popover.
- [x] Aligned the mobile Studio add menu with the shared Home/Discover and Library filter: 16px regular labels at 21px line-height, a 16px icon-to-label gap, and a 4px trigger-to-popover gap. CSS was regenerated; live 420px browser verification confirmed the computed values and whitespace checks passed on 2026-12-21.
- [ ] Owner visual acceptance remains open after reviewing the updated Community, New Post, Studio, Home/Store artwork, and form surfaces.

##### M3 — Verify and prepare the iOS 1.1 release candidate
**Status: Open**

- [ ] Complete the iOS syntax/unit/UI checks required by the iOS repo and a focused manual test on a representative iPhone plus a physical-device acceptance pass.
- [ ] Test key roles, saved/unsaved states, loading/empty/error paths, playback/permissions, and accessibility behavior affected by the 1.1 delta.
- [ ] Select the intended archive version/build in Xcode, confirm it matches the 1.1 App Store Connect draft, upload the build, and verify the build that ASC associates with the draft. This is an implementation/release task, not a documentation action.
- [ ] Confirm public release notes, version strings, commit/build identities, and App Store metadata describe the same approved release.
- [ ] Hold submission and release for the product owner's explicit decision.

##### M4 — Release and close 1.1
**Status: Open**

- [ ] Record the exact iOS submitted commit/build, submission date, App Store review result, release date, and device-acceptance evidence.
- [ ] Deploy any paired web changes only at the agreed release gate; record platform commit and deployed artifact identity.
- [ ] Add 1.1 to the public editorial release page when it is actually released, with only customer-visible changes included.
- [ ] Mark the shared release complete only after web and iOS release identities and behavior have been checked; record accepted exceptions and any follow-up.
- [ ] Archive or resolve 1.1 parity records without deleting their evidence.

##### M5 — Operate later releases and add platforms
**Status: Future**

- [ ] Start 1.2 work after 1.1 is released and its closeout is recorded.
- [ ] Use the same change, review, evidence, and release workflow for each new product release.
- [ ] When Android begins, create its implementation repository and contributor instructions that point to the shared System and Plan; add Android source references and platform differences to the same contract records.
- [ ] Revisit documentation layout only when the existing System and Plan no longer serve their stated roles. Keep the number of canonical references small.

##### Deferred from the current mobile 1.1 effort

- **Desktop browser parity** — review wider responsive layout, keyboard/focus behavior, desktop-only actions, and side rails after mobile web/iOS 1.1 alignment.
- **Mac/Windows Tauri behavior** — assess shell-specific window controls, notification bridge, deep links, and release packaging separately. Tauri loads the web application; it is not a separate implementation of the entire product.
- **Android implementation** — begin only after the shared contracts and release workflow are in place.
- **Business operations outside software** — marketing, legal operations, and customer support operations remain out of this Plan.

#### 9. Maintenance and completion rules

- Review this Plan at the start of a milestone and update status/evidence as work changes; do not rewrite a completed item into a new claim.
- A milestone closes only when its listed acceptance evidence is present and its owner decision is recorded. Keep unresolved actions open.
- Keep stable product semantics in the System, active milestones and evidence here, and detailed inventories in narrowly scoped reference documents.
- Archive a superseded Plan after its replacement has been reviewed and checked. Never delete useful project history.
- Before a commit or pull request, inspect Git status in both repositories. Do not include pre-existing unrelated changes.
- This operating model is specific to 44OS and can evolve as the product gains platforms, contributors, and delivery automation.

</details>
