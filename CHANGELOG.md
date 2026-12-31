# Changelog

All notable changes to stellar-ui are documented here.

---

## [Unreleased]

### Added

- **A community's leader hands off leadership by offer, and the successor accepts or declines** (#458, stellar-api#896, ADR-0053).
  - **The leader** picks one of the community's curators on the community page and offers leadership, after a confirm. They can see a pending offer and withdraw it. With no other curator, the panel says to appoint one first.
  - **The named successor** sees the offer on the community page and accepts (after a confirm) or declines.
  - **Staff** see a pending offer read-only on the community page, and in Community Manager's edit row, which says that changing the leader there cancels it.
  - Every write reports its failure with the api's message, such as an offer that has lapsed.
  - **The three new notifications render:** "offered you leadership of", "accepted leadership of" and "declined leadership of", each linking to the community. The notification text is now a table keyed on the notification type, so a type the api adds fails the type-check instead of rendering a generic line.
- **A community's leadership history** (#473, stellar-api#897, ADR-0054). A new page, `/communities/:id/leadership`, linked as "(history)" from the community page's Leader line.
  - **Each change of leader is one line,** newest first and paginated: the first leader, a staff reassignment ("replacing" whoever led), a handoff, and a staff clear.
  - **Staff also see who made the change,** as "· by" a name. The api sends that to staff only, and it is left off a handoff, where it is always the successor.
  - **Anyone who can read the community can open it.** A refusal reads as the community page's does.
- **Community Manager lists every community, closed ones included** (#475, stellar-api#902, ADR-0055). It reads the new staff list, so staff can see and edit a closed community they hold no role in.
  - **On the community page,** staff in such a community see its record, leader, members and pending offer. Its release list says "Releases are visible to this community's members." where it used to say there were none.
- **The community page always shows a Leader line** (#475, raised on #474). A community without one reads "Leader: none", and its "(history)" link stays reachable.
- **Community Manager sets where a community's releases are announced** (#477, stellar-api#328, ADR-0030). A **Release announcements** control in the edit row and the create form chooses **Public (#announce)** or **Private (members' channel)**. A new community defaults to public.
  - **Help text under the control** says it routes IRC announcements only and never hides releases or limits downloads. It also says only members with a verified IRC nick can join the private channel, and that switching back to public is not retroactive.
  - A refused save keeps the row open and alerts with the api's message.
- **Staff act on a member's whole invite tree** (#482, stellar-api#639). On another member's invite tree page, staff can apply one action to every member below them: a note, a disable, or revoking invite privileges. The member themselves is not included.
  - **Only the actions the viewer may run are offered.** Each needs `invites_manage` plus its own permission: `users_edit`, `users_disable` or `invites_edit`.
  - **Staff enter a reason and preview the tree first.** The preview lists the members and how many are already disabled or without invite privileges. The confirm button names the count, such as "Disable 3 members".
  - **If the tree has changed since the preview,** the api's message is shown and staff preview again. Members are not messaged, and there is no bulk undo.
- **The release tag editor suggests official tags** (#365, stellar-api#298, ADR-0045). The add-tag field suggests the curated set as a member types. Any name is still accepted.
- **The release browse offers official tags as filter chips** (#365). Each chip adds its tag to the comma-separated tags filter, or takes it out, and any tag can still be typed.
- **Staff curate the official tags** (#365). The tag aliases page has an **Official tags** section. Staff promote a tag by name, which creates the tag if it doesn't exist, and demote any official tag from the list. The api may fold the promoted name or redirect it through an alias, so the confirmation names the tag it landed on.
  - A refused alias create now shows the api's message, such as a name that is an official tag. Before, it always said the canonical tag might not exist.

### Changed

- **The vendored api contract no longer offers `downloadUrl` on release contribution reads** (#478, stellar-api#908). The api sends a contribution's download URL only through the download grant and to its uploader's own list, so `ReleaseContributionDetail`, `ReleaseContribution` and `Contribution` lose the field. **My Contributions** reads the uploader's list as the new `OwnContribution`, and its download links are unchanged. No screen read the field anywhere else.

### Fixed

- **The contract drift report names schemas that changed in place** (#314). Both the CLI and the tracking issue list them even when the paths referring to them are unchanged.
- **A staff-only rank no longer sees release controls the api refuses** (#390). On a release page, the tag **×** and the history **Revert** button now need `communities_manage`, as the api requires. Before, a rank with only `staff` saw both, and each answered 403. Editing the release's details still admits staff and the release's contributors, as the api does.

- **Community Manager shows private announcements for invite-only and closed communities** (#489, stellar-api#928). Both forms lock the field while the catalog is members-only and restore the selected preference when registration reopens. Deploy the API fix first.

## [0.10.2] — 2026-10-02

### Added

- **A member's profile shows "Invited by" to viewers holding `invites_manage`** (#411, stellar-api#849). It links to the inviter's profile, or says _Nobody_ for a member no one invited. The api withholds the field from anyone else, so the row is hidden for them.
- **The registration log shows each account's inviter and flags a shared IP** (#412, stellar-api#850).
  - Each cell shows the new account's value with its inviter's beneath, muted: name, email, rank, registration date and IP.
  - Each IP carries how many accounts hold it now.
  - A row whose account and inviter share an IP is highlighted and marked _Same IP_.
  - The column is now **Current IP**, since both addresses are where each account is now, not where it registered from.
- **The invite form shows its staff note only to holders of `invites_note`** (#413, stellar-api#851).
  - Its label now says the note is added to the invitee's moderation notes when they register.
  - The api ignores a note from anyone else, so the field is hidden from them and the form sends none.
  - The note now takes up to 1000 characters, the api's limit, where the input stopped at 255.
- **"Can't find your community?" now opens a pre-filled Staff PM asking staff to create one** (#100).
  - The link is on the contribute form and, new, under the list on the Communities page. It read "Submit a request." and went to the release request list, which can't create a community.
  - It opens `/inbox/staff/new?template=community-request`. The subject starts with a fixed `[Create a Community Request]` tag, and the member types only their line after it.
  - The message greets the site's staff by name (from `GET /rules/tree`, or "Hey there staff," when that can't be read) and asks for the community's name, what it would hold, and why the member would lead it. It is signed with their username.
  - Staff create the community in Community Manager with the member as leader. A request flow that does this on approval is stellar-api#890.
- **`?notheme=1` turns member themes off for the tab, so a stylesheet can't lock a member out** (#449).
  - Load any page with it, such as `/?notheme=1`, and no Personal, Registry or registry theme renders in that tab until it closes. The member can then open Settings (**Edit**) and switch the theme away. A banner says why the page looks plain, and its **Turn themes back on** button restores the theme. No theme is loaded while the banner shows, so a theme can't hide it.
  - It's for a sheet whose CSS hides the control needed to switch away from it. Staff can paste the link into a reply.
  - The cold-load pre-apply script honours it, so the theme doesn't flash in first. The chosen theme is kept, so turning themes back on, or another tab, still finds it.
- **Members can write, edit and delete their own stylesheets** (#450, part of #108).
  - **My stylesheets** (`/stylesheets`, linked from Settings' Site Stylesheet section) lists your sheets with the space they use: "3 of 5 stylesheet spaces used", or "(no limit)". At the cap, or for a class without spaces, **New stylesheet** is disabled and says why.
  - The editor takes a name and the CSS, up to 100,000 characters, with a live count. A `.css` file can be read into the field; nothing is uploaded.
  - When the api refuses a sheet, every violation it found is listed under the field.
  - Saving an edit says it updates the sheet for everyone who adopted it. Deleting frees a space, and the confirmation says adopters keep the sheet until they switch away.
  - Adopting someone's sheet from its page is the next slice (#451).
- **Every stylesheet has a page a member can share, read and adopt** (#451; with #449 and #450 this completes #108).
  - `/stylesheets/{id}` shows the sheet's name, its CSS read-only, a link to its author's profile, and **Adopt**. Its author also sees **Edit**. The page's address is the link to share; there's no gallery.
  - Adopting says "Adopted — your site now uses {name}", and the site switches to it straight away. The sheet already in use shows **In use** instead.
  - A missing or deleted sheet says "This stylesheet isn't available".
  - On My stylesheets, a sheet's name now opens its page, with **Edit** beside it.
  - In Settings, the Registry option says "None adopted yet — open a stylesheet's page to adopt it", or links to the adopted sheet's page.

### Changed

- **On a community's page, only its leader and staff see the curator controls** (#457, stellar-api#895). The api now refuses a curator who isn't the leader when they add or remove another curator, so their **Make Curator** and **Demote** buttons are gone.
  - A curator who isn't the leader gets a **Step down** button on their own row instead. It asks first, because it ends their member management at once, and it says whether it worked.
  - The leader's row has no **Demote** for anyone, because the api refuses removing the leader as a curator. A leader is reassigned or cleared in Community Manager.
  - Member **Add** and **Remove** are unchanged: curators and staff still see them.

### Fixed

- **A community's member and curator controls say when a write fails** (#464, part of #456). Adding or removing a member, and making or demoting a curator, ignored the api's answer. Each now shows the api's message, such as that a curator has to lose that role before being removed as a member, and a refused add keeps the typed user ID. With this, every write in the ui reports its failure, and `mutations:check` has nothing left in its baseline.

- **The staff tools say when a write fails** (#463, part of #456). Seven writes ignored the api's answer. Each now shows the api's message:
  - Global Notices: a refused notice cleared the form as if it had been sent, and now keeps it; a failed delete did nothing visible;
  - Tag Aliases: a refused edit closed the row as if it had saved, and now stays open; a failed delete did nothing visible;
  - the deletes on Album of the Month and Do Not Contribute, and removing an artist from Vanity House.

- **Messages, notifications and logout say when a write fails** (#462, part of #456). Nine writes ignored the api's answer. Each now shows the api's message:
  - the inbox: a failed bulk action cleared the selection as if it had worked, and now keeps it; a single delete did nothing visible;
  - a conversation: sticky, mark unread and delete. A failed delete went back to the inbox as if it had worked, and now stays;
  - the notification corner: mark all read and dismiss; and dismissing a global notice.
  - **Logout signs out only once the server has.** A failed logout used to clear the session here and go to the login page while the session cookie still worked, so a reload signed back in. It now keeps the session and says it couldn't sign out.

- **The forum and comments say when a write fails** (#461, part of #456). Ten writes ignored or swallowed the api's answer. Each now shows the api's message, and an edit or comment keeps what was typed:
  - on a thread: lock, sticky, subscribe, catch up, poll vote, and moving it to the Trash;
  - on a post: a failed edit closed the editor as if it had saved, and a failed delete did nothing visible;
  - on comments: a refused comment kept its text but said nothing, and a failed delete did nothing visible.
- **The admin panels say when a save or delete fails** (#460, part of #456). Twelve writes ignored the api's answer. A failed create cleared its form and a failed edit closed its row as if they had worked; a failed delete or dismiss did nothing visible. Each now shows the api's message, and a form keeps what was typed:
  - the forum category and forum managers: create, edit and delete;
  - the News Manager: post and delete, for announcements and blog entries;
  - the User Rank Manager's delete, and the ModBar's setup-checklist dismiss.
- **Community Manager's edit row stays open when a save fails, and says why** (#456). The save ignored the api's answer and closed the row either way, so a refused save looked like it had worked, with nothing saved. It now shows the api's message and keeps what was typed, including the new refusal to leave an invite-only or closed community without a leader (stellar-api#892).
- **An emptied donor rank colour or badge now clears** (#437). Saving an edited donor rank sent each as `value || undefined`, and the api leaves an `undefined` field alone, so the save reported success and kept the old value. An edit now sends both as staff left them, and `''` clears. Creating a rank still omits an empty field, so the api's defaults apply (a new rank's badge is `♥`).
- **The stylesheet manager's user-count note now gives the real reasons a count can differ from what members see** (#203). It blamed an external stylesheet URL on a registry row, which can no longer happen. It now says the count is members whose saved selection is the stylesheet, disabled accounts included; that a member's Personal or Registry stylesheet shows instead; and that a stylesheet with no CSS URL adds no styling.

## [0.10.1] — 2026-10-02

### Added

- **A member's profile links to their invite tree for viewers holding `invites_manage`** (#423).
  - The link opens `/user/{id}/invite-tree`, served under the same permission by `GET /users/{id}/invite-tree`. Before, nothing linked to it.
  - It isn't shown on your own profile; your tree is on `/invite`.
  - It's hidden when the member is known to have invited nobody, as in the legacy implementation.
  - When the count is unknown (the member hides ratio stats from a viewer who isn't staff), the link still shows, so the permission never loses access to a tree that exists.
- **Upload an image for your avatar, donor icon or second avatar from settings** (#275).
  - Each of the three fields takes an upload, through the control described under Changed (#434). An upload fills the field with the stored image's `/api/asset/…` address, and the form's own save stores it.
  - Each upload names the field it will replace, so a member at their rank's limit can still upload the replacement (stellar-api#871).
  - A rank that can't upload (`assetLimit` 0) gets a note instead. The two donor fields take an upload only when the perk is unlocked.
  - The type is checked before sending. An oversize image says so, and "limit reached" says how to free a slot.
  - This re-vendors the contract for `userRank.assetLimit` on the session (stellar-api#716) and the upload's `field`.
- **Staff can delete a release that has no contributions** (#429). A `[Delete release]` action in the release page's links shows to `communities_manage` once the release's contributions have loaded and there are none, which is the only release `DELETE /communities/{id}/releases/{id}` accepts (stellar-api#793). It asks for confirmation, and returns to the community on success. A refusal shows the api's message.

### Fixed

- **The promotion editor follows the api's ladder rule** (#383).
  - "Promotes to" is now fixed: it shows the next primary rank up, the only target the api accepts, instead of a select listing every rank.
  - The section is hidden on secondary ranks and on the top rung, which can hold no valid rule.
  - Rules are matched by their rank pair rather than by the first one leaving the rank.
  - Every other rule leaving the rank is listed as out of date, with a Delete button.
  - A refused save now shows the api's own message.
- **A rank save that takes promotion rules off the ladder now says so** (#383).
  - The api reports those rules in `staleRules` (stellar-api#718).
  - The page stays open and links each rule's rank to its promotion section.
  - This re-vendors the contract for that field.
- **Staff ranks are no longer offered as a promotion target** (#425).
  - The editor offered "Promotes to Staff" on Stellarige, though the api refuses that rule (stellar-api#866).
  - The next rung is now the next rank with `autoManaged` set, so Stellarige is the top rung.
  - The section is hidden on a staff rank, unless old rules leave it, which it lists for deletion with the reason.
  - The ui reads the api's `autoManaged` and never copies the level threshold.
- **A rank save that moves the rank on or off the auto-managed ladder now says so** (#425).
  - The page stays open and names what changed for members holding the rank as their primary rank: auto-promotion and demotion, the inactivity sweep and the invite handout.
  - The same notice still lists any promotion rules the save stranded.
- **An emptied donor field now clears** (#432). The donor rewards and forum-title saves sent each field as `value || undefined`, and the api leaves an `undefined` field alone. So emptying any reward field, or the title prefix or suffix, reported success and kept the old value. Each field is now sent as the member left it. This is also what lets clearing the donor icon or second avatar free its upload slot (stellar-api#871).

### Changed

- **The vendored contract drops the profile's `inviteTree` and its `InviteNode` schema, and gains `UserRank.autoManaged`** (#424).
  - stellar-api#856 removed `inviteTree`, which the ui never read. The ui's invite tree reads `GET /users/{id}/invite-tree`, which is unchanged.
  - The unused `InviteNode` type export is gone from `types/index.ts`.
  - `autoManaged` (stellar-api#866) arrives with this re-vendor; ui#425 puts it to use.
- **The three image fields are upload-only** (#434). Avatar, donor icon and second avatar each show a small preview of the current image, a `[Browse]` button that opens a file picker and names the chosen file, and `[Remove]`, which empties the field so the save clears it (and releases the upload, stellar-api#871).
  - There is no address box any more, so a new `https://` address can't be entered. A saved one still previews through the api's resolved `*Src`, never loading the remote host, and can be removed or replaced.
  - A rank with `assetLimit` 0 gets no `[Browse]` but can still remove. A locked donor field shows its preview and lock note only.
- **The rank editor sets every rank field the api accepts** (#342, absorbing #376).
  - **New fields:** the author stylesheet limit, the image upload limit (`assetLimit`), and the rank's colour and badge, with a preview of the name in them. An emptied colour or badge clears it.
  - **Every limit that can be unlimited reads the same way:** personal collages, author stylesheets, image uploads and notification filters each have a number, where `0` is none, and an Unlimited checkbox, which sends `null`. Before, the collage limit read `0` as unlimited, beside fields where `0` meant none. The api changed its meaning in stellar-api#881.
  - **A new rank starts every limit at `0`.**
  - **The rank list** shows each rank in its colour with its badge, and its collage limit as `∞`, `none` or the cap.
  - **Creating a personal collage** reads the session's `null` as unlimited and `0` as none, which says the rank can't create one.
  - **A refused save shows the api's reason**, such as the entry rank keeping level 100 (stellar-api#882), instead of a generic failure.
  - This re-vendors the contract for stellar-api#881 (both limits nullable on the session and on ranks) and #882 (the entry rank's `409`).

## [0.10.0] — 2026-09-30

Pairs with stellar-api 0.10.0, whose contract this re-vendors. Deploy after the
api.

### Added

- **A member's ratio watch shows on their profile** (#417). It needs
  stellar-api #658, which sends `ratioWatch` to every viewer and `ratioPolicy`
  to `ratio_policy_manage`.
  - **Any viewer:** an active watch, as present facts: when it ends, how far
    short of the required ratio the member currently is, and what they have
    consumed since it began.
  - **`ratio_policy_manage`:** the status instead, including a download
    disable and its cause, with a link into the ratio policy tool already on
    that member (`/staff/tools/ratio-policy?user=<id>`).
  - An override in that tool now refreshes any profile already loaded.
- **A rank holding only an invite permission can see and manage invites on a
  profile** (#414). It needs stellar-api #655, which sends `inviteCount` and
  `canInvite` to a viewer holding `invites_manage` or `invites_edit`.
  - **`invites_edit`:** the Invites panel mounts on its own, without the rest
    of Staff Actions.
  - **`invites_manage`:** the balance shows read-only in the sidebar.
  - **Staff:** unchanged; the Invites panel stays inside Staff Actions.
  - **Older api:** with neither field sent, nothing mounts.

### Changed

- **The vendored api contract is stellar-api 0.10.0's.** No operation is added
  or removed.
  - The profile responses gain `invitedBy` (#411 will show it), `ratioWatch`
    and `ratioPolicy`. The last two are what #417 reads.
  - Registration log entries gain `inviter`, `sameIp` and `lastIpAccounts`
    (#412 will show them).
  - The invite note on `POST /profile/referral/create-invite` and the rank
    permission set now carry `invites_note` (#413 will hide the note field
    without it).
- **`/invite` passes the rules variables through unchanged** (#410). The api
  now resolves `${irc}` to the public IRC page itself, so the page's override is
  gone. Nothing visible changes.

## [0.9.11] — 2026-09-30

Pairs with stellar-api 0.9.11, whose contract this re-vendors. No ui code
changes; deploy after the api.

### Changed

- **The vendored api contract is stellar-api 0.9.11's.** The api's changes are
  failure codes only, on seven operations: `404`s on `PUT /users/{id}/irc-nick`
  and on adding a release tag, and `409`s on stylesheet create and edit,
  release delete, and contribution create, for races its guard-coverage work
  now answers as a client error. No success shape changes.

## [0.9.10] — 2026-09-29

Pairs with stellar-api 0.9.10, whose contract this re-vendors. No ui code
changes; deploy after the api.

### Changed

- **The vendored api contract is stellar-api 0.9.10's.** The api's changes are
  failure codes only: six `409`s for races its guard-coverage work now answers
  as a client error, and the `413` `POST /asset` has always answered. No
  success shape changes.

## [0.9.9] — 2026-09-28

**Deploy order: stellar-api 0.9.9 first, then its image backfill, then this.**
This release closes the CSP's `img-src`, `font-src` and `connect-src` (#402).
It depends on stellar-api 0.9.9's `*Src` fields (#403), and any remote image
the backfill has not imported renders as its link or the surface's default.
Run the backfill (`node dist/scripts/backfill-remote-images.js` in the api
container) and deploy this only on a clean report.

The image also serves the bundle from `/etc/nginx/snippets/stellar-ui.conf`
(#400), which stellar-compose's proxy includes from this release on.

### Changed

- **The production CSP closes the resource axes** (#402,
  [stellar-api#457](https://github.com/orphic-inc/stellar-api/issues/457)):
  `img-src 'self' data:`, `font-src 'self'`, and `connect-src 'self'` plus
  the Sentry ingest origin. No page loads an image, font or connection from
  another host.
  - The Sentry origin comes from `SENTRY_DSN` at build time. A build with a
    DSN that is not an https URL now fails.
  - `data:` images stay, because the form controls draw their chevrons and
    ticks as `data:` SVGs, which make no request.
  - **A member's external stylesheet can no longer load a remote image or
    font.** `style-src` stays open for the sheet itself (ADR-0024), but
    `img-src` and `font-src` hold for whatever it references.
  - **Deploy only after the stellar-api release carrying #742 and #745, and
    after its image backfill (#738) has reported clean.**
  - The policy moves to `webpack.csp.js`. ADR-0003 is amended.
  - A new e2e test, P-14, fails on any CSP violation on a community, a
    release, a profile, a forum thread with an `[img]` and a form. The dev
    server emits no CSP, so it only bites against a production build, which is
    what stellar-compose's e2e runs.
- **The image serves the bundle from a snippet** (#400,
  [ADR-0011](docs/adr/0011-nginx-serving-snippet.md)). The serving config
  moves to `/etc/nginx/snippets/stellar-ui.conf`: `root`, gzip, etag and the
  SPA fallback. `default.conf` now only wraps it in a server block, so the
  image run on its own behaves as before.
  - stellar-compose will `include` the same file in its proxy, instead of
    carrying its own copy, which dropped gzip
    ([stellar-compose#58](https://github.com/orphic-inc/stellar-compose/issues/58)).
  - `image/png` is no longer gzipped, since PNGs are already compressed.
  - The `build` job now checks the running image: CSS arrives as `text/css`,
    JS arrives gzipped, and a deep link falls back to the index.
- **Every image is drawn from its resolved `*Src` field** (#403,
  [stellar-api ADR-0051](https://github.com/orphic-inc/stellar-api/blob/main/docs/adr/0051-remote-images-are-imported-on-write.md)).
  Avatars, release and group covers, collage mosaics, donor icons and the
  homepage features now render from `avatarSrc`, `imageSrc`, `customIconSrc`,
  `secondAvatarSrc` and `coverImagesSrc`. Each is a same-origin path, or null
  while a remote image is not imported, so no image loads from another host.
  - A pending or failed image shows the surface's default. The seeded test
    avatar still maps to its bundled image.
  - Edit forms keep reading and saving the raw fields, so a member's URL
    round-trips unchanged.
  - Needs a stellar-api release carrying #742 and #745. This clears the way
    for the CSP to close `img-src` (#402).
  - A new e2e test, P-13, gives the member a remote avatar and fails on any
    image request to another origin across the main pages and the profile.

## [0.9.8] — 2026-09-28

### Added

- **`ArtistPicker` and `TagPicker`** (#375): shared chip pickers in the UI kit, built on a generic `ChipPicker`, which uses `downshift` for keyboard handling and ARIA and renders only the kit's own `field`/`chip`/`list`/`row` hooks.
  - Suggestions arrive after a 250 ms pause, from two characters.
  - The artist picker holds `{ id, name }` pairs and marks a removed artist.
  - The tag picker suggests from `GET /tags` and accepts free text as typed; the api stores the canonical form.
  - No page adopts them yet; #370 is the first consumer.
- **Contribution notification filters** (#370, stellar-api#263): a member names the new contributions they want to hear about.
  - **Filters page** at `/notification-filters`: create, edit and delete filters within the rank's allowance. Artists and tags use the new pickers; deleting a filter asks first, because its matches go with it.
  - **Matches page** at `/notification-filters/hits`, plus one view per filter. Opening a match marks it read; loading the page marks nothing. Catch up and clear read act on the view in front of you.
  - Unread matches join the notification corner's count.
  - The header's **Filters** link shows only when the session's `notificationFilterLimit` is not `0`.
  - **Rank editor:** a Notification Filters limit, a number plus an "Unlimited" checkbox, since `null` means unlimited and `0` means none.

- **Profile percentile tiles show the value behind each rank** (#165, stellar-api#280/#722/#723).
  - Each tile's meta line reads `#5 of 25 · 1.21 GB`: bytes for contributed, consumed and bounty spent, counts for the rest. It is visible text, not a hover tooltip.
  - New **Bounty Spent** and **Artists Added** tiles, and an **Overall** tile last. Overall is a weighted score scaled by ratio, not a percentile, so it shows a bare number.
  - A tile the member has hidden is left out, and so is Overall unless contributed, consumed and ratio are all visible to you.
  - The panel is its own component, `PercentileRankings`.

- **Artist credits can be edited on the release page** (#388, stellar-api#721). An **Artists** panel replaces the single-artist one.
  - Every credit is listed under its role heading, in role order.
  - **Add** is open to anyone who can see the release: pick an artist, choose a role (Guest by default), and Add. If there's no match, the typed name becomes "New: …", and the artist is created only when Add is clicked, so a typo never becomes a catalogue entry.
  - **Edit** reveals a role dropdown and a × on each credit you may manage: every credit for a moderator, otherwise only the credits you added. The last credit can't be removed.
  - `ArtistPicker` gains an opt-in `allowCreate`; the notification filters are unchanged.
- **Freepass and Neutralpass badges** (#181, stellar-api#728). A ratio-exempt file carries a badge wherever files are listed: the release page's edition rows (and a collage entry's), the community release list, and My Contributions.
  - **Freepass** (success) and **Neutralpass** (info) are `Badge` chips, and each one's tooltip says what it means for your ratio. An ordinary file shows nothing.
  - A value the build does not recognise shows nothing, rather than breaking the row.
  - The community release list reads its rows from the contract, where it used to hand-type them. `Badge` takes an optional `title`.
- **Staff set Freepass and Neutralpass on the release page** (#392, stellar-api#728). With `contributions_manage` (which `admin` implies), each edition row has a None / Freepass / Neutralpass select.
  - A change applies at once, with no confirmation: it is reversible, applies only to later downloads, and is audited.
  - The select is disabled while saving. On failure it shows the api's message and returns to the saved value.
  - Release page only. Setting a whole release or many releases at once is stellar-api#731.

- **The e2e suite runs in CI** (#396). A new `e2e` workflow runs the Playwright suite against the published stellar-api image on a fresh Postgres, after `POST /install` and the api's e2e seed.
  - It runs against `:latest` (api `main`) on a push to `main`, nightly, and on a PR labelled `e2e`. It only reports there; it gates nothing.
  - A release tag runs it against the matching api version, and `publish` waits for it to pass.
  - A failed run uploads the Playwright report and traces, and the run summary names the api image digest.
  - Specs fixed for a fresh database: the release tests each open the release themselves instead of sharing a URL; P-07a now adds a format through the release page's [Add format]; P-07b fails rather than skips without a contribution; P-09 follows the invite page's current order.
  - P-08b's axe scan is held by a ratchet until #395: only the two known rules, and no more than 16 nodes.

### Changed

- Re-vendored the api contract: the session's rank carries `notificationFilterLimit`, a filter carries its `artists` by name (stellar-api#715), and `POST /communities/{id}/members` answers `204` (stellar-api#711).
- Re-vendored the api contract for stellar-api#719: `warned` clears once a warning expires (shape unchanged), the session carries `warnedUntil`, and an invite-tree node carries `donorRank`.
- Re-vendored the api contract for stellar-api#721/#722/#723: percentile blocks can be `null` and gain `bountySpent`, `raw` is always present, `stats.buffer` needs both sides visible, `artistsAdded` counts credits attached, and releases carry `credits` with the new credit routes and history actions.
- Re-vendored the api contract from stellar-api 0.9.8: `ReleaseHistoryEntry.action` gains `ratio_exempt_changed` (stellar-api#732). The release page lists it by its summary, with no diff or revert, like the credit actions.

### Fixed

- **A member's theme no longer outlives their session** (#379). Logging out removes the theme and its stored href, so the public pages render the default. A pre-applied theme that fails to load, such as a registry sheet answering 401 after the session lapsed, removes itself. Previously a member logging back in could see the default theme until they refreshed, because the stale link was adopted with an unchanged href, which never refetches.
- **Checkboxes and radios show whether they are ticked** (#368). `@tailwindcss/forms` drew them itself, and the `field` Role's background erased that drawing, so a ticked box looked unticked on every surface. Every checkbox and radio is now the browser's own control, tinted by the theme accent (`accent-color: var(--st-accent)`), with the shared themed focus outline. Classes that only styled the plugin's box are gone. Recorded as an amendment to ADR-0006.
- **Going to or from the home page no longer flashes the default theme** (#161). Home had a layout instance of its own, so every crossing between it and another private page remounted the layout. Since #379 a remount removes the theme link and re-creates it, so a couple of frames painted in the default theme on every home crossing, Top 10 included when reached from home. `/` and every private path now share one route element, so the member's layout is one instance for the whole session. A visitor at `/` still gets the public landing; one anywhere else is still sent to `/login`.
- **Donor and warning signs follow a member wherever they are named as an author** (#103, stellar-api#719), not only on their profile.
  - **Where:** forum post headers, comments, PM senders and participants, the inbox From column, and the staff inbox (requester, assignee, senders, and the queue's requester). They stay off the topic list and "last edited by" lines, where a name is metadata rather than authorship.
  - **The donor sign is the member's tier**, its badge in its colour, named in the tooltip. It reads `donorRank` alone, so an expired grant shows nothing even while `isDonor` lags behind it. The profile header and invite tree use the tier too, in place of a plain ♥.
  - **The warning sign links to the rules.** On your own name its tooltip says when your warning ends, or that it has no end; nobody else's expiry is shown or sent.

## [0.9.7] — 2026-09-23

### Added

- **Privacy settings you can actually set**
  ([#367](https://github.com/orphic-inc/stellar-ui/issues/367),
  [stellar-api#586](https://github.com/orphic-inc/stellar-api/issues/586)) —
  the Privacy tab now carries the five `show*` controls: email address,
  last-seen time, contributed stats, consumed stats, and ratio/buffer.

  These existed in the contract and were accepted by the api all along, but no
  control could ship: `PUT /profile/me` cascaded the paranoia level over them
  on every save, and this form posted a level every time — so five checkboxes
  would have arrived inert. api#586 removed the level, so a ticked box now
  reaches the database.

  Four preset buttons tick the boxes as a starting point, matching the levels
  members had before. They leave no trace: the server stores only the five
  booleans, so a preset is a convenience, never a mode you are stuck in.

### Changed

- **The paranoia level radio is gone**
  ([#367](https://github.com/orphic-inc/stellar-ui/issues/367),
  [stellar-api ADR-0046](https://github.com/orphic-inc/stellar-api/blob/main/docs/adr/0046-privacy-is-five-flags-not-a-level.md)) —
  `UserSettings.paranoia` no longer exists in the contract, so the four-level
  radio and its "Current: Level N" readback are replaced by the checkboxes
  above. No privacy setting changes value; the level was only ever a way of
  writing these five.

  `showMatureContent` stays where it is, on Appearance. It governs what _you_
  see rather than what others see of you, and that separation outlives the
  level it was originally excluded from.

- **The vendored contract catches up with stellar-api `main`** — it picks up
  the `registrationFull` description added by
  [stellar-api#657](https://github.com/orphic-inc/stellar-api/issues/657),
  which stopped conditioning reported capacity on `registrationStatus`.

  **No generated type changes shape**: `src/types/api.ts` gains one JSDoc
  line and nothing here needed rewriting. The sync is owed all the same, so
  that the vendored contract does not sit behind `main` untracked.

  It also retires a comment in `Register.test.tsx` that had gone false. The
  "closed site that is also full" case was written as a defensive check on a
  state the api could not then produce. The api produces it now, so that test
  covers a real state and its branch ordering is load-bearing.

- **The vendored contract picks up the seventh invite send gate**
  ([#358](https://github.com/orphic-inc/stellar-ui/issues/358)) —
  [stellar-api#673](https://github.com/orphic-inc/stellar-api/issues/673) added
  `registration_closed` to the invite eligibility `reason` enum, and named the
  new refusal in the `403` on `POST /profile/referral/create-invite`.

  **No component needed changing.** `InviteForm` renders the api's `msg` and
  never switches on `reason`, which is what stellar-api's ADR-0043 intends —
  the api owns the words, so the member-facing string arrives for free.

- **The vendored contract catches up with stellar-api 0.9.7**
  ([#358](https://github.com/orphic-inc/stellar-ui/issues/358)) — it picks up
  two api changes that need no UI code yet:

  - `POST /communities/{id}/members` takes an optional `role`
    ([stellar-api#709](https://github.com/orphic-inc/stellar-api/issues/709)).
    It defaults to `consumer`, which is what the current form admits. The
    picker that sends it is
    [#373](https://github.com/orphic-inc/stellar-ui/issues/373).
  - `GET /contributions/{id}` no longer declares a `403`
    ([stellar-api#700](https://github.com/orphic-inc/stellar-api/issues/700)).
    A contribution the viewer cannot see is now the same `404` as a missing
    one. Nothing here branched on that `403`.

  The notification-filter operations #358 listed were already vendored by
  [#372](https://github.com/orphic-inc/stellar-ui/pull/372). This sync clears
  the rest of that drift.

### Fixed

- **The invite key from the emailed link now reaches the form**
  ([#359](https://github.com/orphic-inc/stellar-ui/issues/359),
  [#360](https://github.com/orphic-inc/stellar-ui/issues/360)) — the invite
  email carries the key **only** inside `/register?inviteKey=…`, and nothing
  here read the query string. Every invited member landed on an empty,
  required **Invite Key** field and had to pick the key out of their own
  address bar. That is the whole invite flow on an invite-only site.

  The field is now seeded from the link and stays editable. Mail clients wrap
  and truncate long URLs, so a member who can see a mangled key is one who can
  correct it — which is why the key is prefilled rather than used invisibly,
  as the recovery token is.

  **The key is also sent on an open site**, where no field is rendered to hold
  it. Since
  [stellar-api#675](https://github.com/orphic-inc/stellar-api/issues/675) an
  open site honours a presented key and records who invited whom, instead of
  losing the relationship; a bad key is harmless there, because the api drops
  the edge rather than refusing the registration. An open site still shows no
  invite field, since a member arriving without a key should not be left
  wondering what they are missing.

  A link with no key behaves exactly as before.

- **A closed comment thread says so, instead of offering a form that fails**
  ([#371](https://github.com/orphic-inc/stellar-ui/issues/371),
  [stellar-api#697](https://github.com/orphic-inc/stellar-api/issues/697),
  [stellar-api#701](https://github.com/orphic-inc/stellar-api/issues/701)) —
  the api now answers 404 for a thread on a page the viewer cannot see, or on
  a deleted page. The comments panel showed "No comments yet." with a live
  form, and posting failed. It now reads "Comments are closed." with no form.
  Staff see this on a deleted collage they can still open.

- **Featured shelves on a profile open for every viewer**
  ([stellar-api#706](https://github.com/orphic-inc/stellar-api/issues/706)) —
  a personal collage linked from someone else's profile answered 403. The api
  now lets any member read one; changing it is still for its owner or staff.
  This needed no UI code, only the re-vendored contract.

### Security

- **Sentry no longer receives the query string of any URL**
  ([#361](https://github.com/orphic-inc/stellar-ui/issues/361)) — two routes
  here carry a credential there: `/recovery?token=…`, a password-reset token
  that grants account takeover, and `/register?inviteKey=…`. The browser
  client attaches the full page URL to every captured event, the previous
  page's URL as a `Referer` header, and URLs to navigation and network
  breadcrumbs. Nothing removed them, so an error captured anywhere near either
  page sent a live credential to a third party, where it is retained and
  searchable.

  All four are stripped from the first `?` now. The path survives, so an event
  still says which route it came from.

  **The `Referer` header mattered most and is the easiest to miss.** It holds
  the page _before_ this one, so a member who registers and lands on the
  homepage carries the invite key into the next error thrown there — scrubbing
  only the current URL would have left the common case open.

  **Query strings are stripped wholesale rather than by name.** stellar-api
  redacts its one credential parameter by name; doing that here would
  reproduce the bug being fixed, since this gap exists precisely because
  nobody revisited the scrubber when a second credential-bearing URL appeared.
  The query strings in this app are browse filters and page numbers.

  `beforeSendTransaction` is wired to the same function. It does nothing today
  — no sample rate is set, so no spans are sent — but the same integration
  writes full URLs onto spans, and enabling tracing later would otherwise
  reopen this silently.

## [0.9.6] — 2026-09-20

### Added

- **A site-wide ratio policy banner**
  ([#345](https://github.com/orphic-inc/stellar-ui/issues/345)) — a member on
  ratio watch, or with downloads disabled, now sees it on **every**
  authenticated page, above the global notices. The profile notice (#334) and
  the System PM both require the member to go looking; a watch runs 14 days and
  carries a 10 GiB download trigger, either of which can pass unseen.

  Not dismissible. A notification is an event you acknowledge once; this is
  derived state that is true until it is not, and a member who dismissed it on
  Monday would get no warning on Thursday as the trigger approached.

  **The disabled arm keys on `canDownload`, not on the policy status.** The api
  documents that flag as "an independent download-capability flag, NOT a
  projection of ratio", with ratio policy merely its first writer and future
  abuse suspensions expected to gate it too. Keying on the policy enum would
  leave any such member with dead download buttons and no explanation — the
  exact defect #334 existed to fix. The cause only _explains_ the flag, and
  degrades to a neutral "contact staff" when the ratio domain has nothing
  specific to say.

  The watch arm carries the deadline and the 10 GiB trigger but **no numbers**:
  a banner is an interrupt, not a report, and `/ratio` and the profile carry the
  arithmetic.

  Wording is single-sourced with the profile notice in
  `components/ratio/ratioPolicyCopy`, so one member cannot read two
  explanations of one state on two screens. #334's spec passes unchanged, which
  is the evidence that extraction changed no behaviour.

  It reads the session (stellar-api#659), not `GET /profile/me/ratio`. That
  route runs an unbounded read over every one of the member's contributions —
  fine behind a profile view, not for something rendered on each page and
  polled.

- **`Eligible Contributions` on `/ratio`** — contribution coverage is eligible
  bytes over downloaded, and the page showed the percentage with neither
  operand. `RatioStats` was the only other component that rendered the figure,
  so deleting it (below) would have dropped it from the app entirely.

- **Member Feed settings — view, copy and reset your feed URLs**
  ([#349](https://github.com/orphic-inc/stellar-ui/issues/349)) — a new
  **Feeds** tab in settings surfaces the four RSS feeds stellar-api serves
  (stellar-api#262): new contributions, your own contributions, news and your
  bookmarks. Until now the api served them and nothing in the UI could reach
  them.

  **The URLs are credentials and are treated as such.** Each carries a bearer
  token, so they render as read-only fields rather than links — a link would
  put the token in browser history — and the token is masked until you choose
  **Show tokens**. That control is deliberately section-wide rather than
  per-row: the api derives **one** token per member and maps it into all four
  URLs, so revealing any single row already discloses the other three, and four
  separate toggles would imply a separation that does not exist.

  **The contributions feed can be filtered** by community, tag, format and
  bitrate, each single-valued and ANDed, with the copied URL reflecting the
  selection. The format and bitrate options are pinned to the contract: they
  are `Record`s over the generated union, so a value added upstream fails the
  typecheck here instead of silently going missing from the list. Bitrates
  render through the existing shared label map, so `KbpsV0` reads as
  `V0 (VBR)`. Filters narrow what the api already decided you may see —
  `releaseVisibleTo` runs first — so no filter can widen access.

  **Resetting** asks for confirmation, stating that every URL already in use
  stops working, then shows the new URLs straight from the rotate response
  without a second request. A failed reset leaves the displayed URLs untouched
  and reports the api's own message.

  The feed URLs are cached with `keepUnusedDataFor: 0`, so the token leaves the
  store as soon as the tab is closed rather than lingering for RTK Query's
  default minute.

- **Homepage news items are addressable, and the panel can reach back**
  ([#348](https://github.com/orphic-inc/stellar-ui/issues/348)) — every item in
  the announcements panel now carries `id="news-<id>"`, so the links the Member
  Feed's `news.xml` publishes land on the item rather than the top of the page.

  **The panel had to grow to make that true.** The feed publishes 50 items;
  the homepage showed five, so 45 of those links pointed at an anchor that
  could not exist. News now comes from the paginated list added in
  stellar-api#670: five rows at rest, a **Load more news** control, and a
  fragment that widens the request to the feed's whole reach in one go rather
  than paging until it finds something.

  **Arriving from a feed link** scrolls the item into view, expands it — the
  reader has already seen the body in their reader, so a collapsed headline
  would be a non-sequitur — briefly highlights it, and moves focus to it so
  assistive technology announces the arrival. `scrollIntoView` moves the
  viewport but never focus, so without that a screen-reader user got no signal
  at all. The scroll honours `prefers-reduced-motion`, which the stylesheet's
  own reduced-motion block does not cover: it disables `transition`, not
  `scroll-behavior`.

  An item the list cannot reach now says so in one muted line, rather than
  leaving the reader at the top of the page unable to tell a stale link from a
  broken one.

### Changed

- **Re-vendored the API contract from stellar-api**
  ([#328](https://github.com/orphic-inc/stellar-ui/issues/328)) — `src/types/openapi.json`
  and the generated `src/types/api.ts` now match the spec the API serves.
  Three merged API pull requests had widened it since the last sync: the Member
  Feed token surface, the four feed documents, and ratio policy state on the
  session.

  **Seven new paths**, all Member Feed: `/feeds/contributions.xml`,
  `/feeds/mine.xml`, `/feeds/news.xml`, `/feeds/bookmarks.xml`, the member's own
  `/profile/me/feeds` and `/profile/me/feed-token/rotate`, and the staff
  `/users/{id}/feed-token/rotate`. One new schema, `MemberFeeds`. Nothing in the
  UI consumes them yet — [#349](https://github.com/orphic-inc/stellar-ui/issues/349)
  is the settings page that will.

  **Three paths changed shape in place**, and both changes are additive:
  `/install/checklist/{id}/dismiss` now declares a `429`, and the two
  `/tools/user-ranks` operations carry a new `users_edit_reset_feeds`
  permission. The rank form renders from the API's live permission catalog
  rather than a list of its own, so the new key appears there with no change
  here.

  No consumer broke: `typecheck` was clean against the new contract. The
  contract's `major.minor` did not move (0.9), so ADR-0004 forces no version
  bump.

### Fixed

- **The ratio policy notice is mounted again**
  ([#334](https://github.com/orphic-inc/stellar-ui/issues/334)) — a member on
  ratio watch, or with downloads disabled, saw nothing on their own profile.
  `63d64cf` replaced `<RatioStats />` with inline stat rows in May and the
  watch and disabled banners went with it; the component and its spec stayed,
  and the spec rendered the component directly, so it kept passing against code
  nothing mounted. [#333](https://github.com/orphic-inc/stellar-ui/issues/333)'s
  cause-aware disabled banner has been unreachable since it shipped.

  The notice is now a `RatioPolicyNotice` at the top of `UserProfile`'s main
  column. Not in the Statistics panel, where the old rows were: that column is
  176px wide and the notice is prose.

  **The watch wording now carries what a member needs to act on it**, mirroring
  the api's own watch PM: the current and required ratio, the deadline, and —
  new here — the **10 GiB trigger**, which can disable downloads tomorrow
  whatever the deadline says. It states no "you must upload X" figure, because
  the required ratio is computed from eligible contribution bytes and so moves
  as you upload; any deficit printed here would overstate it.

  `RatioStats.tsx` and its spec are deleted, along with a stale
  `jest.mock('…/RatioStats')` in `UserProfile.integration.test.tsx` that had
  been mocking a component `UserProfile` no longer imports. The new spec renders
  **`UserProfile`**, never the notice alone — a spec that mounts the notice
  directly would reproduce the bug rather than catch it.

- **A download refreshes the ratio stats it changes** — `grantAccess` and
  `reverseGrant` invalidated `'Contribution'` and `'Download'` but never
  `'Profile'`, which `getMyRatioStats` provides. Both mutations move the
  member's `consumed`, and ADR-0044 puts `OK → WATCH` after a download and only
  after a download, so the surface most likely to need fresh policy state was
  reading the pre-download cache.

  One limit, deliberately left: stellar-api evaluates the policy **in the
  background after the grant responds**, so the refetch can still beat the
  transition that sets `WATCH`. The ratio numbers are now always correct; the
  status flip may lag by one interaction and lands on the next `'Profile'`
  invalidation or page load. Closing that is folded into the site-wide ratio
  banner issue, where the same freshness question has to be answered for both
  surfaces at once.

- **The session refreshes after a download, and on a timer** (#345) — the
  download mutations now invalidate `'Auth'` alongside `'Profile'`, since the
  session carries the same policy state. That closes only the member's own
  actions: the daily sweep and a staff override move the state with nothing to
  invalidate on, and the api evaluates the policy _after_ the grant responds,
  so invalidation can lose the race. `PrivateLayout` therefore polls the session
  every 15 minutes — nothing calls `setupListeners`, so `refetchOnFocus` is
  unavailable without a global change and a surface needing fresh state must
  poll for itself.

  Measured rather than assumed: each poll hands `selectCurrentUser` consumers a
  new object reference, so they re-render once per interval, but the content is
  identical so nothing visibly changes. At that cadence it is not worth a
  deep-equality guard in `setCredentials`, which would alter every login path to
  save four renders an hour. A test pins both halves so a shorter interval has
  to confront the cost knowingly.

## [0.9.5] — 2026-09-16

**There is no `0.9.4`.** The patch moved two, from `0.9.3`, so that
stellar-compose can pin `stellar-api:0.9.5` and `stellar-ui:0.9.5` together and
tag that commit as a stack version — compose tags only commits where both pins
name the same release, and leaves an unequal pair untagged rather than giving it
an invented number. Per [ADR-0004](docs/adr/0004-peer-api-contract-version-coupling.md)
the patch digit is this repo's own cadence, so the skip costs nothing here; the
next UI-only release is `0.9.6` against the same `0.9.5` contract.

### Added

- **A release group panel on the release page**
  ([#317](https://github.com/orphic-inc/stellar-ui/issues/317)) — "this album,
  everywhere you can reach it": the group's canonical title and year, and the
  member releases in other communities, each linking to its own release page.
  The release being viewed is **marked, not hidden**, so the panel reads as the
  whole album rather than a list of elsewhere.

  Identity and membership arrive separately, and the split is an access boundary
  rather than a fetching convenience. `release.group` inlines with the release
  read — seeing a release entitles you to its group's identity — so the header
  renders with no request. The sibling list stays behind
  `GET /release-groups/{id}`, which returns **only the members this viewer may
  see**. That list can be shorter than the album really is and can differ
  between two viewers on the same page; both are correct, not gaps.

  The endpoint answers `404` for a group with no viewer-visible member, using
  the same status and message as a group that does not exist. It cannot arise
  from this page, so it renders as no panel rather than an error banner.

  The panel does not render for an ungrouped release, and fires no request for
  one — which is most of them, since grouping is opt-in and never backfilled.

- **A collage row that stands for two entries says so, and removing it removes
  the album** ([#319](https://github.com/orphic-inc/stellar-ui/issues/319)) —
  `GET /collages/{id}` now collapses entries that are the same album catalogued
  in two communities. The surviving row carries a copy-count chip, and expanding
  it lists the absorbed copies above the edition stack, each linking into **its
  own** community.

  **`×` now means "remove the album", not "remove this row".** Deleting only the
  representative left the absorbed copy behind, to resurface as its own row on
  the next load. The deletable copies are computed **before** anything is sent,
  from the same per-row permission the button itself uses — the collage owner,
  that row's own adder, or collage staff — so the confirm states the outcome up
  front ("you can remove 1 — the rest were added by other members and will
  stay") and **no request is fired that is already known to be refused.**

  Deletions run one at a time and stop on a `429` rather than firing the
  remainder into the same rate limit. The catch is kept regardless: `403` also
  covers a locked collage, which the client-side predicate cannot see.

  The absorbed copies are shown by title and linked by community id. The collage
  response carries no community **name** — for the entry or its copies — and
  naming them would cost a request per expanded row.

- **Search can collapse duplicates onto the album**
  ([#320](https://github.com/orphic-inc/stellar-ui/issues/320)) — a `Show
releases · albums` toggle on the release browse page. In album mode the row
  **is** the group, so an album held in three communities is one result and
  `total` counts albums; each row lists the versions this viewer can reach.

  It is a separate endpoint rather than a flag because `/search/releases`
  paginates with `skip`/`take`: collapsing a fetched page there would leave
  `total` overstating and show a group straddling a page boundary twice.

  Every filter carries across untouched — the two endpoints accept identical
  ones — but the **sort vocabularies differ**, so `consumers`, `contributors`
  and `random` are reconciled to the group default on toggle rather than sent,
  since the group endpoint answers `400` for them. There is deliberately no
  member-count sort: the api can only count a group's whole relation, not the
  part the viewer may see.

  An empty album search **names its own cause** — grouping is opt-in and never
  backfilled, so on an uncurated catalogue every album query is empty — and
  links back to the same filters as releases. The shared "No releases found."
  would be wrong for the majority of queries rather than an edge case.

- **Staff can search the invite pool by email and cancel a pending invite**
  ([#329](https://github.com/orphic-inc/stellar-ui/issues/329),
  [api#636](https://github.com/orphic-inc/stellar-api/issues/636)).

  - **Search** is a case-insensitive substring, sent 300ms after typing stops
    and only at 3 characters or more, the api's minimum. It combines with the
    status filter, and **Clear** resets both.
  - **Cancel** appears on pending rows for staff with `invites_edit` (or
    `admin`). A modal names the address and takes a required **Reason** (staff
    only, audit log) and an optional **Message to inviter** (a System PM; blank
    notifies nobody). The api refunds the inviter when the invite was spent.
    A `409` or `404`, meaning the invite was accepted, lapsed or cancelled
    first, shows the api's `msg` and refreshes the list. On existing installs
    no rank carries `invites_edit` until an admin grants it.
  - A **Sent** column shows when each invite was last sent (`createdAt`).

- **Staff can revoke a member's invites and set their invite balance from the
  profile** ([#329](https://github.com/orphic-inc/stellar-ui/issues/329),
  [api#636](https://github.com/orphic-inc/stellar-api/issues/636)). A new
  **Invites** panel sits under **Change Rank** in Staff Actions, showing the
  balance and whether invite privileges are allowed or revoked.

  - **Revoke invites** / **Restore invites** opens a dialog that says what the
    change does, then takes a required **Reason** (staff only, audit log) and an
    optional **Message to member** (a System PM; blank notifies nobody). The
    direction is fixed when the dialog opens.
  - **Edit balance** takes a new balance from 0 to 1000 and sends the balance on
    screen as `expectedInviteCount`. Save stays disabled while the value is
    unchanged. A `409` means the balance moved first: the dialog stays open with
    what staff typed, waits for the reloaded profile, and names the new balance.
    Nothing is retried automatically. The dialog reads the balance from its own
    subscription to the cached profile, so the notice, **Current balance** and
    the `expectedInviteCount` a save sends are always the same number, and they
    follow a background refresh.
  - The panel needs `invites_edit` **and** a profile that carries both invite
    fields. The api sends them only to staff it recognises by `staff`, `admin`,
    `users_edit`, `users_warn` or `users_disable`, so a rank holding
    `invites_edit` alone sees no panel. On existing installs no rank carries
    `invites_edit` until an admin grants it.
  - The profile sidebar marks a revoked member's balance **(revoked)**, for the
    member and for staff. The balance is kept while revoked.

- **The invite page explains the rules, the gates, and what you have pending**
  ([#329](https://github.com/orphic-inc/stellar-ui/issues/329),
  [#331](https://github.com/orphic-inc/stellar-ui/issues/331),
  [api#637](https://github.com/orphic-inc/stellar-api/issues/637),
  [api#640](https://github.com/orphic-inc/stellar-api/issues/640)). `/invite`
  now reads rules, send, pending invites, then the invite tree.

  - **The Golden Rules are quoted, not paraphrased.** Rules 1.1, 2.1 and 2.2
    come from `GET /rules/tree` and render through `utils/rulesText.tsx` with
    the tree's `variables`, replacing two hard-coded paragraphs. They are
    selected by their stable `code` and numbered by position, so a reordered
    tree renumbers them rather than quoting the wrong rule.
  - **A refused sender is told before typing.** The page reads
    `GET /profile/me/invites/eligibility` and, when it refuses, shows the api's
    own `msg` in place of the form; a trailing site path in that message is
    rendered as a link. A send still surfaces its own `403`, which remains the
    authority. If the eligibility read itself fails, the form is shown: the
    POST decides.
  - **Pending invites** lists what has not been accepted yet, soonest to lapse
    first, with the note, when it was sent and when it expires. **Withdraw**
    confirms first, saying the link stops working immediately and that the
    address cannot be invited again until the original expiry, then reports the
    api's `msg` — which is what says whether the invite came back to you.
  - **The header count follows a send or a withdraw**, which it did not before,
    and shows **∞** for a sender holding `invites_unlimited` (or `admin`). The
    old `∞` branch keyed on a null count, which the api never sends. An
    unlimited sender's page says "Invites: unlimited" instead of a balance.
  - `${irc}` in rule 1.1 points at the public IRC guide rather than `/irc`, a
    route this app does not have
    ([api#630](https://github.com/orphic-inc/stellar-api/issues/630)).

- **A date in the future reads as the future.** `readableTime` counted only
  backwards, so anything ahead fell into its "just now" branch. It now reads
  `in 2d`, which also fixes the staff invite pool's **Expires** column, where
  every pending invite claimed to expire "just now".

- **A disabled account is told where reactivation happens**
  ([#324](https://github.com/orphic-inc/stellar-ui/issues/324),
  [api#622](https://github.com/orphic-inc/stellar-api/issues/622)). Signing in
  to a disabled account showed a four-word toast that then vanished. The login
  form now keeps a panel that names the IRC channel to ask in and links the
  public guide on connecting, both taken from the `403` itself
  (`AccountDisabledResponse`), so neither value is written into this repo.

  Reactivation is handled by staff on IRC, not in this app: the vendored
  `/auth/reactivation-request` and `/auth/reactivation-confirm` routes
  deliberately get no surface here. The panel stays until the next sign-in
  attempt, rather than disappearing on a timer while the member is reading a
  channel name.

  An api older than the `403` that carries those two fields still shows the
  toast it always did.

- **A full site says so, to the visitor and to staff**
  ([#327](https://github.com/orphic-inc/stellar-ui/issues/327)) — stellar-api
  `0.9.5` enforces `maxUsers` as a count of enabled accounts, and reports it
  anonymously as `registrationFull` on `GET /install`. Two surfaces consume it.

  The register page renders a notice in place of the form: _"Registration is
  full: the site has reached its member limit."_ The same words in invite mode,
  which is a deliberate omission — an invite's clock keeps running while the
  site is full, so this page cannot promise a key stays valid. The api's own
  refusal names the date the key runs out, and that reply is already surfaced
  verbatim on submit, which is where a key exists to be accurate about.

  Staff get an undismissable banner in the ModBar, not a setup-checklist item:
  checklist items dismiss permanently by id, so one would go silent the next
  time the site filled. It names both consequences — registration and invite
  sending are refused — and links to the settings page where `maxUsers` lives.

  The banner polls, alone among this query's readers. `App.tsx` holds a root
  subscription for the whole session and nothing in this app calls
  `setupListeners`, so an unpolled read is the boot-time snapshot: staff who
  opened a tab before the site filled would never see the banner at all.

  Known gap, tracked in stellar-api: `registrationFull` is forced `false` while
  registration is `closed`, but invite sending is refused on capacity alone. So
  closing registration on a full site keeps refusing sends while the banner goes
  dark. That needs a capacity signal independent of registration status.

- **Staff can opt a rank into the invite handout**
  ([#326](https://github.com/orphic-inc/stellar-ui/issues/326)) — the rank form
  gains `inviteGrantPerPeriod` and `inviteCap`, the two settings stellar-api
  `0.9.5` added for the periodic class-based handout (ADR-0039). The api ships
  every rank at `0`, so until now the only way to turn grants on was to write to
  the database by hand.

  Both say **`0 = none`**, which is the opposite of the `0 = unlimited` on
  Personal Collage Limit beside them. That split is the api's own — the schema
  documents `assetLimit` as the deliberate opposite of the collage and
  stylesheet limits — so the form states each field's meaning rather than
  assuming a house convention.

  A live warning covers the settings that save cleanly and then do nothing. The
  obvious one is a rate with a cap of `0`. The one that does not announce itself
  is a **rate above the cap**: the api measures room against the full grant
  (`balance > cap - perPeriod`), so a member starting at `0` is already at a cap
  below the rate, and the rank advances its clock forever without ever granting.
  The sweep logs that as "at cap", which reads like a healthy member holding
  invites. A rate equal to the cap is fine and does not warn.

  A rate of `0` is stated plainly rather than flagged — that is the rank being
  switched off, not a mistake. One further line notes that grants come from a
  scheduled job, so values are saved but inert until an operator enables it;
  the mode is an environment variable exposed on no route, so the ui cannot say
  which state a given server is in.

  `UserRankManager` gains one **Invites** column showing `rate / cap`, or `—`
  when the rank earns none. One column rather than two, because neither number
  means anything alone — `5 / 2` is only legible as broken when both are shown.

### Changed

- **The vendored contract catches up with stellar-api `0.9.4`**
  ([#301](https://github.com/orphic-inc/stellar-ui/issues/301)) — `UserRank`
  gains two required fields, `inviteGrantPerPeriod` and `inviteCap`, and both
  rank request bodies accept them as optional non-negative integers. They arrived
  with [api#282](https://github.com/orphic-inc/stellar-api/issues/282), the
  periodic class-based invite handout: a rank accrues `inviteGrantPerPeriod`
  invites every 14 days, up to `inviteCap`, and both default to `0`.

  `UserRankManager.test.tsx`'s `makeRank` fixture adds the two fields. It builds
  a complete `UserRankRecord` that mirrors what the API's `formatRank` sends, so
  the now-required fields failed `typecheck` until it did. No shipped code was
  affected. `info.version` moves to `0.9.4`; the coupling stays at `0.9`, so no
  parity cut is owed under
  [ADR-0004](docs/adr/0004-peer-api-contract-version-coupling.md).

  **Nothing in the app consumes them yet.** `UserRankFormPage` has no inputs for
  either field, so staff cannot opt a rank into the handout from the UI. Because
  every rank defaults to `0` and the api job ships `INVITE_GRANT_MODE=off`,
  nothing is lost in the meantime.

- **The vendored contract catches up with stellar-api `0.9.3`**
  ([#301](https://github.com/orphic-inc/stellar-ui/issues/301)) — two paths, two
  schemas, one widened schema and two description rewrites, none of which this
  repo could see while `typecheck` asserted agreement with a contract the API had
  stopped serving.

  `/auth/reactivation-request` and `/auth/reactivation-confirm`, with
  `ReactivationRequestBody` and `ReactivationConfirmBody`, arrived with
  [api#279](https://github.com/orphic-inc/stellar-api/issues/279) — the way back
  in for a disabled account. `AbsorbedCollageEntry` gains a required `user`
  (`{ id, username }`) from
  [api#617](https://github.com/orphic-inc/stellar-api/issues/617), so a collapsed
  collage row can now **name** the adder whose copy it cannot remove rather than
  only counting them. Two 400 descriptions were rewritten at the source
  ([api#600](https://github.com/orphic-inc/stellar-api/issues/600),
  [api#603](https://github.com/orphic-inc/stellar-api/issues/603)).

  The sync is **purely additive** — no path, schema or property was removed or
  narrowed, and `typecheck` is clean, so there was no drift damage to repair.
  `info.version` is `0.9.3` on both sides and the coupling stays at `0.9`, so no
  parity cut is owed under
  [ADR-0004](docs/adr/0004-peer-api-contract-version-coupling.md).

  **Nothing in the app consumes any of it yet.** `AbsorbedCopies` still reads
  `not yours to remove` and `removalConfirmMessage` still says "added by other
  members", both of which `user.username` now makes nameable; and the
  reactivation routes have no surface at all, which is the larger of the two
  gaps.

- **The vendored contract picks up the whole `ReleaseGroup` surface** — nine
  paths and seven schemas that stellar-api has shipped and this repo could not
  see. `/release-groups/{id}` and its merge/split/cover/log routes arrived with
  [api#265](https://github.com/orphic-inc/stellar-api/issues/265);
  `/search/release-groups` and the additive fields arrived with
  [api#605](https://github.com/orphic-inc/stellar-api/issues/605) and
  [ADR-0037](https://github.com/orphic-inc/stellar-api/blob/main/docs/adr/0037-group-dedup-is-a-read-time-projection.md).

  Three existing schemas gain fields: `Release` gains `group` and
  `releaseGroupId`, `CollageEntry` gains `group` and `groupedWith`, and
  `CollageDetail` gains a required `numVisibleEntries`. **`releaseGroupId` is the
  reason this was owed rather than merely late** — the API has always emitted it,
  but the hand-authored `Release` schema did not list it, so the release-group
  panel was unbuildable against the contract rather than against the server.

  The sync is **purely additive**: no path, schema or property was removed or
  narrowed, and `info.version` is `0.9.3` on both sides, so no parity cut is owed
  under [ADR-0004](docs/adr/0004-peer-api-contract-version-coupling.md).

  **Nothing in the app consumes any of it yet.** That is
  [#316](https://github.com/orphic-inc/stellar-ui/issues/316),
  [#317](https://github.com/orphic-inc/stellar-ui/issues/317),
  [#318](https://github.com/orphic-inc/stellar-ui/issues/318),
  [#319](https://github.com/orphic-inc/stellar-ui/issues/319) and
  [#320](https://github.com/orphic-inc/stellar-ui/issues/320), which land next
  and all needed this first.

- **The collage entry-list header counts what the list actually holds**
  ([#316](https://github.com/orphic-inc/stellar-ui/issues/316)) — it reads
  `numVisibleEntries` rather than `numEntries`, because it sits directly above
  the list it describes. The Statistics panel keeps `numEntries`: a collage's
  size is a property of the collage, and it is the quantity the per-collage
  quota is enforced against. `CollageBrowse` and `UserProfile` are unchanged —
  neither has an entry list beside the number.

  The two now disagree for **two independent reasons**, and both are intended:
  entries whose release the viewer cannot reach are omitted (api ADR-0036), and
  entries sharing a release group are collapsed onto one row
  ([api ADR-0037](https://github.com/orphic-inc/stellar-api/blob/main/docs/adr/0037-group-dedup-is-a-read-time-projection.md)).
  A member outside one of a collage's communities can see "9 entries" above nine
  rows and a Statistics panel reading 12.

- **A grouped release shows its group's cover art**
  ([#318](https://github.com/orphic-inc/stellar-ui/issues/318)) — two
  communities' copies of one album routinely carry different artwork, often one
  good scan and one placeholder. `releaseCover(group, release)` prefers the
  group's canonical cover and falls back to the release's own, so the same album
  looks like the same album across the site.

  The fallback is the **common** path rather than a defensive one: `group.image`
  is null for any group with no cover art, and grouping is opt-in and never
  backfilled, so most releases have no group at all.

  Four render sites, in three files: the collage cover mosaic and entry-row
  thumbnail, the release page's Cover panel, and the community release list.
  That list is **derived from the contract** — the three schemas that carry a
  `group` are `Release`, `CollageEntry` and the `/search/releases` item — rather
  than from the site table in #318, which named `ReleaseBrowsePage` (it renders
  no cover art at all, only a text table) and omitted `CommunityPage`.

- **The vendored contract catches up with stellar-api `0.9.5`**
  ([#328](https://github.com/orphic-inc/stellar-ui/issues/328)). The resync
  forces one type error: `POST /ratio-policy/{userId}/override` now requires
  `reason`, below. Everything else it vendors is new api surface, consumed
  by the invite, login, capacity and rank issues that follow it (#324, #326,
  #327, #329, #330, #331). `/auth/reactivation-request` and
  `/auth/reactivation-confirm` leave the contract, and nothing here called
  them.

- **The ratio policy override takes a reason, and a download disable says why**
  ([#332](https://github.com/orphic-inc/stellar-ui/issues/332),
  [api#646](https://github.com/orphic-inc/stellar-api/issues/646)). Against api
  `0.9.5` the panel's `{ status }`-only request answered `400`.

  - **`RatioPolicyPanel`** sends `{ status, reason, message? }`. **Reason** is
    required, staff-only and recorded in the audit log; a whitespace-only
    reason is refused before any request. **Message to member** is optional,
    sent as a System PM, and the hint says a blank one notifies nobody. Both
    clear after a successful override, and a failure shows the api's `msg`.
  - The status options read "OK", "Ratio watch" and "Downloads disabled", and a
    line under the select says what the choice does. The disable line matters
    most: a staff disable does not lift itself, so it is no nudge that clears
    when the ratio recovers.
  - A disabled member's current state names the cause: Ratio (lifts
    automatically once the ratio recovers, checked daily) or Staff (only staff
    can lift it).
  - The panel moves onto the kit (`PageShell`, `Panel`, `Field`, `Button`,
    `Badge`, and `field` on the select and textareas). It was one of the last
    staff tools still painting gray utilities, illegible on a light theme.
  - **`RatioWatchPage`** reads "Download Disabled · Ratio" or "· Staff" in the
    status cell; a staff row's tooltip says only staff can lift it.
  - **The member's banner in `RatioStats`** splits by cause. A ratio disable
    says downloads come back automatically once the ratio meets its
    requirement, checked daily, linking the ratio rules. A staff disable says it
    does not lift on its own and links Staff PM. "Contact staff to appeal" is
    gone from both, since the site defines no appeal process. **Not yet visible to
    members:** nothing mounts `RatioStats` since `63d64cf`; mounting the notice
    is [#334](https://github.com/orphic-inc/stellar-ui/issues/334).

### Fixed

- **The login page no longer trails a separator when registration is closed.**
  The `·` between "Forgot password?" and "Register" rendered unconditionally,
  so an install with registration closed showed a stray dot. It now belongs to
  the Register link it separates.

- **The invite pool's status filter and colours use the real statuses**
  ([#330](https://github.com/orphic-inc/stellar-ui/issues/330)). The filter
  sent upper-case values the api refuses with `400`, including `USED`, which
  never existed, and the colour check matched nothing, so every row read as
  pending. The filter now offers `pending`, `accepted`, `expired` and
  `cancelled`, and each row shows a status chip: Pending amber, Accepted green,
  Expired and Cancelled neutral, since an invite that lapsed or was withdrawn
  ended normally.

## [0.9.3] — 2026-09-09

### Added

- **Members can turn off `[mature]` content, and the notice links them back to
  the setting** ([#311](https://github.com/orphic-inc/stellar-ui/issues/311)) —
  a `Show mature content` checkbox on Settings → **Appearance**, in its own
  `Content` panel. It sits there rather than on Privacy deliberately: the five
  `show*` settings on Privacy govern what _others_ see of you, this governs what
  _you_ see, and stellar-api excludes it from the paranoia cascade for the same
  reason ([api#400](https://github.com/orphic-inc/stellar-api/issues/400)).
  Appearance is also the default tab, so the notice's link needs no tab param.

  Default is **on** — members opt out, and nothing changes for anyone who does
  not. It is a display preference, not an access control: the API omits the
  gated text from `bodyHtml` but the raw `body` still ships, so the copy does not
  claim the content is withheld.

- **`<BBCodeContent>` — one seam for every BBCode surface** — owns the DOMPurify
  second-net call, the `.bbcode-content` wrapper and the mature-notice link.
  Six sites each inlined the identical three-line sanitize call, and
  `UserProfile` rendered **without** the wrapper, so profile-info quotes, code
  blocks and lists were unstyled. Migrating all six collapses the duplication and
  fixes that as a side effect; `utils/bbcodeSanitize` now has one consumer.

  The notice arrives from the API as a bare `<div class="bbcode-mature-hidden">`
  carrying no URL — deliberately, since the API does not own this app's routing.
  The component turns that class into a **real `<a>`** at the viewer's own
  settings, tab-focusable and right-click-openable, with the click intercepted
  for SPA navigation. Matched on the class, not the copy, so the API may reword
  the notice without silently breaking the link.

### Changed

- **Re-vendored the contract: eighteen constraint violations that used to arrive
  as `500`s are now declared** ([api#564](https://github.com/orphic-inc/stellar-api/issues/564))
  — stellar-api finished guarding every gated route mutation against Prisma
  constraint errors, so an operation that could always answer `404` or `409` now
  says so. **21 paths moved**, and this is the single catch-up for the whole
  eight-PR burn-down rather than a sync per slice.

  **Purely additive — 18 response codes added, none removed.** Twelve `409`s
  (`/collages`, `/communities`, `/tag-aliases`, `/wiki`, `/artists/similar`,
  `/artists/tag`, `/users/donor-ranks` and their `{id}` forms) and six `404`s
  (the four `/bookmarks/*` toggles, `PUT /collages/{id}`, and
  `DELETE /communities/{id}/curators/{userId}`). Verified operation by operation
  against the previous vendored document rather than inferred from the diff:
  **zero responses removed, zero body types changed**, paths and schemas hold at
  **269** and **174**, operations at **364**. `service-types:check` stays at 227
  spec-typed, 0 hand-typed, and contract coupling stays at `0.9`.

  Four `/announcements` `404`s also lose their bare `Not found` for the id they
  actually mean — a description rewrite, not a shape change.

  The `/bookmarks/communities` `404` reads `No community with that id` rather
  than the `No communitie` a noun-deriving helper produced upstream; vendoring
  this contract is what surfaced it, and
  [api#595](https://github.com/orphic-inc/stellar-api/pull/595) fixed it at the
  source before this landed rather than owing a second sync.

  **Nothing in the app handles the new codes**, which is still
  [#308](https://github.com/orphic-inc/stellar-ui/issues/308)'s territory —
  `baseQueryWithLogout` handles `401` and nothing else. That is not a regression,
  since these arrived as undeclared `500`s before, but it does make #308 a bigger
  and better-specified job than it was: the failures it has to route are now
  named in the contract instead of hiding inside a generic server error.

- **Re-vendored the contract at 0.9.3: four `404`s on the artist relation reads,
  and `Forum.lastTopic` is now declared nullable**
  ([api#597](https://github.com/orphic-inc/stellar-api/pull/597),
  [api#599](https://github.com/orphic-inc/stellar-api/pull/599)) — stellar-api
  applied the `deletedAt` invariant to relation reads and writes, so operations
  that could always answer `404` for a withdrawn artist now say so.

  **Additive, and small.** Paths hold at **269** and schemas at **174**; nothing
  added, nothing removed. Three path bodies changed in place — `GET` and
  `DELETE /artists/{id}/subscribe`, `GET /artists/history/{artistId}`,
  `GET /artists/{id}/similar` — each gaining one `404 Artist not found`.
  `service-types:check` holds at 227 spec-typed, 0 hand-typed, and contract
  coupling stays at `0.9`.

  **One of the four is reachable from this app, not none.** Checked hook by hook
  rather than by endpoint definition: `useGetArtistHistoryQuery` and
  `useGetSimilarArtistsQuery` have no consumers, and `GET /subscribe`'s
  `useGetArtistSubscriptionQuery` has none either. But
  `useUnsubscribeArtistMutation` is live in `ArtistPage.tsx`, so
  `DELETE /artists/{id}/subscribe` can genuinely answer `404` — a narrow race, as
  the page only renders once `useGetArtistByIdQuery` has resolved the artist, but
  a real one. Nothing routes it yet; that is still
  [#308](https://github.com/orphic-inc/stellar-ui/issues/308)'s territory.

  **`Forum.lastTopic` gains `nullable: true`, and the app was already right.**
  `ForumCategoryPage` has always branched on `forum.lastTopic ? … : …` and its
  test already covered the null case; the declaration caught up with the
  component rather than the other way round. The change sits behind a `$ref`, so
  every path body referencing it is byte-identical and `contract:check` counted
  it without ever naming it — which is
  [#314](https://github.com/orphic-inc/stellar-ui/issues/314), filed against this
  sync.

### Fixed

- **The BBCode disclosure and gated-notice classes had no styles at all** — the
  app styled no `bbcode-*` class outside `.bbcode-content` typography, so
  `[hide]` and an opened `[mature]` fell back to a bare browser `<details>` and
  the gated notice had no rule to find. All three now use `--st-*` tokens rather
  than the literal `rgb()` the older rules use, so a user theme repaints them
  (ADR-0003).

## [0.9.2] — 2026-09-08

### Changed

- **One re-vendor covers stellar-api's whole failure-coverage burn-down** ([api#517](https://github.com/orphic-inc/stellar-api/issues/517)) — deliberately deferred across fourteen api slices rather than run per slice, because each sync costs a PR, a review and a CI round while the drift blocks nothing: `contract:check` is not in `publish.yml`, it runs out of band and reports to a tracking issue. This is that single catch-up.

  **270 responses added across 235 operations, and none removed.** By code: `400` × 225, `404` × 25, `403` × 9, `422` × 7, `409` × 4. The 225 `400`s are one change, not 225 — api [#568](https://github.com/orphic-inc/stellar-api/issues/568) derives the validation `400` from the `validate`/`validateQuery`/`validateParams` a route mounts, so every validated operation now declares it. The 45 others are handler-thrown codes the burn-down read out of the handlers one surface at a time.

  **No existing response changed body type, and none was removed** — verified by comparing the two vendored documents operation by operation, not inferred from the diff size. That was the live risk: an operation whose `400` flipped between `MsgResponse` and `ValidationError` would have propagated a service result type asserting `errors` does or does not exist. Zero did. Paths and schemas are unchanged at **269** and **174**.

  **`src/types/api.ts` moves +2503 / −65, and the 65 are not losses.** Fifty-six are `@description` doc comments replaced by more specific ones — `Validation error` becoming `Invalid request body` or `Invalid path parameters`, and two corrected outright where the old text named the wrong failure (`Already installed or validation error` on `POST /install`, which is a `409`). The remaining nine are reorderings, where inserting a `400` ahead of an existing `401` shifts the emitted lines; the occurrence counts of every affected token are identical before and after.

  `service-types:check` stays at **227 spec-typed, 0 hand-typed**. `typecheck`, `lint`, `build` and the full suite (169 files, 1496 tests) all pass unchanged.

  **Nothing in the app handles the new codes yet, and that is [#308](https://github.com/orphic-inc/stellar-ui/issues/308)'s territory** — this change makes the contract describe them, not the UI react to them. `baseQueryWithLogout` still handles only `401`.

- **The vendored contract catches up with stellar-api's `security` derivation and five newly-gated reads** — 228 paths changed shape, almost all of them because stellar-api [#520](https://github.com/orphic-inc/stellar-api/issues/520) stopped hand-declaring `security` and now derives it from the middleware that enforces each route. Before that, `components.securitySchemes` was absent entirely while 112 operations referenced schemes by name, and 70 of those named `bearerAuth` on cookie-gated routes. The vendored spec now carries **both schemes defined** (`cookieAuth`, `serviceKey`) and **zero dangling references**.

  Five operations also gained a `401` — `GET /announcements`, `/comments`, `/requests`, `/requests/{id}` and `/users/{id}` now require a session ([#547](https://github.com/orphic-inc/stellar-api/issues/547)); they previously served content with none.

  **`src/types/api.ts` moves +45 / −0.** `openapi-typescript` ignores `security` entirely, so the whole generated-type change is those five 401 responses — no existing shape narrowed, no service result type affected, and `service-types:check` stays at 227 spec-typed, 0 hand-typed. Paths and schemas are unchanged at 269 and 174, verified rather than assumed.

  **None of the five newly-gated endpoints is read before login.** The public surface calls `GET /install` and nothing else; announcements are consumed by `PrivateHomepage`. So this is contract bookkeeping, not a UI change.

- **The vendored API contract catches up with stellar-api's security fixes** — six paths moved. Two are new: `/bad-passwords` and `/bad-passwords/{id}`, the staff denylist surface from stellar-api [#536](https://github.com/orphic-inc/stellar-api/issues/536). Four changed shape: `/email-blacklist` and `/ip-bans` each gained the **400** they could always answer and never declared ([#540](https://github.com/orphic-inc/stellar-api/issues/540)), and `/tools/user-ranks` plus `/tools/user-ranks/{id}` moved because the permission vocabulary gained `bad_passwords_manage`.

  **Purely additive — 482 insertions, no deletions.** No existing shape narrowed, so no service result type changes and nothing downstream breaks; `service-types:check` stays at 227 spec-typed, 0 hand-typed. This is the re-vendor that keeps `contract:check` green, not a UI change: none of these surfaces has a UI consumer yet.

- **The vendored contract catches up with the 401/403 derivation** — stellar-api [#517](https://github.com/orphic-inc/stellar-api/issues/517) stopped hand-writing the `401` and `403` a route's gates imply and now derives them from the same middleware stamps `security` already reads, deleting **493 blocks**. Seven paths moved here, and six of them read better for it: three vague `Forbidden`s become `Missing recovery_manage`, `Missing the staff permission` and `Missing users_edit permission` lose their trailing noise, and `Missing wiki_manage/admin` becomes `Missing wiki_manage or admin` — the `or` matters, since **any** of a gate's permissions satisfies it.

  **`src/types/api.ts` moves +7 / −9, and none of it is a shape change.** Six are `@description` comments. The seventh is `POST /stats/snapshot`, whose `403` stopped carrying an inline `{ msg: string }` and now references `components['schemas']['MsgResponse']` — structurally identical and assignable both ways, so no consumer changes. Paths and schemas hold at 269 and 174; `service-types:check` stays at **227 spec-typed, 0 hand-typed**.

  This is the re-vendor that keeps `contract:check` green, not a UI change.

  **The two `### Changed` blocks under `[Unreleased]` are coalesced into one** while adding this. Both entries keep the type they were authored with; only the duplicate heading goes. stellar-api gated this shape in [#537](https://github.com/orphic-inc/stellar-api/issues/537) after a release-day hand-coalesce of twelve scrambled blocks misfiled eight entries — this repo has no such gate, so the coalesce is by hand and worth doing while the section is small.

- **CI gates the changelog itself** — `npm run changelog:check`, ported from stellar-api ([#386](https://github.com/orphic-inc/stellar-api/issues/386), [#537](https://github.com/orphic-inc/stellar-api/issues/537)). Three independent checks, each failing for a different reason: a change under `src/`, `scripts/` or `.github/workflows/` must come with a CHANGELOG entry; every `[Unreleased]` entry on the merge base must still be **somewhere** in the file; and each `### <type>` may appear **at most once** under `[Unreleased]`.

  **The `release` job publishes a version's section verbatim as the Release notes**, so anything missing, dropped, or filed under a duplicate heading here is that way in the published record permanently. Nothing checked that until now. This repo had already accumulated two `### Changed` blocks under `[Unreleased]`; in stellar-api the hand coalesce of twelve such blocks on release day is what misfiled eight entries at its 0.9.1 cut.

  **All three are shrink-only ratchets against the merge base**, like every other guard in both repos: a branch fails for what it introduced and never for what it inherited. An absolute heading check would have failed the open Renovate PRs over a file none of them touches. The heading set is **closed** (`Added`, `Changed`, `Fixed`, `Security`, `Docs`, `Removed`, `Internal`) because a typo'd `### Fixes` appears once — a duplicate rule cannot see it, and it would ship as a section nobody meant to write.

  **`scripts/` obliges an entry where stellar-api lists `prisma/`**, and it is the one deliberate divergence. stellar-api includes `.github/workflows/` because CI changes are exactly what slips through unrecorded; here the CI logic lives in `scripts/*.mjs` and the workflow only calls it, so gating the workflow alone would miss where the behaviour is. This entry exists because the gate caught its own PR.

  A `no-changelog` label is the escape hatch, and `labeled`/`unlabeled` join the workflow's trigger types so applying it takes effect without a manual re-run.

  **The section markers are built with `new RegExp` rather than written as literals**, which is not a style choice. Lizard, the complexity analyser Codacy runs, reads a `#` inside a regex _literal_ as the start of a line comment, swallows the rest of that line including its closing paren, and then loses function boundaries for the remainder of the file. It reported a 29-line function here as **57 lines with a complexity of 12** and failed CI on the invented number, having named a function that was never at fault. Keeping the `#` inside a string keeps it out of that token stream; with the fix, every function in the file is bounded correctly and the worst real numbers are 31 lines and a complexity of 7.

- **The vendored contract catches up with the derived rate-limit failures** — stellar-api [#553](https://github.com/orphic-inc/stellar-api/issues/553) stopped leaving the `429` its rate limiters answer undeclared and now derives it from the limiters themselves. **205 operations gain a `429`**, taking the total from 2 to 207.

  **Every mutation under `/api` was already rate limited and only two said so.** The site-wide write limiter runs for `POST`/`PUT`/`PATCH`/`DELETE`, so the real surface was **208 mutating operations**, not the 8 route-level mounts the upstream issue counted. Reads are untouched: a `GET` is never write-limited, and none of the 156 gained a `429`.

  **`src/types/api.ts` moves +1873 / −0 in effect — purely additive.** Verified structurally rather than by reading the diff: **0 response codes lost, 0 existing responses altered, 0 `security` blocks changed**, and the only codes gained are the 205 `429`s. No existing shape narrows, so no service result type changes and `service-types:check` holds at **227 spec-typed, 0 hand-typed**. Paths and schemas are unchanged at 269 and 174.

  **Nothing in the UI handles a 429 today**, so this is contract bookkeeping rather than a behaviour change. It does make the failure visible to every generated mutation type, which is where retry or back-off handling would go if we add it.

## [0.9.1] — 2026-09-06

### Added

- **CI now checks that RTK Query result types come from the generated contract** ([stellar-ui ADR-0010](docs/adr/0010-service-result-types-come-from-the-contract.md), [#277](https://github.com/orphic-inc/stellar-ui/issues/277)) — where an endpoint's result type is a hand-written `interface` rather than a read of `paths[...]`/`components[...]`, the repo holds a **second, parallel description of the API's response shapes with nothing comparing it to the real one**. That is [#271](https://github.com/orphic-inc/stellar-ui/issues/271)'s failure one layer further out, and its conclusion applies verbatim: a green typecheck against a stale type is worse than no typecheck, because it actively asserts correctness — three runtime bugs shipped that way with `tsc` clean throughout. `npm run service-types:check` classifies all **324** endpoints: **136 spec-typed, 82 hand-typed, 99 inline or `void`**. The 82 are grandfathered in `service-types-baseline.json`, which is a **ratchet rather than a mute**: a hand-typed endpoint absent from the baseline fails immediately, so new drift is blocked from day one; a baselined endpoint that has since been bound to the contract fails as stale; and so does one that no longer exists. The list can only shrink. **The guard lands before the migration, not after** — #277 sequenced it last, but stellar-api #474 showed that a baseline ratchet landing first closes the door while the backlog burns down, instead of leaving it open for however long that takes. Three things are deliberately not flagged: `void` and inline shapes (a `void` is correct for a 204, and an inline `{ msg: string }` duplicates `MsgResponse` only trivially), query-argument types (payload and query-param helpers are legitimately the UI's own — only response shapes are the API's to describe), and `devToolsApi.ts`, whose `/dev/*` routes are deliberately outside the contract and have nothing to bind to.

### Changed

- **Re-vendored the contract: the [#509](https://github.com/orphic-inc/stellar-api/issues/509) route-authorization audit, all six findings** — stellar-api gated five reads and one write pair that had been reachable by any authenticated member, or in two cases by nobody at all. Six paths moved: `/artists/{id}`, `/comments/{id}`, `/communities/{communityId}/dnc`, `/contributions/{id}`, `/forums/topic-notes` and `/forums/topic-notes/{topicId}`.

  **Six response codes added, every one `MsgResponse`:**

  | operation                            | code     | why                                                                                                                                                 |
  | ------------------------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `PUT /artists/{id}`                  | 403      | `Missing communities_manage` — the route also wrote `vanityHouse`, which its `news_manage`-gated sibling protects, so the gate was reachable around |
  | `DELETE /artists/{id}`               | 403      | `Missing admin`; the delete is now a soft delete                                                                                                    |
  | `GET /comments/{id}`                 | 401      | was the only comment route with no auth middleware                                                                                                  |
  | `GET /communities/{communityId}/dnc` | 403, 404 | readable across communities, including the free-text staff `comment`                                                                                |
  | `GET /contributions/{id}`            | 403      | served anyone's contribution by id, while its own list is `userId`-scoped                                                                           |

  **Verified as non-destructive rather than read off the diff.** Comparing the two specs as **parsed JSON, per operation**: `components` **byte-identical**, paths unmoved at **267**, operations at **361**, **no operation lost a response**, **no schema on an existing response changed**, and `Record<string, never>` in `api.ts` unchanged at **3**. **No request type and no success-response type moved**, so nothing here needed a code change — all 169 suites pass untouched.

  **Five description changes came with it**, four on responses and one on an operation. The operation-level one is worth reading: `GET /comments/{id}` previously described itself as _"Deliberately unauthenticated … it can serve a soft-deleted comment"_. That text documented a defect rather than a decision — the route retained soft-deleted bodies verbatim and served them with no session — and now describes the fixed behaviour. Two `403`s under `/forums/topic-notes` went from `Not authorized` to `Missing forums_moderate` when a bespoke local gate was replaced by the shared `requirePermission`.

  **What this does not change:** nothing in this repo. Every moved path gains error responses a consumer could always receive but was never told about, and `GET /contributions/{id}` and `GET /comments/{id}` are not read by any service here — `commentApi` uses `/comments` plus `PUT`/`DELETE`, and `contributionApi` uses the list, `/access` and `/report`.

- **Re-vendored the contract: the last 160 operations now declare the 401/403 their middleware answers, and stellar-api's auth-coverage baseline is empty** — [api#494](https://github.com/orphic-inc/stellar-api/issues/494)'s sixth guarded axis is finished. Thirteen further slices ([api#514](https://github.com/orphic-inc/stellar-api/pull/514), [#516](https://github.com/orphic-inc/stellar-api/pull/516), [#518](https://github.com/orphic-inc/stellar-api/pull/518), [#519](https://github.com/orphic-inc/stellar-api/pull/519), [#521–#529](https://github.com/orphic-inc/stellar-api/pull/521)) covering `/stylesheets`, `/reports`, `/collages`, `/bookmarks`, `/messages`, `/stats`, `/wiki`, `/rules`, `/requests`, `/tag-aliases`, `/top10`, staff tooling and twelve member surfaces took the remaining baseline **203 gaps to 0**: `361 contract routes, 347 gated, 347 fully documented, 0 gap(s) (0 baselined)`. This is the re-vendor of that work — **208 response codes added across 160 operations, every one `MsgResponse`**: all 160 gained a `401`, and 48 of those also gained a `403`. No operation gained a `403` without a `401`.

  **Purely additive, and verified as such rather than read off the diff.** The textual diff is misleading here — identical lines appear as deleted **and** re-added, and whole path keys look removed, all of it alignment churn around inserted blocks. The two specs were compared as **parsed JSON, per operation**: `components` is **byte-identical**, the path count unmoved at **267**, the operation count at **361**, no operation lost a response or changed a non-`responses` key, and no request or success-response type moved. `Record<string, never>` occurrences in `api.ts` are unchanged at **3**, so [api#488](https://github.com/orphic-inc/stellar-api/issues/488)'s narrowing trap stays clear. No code change was needed: a consumer only gains error shapes it could always receive but was never told about.

  **Eight pre-existing `403` descriptions were reworded, and the rewording is the point.** `PUT /comments/{id}` said `Not authorized`; it now says `Not the comment author`. `DELETE /comments/{id}` says `Not the comment author and missing reports_manage`, naming the owner-or-permission gate rather than implying staff-only. `DELETE /requests/{id}` and both collage routes gained the handler-level conditions their old text omitted (a filled request, a locked collage, the collage-staff path). Schemas are identical in all eight — description text only.

  **What this still does not say.** The upstream gate derives expected codes from the **middleware chain**, so a 403 thrown inside a handler remains invisible to it, and non-auth failure codes (404, 409, 422) are not measured on any axis yet — [api#517](https://github.com/orphic-inc/stellar-api/issues/517) tracks that as a candidate seventh axis, and [api#509](https://github.com/orphic-inc/stellar-api/issues/509) the handler-level authorization audit. `POST /stats/snapshot`'s 403 also still carries an inline `{ msg }` schema rather than `MsgResponse`; it is the one pre-existing exception and is unchanged here.

- **Re-vendored the contract: 148 operations now declare the 401/403 their middleware answers** — stellar-api's [#494](https://github.com/orphic-inc/stellar-api/issues/494) added a sixth guarded axis, auth-failure coverage, and seven slices ([api#506–#508](https://github.com/orphic-inc/stellar-api/pull/506), [#510–#513](https://github.com/orphic-inc/stellar-api/pull/510)) burned its baseline from **404 gaps to 203** across `/tools`, `/staff-inbox`, `/announcements`, `/artists`, `/users`, `/forums` and `/communities`. This is the re-vendor of that work: **203 response codes added — 148 × `401` and 55 × `403`, every one `MsgResponse`**.

  **Purely additive, and verified as such rather than assumed.** `components` is **byte-identical**, the path count is unmoved at **267**, the operation count at **361**, and no operation lost a response or changed a non-`responses` key. No request type and no success-response type moves, so nothing here needed a code change — a consumer only gains error shapes it could always receive but was never told about.

  **Two of the new descriptions say more than `Missing <key>`, and that is deliberate upstream.** `POST /communities/{communityId}/releases/{releaseId}/history/{historyId}/revert` reads **`Missing communities_manage or admin`** because `requirePermission(a, b)` is ANY-OF — a single-key description would tell a client an `admin`-only caller gets a 403 when they do not. `GET /users/{id}/invite-tree` and `PUT /users/{id}/staff-bio` read **`Not the owner and missing invites_manage`** / **`Not the subject and missing admin`**, because those are owner-or-permission gates and a flat `Missing invites_manage` would read as staff-only to a member who can in fact read their own tree.

  **What this does not say.** The upstream gate derives expected codes from the middleware chain, so a 403 thrown **inside a handler** is invisible to it — `/forums`' per-forum `minClassRead` checks and `/communities`' `assertCommunityAccess` are the known populations. A fully documented operation here means _every failure the middleware can produce_ is described, which is a real guarantee but a narrower one than "all auth failures". [api#509](https://github.com/orphic-inc/stellar-api/issues/509) tracks the rest.

- **The #277 gate was skipping hand-written types hidden inside an inline object, and five endpoints were behind that hole** ([#293](https://github.com/orphic-inc/stellar-ui/issues/293)) — `service-types-baseline.json` was empty and the gate reported `0 hand-typed`, which was **not the whole truth**. `check-service-types.mjs` exempts a result type that starts with `{`, so `build.query<{ items: TopReleaseItem[] }, …>` hid a twelve-field hand-written interface behind a brace. The exemption was written for `{ msg: string }` and is right for that; it simply did not look inside.

  It now does: an inline object referencing a **named** type is classified by that type, and the trivial-shape exemption survives untouched. That surfaced **five** endpoints — `top10Api`'s four (`getTopReleases`, `getTopUsers`, `getTopTags`, `getTopVotes`) **and `adminApi#getEconomyStats`**, which [#290](https://github.com/orphic-inc/stellar-ui/pull/290) had reported as fully bound. All five are now bound: **`324 endpoints: 227 spec-typed, 0 hand-typed (0 baselined), 90 inline/void`** — and this time the zero is real. The seven hand-written interfaces behind them are gone, re-exported as slices of the generated client so components typing their props keep working.

  **It needed [stellar-api #505](https://github.com/orphic-inc/stellar-api/pull/505)** — the thirteenth service in a row to require an upstream fix. `EconomyTransactionItem` omitted four columns of a whole-row read, and four enum columns across the contract were still registered as free text.

  **Two more fixtures described responses the API cannot send**, both surfaced by the narrowings rather than by reading: `CommunitiesTable` was missing `registrationStatus` (a `NOT NULL` column on a whole-row read), and `NotificationCorner` used `page: 'unknown'` to reach a `default` branch that is **unreachable** — the switch is exhaustive over all nine `SubscriptionPage` values. Replaced with `global_notices` and no `url`, a real value that reaches the same unlinked-label path honestly.

- **Re-vendored the contract's final enum sweep, and it deleted an unreachable branch here** — [stellar-api #503](https://github.com/orphic-inc/stellar-api/pull/503) narrowed the last thirteen stringly-typed enum fields. Unlike the two sweeps before it, this one **did not type-check cleanly**, and the failure was the useful part: `CommunitiesTable`'s fixture declared `type: null` for a community, and `CommunityRow` rendered a `—` fallback for that case.

  **`Community.type` is `CommunityType` `NOT NULL` and every route returns the whole row**, so the API has never been able to send null. The fallback branch was unreachable and its test could only reach it by fabricating a response that cannot occur — the "fixture agrees with the type rather than the API" pattern this whole migration keeps turning up, this time caught by the contract instead of by reading. The branch is gone, the fixture carries a real `CommunityType`, and the test now asserts both rows badge their type.

  Everything else was generated-only. `AssetUploadResponse.kind` is worth knowing about as a consumer: it is the **full** `AssetKind`, not the two values the upload query accepts, because the store is content-addressed and returns the existing row on a hash hit.

- **Re-vendored again: `type` is now a seven-member union too** — [stellar-api #502](https://github.com/orphic-inc/stellar-api/pull/502) gave `ReleaseType` the same treatment as `ReleaseCategory` at six sites. The two are the pair that sits on every release-shaped response: **`type` is the medium** (Music, EBooks, Comics…), **`releaseType` is the edition kind** (Album, Single, Live…). Generated-only again, and again no code change was needed — narrowing a response field only strengthens what a reader is promised.

- **Re-vendored the contract: `releaseType` is now a fourteen-member union instead of `string`** — [stellar-api #501](https://github.com/orphic-inc/stellar-api/pull/501) replaced `z.string()` at five registry sites (which carried three different nullabilities between them) with the real `ReleaseCategory` enum. **No code change was needed here**, which is the expected result: narrowing a _response_ field only strengthens what a reader is promised, so `tsc` and all 169 suites pass untouched. The generated type is a clean union rather than the `Base & Record<string, never>` an ill-formed narrowing produces — checked, because that trap has bitten before.

  **One of the five narrowings does not reach this repo yet.** `Top10ReleaseItem.releaseType` is still read through `top10Api.ts`'s **hand-written `TopReleaseItem` interface**, which declares `releaseType: string`. The #277 gate does not see it: `build.query<{ items: TopReleaseItem[] }, …>` wraps the hand-written type in an **inline object literal**, and the checker classifies anything starting with `{` as inline and skips it. So four `top10Api` endpoints still carry a parallel description of the API with nothing comparing it — the exact failure #277 exists to prevent, surviving inside a wrapper.

- **Re-vendored the contract, which moves one `paths[...]` key and picks up two upstream fixes** — `CommunityReleasesResponse` now reads `paths['/communities/{communityId}/releases']` instead of `paths['/communities/{id}/releases']`. The rename is [stellar-api #500](https://github.com/orphic-inc/stellar-api/pull/500): that path's `GET` was registered with `{id}` while its own **`POST` sibling** used `{communityId}`, which is also what the router mounts — so the spec carried the path twice and this repo had faithfully mirrored the inconsistent half. **`tsc` located it exactly**, which is the bound-types guard doing its job: one error on the stale key, one on the `implicitly any` it caused downstream in `CommunityPage`. The sync also brings in [#498](https://github.com/orphic-inc/stellar-api/pull/498)'s `POST /top10/snapshot` body (a `default` and a documented `400`), which needs no code change here.

  **The eleven forum param mismatches in that same upstream PR cost this repo nothing**, and deliberately so: they were settled by renaming the _Express_ parameters, which never appear on the wire, rather than by editing the registry — which would have moved eleven `paths[...]` keys that `forumApi.ts` reads.

- **`userApi` binds to the contract, and with it [#277](https://github.com/orphic-inc/stellar-ui/issues/277)'s baseline reaches ZERO — 14 → 0, the last of twelve services** — all 14 remaining hand-written result types now read `paths[...]`, the two hand-written interfaces behind them (`UserRankRecord`, `UserRankAssignment`) are re-exported as spec-derived aliases so components typing their own props keep working, and `service-types-baseline.json` is empty. **`324 endpoints: 218 spec-typed, 0 hand-typed (0 baselined), 99 inline/void.`** The gate does not go away with the backlog: a newly hand-typed result type still fails immediately, and the list cannot grow again without a deliberate edit to the baseline file.

  **It needed [stellar-api #497](https://github.com/orphic-inc/stellar-api/pull/497), and this was the omission case, not the over-promise one.** The registered `UserRank` omitted `secondary`, `permittedForumIds`, `primaryUserCount` and `secondaryUserCount`, all of which `formatRank()` sends on every one of the four `/tools/user-ranks` routes. Binding to the contract as it stood **failed to compile in six places across three components** — `UserRankManager`'s Type and Forum Overrides columns, `UserRankFormPage`'s form initialisation, and `UserProfile`'s primary/secondary rank pickers — which is the gate doing exactly what it exists to do, and the reason to bind rather than hand-write. Nine spuriously-optional fields were corrected in the same pass, so the three `?? 0` fallbacks the rank manager carried for fields the API always sends are no longer forced.

  **Three casts on bound query results are removed.** `rank.perks as Record<string, boolean>` in `DonatePage` and `DonorRanksPage`, and `forumCategories as ForumCategory[]` (with its local type) in `UserRankFormPage` — all vestigial, all now redundant against the generated types, and all instances of the pattern that hid the `adminApi` invite-tree bug through an entire clean binding. A cast on a query result is the one thing that reliably defeats this whole exercise.

  **`src/types/index.ts` gives up its last two hand-written response shapes.** `ContributionWithHealth` and `DownloadGrant` (with `DownloadGrantStatus`) had **no remaining reference anywhere in `src/`** — dead duplicates of contract components, left behind when their consumers moved on. #277's step 2 is explicit that the deletion is the point rather than the binding: a hand-written type that no longer exists cannot drift. What remains in that file is 20 `components['schemas'][...]` aliases plus UI state (`Alert`, `AuthState`), string-union filter vocabularies and `Collaborator`, which is `ContributeForm`'s local form state — a payload helper, which [ADR-0010](docs/adr/0010-service-result-types-come-from-the-contract.md) exempts by design.

  **A throwaway type probe confirmed the binding, then was deleted.** 65 assertions carrying every previously-hand-typed field through the bound type — and verified to _fail_ on a deliberate typo first, because a probe that cannot fail proves nothing. Green build, "the fix already landed upstream" and "binding silently narrowed something" are indistinguishable without it.

- **`adminApi` binds to the contract, and binding it removed three table columns that had never displayed anything — [#277](https://github.com/orphic-inc/stellar-ui/issues/277) baseline 32 → 14** — all 18 admin result types now read `paths[...]`, and the fourteen hand-written interfaces behind them are gone. Only `userApi` (14) remains.

  **The third shipped bug this migration has found.** `InviteTreeItem` declared **`treeId`, `treeLevel` and `treePosition`, none of which exist** — the `InviteTree` model is a flat adjacency list (`id`, `userId`, `inviterId`, `createdAt`), and there is no tree id, level or position anywhere in the schema. `InviteTreePage` rendered three columns off them, so **three columns have been permanently blank**. They are replaced by one "Invited" column reading the real `createdAt`. Unlike the `isCurrent` bug, there was nothing for the server to supply: `treeLevel` would need a recursive CTE the flat list does not do, and the per-member subtree view already has its own `depth`.

  **Binding alone would not have caught it, and that is the point.** `InviteTreePage` declared its own local `InviteTreeRow` type carrying the three phantom fields and then **cast the response to it** — `data?.data as InviteTreeRow[]` — so `tsc` stayed clean through the binding. The cast is removed and the rows are typed off the service. Its test never asserted on the three columns either, and its fixture supplied all three, so **the suite corroborated the type a third time**; the fixture now mirrors the real row and the new column is covered.

  Two upstream omissions were fixed first in [stellar-api#496](https://github.com/orphic-inc/stellar-api/pull/496): **`FeaturedAlbumItem.image`** and **`InviteTreeItem.createdAt`**, both real columns on whole-row projections.

  **Two fields went the other way, and the contract was the accurate one — the first time in this migration.** `RegistrationLogUser.email` was typed `string | null` here but `User.email` is `String @unique` and the route selects it directly; `InviteTreeItem.inviterId` was typed non-nullable when the column is `Int?`. Binding corrects both, and the type probe asserts the corrected forms so a regression back to the hand-written version fails.

  **The `paths[...]` expressions are spelled out rather than wrapped in a local generic helper.** A first pass used `type Paginated<P extends keyof paths> = ...`, which type-checks identically but reads as hand-written to `service-types:check`, because the guard looks for a literal `paths[`. Satisfying the type checker while defeating the gate is worse than the verbosity.

- **The ten straggler services bind to the contract — [#277](https://github.com/orphic-inc/stellar-ui/issues/277) baseline 50 → 32, leaving only `adminApi` and `userApi`** — all 18 remaining small-service result types now read `paths[...]`: `artistApi` (3), `commentApi` (3), `communityApi` (3), `installApi` (2), `staffInboxApi` (2), and one each in `authApi`, `messagesApi`, `notificationApi`, `profileApi` and `top10Api`. The hand-written `RatioStats`, `RatioBracket`, `PolicyStateView` and `RatioPolicyStatus` are deleted from `src/types/index.ts`, where they were a second description of the API with nothing comparing them to it.

  **Binding turned up a shipped bug and five upstream contract errors.** The bug: **`SessionItem.isCurrent` was a field the API had never sent**, so `session.isCurrent` was `undefined` — the "(this session)" badge never rendered, and because Revoke is gated on `!session.isCurrent`, **Revoke was offered on every row including the one the user was browsing with**. The Settings fixture supplies `isCurrent` on its rows, so the suite agreed with the type rather than with the API; `tsc` was clean throughout. Fixed server-side in [stellar-api#495](https://github.com/orphic-inc/stellar-api/pull/495) — the client cannot compute it, since the session id lives in the HttpOnly token.

  The five contract errors, all fixed upstream in the same PR: one **`Comment` component described four different projections** (the list includes `author` + `editedUser`, the create echo `author` only, the update echo neither); three artist join routes were registered as **`z.record(z.unknown())`**; **`Notification.userId`** and **`Notification.source.url`** were missing, the second load-bearing — the global-notice banner reads it, so binding broke `GlobalNoticeBanner` and `NotificationCorner` at compile time; and **`CommunityVoteState` typed both its fields as integers when `myVote` is `'up' | 'down' | null` and `voteAggregate` is a nullable `ReleaseVoteAggregate` row**.

  **That last one is the methodological lesson of this slice.** A top-level field-name diff reported `CommunityVoteState` as clean, because comparing key sets does not descend into a field's _shape_ — `myVote` and `voteAggregate` were both present and both wrong. It was caught by a **type probe**: a throwaway file asserting each previously-hand-written field through the bound type, which is now the standard closing step. Sixteen assertions, including `myVote`'s union, `voteAggregate`'s nullability and `Notification.source.url`.

  **`commentApi#getComments` is derived directly from `paths[...]` rather than through the `CommentsResponse` alias** — not a correctness change, but the service-types scanner resolves local aliases one level, so a chained alias reads as hand-written when it is not.

- **`rulesApi` binds to the contract — [#277](https://github.com/orphic-inc/stellar-ui/issues/277) baseline 54 → 50** — the four hand-typed rules result types are replaced by reads of `paths[...]`: `RulesPage` (still exported — `RulesManager` types its editor props with it), `RulesPageAuthor` now derived from it, and `RulesIndex`. **This is the first service whose response shapes were already correct in all three descriptions** — the registered `RulesPage` component, this repo's hand-written interface, and the router's `pageSelect` all agreed field for field, and `main` was correctly nullable everywhere because the index uses `findFirst`. Four services running, "clean" had meant "not yet checked"; here it meant clean.

  The three-way diff still found one thing, upstream: **`PUT /rules/{id}` documented neither the 400 nor the 409 it can answer** ([stellar-api#493](https://github.com/orphic-inc/stellar-api/pull/493)) — it runs `validate(updateRulesPageSchema)` and throws on an `isMain` conflict, and `POST /rules` performs the identical check and documents both codes. An inconsistency inside one router, not a design. It does not affect the bound types (result types come from the 2xx), so this binding does not depend on it.

  **`CreateRulesPageArgs` and `UpdateRulesPageArgs` are now read off the request bodies too**, which [ADR-0010](docs/adr/0010-service-result-types-come-from-the-contract.md) does not require — query-argument types are the UI's — but the rules bodies are registered against the Zod schemas that validate them ([stellar-api#490](https://github.com/orphic-inc/stellar-api/pull/490)), so binding them makes the admin editor's form fields unable to drift from what the route accepts, for free. `id` stays a local path param via `{ id: number } & Body`, the shape `reportsApi` already uses. **`createRulesPage` also reads its result from the `201`, not the `200`** — the route answers `201` and the hand-written type had quietly described a status the create path never returns.

  Per the lesson `siteApi` sharpened, binding produced no compile errors and that was **verified rather than assumed**: a throwaway probe asserted all ten `RulesPage` fields, `main`'s nullability, and that the create-`201`, update-`200` and slug-read-`200` echoes are mutually assignable in both directions — not inferred from their sharing a `$ref`.

- **`siteApi` binds to the contract, and this one fails in the opposite direction to the first three — [#277](https://github.com/orphic-inc/stellar-ui/issues/277) baseline 59 → 54** — all five hand-typed site result types are replaced by reads of `paths[...]`: `SiteStatsResponse`, `SiteSettingsResponse`, `UpdateSettingsBody`, and the two exported snapshot rows `SiteStatSnapshot` and `UserStatSnapshot` (still exported, because `UserStatsHistoryPage` builds its chart data off the element type). **`wikiApi`, `requestApi` and `collageApi` each turned up an over-promise — a component claiming a field the route does not send, which a bound client null-checks harmlessly. `siteApi`'s four findings were omissions, and binding to an under-described contract is worse: it silently DROPS fields the response carries.** `SiteStats.maxUsers` and `SiteSettings.dismissedLaunchChecklist` were both absent from the registry and both already read by this repo, so binding before fixing the contract would have deleted two working reads with `tsc` clean — the failure this whole exercise exists to stop, arriving from the other side. Fixed upstream first in [stellar-api#492](https://github.com/orphic-inc/stellar-api/pull/492), which also added `SiteSettings.installedAt` and `SiteStatSnapshot.bucketAt`.

  **Two of those four were missing from this repo's hand-written types as well, which is new.** The running lesson across the first three services was "the UI's hand-written type is the accurate one — treat a disagreement as evidence the contract is wrong", and it was 7 for 7. Here `installedAt` and `bucketAt` were absent from _both_ descriptions, so **there was no disagreement to notice**: the two hand-written artifacts agreed with each other and both under-reported the handler. Same mechanism as a test fixture agreeing with the type it was derived from, one layer out. **Only the projection is evidence; agreement between any two descriptions is not.** `UserStatSnapshot` needed nothing — `getUserStatHistory()` maps its rows explicitly, so `bucketAt` is correctly absent and `contributed`/`consumed` are genuinely nullable (null is what a viewer failing the `showContributedStats` / `showConsumedStats` gate receives).

  **Unlike `requestApi`, binding produced no compile errors, and that is the expected result rather than a skipped check** — the upstream fix landed first, so the contract already matched. Verified positively rather than inferred from a green build: a throwaway type probe asserted each of the six previously-hand-typed fields still resolves through the bound types before it was deleted.

- **The report resolution picker takes its vocabulary from the contract** — [stellar-api#490](https://github.com/orphic-inc/stellar-api/pull/490) rewired `POST /reports/{id}/resolve` to reference the schema that validates it, narrowing `resolutionAction` from a bare `string` to a seven-value enum, which broke `ReportDetailPage`'s `useState('Dismissed')`. **That break is the guard working**, so it is fixed by typing rather than casting: `reportsApi` now exports `ResolutionAction` off the request body, and the component's `RESOLUTION_ACTIONS` option list is annotated with it — so if stellar-api's enum ever moves, the picker fails to compile instead of silently offering a value the server rejects. `ReportForm` needed nothing: `POST /reports` became a discriminated union in the same PR, and the form already branched Release / non-Release exactly the way the union discriminates.

- **`collageApi` binds to the contract — [#277](https://github.com/orphic-inc/stellar-ui/issues/277) baseline 65 → 59** — all six hand-typed collage result types are replaced by reads of `paths[...]`, and the response shapes (`Collage`, `CollageEntry`, `CollageEntryRelease`, `CollageCounts`, `CollageListResponse`) are deleted from `src/types/index.ts`. **The hand-written `Collage` was one flat interface with `entries`, `isSubscribed`, `isBookmarked`, `user` and `_count` all optional, so a list row and a detail read were indistinguishable in the type system** — a component handed a list row could ask for its entries and get `undefined` with `tsc` clean. The contract already separated them (`Collage` for the list rows and the create/update/recover echoes, `CollageDetail` for `GET /collages/{id}` alone), so binding the two names apart is most of the value here. `CollageEdit`'s form prop is now `CollageDetail` rather than the flat type, which is what it always received. `CollageOrderBy` stays hand-written — it is the browse page's sort control, and [ADR-0010](docs/adr/0010-service-result-types-come-from-the-contract.md) leaves query arguments to the UI. **Unlike the previous two services this one exposed no UI bug**, which is itself the finding: slice 4 built this section of the registry properly, and the four corrections it did need ([stellar-api#489](https://github.com/orphic-inc/stellar-api/pull/489)) were field-level rather than structural — a `descriptionHtml` marked optional that every collage response sends, two nullable fields on non-nullable columns, and a `communityId` the add-entry `201` genuinely omits.

- **`requestApi` binds to the contract, and binding it found a feature that has never worked — [#277](https://github.com/orphic-inc/stellar-ui/issues/277) baseline 73 → 65** — all eight hand-typed request result types are replaced by reads of `paths[...]`, and the request response shapes (`RequestItem`, `RequestBounty`, `RequestsListResponse`) are deleted from `src/types/index.ts`, where they were a second description of the API with nothing comparing them to it. **`getRequestBountyHistory` was typed as a bare array of bounties. The route answers `{ bounties, actions }` — two parallel lists.** So `bountyHistory.length` read `undefined` off an object, `undefined > 0` was false, and the Bounty History panel rendered its empty state **for every request, no matter how many bounties it had**. `tsc` was clean throughout, because the hand-written type asserted the wrong shape and the component agreed with it; the test fixture was a bare array too, so **the suite agreed with the type rather than with the API** and the populated case was never actually rendered. This is [#271](https://github.com/orphic-inc/stellar-ui/issues/271)'s failure mode exactly, and the fourth shipped bug of that species. Binding the type turned it into three compile errors. A regression test now pins it: it fails against the old code and passes against the fix. **One test assertion was also removed rather than repaired** — it expected an `Anonymous` cell rendered from a `user: null` bounty, but `RequestBounty.userId` is a non-nullable foreign key, so every bounty-history row carries its pledger; the fixture was the only thing that made that branch reachable. `req.voteCount` also drops an `as { voteCount?: number }` cast: `GET /requests/{id}` answers `RequestDetail`, which declares it.

  Binding also needed a third contract correction upstream ([stellar-api#488](https://github.com/orphic-inc/stellar-api/pull/488)), and **for the third time this repo's hand-written type was the accurate one** — its `RequestBounty.user` was already optional, while the registered component required it, even though five of the eight request routes include bounties without the pledger. `RequestStatus` stays hand-written on purpose: it is the requests page's status **filter**, deliberately narrower than the response enum, and ADR-0010 exempts query-argument types.

- **`wikiApi` binds to the contract — the [#277](https://github.com/orphic-inc/stellar-ui/issues/277) migration starts, baseline 82 → 73** — all nine hand-typed wiki result types are replaced by reads of `paths[...]`/`components[...]`, and their lines drop out of `service-types-baseline.json`. **Binding it took two corrections to stellar-api first, both found by diffing the hand-written types against the registered components before trusting either** — which is the check ADR-0010 exists to force, and in both cases **this repo's hand-written types were the more accurate description**. [stellar-api #486](https://github.com/orphic-inc/stellar-api/pull/486) corrected a `WikiPage` component derived from the Prisma model rather than from `PAGE_SELECT` (it omitted `author` and `aliases`, and claimed a `deletedAt` the reads do not select) and two read routes documented with the wrong status code. [stellar-api #487](https://github.com/orphic-inc/stellar-api/pull/487) then split that single component into the **three** shapes the router actually projects: `WikiPageSummary` for `GET /wiki`, whose list projection has no `body` at all; `WikiPage` for the create, update and rollback echoes, which return the select directly and so carry no `bodyHtml`; and `WikiPageRendered` for the two direct page reads, where `bodyHtml` is **guaranteed** because the row passes through `withBodyHtml()`. One collapsed component had made `body` required on a list that cannot serve it and `bodyHtml` optional on the only two responses that always carry it. The same PR dropped a nullability from `WikiCompare` that a 200 can never express — a revision body that resolves to null answers 404 before the response is built. **The migration order is deliberate**: `wikiApi` was the service the guard flagged first and the one whose contract turned out to be wrong, so it is also the evidence that binding endpoints to a spec nobody has re-read is not a safe mechanical exercise.

- **The vendored API contract catches up with stellar-api's registration backlog** — stellar-api [#474](https://github.com/orphic-inc/stellar-api/issues/474) registered 91 previously-invisible routes across ten slices, so the vendored `openapi.json` was **65 paths and 34 components behind** — at an _identical_ `0.9.0` version string, which is exactly the drift class that a version comparison cannot see and that [#271](https://github.com/orphic-inc/stellar-ui/issues/271) was filed about. **The contract-drift watch added in [#278](https://github.com/orphic-inc/stellar-ui/pull/278) is what surfaced it**, on its first substantive finding. Purely a re-vendor: only the two generated files move, `info.version` is unchanged so [ADR-0004](docs/adr/0004-peer-api-contract-version-coupling.md) coupling is already satisfied and no version bump is owed, and the release only **added** operations — so unlike the resync in #271 this produces **zero** type errors. `typecheck`, `lint` and the full 169-suite test run are clean against the new types. The one path that changed shape rather than being added (`/api/requests*` losing a doubled `/api` prefix) belongs to a service this repo hand-types, so nothing referenced it. **What this unblocks is the point:** six of the seven services [#277](https://github.com/orphic-inc/stellar-ui/issues/277) calls entirely hand-typed now have generated equivalents — `wikiApi`, `top10Api`, `requestApi`, `notificationApi`, `installApi` and `collageApi`, 39 hand-written declarations between them — leaving only `devToolsApi`, whose `/dev/*` routes are deliberately outside the contract.

## [0.9.0] — 2026-08-31

Cut to version parity with stellar-api 0.9.0. The vendored contract body was already current, so `info.version` was the only line that moved — and this is the release in which keeping it current stops depending on somebody remembering to.

### Added

- **The vendored API contract is finally watched against stellar-api itself** ([stellar-ui ADR-0002 amendment](docs/adr/0002-vendored-openapi-contract-and-freshness-gate.md#amendment-2026-08-31--the-third-axis-is-watched-not-gated), [#271](https://github.com/orphic-inc/stellar-ui/issues/271)) — there are three axes on this seam and the repo guarded two, both of them pointing **at** the vendored copy: the `API contract freshness` gate regenerates `api.ts` **from** `src/types/openapi.json`, and `version:check` compares the manifest **to** it. That makes the pair perfectly self-consistent and completely blind — the vendored spec is the fixed point both gates measure against, so it can rot arbitrarily far without either noticing, and it did, three times ([#94](https://github.com/orphic-inc/stellar-ui/issues/94) → [#204](https://github.com/orphic-inc/stellar-ui/issues/204) → #271). Three runtime bugs shipped behind it — an empty community roster, a 404 on promote/demote, and a community save that silently dropped its curator list — with `tsc` clean throughout, because it was type-checking against a contract the API had stopped serving. A new `contract-drift.yml` runs daily, fetches stellar-api's `openapi.json` (both repos are public, so no credentials) and compares it on **content** after a deep key-sort, then keeps **one** reusable issue labelled `contract-drift` in step with what it finds: opened on drift, body rewritten each run, commented only when the upstream fingerprint moves, and **closed automatically** once the vendored copy catches up. `npm run contract:check` runs the same comparison locally. **It is deliberately not a merge gate** — a UI pull request is never wrong because stellar-api moved, and reddening every open PR for a change this repo has not consumed yet is how a gate earns a permanent bypass; the failure being fixed is nobody noticing for weeks, which a daily report fixes. **The issue's own "cheapest" option was rejected on its own evidence:** comparing `info.version` against stellar-api's release tag would not have caught the drift that prompted #271, which was 141 lines behind at an _identical_ `0.8.3`. Version equality is not contract equality, so the watch compares content and reports the version as a separate, softer signal — body drift means `npm run api:sync` is owed and may break `typecheck` (that breakage is the finding), version-only drift means nothing is broken but a parity cut is owed per [ADR-0004](docs/adr/0004-peer-api-contract-version-coupling.md). A failed fetch exits **2, undetermined** — distinct from 0, reds the workflow, and never closes the issue, because "could not compare" must not read as "in sync".

### Changed

- **Avatars can be self-hosted, and the vendored API spec catches up** — stellar-api [#396](https://github.com/orphic-inc/stellar-api/issues/396) narrowed `avatar` (and the donor `customIcon`/`secondAvatar` perks) to `https://` or an `/api/asset/<sha256>` content address, closing a path where plain `http://` — and, on `PUT /api/users/settings`, _any string at all_ — was accepted. The rendering side needed nothing: `avatarSrc` already passes unrecognised values through, the store's `baseUrl` is `/api`, the dev server proxies `/api`, and `img-src 'self'` covers a same-origin path — so a content address resolves as-is. What did need changing is what a member is told: the field was labelled "Avatar URL" with no hint that a stored image is now valid, and no hint that `http://` will be rejected. It now carries both, plus the reason to prefer a self-hosted image — whichever host you point at sees the IP address of every member who views your profile and posts, which is the disclosure stellar-api [#361](https://github.com/orphic-inc/stellar-api/issues/361) is about and which a self-hosted image does not have. `customIconLink` is deliberately untouched: it is a navigation target rather than a fetched subresource, so it discloses nothing until a viewer clicks it and keeps plain URL validation. **The spec resync is the larger half of the diff** — the vendored `openapi.json` was 141 lines behind at an _identical_ `0.8.3` version string, so the freshness gate could not see it (ui#271), and it was also missing the `PUT`/`DELETE` author-stylesheet routes from stellar-api #368.

- **Codacy's ESLint tool is switched off; Trivy and Semgrep stay** ([stellar-ui ADR-0009](docs/adr/0009-codacy-eslint-is-off.md)) — Codacy had accumulated **5,749 open issues**, all from ESLint, and not one of them was a defect. Codacy runs ESLint **8**, which cannot read this repo's flat `eslint.config.mjs`; rather than failing, it silently falls back to its own default pattern set, so every finding is a rule this project does not enable (local `npm run lint` on ESLint 9.39.5 is clean). 84% of the total — 4,806 findings — is the type-aware `no-unsafe-*` family cascading from imports Codacy's no-install analyzer cannot resolve, chiefly `@reduxjs/toolkit/query/react`, which is already excepted under `import/no-unresolved` for that exact reason. The rest is parameter names in _type_ positions read as unused variables, and a security family that inverts the guards it is looking at — `renderedBody` flagged as unencoded when it is the return of `DOMPurify.sanitize` four lines above, `parseSize`'s regex flagged unsafe when it measures linear (0.08 ms on 3 KB, 1.46 ms on 150 KB), and a "timing attack" on a variable named `token` that holds a rules-text template token. All 24 `src` security findings were checked individually. The ADR records the full triage so the count is never re-litigated.

- **All seven dev-only advisories cleared — `npm audit` is now zero** — `@babel/runtime`, `ajv` (ReDoS via `$data`), `brace-expansion` (five DoS entries), `js-yaml` (quadratic CPU via merge-key chains), `picomatch` and `ws`. All confined to `devDependencies`; `npm audit --omit=dev` was already clean, and Codacy never reported them because Trivy scans the production tree. Applied with a plain `npm audit fix`: `package.json` untouched, **no major versions moved**, and `typescript`, `prettier`, `eslint`, `jest`, `webpack` and `react` all confirmed unmoved. `@babel/runtime` reaches the tree only through `@testing-library/*`, so nothing here is bundled. Nine patch/minor bumps and one removal (`regenerator-runtime`, dropped by the `@babel/runtime` bump). Verified with lint, typecheck, `npm test` (169 suites / 1488 tests) and a full production `webpack` build.

- **Eight pages adopt the `Pagination` primitive instead of hand-rolling it** ([stellar-ui ADR-0007](docs/adr/0007-ui-primitive-kit.md)) — `Pagination` has existed in the UI kit since the Toolbox migration, and twelve pages use it, but eight never adopted it and carried a copy of the same Prev/`page / total`/Next footer: `CommunityPage`, `InboxPage`, `SentboxPage`, `FriendsPage`, `MyReportsPage`, `ReportsQueuePage`, `MyTicketsPage`, `TicketQueuePage`. This is the case ADR-0007 exists for — the contract landing once per primitive rather than once per page — not a new abstraction. **`CommunityPage`'s copy was also the un-migrated legacy variant**, styled with raw `bg-gray-700`/`text-gray-400` and no `data-st` hooks, so its pagination did not repaint with themes at all; adopting the primitive fixes that ADR-0005 contract break as a side effect. The control is now labelled **Prev** rather than Previous and renders as a text link rather than a bordered button, matching the twelve pages already on the primitive — a deliberate convergence, and the visible half of this change.

- **The stats history pages share one chart panel** — `SiteStatsHistoryPage` rendered the recharts panel scaffolding twice and `UserStatsHistoryPage` a third time, identical down to the grid stroke, tick fill and tooltip border radius, differing only in heading, height and series. Recharts requires its axis and tooltip children spelled out per chart, so that boilerplate multiplies per panel rather than per page, and the copies had already drifted (only one carried a `YAxis` unit). A new `StatsChartPanel` takes `title`/`data`/`series`/`height`/`yAxisUnit`. It is deliberately local to `stats/` rather than added to the ADR-0007 kit: that kit is presentational primitives emitting the `data-st` token contract, and a recharts wrapper is neither. `SiteStatsHistoryPage` drops 164 → 90 lines.

Together these remove **230 lines of duplicated production code** (jscpd `src`-to-`src`: 414 → 184 duplicated lines, −56%; 61 → 54 clones repo-wide). No behaviour changes beyond the Prev label and link styling noted above.

- **Six browse surfaces adopt a new `PageNumbers` primitive** ([stellar-ui ADR-0007](docs/adr/0007-ui-primitive-kit.md)) — the browse pages want to jump straight to a page rather than step Prev/Next, so each had grown its own numbered pager. Six copies in **four different spellings**: Artists/Users/Releases on `data-st="control"` + `data-st-primary`; Wiki on the same hooks but wider buttons and its page-param write inlined in `onClick`; Requests themed by reaching for `var(--st-*)` inside class strings rather than through the hook vocabulary; and Logs on raw `bg-indigo-600`/`bg-gray-800`/`text-gray-400`. **The Logs pager was a live ADR-0005 contract break** — it kept its colours regardless of the applied theme — and carried a comment explaining that pagination "has no contract Role", a premise the other four pages had already made untrue. `PageNumbers` is the sibling of `Pagination`, not its replacement: Prev/Next suits a queue read front-to-back, numbered suits a browse. It standardises on the contract-correct spelling, and the Requests and Logs pagers change appearance to match — the visible half of this change.

- **Two URL-search-param helpers are shared instead of retyped** — every browse and list page keeps filter state in the query string, so `withPage` (bump the `page` param on a copy, never mutating react-router's live instance) and `formParamSetter` (copy a form field into the params only when non-blank, trimmed) were written out longhand on six and three pages respectively. Only those two are shared: which fields a page has, and which defaults are worth omitting from the URL, stay per-page rather than being folded into a common submit handler.

Together with the pager work, jscpd `src`-to-`src` duplication falls to **97 lines — down 77% from the 414 this pass started at** (61 → 50 clones repo-wide). `PageNumbers` carries one known limitation unchanged from every copy it replaces: no windowing, so a result running to hundreds of pages still renders hundreds of buttons. Adding an ellipsis window is a UX decision rather than a consolidation, so it is deliberately left out.

## [0.8.3] — 2026-08-30

### Added

- **"Remove consumed" bulk action on the Bookmarks page** ([#212](https://github.com/orphic-inc/stellar-ui/issues/212)) — the release-bookmark list is a consumption queue, but it was read-only: clearing the releases you had already grabbed meant unbookmarking them one at a time. The Releases tab now carries a "Remove consumed" button that calls `DELETE /api/bookmarks/releases/consumed` (stellar-api #296), then surfaces a toast with the count and lets RTK Query invalidation refetch the list. The button only appears when releases are bookmarked; `removed: 0` reports "No consumed bookmarks to remove" rather than an error. The API decides what "consumed" means, so no confirm dialog.

### Changed

- **Dependency and toolchain refresh** — the bulk of this release, and the reason it is being cut. The runtime crosses a major: **React 18 → 19** with `react-dom` alongside it, and **react-router-dom 6 → 7**. The build and test stack moves with it — **Babel 7 → 8** across `core`/`preset-env`/`preset-react`/`preset-typescript`/`register`/`eslint-parser` (with the webpack config converted off `@babel/register` to CommonJS), **Jest 29 → 30**, **webpack-cli 5 → 7** and **webpack-dev-server 4 → 6**, `babel-loader` 9 → 10, `css-loader` 6 → 7, `style-loader` 3 → 4, `sass-loader` 13 → 17, `postcss-loader` 7 → 8, `html-loader` 4 → 5, `css-minimizer-webpack-plugin` 5 → 8, `eslint-webpack-plugin` 4 → 6, **stylelint 15 → 17** with `stylelint-config-recommended` 13 → 18 and `stylelint-webpack-plugin` 4 → 5, `@testing-library/jest-dom` 6 → 7, `cross-env` 7 → 10, and Prettier 3.5 → 3.9. Lint crosses **eslint 8 → 9** with the eslintrc config migrated to flat config; flat config has no `--ext`, so `npm run lint` is now plain `eslint src`. **`eslint-plugin-react-hooks` 4 → 7** brings the React Compiler rules with it — the twelve findings they raised were cleared first, in their own pass, so the React bump could land as a dependency change on its own. **FontAwesome 6 → 7** (`fontawesome-svg-core`, `free-solid-svg-icons`, and `react-fontawesome` 0.2 → 3), `normalize-scss` 7 → 8, `katex` 0.16 → 0.18 in lockstep with the API, `reselect` 4 → 5, `@babel/runtime-corejs3` 7 → 8, **husky 8 → 9** and **lint-staged 13 → 17**. Node moves to 24 — `engines` widens from `>=22 <23` to `>=22 <25` and the Docker build image follows. No user-visible behaviour changes with any of it.

- **`@eslint/js` realigned to the installed eslint major** — it had been carried at `^10` (resolving 10.0.1) while `eslint` itself is `^9` (9.39.5), because `@eslint/js` declares no peer dependency on eslint and so nothing rejected the mismatched major. Lint was green, so this was latent rather than broken, but it meant `js.configs.recommended` came from a different major than the engine consuming it. Now pinned to `^9`, matching stellar-api.

- **Form state is seeded at mount instead of resynced by an effect** — eight components hydrated their local form fields from an async query inside a `useEffect`, which re-runs on every refetch and can overwrite what someone is part-way through typing. Each now splits into a shell that waits for the record and a child that seeds `useState` from it, remounted by `key` when the record changes: `SiteSettingsPage`, `CollageEdit`, `ComposeForm`, `WikiEditPage`, `DonorSettingsTab` and the rank panel in `UserProfile` (extracted as `RankAssignmentPanel`); the staff-bio editor drops its effect for a `key` at the call site. `ContributeForm` moves its collaborator reset into the content-type change handler, where the change actually originates. `WikiListPage`'s `SortButton` is hoisted to module scope so it is no longer re-created on every render. `PostBox` replaces the `quoteText`/`onQuoteConsumed` prop pair with an imperative `appendQuote` handle, so quoting a post is a call rather than a prop change an effect has to notice and hand back. One edge case does change, deliberately: `SiteSettingsPage` and `DonorSettingsTab` now hold the spinner when the fetch settles with no record, where before they rendered an empty form whose Save would have written blanks over live settings. Everything else behaves as it did. The work clears the React Compiler findings that `eslint-plugin-react-hooks` v7 reports, so the react 19 bump [#249](https://github.com/orphic-inc/stellar-ui/pull/249) can land as a dependency change on its own.

### Fixed

- **Rendered BBCode headings are styled** — headings produced by the server-side BBCode transcription rendered without heading styles, so they read as body copy.

## [0.8.2] — 2026-07-22

Completes the move of built-in themes to the API: the UI stops shipping theme CSS, stops recognising theme names, and keeps only the branding art it actually owns.

### Added

- **`[tex]` math renders** — KaTeX (`^0.16.47`, pinned to the API's) is now bundled: its stylesheet and glyph fonts ship with the app, and the widened sanitize mirror passes the server-rendered MathML/SVG through, so math authored anywhere BBCode is accepted lays out and styles correctly. Latent until members write `[tex]` — the built-in wiki pages carry none — but lands with the rest of the render-at-read migration so it works the moment they do (stellar-api#403) [#207].
- **Public pages get a footer** — `PublicLayout` now carries the same footer as the private shell (LICENSE and CHANGELOG links, "Powered by Stellar"), painted from `--st-backdrop` / `--st-border-subtle` / `--st-text-faint` so it themes like everything else. The duplicated markup inside `PublicLanding` is dropped in favour of the shared layout.

### Changed

- **BBCode is rendered by the API, not the browser** — forum posts, comments, collage descriptions, staff bios and profile info now display the server-transcribed, sanitized HTML (`bodyHtml` / `descriptionHtml` / `staffBioHtml` / `profileInfoHtml`) instead of parsing raw BBCode client-side, matching the seam the wiki adopted in Phase 1. The raw fields are unchanged and still round-trip the editors. The duplicated client parser `src/utils/bbcode.ts` is retired; its unrelated quote-builder moves to `src/utils/quoteBBCode.ts`. DOMPurify with the API-mirrored allowlist stays as defense-in-depth on inject (stellar-api#402) [#207].
- **Vendored API contract resynced (bodyHtml surfaces)** — the additive `bodyHtml` / `descriptionHtml` / `staffBioHtml` / `profileInfoHtml` fields arrive on their surfaces, along with accrued drift since the last sync (`POST /asset`, the `setupChecklist` item shape). Additive; nothing removed or retyped (stellar-api#402/#403) [#207].
- **Built-in theme CSS is no longer bundled in the UI** — `anorex`, `kuro`, `layer-cake`, `sublime` and `proton` are deleted from `src/stylesheets/`. All five were already unreachable: the first three had their registry `cssUrl` reconciled to the API `/css` route, `sublime` is rule-free by design, and `proton` became API-canonical when stellar-api#341 landed (its imagery served from `/api/asset/<sha256>`). `postmod` stays as the last tenant — its four commercial fonts make migration a redistribution question rather than a bundling one (stellar-api#343) — so the webpack `CopyPlugin` and devServer `static` entries stay with it [#168].
- **The theming contract moved out of the theme directory** — `global.css` is half the contract, not a theme, but lived at `src/stylesheets/common/global.css`, which implied otherwise once that directory held nothing but a blocked theme. It now sits at `src/global.css`, beside the `index.scss` `@theme static` block holding the other half. `src/stylesheets/` is pinned as an exact set by a new guard, so an addition fails loudly and a removal forces a deliberate edit — a whitelist rather than the carve-out list stellar-api#371 warns against.
- **The injector resolves Sublime from data, not from its name** — `StylesheetInjector` linked nothing for Sublime by comparing `siteAppearance` against the string `'sublime'`, a magic string paired across repos with stellar-api's `getDefaultStylesheetName` fallback. It now links nothing because the selected registry row's `cssUrl` is `null` (stellar-api#377 made the field nullable). Two behaviours change with it: an operator who repoints Sublime at a real delivery target now gets it honoured, and a Sublime user's pre-applied `<link>` is no longer torn down while the stylesheets query is still loading — the name comparison short-circuited ahead of the "not resolved yet" guard, reintroducing the cold-load FOUC `preapply-theme.js` prevents. Sublime keeps `isDefault` and its picker entry [#196].
- **Vendored API contract resynced** — `Stylesheet.cssUrl` becomes `string | null` (stellar-api#377) and `GET /asset/{hash}` arrives (stellar-api ADR-0026). Additive; nothing removed or retyped [#196].
- **Donation copy follows the upload to contribution rename** — the Donate page no longer offers "purchasing upload credit" or "Additional upload credit"; both read "contribution" now.
- **README description tightened** — Stellar is described as "a community content tracker" rather than "a modern, next-generation community content tracker and forum software".

### Fixed

- **Light themes no longer render a dark-theme logo** — `THEME_LOGOS` was the last hardcoded theme list in the UI and had gone six themes stale since the API 0.6.4 palette expansion. Every unlisted theme fell through to a `DEFAULT_LOGO` that was kuro's, so members on `white`, `shiro` and `minimal` were served a dark-theme logo on a light background. A theme with no shipped art now gets a theme-agnostic wordmark painted from `--st-text-strong`, which reads on light and dark alike, so absence can only under-brand and never mis-brand. The map's job is now stated explicitly: it is the UI's inventory of art it ships, not a mirror of the API's catalogue.

### Docs

- **e2e container-stack verification runbook** added (`docs/runbooks/e2e-stack-pass.md`) — the operator half of the 0.8.1 readiness runbook, answering whether an image pair actually functions.
- Doc surfaces left stale by the theme deletion were finished: CLAUDE.md's architecture map still listed the deleted directories and pointed at `common/global.css` as "the contract", and both READMEs named the removed `src/stylesheets/layer-cake/` as the worked reference.

### Internal

- The theme-token test now pins the primitive set against `src/index.scss` — the `@theme static` block every `data-st` hook paints from — rather than reading three files that no longer exist.
- `PublicLanding` tests follow the auth links to the component that owns them instead of asserting them locally.

## [0.8.1] — 2026-07-18

Public landing copy, cut to version parity with stellar-api 0.8.1.

### Changed

- **Public landing copy reworded** — the tagline becomes "We didn't start the fire, but it's hot." and the registration CTA reads "Register" rather than "Request Access". The CTA stays conditional on `registrationStatus === 'open'`, so a fresh 0.8.0+ instance (which defaults to `closed`) still shows visitors Sign In alone until an admin opens registration [#187].

## [0.8.0] — 2026-07-18

Flattens the URL space and cuts to version parity with stellar-api 0.8.0 (0.7.0 was never cut here, so this consolidates everything unreleased since v0.6.9).

### Changed

- **The `/private` URL prefix is removed** — authenticated pages now live at their natural paths (`/forums`, `/staff/tools`, `/messages/:id`, ...) and `/` is auth-aware: members get the private homepage, visitors get the public landing (no more client-side bounce through a prefixed URL). A legacy `/private/*` redirect keeps old bookmarks resolving. Public routes (`/login`, `/register`, `/recovery`, `/install`) are unchanged [#183].
- **ModBar follows the inverted launch-checklist item** — the settings quick-link now keys on `registration-closed` (fresh installs default registration to `closed` and the checklist advises opening it at launch; stellar-api#332) instead of the retired `registration-open` warning [#183].
- **Vendored API contract resynced to 0.8.0** — the committed `src/types/openapi.json` had drifted back to the 0.6.4 contract (permitted by the ADR-0004 check, which compares major.minor only). The resync is additive: the `ratioExempt` enum (`NONE`/`FREEPASS`/`NEUTRALPASS`) arrives on the contribution schemas from stellar-api's Freepass/Neutralpass work, and nothing is removed or retyped.

### Internal

- **Renovate manages dependency and image bumps** — matches the stellar-api adoption (fleet #9): weekly grouped non-major bumps, with `platformAutomerge` off so the app merges via the branch-protection bypass. An auto-approve workflow for labeled Renovate PRs was tried and reverted.
- **Dockerfile bases pinned** — build and runtime bases pin to digests rather than floating tags, and the dead Gatsby-era build ARGs are dropped.

## [0.6.9] — 2026-07-09

Stylesheet authorship & integration; version-parity cut with stellar-api (consolidates everything unreleased since v0.6.3).

### Added

- **kuro mapped onto the `--st-*` contract** — the dark theme now re-skins the app by redefining Role Tokens rather than shipping legacy gray `!important` shims, and the **anorex** theme is ported onto the same contract; the theme contract §4.1 documents the theme→token mapping [#159] (ADR-0005)
- **Registry stylesheet injection + Personal/Registry radio** — the injector links an adopted author sheet's `text/css` delivery route (`activeAuthorStylesheetId` → `/api/stylesheet/author-stylesheet/:id/css`) as a third source, single-winner precedence, no stacking; Settings presents the Site Stylesheet slot as a mutually-exclusive Personal⟷Registry radio mirroring the server invariant; `isInjectableUrl` is `https:`-only [#162] (ADR-0008; stellar-api ADR-0024)
- **Staff PM given its own surface**, dispatched by permission rather than living inside the ticket queue

### Changed

- Resynced generated API types to stellar-api's OpenAPI contract: `activeAuthorStylesheetId` on `UserSettings` (stellar-api #256), and PR #310's all-10 notification enum + nullable profile refs

### Fixed

- Corrected theming §11 post-conversion verification to probe un-migrated islands with **Layer Cake** (token-only), not kuro — kuro's legacy shims mask the very islands the probe is meant to surface [#159]
- **Staff Inbox is one role-dispatched entry** — removed the duplicate "Staff Queue" nav item so staff no longer land on a ticket queue indistinguishable from the reports queue. Staff see the queue at Staff Inbox, members see their own tickets; the unread badge is role-aware (queue count for staff, own unread for members). Records the model in stellar-api ADR-0025.
- **Cut the cold-load theme FOUC on repeat visits** — pre-apply the resolved theme before mount instead of after, and dropped the unmount cleanup that was churning the theme `<link>` on switch. This works from a stored href, so it covers return visits, not a member's first-ever load: that still paints the base state before the profile and stylesheet queries resolve, which is why [#161] remains open. (Corrected 2026-07-20 — this entry originally read "Killed the cold-load theme FOUC", which overclaimed against an issue that never closed.)

### Docs

- Human-facing developer docs; fixed stale `AGENTS.md` + README traps that blocked install

### Planned

- Member-authored **AuthorStylesheet** flow, remaining pieces — seed the anorex `AuthorStylesheet` registry fixture (the static file becomes canonical stored source, stellar-api ADR-0024), paginate the author list + rank-gated registry-spaces limit (#146); plus building dark-ambient's missing stylesheet

---

## [0.6.3] — 2026-07-01

Remaining-surface theming sweep — the long tail of member-facing pages migrated onto the `data-st` contract.

### Added

- **Edition disclosure** wired on `ReleasePage` + `CollageDetail` [#129]
- **Modal primitive** added to the UI kit and adopted across all six modal sites [#151] (ADR-0007)

### Changed

- Migrated the remaining surfaces onto the `data-st` contract: the Artist and Release detail pages; the browse tables — Contributions, CollageBrowse, ArtistBrowse, UserBrowse [#148]; the Top 10 set — History, Tags, Votes, Users, Releases, and the shell [#149]; Wiki (view / edit / list / history) + Rules [#150]; Messages — Inbox, Sent, Drafts, Compose, Conversation, and the forum PostBox [#152]; Reports & Tickets — queues, detail, forms, canned responses [#153]; Requests — list, detail, create [#154]; the Private homepage (dropping the non-staff Blog card) [#156] and the private tail — SnatchList, Bookmarks, Friends, and the site / user stats histories [#157]; misc pages + `CommentsSection` + `DonatePage`, and `UserWarningsPage` adopted onto the kit [#158]
- Added the §11 post-conversion verification procedure to `docs/theming.md`

---

## [0.6.2] — 2026-06-30

Staff Toolbox information architecture + the UI primitive kit.

### Added

- **UI primitive kit** (`src/components/ui/`) — `PageShell` / `Panel` / `Button` / `Field` / `DataTable` / `Badge` / `Pagination` / `SectionHeading`; each primitive emits the `data-st` contract, so adopting one _completes_ that surface's ADR-0005/0006 migration [#139] (ADR-0007)

### Changed

- Adopted the kit across the staff/admin long tail — log tables, stats pages, moderation queues, CRUD clean-fit and inline-edit forms, and read-only pages — and collapsed the IP-ban / email-blacklist twins into a single `staff/Blacklist.tsx`
- Adopted the kit on the three heavyweight admin managers — `CommunityManager`, `ForumControlPanel`, `ForumCategoryControlPanel` [#142]
- Toolbox information architecture: collapsed the staff Toolbox sections 11 → 7 [#140]
- Migrated the app-chrome header set (WS11) and the shells, footer, and banners (WS12) onto the `data-st` contract [#137]
- Themed the communities listing table and community page (adopting kit `Pagination`)
- Added **ADR-0007** (UI primitive kit); recorded rebase-only branch discipline and stopped the `docs/theming.md` §7 conflict magnet

---

## [0.6.1] — 2026-06-30

The `--st-*` Role Token theming contract + initial surface conversion.

### Added

- **Golden Rules tree** on `/private/rules` — the 6 Golden Rules + sub-rules render read-only above the prose pages, consuming `GET /api/rules/tree`; rule bodies do `${...}` token substitution, with link-vs-text decided by the resolved value's shape plus a small markdown subset [#98] (PRD-09 / ADR-0020)
- **Community Leader** surfaced on the community header and editable in `CommunityManager` (`leaderId` on create + update; the stale `ownerId` field retired, which also fixes create for restricted communities) [#101] (ADR-0021)
- **Lock rank** toggle on the staff "Change Rank" panel — `setUserRankLock` → `PUT /users/:id/rank-lock`, optimistic with revert-on-failure, freezing auto class-progression while manual rank changes still apply; completes the per-user `rankLocked` half of [#83] (the promotion-rule-editor half stays blocked on stellar-api #170)
- **The `--st-*` Role Token + `data-st` hook theming contract** (ADR-0005) with its migration PRD, the table/form contract (ADR-0006), and a token-only reference theme + author guide (WS3)

### Changed

- Pinned Prettier to an exact `3.5.3` (was `^3.0.0`, resolving to 3.0.0) and reformatted to match — closes the version skew with Codacy's newer Prettier, whose `(x ?? y)` parenthesization and nested-ternary indentation the old local 3.0.0 kept stripping back
- **Collage pilot** — render `CollageDetail` from Roles/Parts (WS2); wired `global.css` into the build (WS0) and finalized the Tier-1 inventory (WS1)
- Migrated the first surfaces onto the contract: the community release listing (WS4), `LogBrowsePage`, `ForumPage`, and `ForumTopicPage` + posts (which established the `prose`/`control` Roles); `ForumCategoryPage` + `NewTopicForm` (WS5 table + form contract); the release browser (WS6); `UserProfile` + the `chip`/`control` status modifiers (WS7); the settings forms (WS8); the invite surfaces (WS9); and the ratio surfaces (WS10)
- Sourced Sublime's token defaults from a Tailwind `@theme` block
- Evicted handoff/scrap docs from the committed tree

---

## [0.6.0] — 2026-06-25

### Added

- **Vendored OpenAPI contract + CI freshness gate** — `api.ts` is generated from a pinned `src/types/openapi.json` rather than a live API, with a CI step that reds on staleness (`api:sync` re-syncs to stellar-api) [#94] (ADR-0002)
- **Stylesheet code-injection boundary** for themes — a CSP-aware injection seam that applies theme CSS without locking site chrome [#73] (ADR-0003)
- **Invite-tree** embedded above the invite form, consuming the per-member subtree contract, with E2E coverage [#74]
- **EAC/XLD rip-log checker** embedded in the FLAC contribute flow
- Footer now shows the **running platform version** (`GET /api/version`, fallback `__APP_VERSION__`) [#105]

### Changed

- **Version policy** — the UI's `major.minor` now tracks the vendored API contract it ships (`src/types/openapi.json`); the patch digit stays the UI's own cadence. Manifest bumped `0.5.4` → `0.6.0` to realign with the `0.6.0` contract, enforced by `version:check` (ADR-0004)
- Staff roster made member-facing via the Staff nav [#115]
- Settings tab mutual-exclusion guard + IRC-nick surface [#97]
- Standardized the issue tracker to match stellar-api (ADR-0018)
- Quick-wins batch: jest test-noise cleanup [#112], contribute-form add-artist alignment and TiB removal [#99], `docs/adr/` home [#106], version-consistency gate [#107]
- Documented the Playwright E2E setup (`test:e2e`)

### Fixed

- Playwright auth fixes — authenticate by email, default fixture password, and the P-01 `/private` home + Sign In selector; assert the seeded invite tree rather than the empty branch [#74]

---

## [0.5.4] — 2026-06-20

### Added

- **Friends lifecycle UI** — request / accept / reject flow: `friendApi` hooks, a requests panel on `FriendsPage`, and a status-aware action button on the profile (consumes stellar-api #190/#191) [#81]
- **Verified IRC-nick linking** — a Security-tab card in Settings to claim, verify, and clear an IRC nick (consumes stellar-api #175/ADR-0015) [#82]
- **Server-driven prestige tiers** — the seeded `UserRank.badge` is rendered on the profile class line rather than a hardcoded client ladder [#85]
- **CRS reputation + community block** on the profile — the Community Reputation Score, its per-dimension breakdown, and friends / invite counts, paranoia-gated (block hidden when the viewer's tier conceals stats; the `ratio` dimension drops when consumed-stats are hidden) [#80]
- **Admin promotion-rule editor** on `UserRankFormPage` — edit the auto-class promotion thresholds (link-health-eligible bytes, ratio, contributions, account age, quality-contribution predicate) for a rank's outgoing rung (consumes stellar-api #170) [#83]
- Sentry browser-noise filter with user / release / environment context
- Bundled default avatar (`/static/common/avatars/default.png`) served from `src/static`, replacing the Gravatar-derived avatars removed API-side to stop leaking email hashes
- Seeded test users render a distinct avatar (`/static/common/avatars/seeded.jpg`) so generated accounts are visually obvious
- `utils/avatar.ts` — `avatarSrc()` (null/empty-safe) and `onAvatarError()` (swaps to default when a stored URL 404s)
- Legacy-parity **contribution form** — release type, record label, catalogue №, edition info, bitrate/media, and scene/log/cue, with WCAG 2.1 AA semantics (sectioned fieldsets, `aria-required`, a live error region, and add/remove-artist focus management) plus a disabled MusicBrainz "Find info" stub; covered by a Playwright e2e + `@axe-core/playwright` accessibility scan [#72]
- Bitrate/media enum `<select>`s on the add-to-release contribution form

### Changed

- Disambiguated the profile sidebar: the misnamed "Community Stats" activity card is now **"Activity"**, distinct from the new reputation/community block [#80]
- Resynced generated `src/types/api.ts` with stellar-api main across the arc (friends #190/#191, community block #193, promotion-rules + progression #202, bitrate/media enums, nullable release artist, Edition tier)
- Avatar render sites (`UserProfile`, `ForumTopicPost`) use the shared fallback helper, hardening against empty-string and broken-URL avatars
- `lint-staged` now runs `stylelint --fix` on `.scss`
- Bump `package.json` version `0.5.3` → `0.5.4`

### Removed

- Dead `isEdition` release-edit control and phantom "Edition" display — whether a release is an edition is now modelled by the separate `Edition` entity [#72]

### Fixed

- Footer version is now derived from the manifest (`__APP_VERSION__` via webpack `DefinePlugin`) instead of a hardcoded `v0.5` literal, so it tracks releases and can't drift
- Sentry user-sync extracted to its own component so `App` stays store-free
- `react-hook-form` added to the ESLint `import/no-unresolved` ignore list — it ships an `exports` field that Codacy's no-install sandbox can't resolve (same class as `@reduxjs/toolkit` / `recharts`)

---

## [0.5.3] — 2026-06-01

### Added

- User stylesheet selection in Settings → Appearance — dropdown of available themes (Sublime, Kuro, Layer Cake, Proton, Postmod, Dark Ambient), replacing the free-text input
- Live theme injection via `StylesheetInjector` — the selected stylesheet's CSS is applied without a page reload; a custom `externalStylesheet` URL overrides the named theme
- `StylesheetManager` admin page (admin-gated via `AdminGate` / `hasStrictAdmin`) showing per-stylesheet user counts and a Set Default action
- Per-theme header logos resolved at runtime via `THEME_LOGOS` in `PrivateHeader`, keyed by the active theme with a kuro fallback
- Four new themes shipped with fonts and images: Layer Cake, Proton, Postmod, Dark Ambient

### Changed

- Bump `package.json` version `0.5.0` → `0.5.3` to resolve manifest drift against the tag scheme

---

## [0.5.2.1] — 2026-06-01

### Changed

- Replace "Stellar" gradient text logo in `PrivateHeader` with kuro logo image (`kuro-logo.png` / `kuro-logo-hover.png`), with mouse-over swap
- Add `declare module '*.png'` to `globals.d.ts` for typed PNG imports

[Unreleased]: https://github.com/orphic-inc/stellar-ui/compare/v0.10.2...HEAD
[0.10.2]: https://github.com/orphic-inc/stellar-ui/compare/v0.10.1...v0.10.2
[0.10.1]: https://github.com/orphic-inc/stellar-ui/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.11...v0.10.0
[0.9.11]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.10...v0.9.11
[0.9.10]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.9...v0.9.10
[0.9.9]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.8...v0.9.9
[0.9.8]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.7...v0.9.8
[0.9.7]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.6...v0.9.7
[0.9.6]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.5...v0.9.6
[0.9.5]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.3...v0.9.5
[0.9.3]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.2...v0.9.3
[0.9.2]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.1...v0.9.2
[0.9.1]: https://github.com/orphic-inc/stellar-ui/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/orphic-inc/stellar-ui/compare/v0.8.3...v0.9.0
[0.8.3]: https://github.com/orphic-inc/stellar-ui/compare/v0.8.2...v0.8.3
[0.8.2]: https://github.com/orphic-inc/stellar-ui/compare/v0.8.1...v0.8.2
[0.8.1]: https://github.com/orphic-inc/stellar-ui/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/orphic-inc/stellar-ui/compare/v0.6.9...v0.8.0
[0.6.9]: https://github.com/orphic-inc/stellar-ui/compare/v0.6.3...v0.6.9
[0.6.3]: https://github.com/orphic-inc/stellar-ui/compare/v0.6.2...v0.6.3
[0.6.2]: https://github.com/orphic-inc/stellar-ui/compare/v0.6.1...v0.6.2
[0.6.1]: https://github.com/orphic-inc/stellar-ui/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/orphic-inc/stellar-ui/compare/v0.5.4...v0.6.0
[0.5.4]: https://github.com/orphic-inc/stellar-ui/compare/v0.5.3...v0.5.4
[0.5.3]: https://github.com/orphic-inc/stellar-ui/releases/tag/v0.5.3
