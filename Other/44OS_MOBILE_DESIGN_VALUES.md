# 44OS mobile design values

Reference snapshot for translating the mobile web work to iOS. Recorded from
web source at `1edef8a2` on 2026-12-21. Values below are CSS pixels unless
marked as native points. This reference collects measurements and decisions for
review. The [System](44OS_SYSTEM.md) owns shared contracts, and
[Milestones](44OS_MILESTONES.md) owns active work and acceptance evidence.
The [Change Log](44OS_CHANGE_LOG.md) records the history of each pass.

## How to use this reference

- Start with the current web values in the tables. Check the linked source
  before implementing a change, especially where route rules override tokens.
- Treat a web pixel as a starting point for a SwiftUI point. Review Dynamic
  Type, safe areas, native controls, touch targets and device appearance.
- Existing native values are listed where useful. A difference is a review
  candidate, not an instruction to change the native implementation.
- Measurements are source confirmed unless a row explicitly cites review
  evidence. The snapshot does not certify a production build or iOS parity.

## Spacing and insets

| Use | Mobile web value | Notes |
| --- | ---: | --- |
| Tight text stacks | 4 | Title, artist and metadata stacks where used. |
| Compact controls and nested replies | 8 | Studio track fields, reply button vertical padding and nested reply spacing. |
| Standard page rail | 16 | Left and right for the main mobile hub and detail content. |
| Standard panel and row inset | 16 | Mobile panel content and list rows use 16 on each edge. Artwork rows have a compact variant below. |
| Section heading to content | 16 | Store and Library detail sections. |
| Major section separation | 32 | Item detail sections and the Discover section rhythm. |
| Discover shelf and content gaps | 12 | Discover uses its own shelf rhythm. |
| Studio overview card gap | 8 | Both grid axes. Admin overview cards use 16. |
| Community post card gap | 4 | Closely stacked cards use a compact gap. |
| Community empty state | 32 vertical, 16 horizontal | Empty state has extra room above and below its message. |
| Studio and Admin page section gap | 32 | Studio opening and local form spacing can differ. |
| Studio music track fields | 8 | Title to audio and audio to collaborator. Leave 16 below the collaborator field. |

The 16px rail is a starting point for ordinary content. Full bleed artwork,
ambient backgrounds, safe areas, compact controls and immersive screens have
their own rules. Avoid adding a second rail to a container that already
supplies one.

Sources: [canonical CSS](../src/styles/44-ui/canonical-system.css),
[global CSS](../src/app/globals.css), [inset history](44OS_MOBILE_WEB_UI_AUDIT.md).

## Corners and artwork

| Surface | Web radius | Notes |
| --- | ---: | --- |
| System panels and paper menus | 22 | Ordinary Glass and Paper panels; matches Community post cards. |
| Content and social panels | 22 | Community posts, thread surfaces and the New Post editor. |
| Compact nested surfaces | 14 | Mention cards, picker rows and the reply button. |
| Large hero and Studio upload artwork | 22 | Release/item detail covers, Radio cover, Studio music/event artwork and video thumbnail preview. |
| Mobile text and select fields | 12 | Mobile field token overrides the 16px base field token. |
| Panel direct artwork | 8 | Studio and Admin row artwork, picker and composer media. |
| Nested panel artwork | 8 | Release artwork inside a mention card or another panel. |
| Floating artwork | 18 | Other floating artwork surfaces; large item/Radio heroes and Studio upload previews use the dedicated 22px family. |
| Community post image attachments | 18 | Independently tunable from floating artwork. |
| Circular avatars and icon controls | Circle | Use a circular shape sized to the control. |
| Pills | 999 or fully rounded | Search, segmented controls and pill actions. |

Filled artwork is generally borderless. Empty upload targets retain a 1px
hairline. Profile photos use circular frames and top centered square framing
for legacy portrait uploads. New profile crops are saved as square images.

The earlier change log records an 11px artwork pass. The current floating
artwork token in the source is 18px, including the item and Radio hero rule
that references it. Review this difference before choosing the native hero
radius. The token is the source value for this snapshot.

Sources: [canonical CSS](../src/styles/44-ui/canonical-system.css),
[profile crop](../src/components/ProfileImageCropDialog.tsx),
[radius history](44OS_CHANGE_LOG.md).

## Borders, materials and controls

| Use | Web value or behavior |
| --- | --- |
| Panel border | 1px, neutral white at 14% in dark mode or black at 14% in light mode. |
| Row divider | 1px, neutral white or black at 7% opacity. |
| Glass | Flat surface, no shadow. Dark tint uses white at 7%. |
| Paper | Opaque menu surface with raised elevation. Dark source color is `#1c1e1b`. |
| Raised shadow | 0 18px 48px black at 16%. |
| Standard text action | 50px height, 14px radius, 16px horizontal padding, 17px text with 22px line height. |
| Toolbar icon controls | 44px control in a 60px content band. Safe area adds to the band. |
| Toolbar horizontal rail | 16px. The 60px band leaves 8px above and below a 44px control. |
| Standard chevron | Mobile web uses a 20px SVG frame with a 2.2px stroke, aligned to the native footnote chevron. Tertiary color uses 30% opacity. Desktop retains its 26px frame. |
| Artwork borders | Filled art is borderless. Empty upload targets use a 1px border. |

Use the platform's accessible focus, contrast and touch behavior on iOS.
The web's 7% row divider is intentionally faint. Review it over the native
background in both appearances.

Sources: [canonical CSS](../src/styles/44-ui/canonical-system.css),
[global CSS](../src/app/globals.css),
[native design system](https://github.com/mstrahilov/44ios/blob/main/44OS/DesignSystem/OSDesignSystem.swift).

## Home, Library and search

| Surface | Mobile treatment |
| --- | --- |
| Home, Community and Library toolbar | Sticky on scroll. Ambient background continues at the top and becomes legible over scrolled content. |
| Item toolbar | Scrolls away with the page. Transparent treatment allows the artwork background to reach the top. |
| First card below toolbar | 16px opening gap on Community, Library, Inbox, Notifications and Admin. Studio starts its catalog section at 24px. |
| Home and Library artwork | Square digital cards, including books. Titles stay on one line with an ellipsis when needed. |
| Library search | Flat result grid without format headings. Opening spacing matches the Library grid. Search Library placeholder disappears on focus. |
| Creator carousels | Two cards visible at a time, 12px gap, snapping on mobile. Home New Creators and item Collaborators share the layout. |
| Collaborator names | Comma separated links below track titles. The Collaborators carousel follows first track appearance unless a release has a display order override. |

Library keeps sort, format and creator selections during the browser session.
When changing format, keep the selected creator if matching items exist.
Otherwise reset the creator to All Creators.

Sources: [Store](../src/components/StoreApp.tsx),
[Library](../src/components/LibraryApp.tsx),
[creator carousel](../src/components/CreatorCarousel.tsx),
[canonical CSS](../src/styles/44-ui/canonical-system.css).

## Item pages and Radio

| Surface | Mobile treatment |
| --- | --- |
| Store and Library artwork | 32px side inset, 16px below the toolbar. Square for digital releases and books. The artwork atmosphere extends behind the toolbar. |
| Artwork to release title | 32px. |
| Release text stack | 4px between title, artist and metadata rows. |
| Metadata to track list | 32px when no external platform links are shown. Link actions occupy space when present. |
| Section transitions | 32px after the track list and between major sections. Heading to content and media to caption use 16px. |
| Track row | 62px minimum height, transparent background, divider between rows. Number centered in the leading column. |
| Playing track | Animated equalizer in the number column. No paper highlight or hover treatment. |
| Long track titles | Single line with scrolling on playback where the shared overflow title is used. Respect reduced motion. |
| Radio hero | 64px side inset on mobile. Artwork and text are centered as a group in the available viewport. |
| Radio text | 32px from artwork to title, 4px to artist. Title stays on one line and scrolls when needed. |
| Radio controls | Play or stop in the leading toolbar control. Three dot menu contains Add to Playlist and Share. |

The former Radio button below the artist was removed. The historical 48px
button with a 24px glyph describes that earlier control and should not be
copied into the current hero.

The release header uses 22px / 27px for the title, 17px / 22px for the artist
and 15px / 20px for release metadata. The shared track title uses the
headline scale and the artist uses the subheadline scale. Track actions sit
on the trailing rail and remain available independently of playback.

Sources: [item page](../src/app/store/item/%5Bidentifier%5D/page.tsx),
[Library detail](../src/components/LibraryItemDetail.tsx),
[track list](../src/components/PlaylistTrackList.tsx),
[Radio](../src/app/radio/page.tsx),
[canonical CSS](../src/styles/44-ui/canonical-system.css).

## Community, messages and account

| Surface | Mobile treatment |
| --- | --- |
| Community post | 16px panel inset, 22px outer radius. |
| Post thread | Main post bottom corners and conversation top corners are square where panels connect. Shared divider separates them. |
| New and Edit Post | Shared composer with close and save controls. 8px between the editor, image and release mention controls. Existing release mentions stay fixed. |
| Reply composer | Inline under its target. Avatar and name align with reply content. 16px inset, 8px row gap, 24px initial text line. Grows with text. |
| Reply action | Transparent Glass material, 8px vertical and 16px horizontal padding, 14px radius, panel border. |
| Nested reply connection | 2px line between avatars, using the row divider tint. Keep the active speech bubble and count accented while open. |
| Messages | Conversation list and composer share the 16px page rail. Avoid doubling horizontal padding inside the route. |
| Account | 56px avatar below the toolbar, 8px to the name and 20px to the panel. Rows use 16px padding, a 28px symbol slot and 12px column gaps. The connected panel has a 22px radius and 1px, 7% hairlines. Log Out is the final row. |

Sources: [Social](../src/components/Social.tsx),
[New Post](../src/app/community/new/page.tsx),
[thread](../src/app/community/thread/%5Bid%5D/page.tsx),
[canonical CSS](../src/styles/44-ui/canonical-system.css).

## Studio and Admin

| Surface | Mobile treatment |
| --- | --- |
| Studio overview | Total Plays and Total Saves cards sit 16px below the toolbar content rail, with 16px before the catalog list. Two cards use an 8px gap. |
| Admin overview | 16px between cards in both directions. |
| Studio create and edit | 16px between toolbar and artwork on music, video, book, asset, game and event forms. |
| Studio and Admin artwork rows | 56px artwork, 16px mobile inset and 16px artwork to text gap. Trailing chevron uses the shared 26px affordance where applicable. |
| Admin user rows | 48px avatar, 16px padding and column gaps, 26px trailing chevron. |
| Studio audio and collaborator fields | 52px minimum height, 8px inset, 34px avatar or icon rail, 12px gap to text. Remove control is 34px. Filled labels use primary text. |
| Studio track fields | 8px between title, audio and collaborator fields. 16px below collaborator controls. |

Studio uses a dedicated compact field so New Post controls keep their own
dimensions. The music icon is a note. Collaborators use circular profile
photos and display names. Audio labels show the original filename when
available and strip legacy timestamp prefixes for display.

Sources: [Studio field styles](../src/components/StudioTrackField.module.css),
[Studio editor](../src/app/studio/products/%5Bid%5D/page.tsx),
[canonical CSS](../src/styles/44-ui/canonical-system.css).

## Filters and menus

| Surface | Mobile treatment |
| --- | --- |
| Catalog filter trigger | 44px circular toolbar control. Only the filter glyph turns accent when a selection is active. |
| Filter panel | 4px trigger gap, 20px horizontal and 8px vertical padding, 48px rows, 16px icon to label gap. |
| Filter row text | 16px regular with 21px line height. Width follows selected labels up to the viewport limit. |
| Filter caret | Neutral, with a lighter open state. Carets never take the accent color. |
| Expanded filter options | Paper surface aligned to the parent width, flat top corners, rounded bottom corners, straight top border and selected checkmark. |
| Contextual action menu | Shared Paper surface with 8px panel padding and 8px row text inset. 48px row targets. Selected options can have a highlight. |
| Simple option menu | 8px panel inset, 8px text inset, 4px between rows. Width follows the longest option. Hover alone does not highlight an option. |
| Studio add menu | Same filter typography and icon gap, 4px trigger to panel gap. |

The 8px panel inset and 8px text inset produce a 16px edge to text distance
in the simple menus. Contextual commands use the same visual treatment across
toolbar overflow, item pages, tracks, profiles and Community.

Sources: [contextual menu](../src/components/ContextualPopover.tsx),
[canonical CSS](../src/styles/44-ui/canonical-system.css),
[filter contract](44OS_SYSTEM.md#standard-mobile-web-catalog-and-library-filter).

## Typography

| Mobile semantic role | Web size / line height |
| --- | --- |
| Page title | 28 / 34 |
| Section title | 22 / 28 |
| Subsection title | 20 / 24 |
| Headline | 17 / 22 |
| Body | 17 / 24 |
| Callout and control | 16 / 21 |
| Subheadline | 15 / 20 |
| Metadata | 13 / 18 |
| Caption | 12 / 16 |

The web uses the system font stack. Track titles and other controls have
local weight choices. Use native text styles and accessibility scaling on iOS.
The native type research in [Milestones](44OS_MILESTONES.md#typography-research)
has the detailed mapping.

## Native starting points and review

The current iOS design system defines spacing of 4, 8, 12, 16, 20, 24, 32,
40 and 48pt. Its radius values are 10pt small, 14pt control, 22pt panel and
26pt feature. The native section spacing token is 28pt. Its top bar is 60pt
with 44pt controls. Compare these values with the web tables before changing
shared SwiftUI components.

Useful first comparisons are item artwork and metadata spacing, Community
thread connectors, Studio field density, filter menus and the two card
collaborator carousel. Review larger text sizes, safe areas, light and dark
appearance, long titles, missing artwork and empty states on an iPhone.
Record decisions and acceptance in Milestones as each surface is reviewed.

Source: [native design system](https://github.com/mstrahilov/44ios/blob/main/44OS/DesignSystem/OSDesignSystem.swift)
in `44OS-iOS/44OS/DesignSystem/OSDesignSystem.swift`.
