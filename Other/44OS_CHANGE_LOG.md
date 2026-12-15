# 44OS CHANGE LOG

Updated: 2026-12-10. Completed significant changes and their supporting evidence.
Open work and research live in [Milestones](44OS_MILESTONES.md); stable contracts
and maintenance rules live in [System](44OS_SYSTEM.md).

Record date, platform, result, source/build, verification, and release status.
Use **Source-confirmed**, **User-accepted**, **Locally verified**, and
**Deployed and identity-matched** precisely. Significant completed work gets an
entry here; unresolved verification stays in Milestones. Public release notes
remain a separately approved summary of shipped work.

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
