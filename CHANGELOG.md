# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project intends to adhere to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- **The route strip is one line.** Where a request leaves from, its path and its host stood on three rows under
  the address, about 90 px before the request's own sections. They are now one row: where it leaves from, the path,
  and the method and host at its end, so the request's sections and the response start about 50 px higher.

- **Params, Headers and form fields are a table.** Each row was two boxed fields with gaps, 52 px tall, so a
  900 px window showed about five rows of a request. The rows are now one table with a header that names its
  columns, 29 px a row, and adding a row is the table's last row. On a phone, the value sits under its name.

### Fixed

- **On a touch screen a tapped button or row no longer stays highlighted.** A touch screen keeps the last tapped
  element "under the pointer" until the next tap, so its hover fill stayed. Hover fills now apply only where the
  pointer can hover.

- **Firefox draws thin scrollbars in the app's colours.** Only Chromium and Safari were given the 5 px bar;
  Firefox drew its own, up to 17 px wide on Windows and Linux, in every pane, so a pane was narrower there.

- **Moving the pointer across the toolbar no longer flashes every tooltip.** A tooltip showed the moment the
  pointer touched its button, so crossing a row of icon buttons on the way somewhere lit each one in turn. The first
  tooltip now waits 0.4 seconds; once one has shown, its neighbours show at once. Keyboard focus never waits.

- **The browser leaves addresses, headers and variables as typed.** Fields that hold text a server reads let the
  browser offer its own history of addresses, capitalise the first letter on a phone keyboard and underline
  `{{baseUrl}}` as a misspelling. Every such field now turns those off.

- **A ticked checkbox shows when it has keyboard focus.** A ticked box is filled with ink, and the focus edge was
  ink drawn inside it, so Tab onto a ticked box (a parameter's, a setting's) changed nothing on screen. Focus is now
  an ink edge round the box.

- **The focus edge is there the moment focus arrives.** It faded in over 120 ms, so a quick Tab past a control
  showed little or nothing. Hover still fades; focus does not.

- **Params, Headers and a form body name their columns.** A row's name and value were labelled by their placeholders
  alone, which go as soon as something is typed. A Name and a Value caption now stand over the rows.

- **During the first-run walk, Send is the strongest button.** The walk's Next was filled in the same ink as Send,
  so two buttons asked to be pressed first. Next is now outlined and Dismiss a plain text button.

- **A delete can be undone after its bar has gone.** The Undo bar stays 10 seconds, as before, but once it went the
  delete could not be put back. Now ⌘Z or Ctrl+Z (outside a text field) and the command palette's "Undo: …" put back
  the last delete until the next one.

- **Text in the light theme is drawn as the system draws it.** On a Mac, antialiasing was forced in both themes,
  which drew the light theme's dark 13 px text thinner than the system does. It now applies to the dark theme only.

- **After Try an example, keyboard focus is on Send.** The button went away with the empty state that held it, and
  focus fell to the page: the next Tab went to the status bar, past the request, the strip and the response.

- **On a phone a parameter's value lines up under its name.** Where a row of Params, Headers or a form body is too
  narrow for name and value side by side, the value wrapped to the start of the row, under the checkbox, and the pair
  read as two rows. The checkbox now stands beside both, and the value starts where the name does.

- **The first screen's strongest button is Try an example.** On a new profile the only filled button was the sidebar's
  New collection, which makes an empty folder, while Try an example, the quickest way to see a response, was outlined.
  The route drawing was also on screen three times (the strip, the sidebar and the response). The sidebar's empty
  state now draws no route and its New collection is outlined; Try an example is filled.

- **A test skipped with `pm.test.skip` is counted skipped, not passed.** It was listed as a passed test with
  "(skipped)" after its name, so a request whose only test was skipped was marked passed in a run, and the counts,
  the JUnit report and the Tests tab all said more tests passed than ran. It now keeps its own name, is marked
  "skipped" in the Tests tab, is left out of the passed counts ("1 of 2 tests passed, 1 skipped") and is a
  `<skipped>` case in JUnit, as Newman counts it.

- **The changelog page shows no internal IDs, and no entry twice.** Its entries ended in the IDs the project tracks
  its work by (a finding's, a claim's, a plan step's), which mean nothing to a reader; the page now leaves them out
  and keeps a pull request's number. Sentences that named one say what it was instead. The 3.0.1 release listed
  eight of its entries two to four times; each is there once.

- **A screen reader reads the passphrase rule once.** Setting up the vault with a passphrase under 8 characters made
  the field's description the rule and then the error, which are the same words, so "A passphrase needs at least 8
  characters" was read twice, in the dialog and in an environment's row alike. The error is now left out of the
  description when it is the rule; another problem (passphrases that do not match) is still read after it.

- **The import report names the requests that do not check the server's certificate.** A Wayfarer collection, as a
  file or a shared link, can turn off the certificate check for a request ("Do not verify the server's certificate"),
  and the report said nothing of it: the receiver learnt it only from the pill after a send through the Local Bridge.
  The report now lists each such request, with where to turn the check back on, before anything is stored.

- **After Undo, keyboard focus is on what came back.** Undo took its own button away with the line, and focus fell
  to the page: a keyboard user had to start again from the top. A deleted request, folder or collection comes back
  focused and selected in the tree, and an environment on its row; after an import's Undo focus goes back to where
  it was. The palette's way to a request or folder that was already selected moved no focus either; it does now.

### Changed

- **A response's body starts higher.** In a 1440 by 900 window the body started 157 px under the response's top, at
  y = 380: the status line was 49 px, and 18 px of padding stood under each row of tabs. The status line is 45 px, the
  padding under the tabs 12 px, the tabs themselves 4 px shorter, and the page's top margin 8 px; the body starts 135 px
  under the response's top, at y = 346. A test holds it there.

- **An environment's variables are a table, like a request's params and headers.** Each variable was a boxed form
  row with two outlined buttons and a gap around it, and Add variable was a full-width button under the list. The
  rows are now 29 px, in one bordered table with Name and Value over the columns, the lock and remove buttons in the
  last column, and Add variable as the table's last row. A secret's value says "Secret stored" in its cell, and the
  Reveal link no longer has the browser's button border.

- **The toolbar is shorter, and Environments is in the environment menu.** On a laptop the bar across the top was
  56 px tall and held an Environments button beside the environment menu that opened the same tab. The bar is now
  48 px from 768 px wide up (56 px on a phone, where it holds the menu button), and the environment menu ends with
  "Edit environments…", which opens the Environments tab.

### Fixed

- **Two of the documented claims said more than the app does.** The README said a response "fades in": it has had
  no entrance since the motion review, and is drawn in the frame it is ready; it now says so, and its test fails on a
  fade. The roadmap said the type keeps 0 and O, or l and 1, apart: that is true of the monospaced face used for
  addresses, values and bodies, not of the text face (whose I and l are the same), and it now says which.

### Added

- **The installed app has shortcuts: New request and History.** Right-click its icon in the dock or taskbar (or
  long-press it on Android) to open Wayfarer on a new request beside your open tabs, or on History. Before, the icon
  only opened the app.

### Changed

- **The command palette forgives a slip.** Typing "histroy" or "enviroment" found nothing. A word of four letters or
  more now also matches a word of a command's name one letter off (one added, dropped, changed, or two swapped), listed
  after what matches as typed.

- **The greys are the brand's sea colour, not warm.** The surfaces and text were a warm grey (hue 84) that measured
  within a hair of a common component kit's defaults, beside a teal route line that was the only colour of Wayfarer's
  own. The neutrals now take the route's hue (205) at the same low chroma, in both themes: the light canvas is
  `#F7FBFB` (was `#FBFAF8`), the dark one `#101716` (was `#161513`), and the text, lines, Send button, mark and app
  icons follow. Every contrast ratio is solved again from the same targets, so no text reads less well than before.
  The run report and the installed app's window colour match.

### Added

- **The status bar says Offline.** When the browser loses its connection, "Offline" shows in the status bar (and a
  screen reader hears it), and goes when the connection is back. Before, you learnt it only from a failed send.

## [3.6.2] - 2026-12-19

Fixes from a review of the app and the site: input methods, keyboard focus, a run's results, cURL's `-k`, and the website's focus and large text.

### Security

- **The build and test tools are updated past 14 advisories; none reached the app you load.** `npm audit` had
  reported the development server's vite (GHSA-p4f5-76q4-ffq7), cross-spawn (on Windows only), minimatch, semver,
  ws, css-what and the npm copy of DOMPurify. They are now vite 8.4.4 (8.3.8 inside the Angular build), cross-spawn
  7.1.2, minimatch 11.0.18, semver 7.8.6 (angular-eslint 22.8.0), ws 8.23, css-what 8.1.0 and DOMPurify 3.5.1, with
  Angular 22.3, Vitest 5.1.2, Playwright 1.66, wrangler 4.176 and the other minor and patch releases in their ranges.
  The CI audit check now says "no advisory but the 1 allowed (GHSA-fc5q-39xc-vjpf)". Each of these packages runs
  only while the app is built, tested or served for development. The editor in the app carries its own copy of
  DOMPurify (3.4.15, built into Monaco) that the update does not change; both of its advisories need the
  `SAFE_FOR_TEMPLATES` option, which Monaco never sets. The site's Astro moved to its development dependencies: it
  writes static pages and none of its code is in them, and the SVG optimiser that pulls in css-what is not used by
  the site's build.

### Fixed

- Typing with an input method (Japanese, Chinese, Korean) no longer sets off the app. The Enter that picks a word
  ran the highlighted command in the palette, ended a rename or made a new environment with half the name, and in
  Safari sent the request from the address. Escape that cancels a composition closed the dialog or the rename. Both
  keys now go to the input method only.
- **A collection run no longer calls a request passed when nothing tested it.** A row with no tests got a green tick
  and, for a screen reader, "Passed.", so a 503 Service Unavailable or a 404 read as passing, and the summary counted
  it among "passed". A row now has a tick only when it has tests and they passed, and a cross when a test failed
  or the request failed (no response, or a script's error); otherwise it shows its status in the status's own
  colour. A test skipped with `pm.test.skip` still counts as passed, as before. The summary counts "passed",
  "failed" and "without tests", and says "2 of 3 tests passed". The command line marks such a request `·` instead of
  `✓`. What fails a run, and its exit code, are unchanged: a 503 with no test is still not a failure, as in Newman.
- **A collection run's table fits a phone.** At 390 px the table was wider than its box, so "Show record" and "Open"
  were cut ("Sho reco") with no sign that it scrolled. In a narrow view the iteration and the two buttons now go
  under the request's name and the time under the status, and the table fits from 320 px.

- Opening a saved request in a tab that had been sent, or importing a cURL command into it, no longer keeps the
  last response. The tab showed the other request's body and test results, and the route strip said the new
  request had been "Sent from this page" when it had not been sent at all. The tab now starts without a response;
  the last one is still in History.

- Keyboard focus no longer falls to the page in three places, where the next key went nowhere. Setting up the vault
  from the status bar now leaves focus on its button, which reads "Vault unlocked": the button that opened the dialog
  was replaced by another one. Delete on a focused row of the collections tree leaves focus on the row now in its
  place (or the one before, if it was the last), so the arrow keys go on working. Importing a cURL command or a file
  ends with focus in the address field of the request it opened: below 1,200 px focus went back to Import, hidden in
  the closed sidebar, and at wider windows it stayed on Import.

- **On the website, the keyboard's place shows everywhere.** The landing's pictures, the demo's Sent and Kept in
  history switch, links in running text, the comparison tables, the changelog's versions and the docs' search field
  took focus without looking any different, and the filled buttons only darkened slightly. Each now draws a 2 px edge,
  as the app does. In Windows' high-contrast mode (forced colours) no focus showed at all; it is now an outline in the
  system's highlight colour. The docs' search no longer stops on its hidden Clear button, its placeholder is readable,
  matches are marked in the site's selection colour, and results no longer keep an empty column for pictures.

- **On a phone with the browser's text made larger, the site no longer scrolls sideways.** At 390 px with text at
  32 px the header ran 112 px past the window; below 20 em of window Open Wayfarer is now in the menu, and a word
  longer than its line breaks.

- **Screen readers hear the site in the order it is drawn.** The landing's figures were read label first and number
  second; the changelog's version headings are now headings outside the button that opens each version.

- Getting started names the response's Sent tab.

- A local build of the site no longer makes pages of files under `docs/` that git ignores.

- A cURL command with `-k` or `--insecure` imports as a request with "Do not verify the server's certificate"
  ticked in its Network tab, which the Local Bridge honours. Before, `-k` was dropped with a warning that the
  Local Bridge could not skip the check, which it can. The warning now says that only the Local Bridge skips it.
  Copy as cURL writes `--insecure` for such a request, from the composer and from the response; Copy as code
  writes `verify=False` (Python) and `--verify=no` (HTTPie), and for `fetch`, which has no such option, the
  copy says the certificate will be checked.
- A request imported from a cURL command or a HAR file is named by its host and path (or its path), not
  "PUT 127.0.0.1:4300/echo": the tree draws the method before the name, so it read "PUT PUT …".
- The import report no longer puts a paste or a shared link in quotes as if it were a file's name: it reads
  `The pasted command will add …`, not `"the pasted command" will add …`.
- History's rail draws "No response. The browser does not say why." as a note in the app's face, not in the
  monospace box of what a server sent.
- A difference in a header in the comparison of two history entries reads "Changed date: …", not "Changeddate: …".
- Setting up the vault says "A passphrase needs at least 8 characters." under the field from the start, tied to
  it for a screen reader, instead of only after Set up vault was pressed.
- The vault's passphrase fields tell a password manager what they are: a new passphrase when the vault is set up,
  the current one when it is unlocked.

## [3.6.1] - 2026-11-25

The redesign of 3.6.0, with one fix. 3.6.0 was tagged but never put on the site: its smoke test of loading the app offline failed on a preview, which led to this fix.

### Fixed

- The app's first screen is stored before the service worker takes over. Some of the files the first render
  needs were only handed to the worker after it took control, so a reload made at once, with the network off,
  could find them missing and show nothing. They are now stored with the worker's install (about 72 kB more).

## [3.6.0] - 2026-11-25

A redesign around one idea: you can see where a request goes. A route strip under the address draws the path from this page to the host, with a solid block where a secret was sent and masked, and a broken path when nothing arrived. After a send, a Sent part shows what the app built, history can be filtered and compared, and a variable's button says where its value comes from. There is a new mark, new method colours with a shape each, and the same words in every place.

Your data carries over: the database is unchanged. Three small settings (the palette's recent commands, whether the first-run walk is done, and the jump keys switch) are new, and Reset all data removes them.

### Added

- **A send that got no response draws a broken path, and the status line says what class of status it has.** The route strip showed the same full line and filled end for a refused connection as for a 200. It now stops the line short of the host, puts a cross in the gap and draws the host as a dashed outline, and says "Not delivered: tried from this page" ("No answer" for a timeout, "Stopped" when you stopped it). A 404 or a 500 still draws a whole path, since the request reached the host. A status is drawn with a glyph of its own shape (a tick, an arrow, a circle with a mark, a crossed circle) and a word for a screen reader, so a 200, a 404 and a 500 differ without their colour.

- **G, then a letter, goes there: History (H), Environments (E), Settings (S), the address (A), the collections (C), the response (R), a request's variables (V) and the route strip (P).** They work only where no text is being typed: not in a field or an editor, a menu or list, a dialog or a popover, and not with a modifier. They are listed in Settings › Shortcuts and shown on the palette's rows (`G then H`); a bar says what each next key goes to while G waits. A single-letter key can get in the way of speech input, so **Settings › Shortcuts › Jump keys** turns them off. In the collections tree G no longer jumps to the next row named with a G; the tree's other letters are unchanged.
- **The command palette reaches what a menu, a pane or a drawer reached.** Each Settings section ("Settings: Shortcuts"), Import a file, Import a cURL command, New environment, Compare two history entries, Clear history, Copy as cURL, fetch, Python and HTTPie, Next tab and Previous tab, the route strip's own offer ("Import as request", "Send anyway") and, where the strip is folded, Show the whole route. Copy as cURL with credentials is left out on purpose: a stray Enter should not copy a token.
- **The route strip, a variable's popover and a comparison are used with the keyboard alone.** The route strip is one Tab stop and G then P goes to it (or to its offer); G then V goes to the first variable, Enter opens its popover and Escape gives focus back; the palette's Compare two history entries opens History with its rows ticked and focus on the first, and the line under Select says to tick two with Space. The response is one jump away (G then R). Nothing stored changed.
- **Every empty place draws the strip's path and offers its one action.** Collections, history, environments, the response, the vault, secrets, the Tests tab and a history entry with nothing to compare each showed a headline and a sentence in its own markup; they are now one component: the route strip's path small (an origin, a block, the host), the headline, one sentence and the action. The vault's and the secrets' empty places, and the history entry's, are new: "No secrets yet." offers Open Environments, and an entry that is the only one in history says there is nothing to compare yet. Nothing moves in them.
- **The first time you send the example, a short walk goes through the route strip.** Under the strip, three stops with one sentence each (where the request left from, that a secret is masked, the host it reached), with Next and Dismiss. It is not a dialog and does not take focus; a screen reader hears each sentence as it changes, and Escape ends it. It is shown once on this device and comes back after Reset all data. Nothing stored changed: the browser keeps one preference key.
- **History is a log you can filter, open beside the list, and compare.** A row now has the host of its address in bold, then the status, where it was sent from and how long ago. The search takes filters beside words: `status:5xx`, `status:404`, `status:error`, `method:POST`, `host:example.com`, `route:bridge`, `slower-than:500ms`; one it cannot read is named instead of matching nothing silently. A row's **Details** button opens the entry as it was kept: status, response headers, the body when one was kept, and what was sent, with a note that timings and test results are not recorded. Nothing stored changed.
- **Two exchanges can be compared.** Tick two rows with Select… and choose **Compare the two**, or open one and choose another in **Compare with…** (the same for the open tab's response, from the command palette). The comparison lists what differs in status, route, request, headers and body; a JSON body is compared by path with what changed first. It reads only what history kept, in which secrets are already `***`, and says when a body was not kept. It is worked out when you ask and never stored.
- **A variable's button shows where its value comes from, and a click offers to set it.** Hover or focus a variable under the address for its scope and value; click it or press Enter for a popover with the holder, what it hides and a button to show it where it is set or to add it. A variable that holds a vault secret shows `***`: the vault is not opened to show it.

- **A send that gets no response says what happened and one thing to do.** The response used to say "The request got no response" with the same long sentence whatever went wrong. It now names the case: you are offline; no answer came before the timeout (with how long it waited, and a button for the timeout setting); you stopped it; the browser got no answer and cannot say why (a button to send through the Local Bridge, or how to start one); or, through the Local Bridge, it did not answer, did not accept the token, the server refused the connection, the name did not resolve, the certificate was not accepted, or it is of another version than the page. What the browser or the bridge reported is behind Details. Nothing stored changed: the panel is made from what history already keeps.
- **The Timings tab draws the phases as one strip against the whole, and says where they came from.** It names the browser or the Local Bridge as the source, shows the total alone when the server does not share timing (it said "CORS-limited timings"), and draws what the phases leave out as "Not measured". A send read back from History says its timings are not recorded.
- **A cURL command typed into the address is offered as an import.** Only a real paste turned a command into a request; typing it, dropping it or dictating it left the whole command in the field, and Send said it was not an address. The line under the route strip now says "This looks like a cURL command" with **Import as request**, and for text such as `POST https://api.example.com/pets` offers **Use it**. The command is read, never run.
- **The review of scripts shows all of the code, numbered, and marks the calls that send requests.** A script of several lines was drawn on one line, and the code sat in a box that scrolled by itself, so the end of a script was out of sight before the button. It is now on the page in full with line numbers; a line that names `pm.sendRequest` is marked "sends a request" and listed above the code, and the dialog says how many scripts and lines you are trusting. A call whose name the script builds when it runs is not found by the mark.
- **The Tests tab says when scripts did not run.** A request whose scripts are not reviewed used to say "This request has no tests"; it now says the scripts did not run, so their tests did not either, marks the tab, and offers "Review scripts".
- **The response has a Sent part: what the app built and sent.** After a send, the Sent tab shows the method and address, the headers the app set, the body and the vault secrets that were filled, by the name of their variable. It says that a browser adds its own headers (Host, User-Agent and others) that a page cannot see, and through the Local Bridge that the bridge adds headers of its own. It shows what history keeps of the request, so a vault secret, an OAuth 2.0 token, a cookie from the jar and a credential are `***` in it; a request opened from History, or the tab after a reload, shows the same part, and says "not recorded" for the vault secrets of an entry with no record.

### Changed

- **The size budget is reset to the first download as it is (1,283,100 B raw by the build's own count; warn at 1.05 times, fail at 1.10 times).** The build had warned for weeks that it was over (22.10 kB at the last count, 6 kB before the colour and mark work); the budgets were 1,261 kB and 1,321 kB, and are now 1,347 kB and 1,411 kB. The gzip gate (`bundle:report`, 372,714 B) is unchanged: it measures 342,356 B, 1.0% above the last baseline, and counts only the files `index.html` names.
- **A page-speed test holds the first interaction and large bodies to a budget.** In headless Chromium a typed character reaches the address within 100 ms, Send to a 200 takes under 500 ms, the first click or key is handled within 100 ms, and a 5 MB JSON or a 1 MB text response is drawn within 1.5 s with no task over 200 ms (JSON) or 750 ms (text). Measured: 1 MB of text holds the page for 227 to 246 ms in one task. The test is run by hand with the rest of the browser tests.
- **The website shows the product first, and says what a send leaves behind.** The landing's headline is now "See where each request goes", beside the route strip drawn the way the app draws it: an origin, a block where a secret is named, the host. The app's picture starts on the first screen on a laptop and on a phone. A new section shows the Sent part, a variable's popover and two History entries compared, taken from the app as it is now (the pictures and the four recordings showed "Direct to" and "Sends to"). On a phone those pictures keep their size and scroll sideways, so their words read. The landing no longer names another product outside its comparison table, whose rows still carry their source and the date they were read.
- **The variables under the address are small buttons.** Each was a two-line box with its source, value and what it hides, and a click went straight to the place where it is set. They now show the name and scope, and the details are in the popover.
- **On a phone the first step is where you are looking, and the response's tabs fit.** An empty tab opens on the request, but "Try an example" was under the Response tab; it is now at the top of the request. The response's tabs (Body, Headers, Timings, Sent, Tests) scrolled sideways with Tests half off the screen; all five now fit at 390 px. A long host no longer squeezes the route strip's summary button into four lines, and the cURL offer under the address stays on one row beside its button, so typing a command no longer pushes the page down. On a tablet the response under the request now gets two thirds of the height by default (it was three fifths), so it is in view after a send; a split you chose is kept.
- **The same words everywhere, checked.** A test now reads every message the app can show (errors, labels, confirms, toasts) as well as the templates and docs, and fails on a banned word or an internal ID: a claim's number, a plan's row or step. The last offenders are gone: the docs name claims in a comment instead of a "Claims" column, the runbook and deployment pages no longer carry step numbers, "wire" is "network" in the vault page, the README's claims no longer say "no vault secret", and the Sent record says "Nothing was filled from the vault." where it said "No vault secret was filled." Settings says "Always from this page." for the route that never uses the Local Bridge.
- **Import is one menu everywhere, and ends on a request.** The Collections panel had a menu (file, cURL command, link), Environments and Settings had a button for a file only. All three now open the same menu, and the report says it once: the collection's name, then "2 requests in 1 folder go to:" and the hosts, with "Nothing is stored until you choose Import" (it also drew a "Collection" label and the same counts twice). After a file's Import the first request it added is open, ready to send, instead of leaving a closed dialog.
- **The globals are a row in Environments, not a dialog.** A "Globals" button opened a dialog with its own Save. Globals are now the first row of the list and open in the pane with the same rows an environment has (switch, lock, JSON view), written as you leave a field. With no environment, the pane says what one is for ("An environment holds values such as a base address or a token...") and offers New environment, with Import beside it.
- **Setting up the vault says what it is.** The dialog, the Secrets list (which said "No vault yet. Create one here...") and the row that asks for a passphrase use the same words: what the vault keeps, that it stays on this device, and that a forgotten passphrase cannot be recovered. The dialog has **Show passphrase**, and its field is labelled "Passphrase" (it said "Choose a passphrase").
- **A collection run's rows say passed or failed with a glyph, and where each request went.** A row's result was a colour on a status code, and "No response" was red text; each row now has a check or an error mark and, under the status, "Sent from this page" or "Sent through the Local Bridge". The summary's passed and failed counts have the same marks.
- **Try an example sends the example.** It used to put an address in the field and wait. One click now sends it and shows the response and the route strip; the empty state says first that it sends `GET https://jsonplaceholder.typicode.com/todos/1` from this page. The empty states of a new tab and of an unsent request now have a headline ("Send a request to see what comes back.", "Not sent yet.").
- **A route strip under the address says where the request leaves from, and replaces the rows that did.** It draws the request as a compact path (24 rem wide, at the left) in the shape of the mark: an origin, a block on the line when the request names a vault secret ("Uses secret: API key", by name; the vault is not opened to say it) and the host. After a send it says the road it took ("Sent from this page", "Sent through the Local Bridge") and how many secrets were sent, masked in history and exports. A missing variable or an address that is not one is said in a line under it that is always there, so typing one no longer moves the tabs and the response, and a send with no address says why Send is off. When the room beside the request is narrow (a phone, 200% text, the pinned sidebar) it folds to the host and one button that opens the rest. While a send takes longer than 150 ms a segment runs along the line, stopping with the send. Gone: "Sends to", the route badge, "Editing ... Save writes back to it" (it is the tab's tooltip), the red error row under the address (now the strip's line, with Send anyway).
- **A route has three names everywhere: Auto, From this page, Local Bridge.** The route lists in Settings, a collection's settings, the request's Network tab and AI said "Direct". A send's first line is now "200 OK, 16 ms, sent from this page to api.example.com" (was "Direct to api.example.com"). Nothing stored changed: history keeps the same record.
- **Method and status colours moved, and every one now has the contrast it is held to.** OPTIONS is blue (was teal), PUT is violet (was blue), PATCH is magenta (was purple); GET, POST and DELETE keep their hues, and warning moved from orange-red to amber so that it no longer sits next to DELETE and error. Each is at least 40 degrees of hue from every other except the pairs that mean the same (GET and success, POST and warning, DELETE and error), so two methods are less likely to be mistaken for each other by colour alone (the label still says which). Colours for fills, borders and icons are now at least 3:1 on every surface and text colours 4.5:1, solved by the token build instead of set by hand; light-theme warning, error and POST are a little darker or lighter than before as a result. The selected row in the sidebar has a teal mark (was ink).
- **The size budgets are reset to the first download as it is (1,201,089 B raw, 338,831 B gzipped; warn at 1.05 times, fail at 1.10 times).** They were last set at 1,113,075 B on 3 November; the build had warned for weeks that the first download was 28.59 kB over (main, before this change). This change adds about 2.5 kB of it (the tokens' colours, solved for both contrast levels).
- **The response's status line no longer repeats the road the request took.** The button that opens the exchange record said "Sent from this page to api.example.com", which the route strip says right above it; it now says "Record" (the record's own first line still names the road and the host).
- The words the app says now have one list, `packages/core/src/strings.ts`, and a test (`scripts/glossary.test.mjs`) keeps banned words and internal IDs out of the pages, templates and docs. Nothing a user reads is reworded yet.

- **A new mark, and the display face is used where a title is.** The mark is now a path from a dot, a solid block struck across its middle (what Wayfarer keeps off the wire) and a dot where it arrives, replacing the switchback W; the favicon, the installed app's icons and the social images are redrawn. Dialog titles, settings pane titles, the name of a collection or run, the sidebar's name and the empty Environments headline are set in Bricolage Grotesque at 18 px or larger (they were Figtree at 15 px, and the name Bricolage at 15 px).

- **A choice of a few shows its selection at a glance.** The chosen option is a filled segment (it was a thin outline), a choice of two is as wide as its options and no longer stretches across a dialog (Share's "File" and "Link"), and Theme and Response in Settings are the same kind of control.
- **The request's tabs show one kind of mark, and do not move as you edit.** Each tab shows a count of what it holds, or nothing: rows sent in Params and Headers, 1 for a body or an auth, the scripts and tests set, the settings changed from their default (a dot and a triangle were the other two marks). The count has its place whether it is there or not, so Headers no longer jumps when its first row is typed. Scripts that have not been reviewed show the warning glyph in that place.
- **The Body, Network and Auth tabs label a field the same way: above it.** Body has two labelled choices in a row, "Body type" and "Body format" (the second had no label), and Network's Route sits above its note.
- **A method has a shape as well as a colour.** A ring before GET, HEAD and OPTIONS, a dot before POST, PUT, PATCH and any other method, a bar before DELETE: in the sidebar, the tabs, the palette and history. Methods whose hues are close, or that a colour-blind reader cannot tell apart, now differ by shape and by the word. In the sidebar every method is in one column at every depth, which fits PATCH without touching the name; folder names are semibold and requests regular, and a folder and a request are selected the same way. "No response" and a Missing variable carry the warning glyph (they were colour alone).
- **The Undo after a delete or an import no longer covers the page.** It was a box over the foot of the composer and the response; it is now a strip over the status bar's row, and it is still offered for 10 seconds and stays while the pointer or focus is on it.
- **A WebSocket tab keeps its form to 45 rem, and says its state as a shape and words.** "Connected" was grey text beside the button; a filled dot, a half-filled one and a ring now stand for connected, connecting and not connected, in ink.
- Send and Save stay dark (light theme) and light (dark theme) when you point at or press them; in the dark theme they fell to a pale grey after a click and read as disabled.
- **The shell says where things are in one set of words.** The status bar shows the route as you set it (`Route: Auto`, `Route: From this page`, `Route: Local Bridge`), not what the last send happened to do (it said "direct" while the setting was Auto). The vault has one name: with none made the status bar reads "Set up vault to store secrets" (it said "No vault" beside a "Secrets" button that led to "Create vault passphrase"), and the passphrase dialog, Settings and the secrets list say "Set up vault". Settings > Vault opens with what the vault is and a Set up vault button, and shows the idle timer only once there is a vault to lock.
- **The status bar says whether your data is backed up.** "Saved in this browser, which may delete it" is "Not backed up" until you make a backup, then "Backed up 3 days ago".
- **A tab is titled by the end of its path.** `https://jsonplaceholder.typicode.com/todos/1` is "todos/1" (it was "jsonplaceholder.typicode.com/todo…"); hover the tab for the whole address and, for a saved request, where it is kept. The unsaved dot has room before the close mark.
- **The empty sidebar and the empty History say what to do.** "No collections yet." offers New collection and the same Import menu as when you have collections (file, cURL command, link: it opened the file picker alone before); "Nothing sent yet." offers Send a request. A collection's menu item "Keep in a folder…" is "Save to a folder on disk…".
- **The command palette is grouped.** Requests, Go to, Environments, Settings and Vault show a few commands each instead of one list of twenty, what you ran last comes first, and typing finds a saved request by its name, address or method.
- **The environment select has a way to make one.** It ends in "New environment…", which opens Environments at a name field; with no environment it was an empty list.
- **Settings:** the Data pane's "With history" checkbox lines up with the text above it, the dialog is taller so the Local Bridge pane shows more before it scrolls, the AI pane no longer repeats its title as its first row, and "as in Postman" is gone from the unresolved-variable setting.

### Fixed

- **The count after a request tab's name is drawn as part of the tab, not as an inline box of its own.** In Firefox the empty badge slot after "Tests" measured as cut off at 200% text. Nothing moves; the end-to-end checks of the offline app, the forced-colours focus outline, the YAML imports and the docs pages' width were corrected to what the app now does.
- **The route strip on a phone is its path, host, words and a button.** At 390 px it showed a dot, the host, a stub of line and a chevron, without the words. It is now two rows, the path with the host and then "Sent from this page · 1 variable" with "Show the whole route" as a button with words. Where the strip had floated at a fixed 24 rem, its path now takes the width of the request's column.
- **At 200% text in a 320 px window nothing is wider than the window.** The address row's buttons (Send was cut to "Sen"), the empty state's actions, the toolbar's environment menu and a run's results each overflowed sideways; they wrap or shrink now. A run's "Show record" and "Open" wrap in their column on a phone instead of being cut off.
- **The request's six tabs fit beside the pinned sidebar at 1,440 px.** "Network" was cut at its edge.
- **Smaller fixes.** "No address yet" and the palette's "In use" are in the text face, not the wire's. The held-scripts notice is a line with its glyph, not an amber card.

- **Forced colours show which control has focus.** The 2 px edge inside a focused control is a shadow, which forced colours take away, so every focused button, tab, row and radio looked as at rest. They now get a 2 px outline in the system's highlight colour. The focus test runs in forced colours too.
- **G, then a letter, no longer takes the tree's letters.** In the collections tree, typing G and then E jumped to Environments instead of selecting the next row that starts with G or E. The tree's letters are the tree's, as a list's and a menu's are. The hint now waits 5 seconds instead of 1.5, says one line to a screen reader ("Jump: press a letter. Escape cancels.") instead of the eight places, and sits above the status bar instead of over it.
- **A request's tabs have names a screen reader can say.** "Body 1", "Auth 1" and "Network 2" read as part of the name; they are now "Body (1 set)", "Tests (2 run, 1 failed)". The mark has room for two digits, so a tab does not move at 10; over 99 it reads "99+".
- **Comparing two exchanges reads right.** The kind of change and its path ran together ("Changeddate"), the heading was announced as a status and lost its heading role, and each side's letter was read twice.
- **Escape in a field, or with a tooltip or popover showing, no longer ends the first-run walk.** Any Escape that nothing prevented ended it; now the field's, the tooltip's or the popover's own Escape does its job and the walk stays.
- **Clicking a variable's button again closes its popover.** It opened it again and the button still said it was expanded.
- **The route strip's folded button no longer points at an element that is not there.** It named the open list with `aria-controls` while the list did not exist.
- **A secret that starts with `?` or `#` no longer masks the rest of itself on its own.** The URL parser drops that first character, and the redactor also looked for what was left, so the same letters in ordinary text were masked.
- **The size check counts what the first download loads.** `bundle:report` counted only the files `index.html` names, and missed the chunks they import (21.7 kB gzip). It now follows static imports and measures 364,118 B gzip; the gate (`bundle:report`) is reset from 372,714 B to 400,530 B, that times 1.10, which is the same 10% over the baseline as before. The Angular budgets already counted them.
- **The host in the route strip no longer breaks inside a word.** In the first-run walk at 1440 px "typicode.com" showed as "typicod" and "e.com".

- **Forced colours draw the timing strip.** The strip's segments were painted as backgrounds, which forced colours turn into the page colour, so the strip disappeared for people who use them; its segments are now drawn in the text colour and the system grey.
- **A secret with a backslash, a tab or a newline in a URL is masked where the browser rewrote it.** A browser writes a backslash in a path as a slash and drops a tab or newline; the redactor looked for the secret as typed, so the rest of it stood in the address that history and exports keep. It now looks for what the address setters make of it too.
- **The address field's focus edge follows the bar's rounded corner.** At its right end it was cut square, leaving a heavy stub beside the curve.
- **On a phone, and wherever the sidebar is a drawer, the backup and update notices stand in the page again.** Floating over the page's foot they covered the control below the fold (found by a browser test at 390 px); they float only beside the pinned sidebar, over its empty foot.

## [3.5.1] - 2026-11-18

A review of 3.5.0 with the loupe skill, against Apple's Human Interface Guidelines and WCAG 2.2, in the app and on the website: every control the keyboard reaches now shows focus, two measured contrast and target-size failures are fixed, and the folder feature and the comparison table say and show more. Nothing about your data changes.

### Fixed

- **The comparison table can be read on a phone, and says when it scrolls.** On a phone it showed only Wayfarer's column with 170 px of blank under each row, so two products could not be compared; below 48 em it is now one block for each question with a line for each product. On a wide window a shadow shows the edge that has more behind it (Insomnia's column was cut off with nothing to say so), and a line says it scrolls.
- **The numbers that link to a recording on the comparison pages are 24 px targets.** They were 9 to 83 px wide and 19 px tall with no room between them.
- **A tab that has no edits of its own shows the request as it is saved now.** After a folder's changes were taken (or an import replaced a request, or another browser tab saved it), an open tab kept showing the old address, headers and body, and sending it sent the old request. A tab with an edit of its own still keeps it. The scripts of the request it takes wait for a review as any unapproved scripts do.
- **The folder dialog says what is so.** Once a collection is kept in a folder its title says so ("Billing API is kept in repo"), its main button is Done (before, the only button was "Stop keeping in a folder"), and each changed file is named by what it is ("Request · List invoices") with its path beside it, not by a file name with an id in it. "The folder must be empty of collections" now reads "Choose a folder that holds no collection yet."
- **"Keep in a folder…" is no longer in the collection menu where the browser cannot do it** (Firefox, Safari): it led to a dialog that only said no, and Import › Folder… was already hidden there.
- The roadmap's intro says what comes month by month; the folders guide's second heading no longer repeats its title.
- **Every control the keyboard reaches now shows that it has focus.** 14 of the 43 Tab stops of the first-run screen (New collection, Import…, the command bar, Environments, the request and response tabs, Common methods, the parameter buttons, the splitter, Paste a cURL command, Try an example) looked the same focused and not, so a keyboard user could not see where they were. A focused button, tab or splitter has an edge of ink inside its box; the header's logo link on the website has one too. Fields, selects, menu and tree rows keep their own. There is still no focus ring. A test now holds every control, in three engines (it came from a review with the loupe skill).
- **The backup reminder no longer pushes the page down.** After the first save it appeared above the tabs and moved the whole composer 86 px; it, and the "new version" notice, now float at the bottom corner above the status bar. Warnings about storage and other tabs still stand in the page.
- **A method's colour reads on a hovered or selected row.** GET in the sidebar was 4.49:1 on a selected row's fill (4.5:1 is the least); the method colours are now checked on those fills in both themes and a few of them are a little darker (light) or lighter (dark).
- **With larger text, the toolbar and status bar grow a row instead of cutting words.** "No environment" and "Search or run a command" were cut at 200%.
- **Request timeout says "No limit" when it has none.** It showed "0".

## [3.5.0] - 2026-11-18

The first monthly release: a collection can be kept as plain files in a folder of your repository, and the roadmap is now a month-by-month plan that is checked again before each month starts.

Your data carries over: the database goes from version 2 to version 3, which only adds three empty stores (`shares`, `bases`, `changes`) and keeps every record. A tab still running 3.4 says "Wayfarer was updated in another tab" and asks for a reload.

### Added

- **Keep a collection as files in a folder.** In Chrome, Edge and other Chromium browsers, a collection's menu has **Keep in a folder…**: Wayfarer writes the collection as plain JSON files (one for the collection, one for each folder and one for each request, with no timestamps and a credential you typed written as `***`) in a folder you choose, for example inside your repository, and writes it again when you change the collection. When the folder changes from outside, say after a `git pull`, the sidebar says so, and the dialog shows each file that is new, gone or changed with its lines before and after; nothing changes here until you choose **Review and take**, which opens the usual import report. **Import › Folder…** opens a folder that holds a collection, such as a clone of a teammate's repository. Wayfarer runs no Git command. Firefox and Safari have no folder picker and are next on the [roadmap](docs/roadmap.md). See [Keep a collection in a folder](docs/folders.md).
- A `funding.json` manifest at the repository root, which says what funding would pay for (an independent security review, Git-backed collections, an accessibility audit and a year of hosting and a domain), 2,00,000 INR in all.
- The project has earned the OpenSSF Best Practices "passing" badge, and the README shows it.
- The README shows the project's OpenSSF Scorecard, which the weekly scorecard workflow already publishes.

### Changed

- **The database is at version 3.** It gains three empty stores, `shares`, `bases` and `changes`, for keeping a collection as files in a folder (coming in 3.5). Opening a database from 3.4 or earlier makes them and keeps every record; a tab still running an earlier version says "Wayfarer was updated in another tab" and asks for a reload.
- **The roadmap is now monthly.** A major release each month with one headline, small ones between, and the next month's item checked again before it starts. The roadmap lists November (collections as files in a Git repository, Chromium first) through April, and says the later months can change.
- CI's audit step allows one advisory, picomatch's ReDoS (GHSA-fc5q-39xc-vjpf), until 2027-01-31: it covers every picomatch version, no fix exists, and only build and test tooling reaches it. Any other advisory still fails the build.
- The README now says when to pick Bruno, Yaak or Hurl instead of Wayfarer, and its limitations list says what is missing: gRPC, MQTT, Socket.IO, an MCP server, Git-backed collections and shared workspaces. Before, it listed only the browser's own limits.
- The Local Bridge's test for its claim that it "relays only for an allowed origin that presents its token" now sends a wrong token, and one a byte longer or shorter than the right one, and expects each to be refused; before, it sent none. No change in behaviour.

### Fixed

- **On a phone, a choice's options keep their words inside them.** In Settings, "By the room it has", "Beside the request" and "Under the request" ran into each other at 390 px; each option's words now wrap within it, and the options share the row equally.

## [3.4.0] - 2026-11-10

New faces, a shell drawn from the first frame, and some seventy fixes from a review of the whole codebase: the send road, secrets, scripts, storage, imports and exports, the Local Bridge and the command line, the website, and the gates that deploy it. With it, `wayfarer-bridge` 3.0.2 and `wayfarer-cli` 2.2.0.

Your data carries over: 3.4.0 opens the same database as 3.3.1, under the same name and version.

### Changed

- **New faces, in the app and on the website.** Text is set in Figtree and headlines in Bricolage Grotesque; values you type or a server sends stay in JetBrains Mono, where I, l and 1 and 0 and O are told apart. Before, the app used Atkinson Hyperlegible Next.
- **The app draws its outline while it starts.** From the first frame the page shows the toolbar, the sidebar where it will be and the request's parts as quiet placeholders, in your theme, and the app takes their place when it is ready. Before, the page was blank until the app had started. With reduced motion the placeholders stay still.
- **A reload shows the tabs you left from its first frame.** Before, the app drew a new, empty request for a moment and then the tabs it had kept.
- **If the app fails to start, it says so and offers Reload.** Before, the page stayed blank.
- **The website is rebuilt.** It has a new look. Every address it had still works: the docs, the comparisons, the blog and its feed, the changelog and the roadmap are where they were. The front page now lists, from your browser's own record, every file it fetched and the one host they came from. A page's preview card, when its link is shared, shows that page's title in the site's face.
- **Auto's promise says what it checks.** The docs said Auto sends a request through the Local Bridge at once only when it "cannot have reached the server". It does so when the request needed a preflight, which the browser may have stopped it at; a server that passed the preflight and answered without CORS gets it twice. The docs now say so.
- **A request with an OAuth 2.0 token is asked about when its pre-request script moves it to another host,** as one with a vault secret is. Before, the token went to the new host with no question, though it was masked from the script and kept to its host on a redirect.
- **An address that is not one is refused by the command line too.** An empty or malformed address (`not a url`) is refused after the pre-request scripts, with nothing sent, in the app and in the CLI alike. Before, the CLI handed it to the network and reported a network failure.
- **History holds less.** The list keeps only what it shows of each entry (the method, the address, the status, the time); an entry's bodies are read when you open or export it. Before, every send read the whole history again, bodies included, into every open Wayfarer tab. A row's details card is no longer kept in the page while it is hidden.
- **The service worker downloads less on install.** It no longer stores 760 kB of stylesheets the builder writes and nothing loads.
- **Typing in one tab no longer writes out every other tab again.** A tab that did not change is not serialised at each key; with a 3 MB body open in another tab that was about 10 ms a key.
- **A JSON path is read against the body parsed once**, not parsed again at each key typed.
- **Sizes read the same everywhere**: Settings › Storage and the AI preview write them as the response viewer does ("3.60 MB").
- **The roadmap is one page, at /roadmap/.** It was also a doc at /docs/roadmap/, with the same text, and both were in the sitemap.
- **The deploy needs browser tests that passed in all three engines.** Before, any green E2E run of the commit let it ship, also one run in Chromium alone, and the claims page then named that run as the one the claims passed in. The deployment guide now describes how production really ships (by hand, from CI's tested files) and the gate its steps check.
- **The claims check no longer counts a skipped test.** A claim whose only test was `.skip`, `.fixme` or `.todo` passed the check, and the README listed it as tested.
- **The production monitor fails when the site has no `/version.json`.** Before, it guessed v2.6.0 or v2.5.0 and ran that old release's tests against today's site.
- **The release tarball's sitemap has each page's last-changed day again.** It was built from a shallow clone, which has no dates, and the release now fails if they are missing.
- CI now fails on any `npm audit` advisory, and the Lighthouse job stops after a minute when its server does not answer, where it waited until the six-hour job limit.
- `@wayfarer/core` exports only what the app and the CLI use, and knip reports an export of it that nothing imports.

### Fixed

- **Auto no longer sends a request again after its response broke off.** With the route Auto and a bridge paired, a response whose body broke after its headers (a dropped connection, an event stream the server cut) counted as no answer, and a GET, or a POST that needed a preflight, went out again through the bridge without a question: the server got it twice. Such a failure now stands, and the request is sent once.
- **A reference to a deleted vault secret is refused in every encoding.** Written with spaces (`{{ $secret.id }}`) in a query API key or an OAuth client secret sent in the header, or in an address that also held a stray `%`, the reference went out encoded. Now the send is stopped, as it is for every other form.
- **Get token does not open the sign-in window with a vault secret's reference in it.** A client ID, scope or authorization address that named a secret the vault no longer has went to the identity provider in the window's address. Now the sign-in is refused and says why.
- **Copy as HAR keeps every response header.** A repeated header (each `Set-Cookie` through the Local Bridge) was cut to its last value, and one named `__proto__` was left out.
- **A variable whose value has a secret's reference inside other text stays a field.** `Bearer {{$secret.id}}` was shown as "Secret stored" and could no longer be edited. An export in plain text now also fills in every secret a value names, not only the first.
- **Stop during a pre-request script stops the send there.** Before, the later scripts still ran and stored what they set, and the vault's unlock or the "different host" question could open for a request you had stopped.
- **A script reads a response's body as the server sent it.** `pm.response.text()`, `responseBody` and a `pm.sendRequest` answer gave JSON parsed and written out again: a number past 2^53 came back rounded, and spacing and escapes changed.
- **`pm.sendRequest` follows a redirect through the Local Bridge,** as it does from the page and in Postman. Before, the script got the 3xx.
- **A request's time is the attempt that answered.** Through the Local Bridge after a failed send from the page, the time you took to answer "Send through the Local Bridge?" or to unlock the vault was counted, in the response, in history, in `pm.response.responseTime` and in a response-time test.
- **A script that throws `null`, a number or a boolean says so.** `throw null` was reported as the 64 MB memory limit, and `throw 404` as "Script failed."
- **Through the Local Bridge, a request with no timeout waits up to 10 minutes.** Before, the bridge's own default cut it off after 30 s, and a timeout over 10 minutes made every bridged request fail with a 400 before anything was sent. Settings now says the bridge waits 10 minutes at most.
- **A very long request timeout is that long.** A timeout over about 24.8 days (2^31 − 1 ms) made every request time out at once, in the app and on the command line.
- **The Local Bridge answers a request body over 25 MB with "request body too large".** Before, it reset the connection, and the app reported the bridge as unreachable.
- **The Local Bridge sends every value of a header written twice in different cases** (`X-A` and `x-a`, from a script's `pm.sendRequest`). Before, only the last value went out; sent directly, both did.
- **`wayfarer-cli` reads an environments file with several environments**, such as the app's Export environments: name one with the new `--environment-name`. Before, such a file could not be used, and the error named `--environment`, which takes the file.
- **`wayfarer-cli` says that `--timeout` is at most 300000 ms**, Node's own limit on waiting for a response, and refuses a longer one. Before, the help said "no limit", and Node gave up after 5 minutes anyway.
- **`wayfarer-cli` exits 1 when a report cannot be written after the run**, with one line naming `--out`. Before, it printed a stack trace and exited 2, "nothing was run", although every request had been sent.
- **Storage keeps working after the browser drops its connection.** When the browser closed its connection to the database (Safari, after a tab long in the background, site data cleared while the app was open), every save after that failed until a reload, and nothing said so. The app now opens the database again.
- **An import that cannot store everything says so.** When a write failed part way (storage full), the report stayed open as if nothing had happened, and the collections already stored had no Undo. It now says how many were stored and offers the Undo of those.
- **An import's Undo is all or nothing.** It deleted the imported collections and put back the ones they replaced one step at a time, so a failure in between could leave neither; and an Undo that failed went away without a word. It is now one step, and an Undo that fails stays to be tried again.
- **The collections list no longer mixes up two collections when another tab writes at the same moment.** A re-read could put one collection's requests under the next one, or bring back a collection another tab had just deleted.
- **A cookie stored through the Local Bridge is no longer lost when another tab writes cookies at the same moment.**
- **Pasting a cURL command with `--json`** gives a POST with that body and the JSON type. Before, the JSON was read as the address and the body was lost. The values of `--url-query`, `--proxy-header`, `--socks5` and a few other options are no longer read as the address either.
- **A cURL command whose `-d` data is not form pairs** (`-d '{"a":1}'` with no type) is imported as the text it was. Before, it became form fields, and the app sent it encoded again.
- **Copy as cURL** adds `--globoff` when the address holds `[` `]` or `{` `}`: curl read `filter[name]=x` as a range and refused the command, or sent several requests for `{a,b}`. A header with an empty value is written `-H 'Name;'`: `Name: ` told curl to leave the header out.
- **Python code** joins the values of headers that share a name. Before, the dict kept only the last.
- **A HAR file** gives `send`, `wait`, `receive` and the time as 0 when they are not known, as HAR 1.2 requires. Before they were -1, which strict readers refuse.
- **An import of a YAML file whose alias contains itself, or of a file nested very deeply,** is refused with the import report's message. Before, the import stopped with an error.
- **Large collections**: the sidebar, a run, an export and an import read each folder's contents in one pass. A collection of thousands of folders, or an Insomnia export of tens of thousands of requests, took seconds.
- **Opening a saved request while a send or a WebSocket is under way opens it in a tab of its own.** Before, it replaced the busy tab, and the answer then showed, and was kept in history, under the request opened after it.
- **A pasted cURL command goes into the tab it was pasted in.** If another tab was opened while the command was being read, that tab's request was replaced instead.
- **Send anyway and Send through the Local Bridge add the request to History at once**, and Send anyway shows the response on a phone. Before, History showed the send only after the next one or a reload.
- **Get token uses the variables of the tab it was asked in**, also when another tab is opened while the vault is read.
- **A collection run sends TRACE or CONNECT through the Local Bridge when that request's route is the bridge.** Before, the run looked at the open tab's route and refused it.
- **Duplicate tab on the Environments tab or a settings tab goes to that tab**, and the tab menu no longer offers it there. Before, it made a second one.
- **A tab whose scripts wait for a review keeps its name when another browser tab writes.** Before, each write elsewhere read it back again as "This tab, as it was stored".
- **An editor that could not load says so.** In a tab left open across a new version, or offline, a Body or Scripts editor stayed on "Loading editor…" for good; it now says the editor could not load and to reload. A failed load is tried again by the next editor, and a tab that comes back into view looks for a new version, so "Update available" shows.
- **On a connection that is up but answers nothing**, the app's stored copy opens after 3 seconds instead of waiting until the browser gives up.
- **History could miss the request you had just sent** when another tab wrote at the same moment: a refresh asked for while one was reading was dropped.
- **A large response that the formatter could not finish in time** is shown as it came, and the stuck formatter is replaced. Before, the same work ran again on the page and froze it.
- **The collections tree shows the row the keys are on.** Arrowing through the tree drew nothing on the focused row, so you could not tell which request Enter, F2 or Delete would act on. The row now takes the hover fill (in forced colours, a dashed bar at its start).
- **A key a menu does not use reaches the browser.** With a menu open, F5, a zoom or Find did nothing: the menu prevented every key but Tab.
- **A file field is named for what it chooses.** Its button said only "Choose a file…", the same in every row of a form; the field is now a group named by its label ("File for avatar").
- **Two tests of one name are two rows.** A script that ran `pm.test` under one name more than once gave the results list duplicate keys, and the developer console a warning (NG0955).
- **The front page no longer fetches the other theme's recording posters.** Only the shown theme's four posters are fetched, and the other theme's once you switch to it; before, all eight were.
- **The site's stylesheets and fonts are kept by your browser.** A return visit asked the server again for each of them before drawing the page.
- **The site's menu on a phone closes on Escape and on a tap outside it.** It stayed open over the page until Menu was pressed again.
- **The site's header marks one link as where you are.** On the Trust center page both Docs and Trust said they were the current page, and on any doc Docs did.
- **The claims page says when it could not load the last CI run.** A failed request was reported as a site that had not been deployed from CI.

## [3.3.1] - 2026-11-09

An import's report and script review in the order of the tree, and a shorter comparison on a phone.

Your data carries over: 3.3.1 opens the same database as 3.3.0, under the same name and version.

### Fixed

- **An import's report and its script review list a collection's items in the order of its tree.** Each folder comes before what it holds, as the sidebar shows them. Before, both sorted by each item's place within its own folder alone, so every folder's first request came together ("Get customer" before "List orders") and the folders came before any request.

### Changed

- **On a phone, the landing's comparison is short.** Each question shows Wayfarer's answer, and the five others' fold under "What the others say", with their sources. Before, each question ran a screen and a half.

## [3.3.0] - 2026-11-09

A landing that shows the app, no focus rings, and the planning documents out of the repository.

Your data carries over: 3.3.0 opens the same database as 3.2.5, under the same name and version.

### Changed

- **No focus rings.** No control draws a ring when it has focus, from a click or the keyboard. A text field still shows where typing goes with its own edge, and a menu's or a tree's row its fill. The claim that the app can be used by keyboard alone no longer says every Tab stop shows a ring; the rest of it (the core flow by keyboard alone, a dialog opening on its field, focus going back on close) is unchanged.

- **The landing shows the app.** It opens with a picture of Wayfarer with a Postman collection imported and a request answered, four numbered marks on it, and the figures under it (no account, no server of ours, the tested claims, three browsers). The Postman move is three steps with a picture each, the day with the app is a gallery of recordings, the claims ledger is shown as its check prints, and the rest of the app is a grid with the app's icons. Before, the page had the most words per screen of the API clients we measured, and pictures filled 6% of it. The page's still of the app (`app.jpg`) is taken again with the collection.

- The planning and design-research documents (the plans, the design audits and reviews, the design records under `docs/design/`) are no longer in the repository, and the site's docs no longer list "Design records". The roadmap is now [`docs/roadmap.md`](docs/roadmap.md), from which the site's [/roadmap/](https://wayfarer.ashwinsathian.com/roadmap/) is made; before, the page was read from the internal plan and linked it. The rival benchmark the comparison pages cite moved to [`docs/benchmark.md`](docs/benchmark.md) (at `/docs/benchmark/`), with its recordings.

## [3.2.5] - 2026-11-09

The claim that the page runs no script but its own now says what production does, and is checked every 6 hours again; and dependency updates.

Your data carries over: 3.2.5 opens the same database as 3.2.4, under the same name and version.

### Changed

- `graphql-language-service` 6.0.1 (was 5.7.0): the GraphQL editor's completion and checks. A diagnostic's message is now always text.
- Dependencies: Angular 22.2.4 and its CDK and Aria 22.2.5, Tailwind 4.3.4, Vitest 5.1, ESLint 10.14, Next 16.4.5, Pagefind 1.6 and others (Dependabot #678), and the CodeQL actions 4.39.3 (#677).
- The claim that the page runs no script but its own says what holds on the hosted app today: no script but the app's runs, and the Content-Security-Policy blocks any other, also the bot-detection script the host injects. Before, it said the page loaded with no CSP violation at all, which has not been true since that script appeared; its check was skipped on production, so nothing checked the claim. The check that runs every 6 hours is now the claim's own (`only-own-scripts`), and the stricter one stays for when the zone stops injecting.

## [3.2.4] - 2026-11-09

A first request for someone who has never opened Wayfarer, and fixes found walking the app as
one: the Timings tab's Content phase, a phone told to start a terminal, and a link to the app
with no card. The command line 2.1.0 is on npm.

Your data carries over: 3.2.4 opens the same database as 3.2.3, under the same name and version.

### Added

- **Try an example, on the first screen.** Beside Paste a cURL command, it puts a public API's address (JSONPlaceholder, which answers any origin) in the tab, ready to send. It sends nothing itself. Before, a first visit had to bring an address of its own, and one that refused other origins ended in a CORS error.

### Added (command line)

- **`wayfarer-cli` 2.1.0 on npm.** The command line's changes since 2.0.2 reach `npx wayfarer-cli`: `--reporter html` writes `wayfarer-run.html`, the run as the app's run view shows it; the summary says what the app's run view says ("The run is complete.", an error many requests share written once); and the engine is the app's of 3.2, scripts and variables included. Before, the README documented `--reporter html` while npm had 2.0.2, which refused it.

### Fixed

- **Timings no longer shows a "Content" phase that is the time since the page loaded.** For a response from another origin without `Timing-Allow-Origin` (most public APIs), the browser withholds every phase time as 0, and the Content phase was read as the response's end minus 0: 1.9 s for a 750 ms request on a fresh page, 593 s ten minutes later. Such a response now shows no phase, as the claim on withheld timings says, and that claim's test checks Content as well.
- **A link to the app makes a card in a chat or a feed.** `/app/` had a title and nothing else, so a link to it showed bare; it now carries the landing's title, description and picture. Chromium no longer warns that `apple-mobile-web-app-capable` is deprecated.
- **On a phone, a request that got no response no longer asks you to start the Local Bridge in a terminal.** It says the bridge runs on a computer and that an API which allows requests from any page still answers from the phone. Before, it showed `npx wayfarer-bridge`, a Copy button and a pairing code, none of which a phone can use.

### Changed

- The README opens with the logo, a picture of the app and a short "Why Wayfarer"; the 94 tested claims and the design records fold under it. Before, the first screen was the claims list, with no picture.
- The command line's docs list its HTML report (`--reporter html`) beside JSON and JUnit.
- The Local Bridge's docs no longer name bridge 2.x versions; the bridge is 3.x.
- `SECURITY.md` says which versions get fixes: the latest release of each.
- `wayfarer-cli` and `wayfarer-bridge` carry npm keywords and ship the licence file.

## [3.2.3] - 2026-11-07

Four more claims in the ledger, for WebSocket, event streams, GraphQL's
schema and request tabs, and the trust center and the threat model as
production is today. The app itself is unchanged.

Your data carries over: 3.2.3 opens the same database as 3.2.2, under the
same name and version.

### Added

- Four more claims in the ledger, each held by a test in three browsers: a WebSocket logs each
  message in order with its direction and size (C-091); an event stream is shown event by event,
  and Reconnect goes on from the last id (C-092); a GraphQL body fetches the server's schema and
  marks a field it does not have (C-093); request tabs keep their own request and response, and
  come back after a reload with their unsaved edits (C-094).

### Fixed

- The trust center said the Local Bridge is not on npm (it is: `npx wayfarer-bridge`), that the
  host injects a Web Analytics beacon (gone), and nothing of the AI provider a user adds, which
  then receives the prompts sent to it. It now says each as it is, and that the host still adds a
  bot-detection script, which the page's policy blocks, and error-reporting headers.
- The threat model said a monitor checks production every 6 hours for a script the app did not
  ship; that test is skipped until the host stops injecting its script, and the model now says so.
  It gains the boundary it lacked, the page and a model provider.

## [3.2.2] - 2026-11-07

The website, read against the app it sells and made to match it: sharing
by encrypted link is said where a visitor looks, the landing follows a
day with the app, its recordings are today's, and the claims page shows
the test run behind the deployed commit. The app itself is unchanged.

Your data carries over: 3.2.2 opens the same database as 3.2.1, under the
same name and version.

### Added

- The site audit of November 2026 (`/docs/design/site-audit-2026-11/`): the website read against
  the app as it is in 3.2.1, page by page. It lists what the app does with the claim that backs
  each part, and every place the site said something false, old or vague, such as sharing by link
  still called "not yet" after it shipped in 3.1.0. The fixes are below.

### Changed

- The landing page is rebuilt around the app as it is. The opening line says you can send a
  collection to a teammate as an encrypted link. The recordings move out of their band at the foot
  into "A day with Wayfarer": a first request, where it went, a key in the vault, a request the
  browser stops, a collection shared by link, and the same run in CI. A section quotes rows of
  the claims ledger with the tests that hold them, and "Also in the app" lists auth, import,
  export, bodies, AI and offline use, each with its page.
- The header links Sharing and Trust; the footer links Sharing.
- The landing's recordings are taken again from today's app: two of the three showed an older
  composer and an older run report. A fourth shows a collection shared by link, and a teammate
  opening it, typing its code and reading the report before anything is stored.
- Each recording now shows its picture of the app with a Play button, in place of the browser's
  control bar and loading circle drawn over it. Without script the browser's controls stay.

### Fixed

- No page of the site had a way past its header for a keyboard: nine stops came before the
  content. Every page now starts with Skip to content.
- The docs search listed design notes (audits, plans, flows not built) among the docs: a search
  for "share" found the design of a flow that does not exist yet beside the Sharing page. It now
  searches the docs and the design records the comparison pages cite.
- The Import and Export docs did not mention Import › Link… or Share…, and Browser limits did not
  say how to start the Local Bridge. Three doc titles are in sentence case, as the rest are. The
  docs search's Clear button is no longer under 12 px.
- The claims page showed no test results on the live site ("This copy of the site was not
  deployed from a CI run"), since every release since 3.0.0 was deployed by hand and a deploy by
  hand left out the file that names the run. The manual deploy now writes it, so each claim's row
  links the browser-test run that passed on the deployed commit. The claims-ledger post says how
  those tests run today: in three engines, on `main`, before a release is deployed.
- The website said in eight places that a team could share a collection only as a file and that
  sharing without a server was still to come. Sharing by encrypted link shipped in 3.1.0: the
  landing's questions and table, the comparison pages, Moving from Postman and `llms.txt` now say
  what it does, and that a workspace kept in step (through Git) is what comes next.
- The roadmap listed "a whole workspace" as shared and done; only collections are shared. It now
  shows what shipped since 3.0 in a list of its own, with Git as Next.
- The landing's table said Wayfarer names the cause of a DNS failure or a 401 before you send. It
  names what the browser will do before you send, and the real error after.
- The landing cited Postman's one-user Free plan from a rival's blog; it now cites Postman's own
  page, read again on 7 November 2026.

## [3.2.1] - 2026-11-07

Sharing gets its page in the docs, with seven claims that each have a
test, and Duplicate of a collection gives each copy one ID.

Your data carries over: 3.2.1 opens the same database as 3.2.0, under the
same name and version.

### Added

- [Sharing](docs/sharing.md), a new page of the docs: sharing a collection as a file or a link, the code, the
  12 kB limit and why, and what opening a link does. Seven new claims back it, each with its test: a link reaches no
  server (C-084), opening one takes its fragment off the address bar (C-085), nothing is stored before Import
  (C-086), no vault secret is in a shared file or link (C-087), typed credentials are `***` unless included (C-088),
  the dialog names where a collection goes before it goes (C-089), and the import report names every host (C-090).

### Fixed

- Duplicate of a collection now gives each copy one ID, as Duplicate of a folder or a request always did. Before, the
  copied collection, its folders and its requests each kept a second ID beside the one they are stored under, which
  an export carried into the file; since 3.2.0 an import makes the two one. Copies made before stay as they are and
  work as before: everything reads the ID they are stored under.

## [3.2.0] - 2026-11-06

Shared collections, finished: a link that came as text opens from the
Import menu, and the import report says what a collection needs of you
before you store it.

- **Import › Link…** (and the palette's Open a shared link…) opens a link
  pasted from a document or a message, without leaving the page.
- **The report names what is missing**: the vault secrets a collection
  refers to that you do not have, the credentials its sender left as
  `***`, its scripts, and when you already have the collection, what the
  file would change.
- **Fixes from a security review of sharing**: the report names a
  socket's host and each item by the ID Import writes, a link longer
  than any Wayfarer makes is refused at once, an import keeps to what its
  report showed, and a link opens offline.

Your data carries over: 3.2.0 opens the same database as 3.1.0, under the
same name and version.

### Added

- **Import › Link…** in the sidebar, and **Open a shared link…** in the
  palette: paste a shared link that came as text (in a document, say)
  and it opens as a clicked one does, with its code and the import
  report. A whole address from any site or the `#share=…` part alone
  both work; the page goes nowhere and nothing is fetched. Before, a
  link that was not clicked had to be pasted into the address bar.
- **The import report says what a collection needs of you**, for a file
  and for a shared link: the vault secrets it refers to that your vault
  does not have ("Needs 1 secret you do not have: token. A request that
  uses it is not sent until you give the variable a value."), a secret of
  the same name in your vault, which the collection does not use, the
  secrets it uses that are yours, how many credentials the sender's share
  left as `***`, and how many scripts came with it, all before the hosts
  its requests go to. Before, the report showed only the hosts, and a
  collection whose sends would be refused for a missing secret or carry
  `***` said nothing of it until you sent. Only your secrets' ids and
  names are read, never a value.
- **The import report says when you already have the collection.** A file whose collection is one this browser
  holds now opens its report with "You have this collection: Shop API. Review what this file changes.", counts
  what it would change ("1 item changes, 1 is new and 9 are the same", or "Nothing in this file differs from
  yours."), and lists the items that change before the rest. Before, the report read as for a new collection,
  and a changed request was somewhere in the list among the unchanged ones. Import still replaces the
  collection, and Import as duplicate still keeps yours.

### Fixed

- An import's Cancel is unavailable while it stores, and what it stores and says is what its report showed. Before,
  Cancel during the store could drop the environments you had confirmed and say "Imported ." with no name; a link
  opened meanwhile had its report closed by the first import; and a link cancelled while it opened came back.
- The import report now names each item by the ID it is stored under. A collection file or a shared link could give
  an item a second ID beside that one: the report then said "New" for a collection that Import replaced, with all its
  folders and requests, and hid that a request or folder moved here from another collection. The second ID is now
  made the same as the stored one, so what the report says is what Import does. A copy imported with "Import as
  duplicate" from such a file also keeps its requests in their folders; before, they could be left pointing at the
  original's folders.
- After Import of a shared link, focus moves to the new collection's row in the sidebar (opening the drawer on a
  phone), and the status line says "Added {collection}."; before, focus went back to the page and the line said
  "Imported the shared link.", which did not name what was added.
- A shared link opened with no network (the app installed, or visited once) now opens. Before, the report said "The
  file was not imported: reading it stopped with an error." unless something had been imported online before: the
  service worker kept the importer only once it had been used. It is now kept with the app's other files.
- The import report's "Its requests go to:" now names the host of a WebSocket address written without its "//"
  (`ws:host`, `wss:/host`, `ws:\host`), which Connect opens as `ws://host`. Before, it listed "ws", "wss" or the
  address as written instead of the host.
- **A shared link longer than any Wayfarer makes is refused at once.** Wayfarer never makes a link
  over 12 kB, but opening one read a fragment of up to 10 MB: about 270 ms to decode it, and with
  the code in it, a decrypt of 7.5 MB before it was refused. A fragment past 12 kB now gets
  "This link does not hold a Wayfarer collection." before anything is decoded.
- On a phone, the link and the code in Share… were cut off at the field's edge; they now end in an ellipsis where they
  do not fit, and Copy still copies them whole. Share… and "Open a shared collection" are now checked at every window
  width from 320 px for anything wider than the window.

## [3.1.0] - 2026-11-06

Share a collection with a teammate: as a file, or as a link that carries
it encrypted.

- **Share…** on a collection's menu and in the palette. The dialog says
  what goes and where before anything leaves; credentials stay `***`
  unless you include them, and a vault secret is never written.
- **A link holds the collection after its `#`**, which a browser never
  sends to a server, encrypted under a code that is shown apart, to be
  sent another way.
- **Opening a link** asks for its code and shows the import report,
  which now names every host the collection sends to. Nothing is stored
  before Import.

Your data carries over: 3.1.0 opens the same database as 3.0.1, under the
same name and version. A file or a link is a copy; sharing stores nothing.

### Added

- **Share…** on a collection's menu and in the palette (T1.2): send a copy of the collection as a file
  (`shop-api.wayfarer.json`) or as a link. The dialog says what goes (requests, folders, variables, scripts, protected
  variables shared by name) and where, before anything leaves: the file's name, or the link's length. A credential
  typed into auth is written as *** unless Include credentials is ticked; a vault secret is never written.
- **Share as a link** (T1.1, T1.2): the collection's file, compressed and encrypted with AES-GCM-256 under a key of
  its own, written after the `#` of the app's address, which a browser never sends to a server. The key is a code
  shown apart from the link, to be sent another way; "Put the code in the link" is off. A link longer than 12 kB,
  which chat apps cut, is offered as a file instead.
- **Open a shared link** (T1.3). Opening a link takes its `#…` part off the address bar before anything else runs,
  asks for the code when the link does not carry it ("This code does not open the link…" when it is wrong), and shows
  the import report. Nothing is stored before Import, scripts arrive held until reviewed, and Cancel stores nothing;
  the link can be opened again. A link that is changed, cut short or holds anything but a Wayfarer collection is
  refused with its reason. A link pasted into the open app's address bar is taken the same way.
- The import report of any collection names the hosts it sends to ("Its requests go to:"): each request's address
  and each OAuth 2.0 sign-in and token address, with the variables the collection gives a value filled in, so you know
  where a collection sends before you send from it.

## [3.0.1] - 2026-11-06

The fixes that followed 3.0's design review: every finding left open at the
release is fixed.

- **The request says what it holds.** Its tabs show how many rows will be
  sent ("Headers 2") and mark what is set; held scripts say so on their tab.
- **Fewer steps.** The first save is one press; a pasted cURL command
  imports with one button; Add a test opens the request's Scripts; Back up
  sits beside Reset all data.
- **A failed send leads with what went wrong**, and draws no empty tabs.
- **Text areas grow with their text** and draw no resize grip.
- **Ready for later versions:** a tab whose database a later version of
  Wayfarer has opened says so and asks for a reload, instead of saying the
  data was reset.

Your data carries over: 3.0.1 opens the same database as 3.0.0, under the
same name and version.

### Changed

- Text areas (bulk headers, a pasted cURL command, a WebSocket message, an AI draft's description) grow with their
  text, up to 16 lines, then scroll. Before, they kept their first height, and Chromium and Firefox drew their own
  resize grip in the corner, the one part of a field that still looked like the browser's.
- A tab of Wayfarer whose database a later version of the app has opened in another tab now says "Wayfarer was
  updated in another tab" and asks for a reload. Before, it said the data had been reset, and a tab that found the
  database at a later version at its start said the browser refused storage, then kept what you did in memory only.
  No version of Wayfarer has changed the database yet: this is in place before the first that will.
- The website no longer prints claim IDs ("C-001") beside its sentences. The landing, the comparison pages, the
  roadmap, "What changed in 3.0" and the blog read as plain text; before, nearly every sentence ended in a row of small
  boxed codes, and the landing had a table of five ledger rows. Each sentence is still held to its row of the claims
  ledger by the site's tests, and a build that names a claim the ledger has not got still fails. The ledger itself,
  with each claim's test and the CI run the site passed, is one link in the footer: "How we test what we say".
- **The request's tabs say what they hold.** Params and Headers show how
  many rows will be sent ("Headers 2"). Body, Auth, Scripts and Network
  show a dot when they are not at their default. A screen reader hears the
  dot as words ("Body (set)"). Scripts that have not been reviewed show
  the warning glyph ("Scripts (not reviewed)"). The phone's sections show
  the same marks. Before, the tabs were bare words, and a request with a
  header, a body and a script looked the same as an empty one. (U-170)

- A cURL command pasted into the Import dialog is read by its Import button, which opens the same report a file
  opens; the report's Import stores it. Before, the box had a button of its own, "Read the command", and Import
  stayed grey until it was pressed. Nothing is stored before the report's Import, as before. (U-201)
- The first save of a request is one press. Save to collection opens with the request named as its tab names it,
  selected, so Save keeps it and a key replaces it; before, the name was empty and Save stayed grey until something
  was typed. With no collection yet, the dialog names one ("My collection", which you can change) and Save makes it
  and saves the request into it; before, it said to make a collection in the sidebar and offered a disabled Save.
  (U-163, U-177)
- Six development and site tools updated to their latest minor or patch
  release: Stryker 10.1.1, knip 6.43.0, PostCSS 8.5.32, typescript-eslint
  8.72.1, Wrangler 4.154.0 and marked 18.1.2 (the site's Markdown). Nothing
  the app does changes; `npm audit` still reports 0 vulnerabilities, and
  the mutation score is 90.17.


- **The response's Tests tab takes you to the request's scripts.** "This request
  has no tests" ends in Add a test, and the line that says a request's
  scripts did not run ends in Open Scripts. Each opens the request's Scripts
  tab with focus on it, on a phone too. Before, each line only said "the
  Scripts tab", and you had to find it. (U-202)



### Fixed

- The Environments list's header names its controls: New beside the title, then Globals, Import and Export. Before,
  they were four icons with tooltips. The global variables, which a Postman user looks for by name, were a pair of
  braces, and Import and Export were an up arrow and a down arrow that could be read either way (U-184).
- The app links to its documentation. Settings › About starts with Documentation, the command palette has a
  Documentation command, and three places link to the doc that explains them: held scripts ("How scripts are
  trusted"), the variable chips ("Where a value comes from") and an import's warnings ("What the warnings mean").
  Each opens the site's page in a new tab. Before, no screen of the app linked to the docs, so someone stuck on a held
  script, a variable's scope or an import note had nowhere in the app to read more (U-166).


- **A form body's first row is not sent until it has a name.** Choosing
  Form (URL-encoded) or Multipart, or adding a field or a part, gave a row
  that was already checked while empty; Params and Headers stopped doing
  that in 3.0. The row is now unchecked, and typing its name checks it, as
  theirs do. (U-200)
- **The Scripts tab's headings are only words.** "Pre-request script" had a play
  triangle beside it, which read as a Run button or a closed section, and
  "Post-response script" and "Tests" had icons of their own; all three are
  gone. (U-189)



- **A request that got no response says why once.** The pane explained
  the failure under the status line and again in the Body tab, and kept
  Body, Headers, Timings and Tests open for a response that never came.
  The exchange record opened with "No vault secret was filled." and
  "Nothing was masked." ahead of what the browser reported. Now the
  explanation is drawn once, the record leads with what was reported and
  the one thing to do, and it names vault secrets or masks only when the
  send had some. No response tabs are drawn, except Tests when a test
  ran (U-175).
- The keys of the collections tree and the request tabs are written down. The tree's menu shows F2 beside Rename and
  Delete beside Delete, a tab's menu shows F2 beside Rename and Delete beside Close tab, and Settings › Shortcuts
  lists F2 (rename), Alt with ↑ or ↓ (⌥ on a Mac; move an item among its siblings) and Shift+F10 (⇧F10 on a Mac;
  open the item's menu). Before, all of these worked but none was shown anywhere (U-178).
- **OAuth's redirect URI can be copied.** In Auth › OAuth 2.0, the address
  to register with the identity provider is now a read-only field with a
  Copy button, which says when it has copied. It used to be plain text with
  no Copy, and it could break anywhere, even inside "http" on a phone. (U-176)
- **Code and values show the characters they hold.** Text in the
  monospace face drew JetBrains Mono's ligatures, so the script review
  showed `=>` as an arrow and joined `!=`, `>=` and `===` into single
  glyphs, in the one dialog meant to show exactly what will run.
  Ligatures are now off wherever the monospace face is used, in the app
  and on the website (U-180).
- **An HTML response's preview fills its pane.** The preview was 300 px
  tall however much room the pane had, so a tall window showed a small
  white box with empty pane under it. It now takes the pane's height, as
  a JSON body does, and keeps 300 px where the pane is shorter or the
  page scrolls on a phone (U-174).
- Marking a variable secret with no vault on a phone brings the whole passphrase form into the window: both fields,
  Cancel and Create vault. Before, at 390 px the page scrolled only as far as the passphrase field's edge, and the
  confirmation field and the buttons stayed under the bottom of the window, so the page looked as if nothing had
  happened (U-183).
- Settings › Danger zone has a Back up button beside Reset all data. It makes the workspace backup that Data and
  storage makes, with the history included, since the reset deletes the history too. Before, the row said "back up
  first" and the backup was in another section, so following the advice meant Cancel, a change of section and a way
  back (U-185).
- A collection run's report says, beside its download buttons, that it is kept only until its tab closes or the
  page reloads. Before, a reload took the report away and nothing had said that downloading it was the only way to
  keep it (U-162).
- A run's report states its counts once. Before, the sentence "4 results in 1 iteration; 1 failed; 4 of 5 tests
  passed." sat over a summary with the same counts; the sentence is now heard by a screen reader as the run ends and
  no longer drawn (U-191).
- **The editors end at their last line.** The body, response and script
  editors drew an empty overview ruler down their right edge, and the body
  and response editors scrolled a page past the last line, so a six-line
  response showed a scrollbar as tall as the pane. Neither is drawn now
  (U-186).
- **The Headers tab no longer warns of hidden headers when none were
  hidden.** A response from another origin that sends
  `Access-Control-Expose-Headers: *` lets the page read every header, but
  the tab still opened with a paragraph saying the server may have sent
  more. It now shows that paragraph only when the browser may have kept
  headers back (U-173).


## [3.0.0] - 2026-11-05

The redesign. Every screen of the app was rebuilt from the findings of a
design audit, and the app can now call an AI model of your choosing,
which is off until you add one.

- **Each send says what it did.** The status line under a response ends
  with where the request went ("Direct to api.example.com"), and opens a
  record of it: from this page or through the Local Bridge, the host,
  each vault secret filled in (by name, never its value) and what history
  kept.
- **AI with your own provider.** It explains a failed response, drafts a
  request from a description and writes tests from a response. Nothing
  goes to a model until you add a provider in Settings › AI, and each
  call shows its exact bytes and waits for Send to model (C-069, C-071).
- **Faster to work in.** Environments open in a tab beside your requests;
  a delete in the sidebar can be undone for 10 seconds; ⌘K (Ctrl+K)
  finds requests, collections, environments and past requests as well as
  commands; the response stays on screen while the next request is sent.
- **Easier to read.** Text follows the browser's text size, nothing is
  drawn under 12 px, and the text face tells I, l and 1 apart. Green and
  red mean a status and nothing else.
- **A new mark and icons, and a site to match.** The website takes the
  app's colours and type, shows the app at work in three recordings, and
  compares Wayfarer with six other API clients on eight everyday tasks.
  "What changed in 3.0" on the site sets each screen of 2.x beside 3.0.

Your data carries over: 3.0 opens the same database 2.6 wrote, under the
same name and version.

Checked for this release: VoiceOver with Safari on a send, an unlock and
a banner. Not checked: NVDA on Windows, and the installed app on macOS,
Windows and iOS.

### Added

- **Wayfarer vs Scalar.** A comparison page for Scalar's API Client, the
  one other client with a version in the browser, at `/compare/scalar/`:
  read from Scalar's own pages on 2026-11-05, with its steps for the eight
  benchmark tasks (in `docs/design/benchmark.md` and its rival appendix),
  the table at a glance, where Scalar is ahead (a desktop app, team
  workspaces, OpenAPI files on disk), and that its browser version sends
  through Scalar's proxy by default. The index compares seven clients.

- **What changed in 3.0, screen by screen.** A new page on the site,
  `/what-changed-in-3-0/`, puts twelve screens of 2.x beside the same
  screens in 3.0, and lists every finding of the design audit that blocked
  a task or misled someone (severity 1 or 2, 62 of them) with what it was
  and what the app does now. A blog post, "The 3.0 redesign, screen by
  screen", tells the short version. The landing, the changelog and the docs
  index link the page. `scripts/whats-new.test.mjs` reads each finding's
  severity and last status line in `docs/design/audit.md` and fails when one
  of severity 1 or 2 is missing from the page, still open, or accepted
  without a reason; `node scripts/whats-new-images.mjs` makes the pictures
  from `docs/design/baseline/` (25 JPEGs, 1.1 MB in all, each loaded only
  when it scrolls into view).
- **A getting-started page.** `docs/getting-started.md` walks through a
  first request, saving it in a collection, moving its address into an
  environment and keeping a key in the vault, with the claim behind each
  promise. The README links it, and the site's docs index opens with it
  under Start. Before, a new reader had to piece the first steps together
  from the reference pages.

- **The docs name only controls the app has.** A test in
  `npm run test:scripts` reads every control a user doc names (bold inside
  a sentence, a short quoted label, a Settings path, "the X tab") and fails
  on one that no template, no string of the app and no e2e spec holds. It
  found six names the redesign had retired: "Export for Postman…" (now
  Export…, then Postman v2.1), "Export with credentials" (now Include
  credentials, in the Export dialog), "No auth" (None), "Must be JSON"
  (Check it is JSON before sending), "Workspace backup" (Settings › Data
  and storage, Back up) and a Tests tab line the app no longer writes. The
  docs now use the app's names.

- **History names the saved request an entry came from.** A row used to
  show only the method, the address and the status, so finding "the pets
  request from last week" meant remembering its URL. A send from a saved
  request now keeps that request's name and where it lived, and History
  shows them above the address ("List pets", then "Pet store / Pets").
  The search finds an entry by those names too. They are kept as they
  were when you sent, so renaming or moving the request later leaves the
  entry as it was.

- **Wayfarer's brand files are in one place.** `packages/tokens/brand/`
  holds the mark, the wordmark, the favicon, the installed app's icons and
  a social image, written from the design tokens, so they cannot drift
  from the app's colours. The mark keeps its glyph and loses its
  blue-to-violet gradient for the ink Send is drawn in. The app and the
  site take the new files in the changes that follow.

- **AI has a page of its own, and its promises are tested claims.**
  `docs/ai.md` says how to set up a provider, what each call sends and
  when, what a proposal can change, and what History keeps. Its fifteen
  promises are claims in the ledger, each with tests in
  Chromium, Firefox and WebKit. Among them: a prompt holds no vault
  secret or credential even when the response quoted them, accepted
  tests lift no hold on a request's scripts, and nothing calls a model
  but Send to model.

- **History lists model calls, and exports them.** Each call to a model
  is listed with the requests, as "Model" and its action, host and model,
  and History gains a Show filter (All, Requests, Model calls) once one is
  there. A model call opens in place into its exchange record, with what
  was sent and the answer as kept; it never loads into a tab, where Send
  would use its key, and the palette no longer offers it. A HAR export
  names each one in its comment and holds the key as ***. With response
  bodies off in history, a call whose prompt quoted a response body keeps
  neither, and its record says so. Before, a model call was kept but not
  listed until the next send.

- **The model can explain a failed response.** With a provider set up and
  the action on, the exchange record of a response whose status is 400 or
  more has Explain this response…. The call is previewed first, the
  response body going only when ticked for that call; the answer is shown
  as the model wrote it, as text, with nothing to accept. The palette
  gains Explain the response… and Write tests from the response…, each
  where its control is.

- **The model can draft a request from a description.** With a provider
  set up and the action on, the empty response offers Describe a
  request…, and the palette has Draft a request from a description…. The
  dialog takes the description and, ticked by default, the names (never
  the values) of the variables in use; the call is previewed before it is
  sent, `{{name}}` going as written. The answer is checked as an imported
  request is, refused if it names a vault secret or puts a line break in
  a header, and shown field by field. Accept fills the tab when nothing is
  typed in it, otherwise a new tab, and sends nothing; Undo under the
  address puts it back.

- **The model can write tests from a response.** With a provider set up
  and the action on, the response's Tests tab has Write tests from this
  response…. The call is previewed first, the response body going only
  when ticked for that call; the answer is a proposal shown as lines added
  to the post-response script, and nothing changes until Accept. Undo puts
  the script back. An accepted script runs only where the request's
  scripts may run, as one typed there would.

- **A model call is shown before it is sent, and kept like a send.**
  Settings › AI's Test the provider… opens the preview every model call
  will have: where it goes, by which route, with the key as ***, and the
  body exactly as it will be sent. Nothing leaves until Send to model.
  Afterwards the preview becomes the call's exchange record, and the call
  is a History entry of its own, with the key masked wherever it is kept.
  The provider's answer, or its refusal in its own words, is shown in
  Settings.

- **Settings › AI: a provider can be added, and AI is still off until
  one is.** The pane says nothing is sent to a model until a provider is
  added, and offers to add one: an OpenAI-compatible endpoint (OpenAI,
  Ollama, LM Studio) or Anthropic's API, its address, its model, a route
  and which actions may be offered. The key is kept only in the vault, and
  removing the provider deletes it. The actions themselves come next:
  nothing calls a model yet.

- **The engine of the AI flows, not yet reachable.** `@wayfarer/core`
  can now write a model call (OpenAI's chat completions or Anthropic's
  Messages API) from what history keeps of an exchange, so a secret is
  *** in it, read a model's answer, and turn it into a proposed script or
  request, refusing one that names a vault secret. Nothing in the app
  calls it yet: AI stays off, and no request goes to a model.

- **The design docs say what a design session built.** The plan
  lists the nine changes to the runner, its reports and the CLI, and the
  baseline gives tasks 2 and 7 measured again.

- **The CLI's HTML report is checked as the app's views are.** An e2e
  opens a report in Chromium, Firefox and WebKit, light and dark, at 320,
  390, 820 and 1,440 px: no WCAG 2.2 AA violation, and nothing wider than
  the window.

- **The CLI writes an HTML report.** `--reporter html` writes
  `wayfarer-run.html`: the run as the app's run view shows it, in its
  words and colours, light or dark as the system is. It holds no script
  and loads nothing.

- **The CLI says what the app's run view says.** Its summary starts with
  how the run ended ("The run is complete."), an error many requests
  share is written once and then "Same error as before.", and the summary
  ends with it and how many requests it stopped. The app and the CLI take
  these sentences from one place.

- **A run's row opens its request.** Each row has Open, which puts the
  request in a tab of its own; the run keeps its results. Before, the
  request had to be found in the tree.

- **A run offers the review its scripts wait for, and the bridge its
  errors need.** A run of a collection whose scripts had not been
  reviewed said to open a request and find Review scripts; it now has
  Review scripts… in place, and says to run again once they are trusted.
  When many requests fail with no response, the run offers Set up the
  Local Bridge…, which opens its settings.

- **A run's results come first.** Once a run starts, its setup folds to
  one line ("2 iterations, no delay") with Change, so the counts and
  results are at the top. Run and Cancel run are one button, so a double
  click no longer starts a run and stops it, and Cancel run is no longer
  a red button.

- **The design docs say what a design session built.** The plan
  lists the seven changes to settings, the Local Bridge, import and the
  installed app, and the baseline gives tasks 2, 5a and 5b measured again.

- **Settings has no boxes inside it.** Each section's rows sit between
  thin lines on the dialog itself, where they were drawn as cards inside
  the dialog.

- **Settings opens on more than one row.** General now holds the theme
  and how a request is sent (the timeout, and whether a request with an
  unset variable is held back); the Requests section, which held those
  two, is gone. Diagnostics says its self-test asks the app's own server
  for a file (it said "Nothing leaves this machine"), the empty cookie jar
  and the empty diagnostics say what goes there, and the Local Bridge's
  field is its "Bridge address".

- **The import review says which variables nothing in the file sets.**
  A collection whose requests use `{{base}}` with no value anywhere in
  the file now says so before you import, with how many requests use it:
  before, the first send failed. The review lists each item on one line
  with its name exactly as it will be stored (it showed "Status And Body"
  for "Status and body"), and its counts agree with their nouns.

- **The installed app's window matches the app.** Its title bar takes
  the colour of the theme you chose, not black or a grey of the system's;
  the manifest names and describes the app; on a phone with a notch the
  app keeps out of it and the home indicator; the page says it is in
  British English; and Settings › About says "Trust centre".

- **The design docs say what a design session built.** The plan
  lists the eight changes to environments, variables and the vault, the
  audit's notes close their findings, and the baseline gives tasks 3 and 4
  measured again: each takes two inputs fewer and about half the time.

- **The toolbar's Environments button says Environments.** It was a
  server's icon alone, named only by its tooltip.

- **A variable with no value can be added to the collection.** For a
  saved request, the chip of a variable nothing sets asks where it goes:
  the environment, or the request's collection, whose settings open at
  Variables with a row of that name. Before, it could only go into the
  environment.

- **A send that needs the vault says why it asks for the passphrase.**
  The unlock dialog names the request and its secrets ("Sending "Get pet"
  needs token from the vault."); it said only "unlock encrypted secrets".

- **An environment's variable can be switched off.** Each row of the
  environment editor has a box: a variable switched off keeps its value
  and is not used. Before, a variable was either there or deleted.
  The columns are headed Name and Value.

- **A variable's chip opens where its value is set.** In the preview
  before Send, a chip of a collection's or a folder's variable opens its
  settings at Variables, a global's opens the global variables, a secret's
  opens the vault's secrets, and a variable with no value, with no
  environment in use, starts a new environment with it as the first row.
  Only an environment's chip and a missing one did anything before.

- **Creating a vault says a forgotten passphrase cannot be recovered.**
  The vault's passphrase fields have labels that stay while you type; they
  had only placeholders, gone at the first key. A wrong passphrase reads
  "That is not the vault's passphrase.", a file that is not JSON says so
  plainly, the export's choice is named "Secret variables", and an empty
  Secrets list says what is kept there.

- **A deleted environment can be put back.** Deleting an environment
  goes at once and says so, with Undo for ten seconds; the browser's own
  "are you sure" box asked before. A new environment is named in the list
  itself and made with Enter, where a dialog with a Create button opened
  before. The environment in use is said once, the rows keep their room
  when the editor is narrow, each field is named for its variable to a
  screen reader, and the vault's passphrase fields have labels and say a
  forgotten passphrase cannot be recovered.

- **The environments open in a tab, beside your requests.** The
  Environments button, the palette and a variable's chip open an
  Environments tab: the list and the selected environment's variables,
  each field written as you leave it. It was a large dialog over the
  page, which hid the request you were working on and opened further
  dialogs on top of itself; now a request tab is one click away and the
  tab closes like any other.

- **The design docs say what two design sessions built.** The plan
  lists their pull requests, the team and AI flows designed, and
  what is left (the screen-reader checks are the maintainer's); the
  benchmark has tasks 2 and 8 measured again.

- **On a narrower window the sidebar can stay beside the page, and a
  phone's toolbar is shorter.** From 1,024 to 1,200 px the sidebar was a
  drawer over the page, closed until asked for, so a saved request could
  not be seen beside the open one. Its header now has Keep beside the
  page: it stays, 280 px wide, and the choice is kept; Show as a drawer
  goes back. On a phone, Environments and Request history are named rows
  of the navigation drawer, beside Search, and the toolbar keeps the
  sidebar, the environment, the vault's lock and Settings.

- **A delete in the sidebar can be undone.** Deleting a collection, a
  folder or a request no longer asks "Delete item? This action cannot be
  undone. Continue?", which named nothing: it goes at once, a line under
  the page says what went ("Deleted Pets. The 3 requests in it went with
  it."), and Undo, or ⌘Z / Ctrl+Z outside a field, puts it back as it
  was, with its files and its scripts' approval, for ten seconds (longer
  while the pointer or focus is on the line). The questions the app still
  asks, for Clear history, Reset all data and deleting a vault secret,
  name what goes and their button says the act, where it said
  "Proceed"; they no longer show a warning glyph over centred text.

- **A collection has one Export…, and its credentials are masked unless
  you say otherwise.** Its menu had Export, Export with credentials and
  Export for Postman… side by side, and Export with credentials wrote
  every token and password of the collection into a file at one click.
  Export… opens a dialog with the format (Wayfarer's own, or Postman
  v2.1, which lists first what Postman's format has no place for) and an
  Include credentials box that starts unticked each time. In the
  composer's copy menu, Copy as cURL with credentials now sits after a
  line at the menu's end, apart from the masked copies. The tree's menu
  and the create dialogs are in sentence case ("New folder", "New
  request"), and a new request is never called a "New Item".

- **History shows the whole address, and clearing it is no longer one
  slip from closing it.** Each entry is a row with its method and address
  across the drawer's width, and its status, time and age under it; the
  address was cut at about 20 characters. The boxes for choosing entries
  to export as HAR appear only after Select…, and Done hides them. Clear
  history… is a button in words above the list, away from the drawer's
  Close, and asks "Clear history? Every entry is deleted; collections are
  not touched." where it asked "Are you sure?". Each row's Delete is grey
  until its row is under the pointer or has focus, and asks which entry it
  will delete. The same act has one name throughout: Delete from history.

- **⌘K finds what you work with, not only commands.** The palette now
  opens from a search field in the toolbar or ⌘K (Ctrl+K) anywhere, and
  finds saved requests by name, method or address, collections and
  folders, environments (Enter makes one the one in use) and past
  requests from History, newest first, in groups, as well as every
  command. Each command shows its shortcut as keys at its right. It has no
  title or close button and opens over the page; before, it was a titled
  dialog of command buttons drawn by the sidebar, so on a narrow window it
  answered only with the sidebar open. The sidebar's header now has two
  named menus, New (Collection, and a request or a folder where the
  selected row is, at every width) and Import (File…, cURL command…), in
  place of three unlabelled icons, and its title is no longer in capitals.

- **Each tab closes from its own ×, and a saved request is renamed on its
  tab.** New sits right after the last tab instead of at the far end of
  the strip, up to 1,000 px from the tab it acted on. A tab's menu
  (right-click, or Shift+F10 on a focused tab) has Rename, Duplicate tab
  and Close tab, and Delete closes a focused tab. A double click or F2 on
  a saved request's tab renames it in place, and the sidebar takes the new
  name; an unsaved tab is named where it is saved. Alt+T and Alt+W no
  longer act inside a text area or an editor, where on a Mac Option+W
  types "∑". Save to collection and the vault's passphrase dialog no
  longer close on a stray click outside them, which lost what was typed.

- **Text follows your text size, and names are easier to tell apart.**
  The app's text is set in Atkinson Hyperlegible Next, whose capital I,
  lowercase l and 1, and 0 and O, all differ at the app's small sizes; in
  Inter, the face before, I and l were drawn identically at 12 and 13 px,
  so "Illinois" and "lllinois" could not be told apart in a request name.
  Inter still draws the Greek, Cyrillic and Vietnamese letters Atkinson
  does not have. Sizes are in rem, so a larger text size in the browser
  now enlarges the text along with its boxes: before, at 200% the boxes
  grew, the text did not, and the response's tabs were cut off. Values,
  rows, tabs and controls are 13 px, captions 12 px and prose 14 px;
  nothing in the wire's monospace face is under 13 px, where its 0 and O
  were a single pixel apart. The address bar is as tall as Send.

- **Controls can be found, and the colours carry one meaning each.** The
  green accent is gone: Send, the focus ring, the selected row's mark and
  a ticked box are drawn in ink (the text colour), and colour now means a
  method or a status and nothing else. Before, Send, GET and 200 OK were
  three near-identical greens on the same screen. Fields, selects, the
  segmented choices, checkboxes and the file field have an edge you can
  see (3:1 against the page, where it was as faint as 1.14:1); a focused
  field has a 2 px edge, and in the address bar the half that has focus is
  the one ringed. A disabled field looks disabled, a read-only one has a
  dashed edge, and an invalid one an edge in the error colour. Secondary
  and danger buttons answer hover and press. The selected row in the
  collections keeps its mark under the pointer. The text tiers step down
  in contrast as they should (light tertiary was darker than secondary).
  Success, warning and error are Wayfarer's own colours, not Apple's, and
  information is grey with its icon. Menus opened in a dialog sit above
  it in dark. With "increase contrast" set in the system
  (`prefers-contrast: more`), every grey, edge and state is stronger.
  These colours are no longer typed by hand: the token build solves each
  from a neutral hue and its contrast target, so the stronger theme is the
  same rule at a higher target. Controls take three heights and corners
  three radii.

- **The design docs say what a design session built.** The plan
  lists the exchange record's pull requests, what is done and what is left
  (the screen-reader checks are the maintainer's), and the audit has a new
  finding: when the Local Bridge cannot reach a server, the status line
  shows the bridge's own 502 as if the server had sent it.
- **The design guide names the exchange record as Wayfarer's signature
  element.** The information architecture says where the record is (the
  preview under the address, the record under the response's status line,
  history and a run's rows) and the voice guide how it speaks: one sentence
  per field, only what the app sent or received, the wire's values in
  monospace and the app's words in its own face. Finding why a request
  failed was measured again: for CORS, a name that does not resolve and a
  401, the screen now names the cause.
- **History keeps each send's record, and a run's rows open into theirs.**
  A request loaded from History opens with its exchange record (where it
  went, the vault secrets filled by name, what was masked and kept), and a
  tab reloaded later shows it again. Each row of a collection run has
  Record, which opens the same account of that request under the row.
  A workspace backup carries the records, and a restore refuses a record
  with a field the app does not write. Before, history kept no account of
  where a request went or what was masked, and a run's rows led nowhere.
- **Before Send, the composer shows what will go.** Under the address: the
  address with its variables filled (a vault secret as ***), the auth and
  where it is set, and for each variable where its value comes from
  (`environment "Local"`, `collection "Shop"`), its value or *** for a
  vault secret, and which value of the same name it hides. A variable with
  no value has a chip that adds it to the environment in use. Before, the
  chips said only "Environment" or "Collection", nothing said one value
  hid another, and a missing variable's chip did nothing.
- **A send that got no response, with no Local Bridge paired, sets the bridge
  up where it failed.** The record says the request went "Direct, no bridge
  paired", shows `npx wayfarer-bridge` with Copy and a field for the
  pairing code the bridge prints, and once paired offers Send again through
  it. Before, the failure named the Local Bridge and gave no way to it but
  Settings, and its button assumed a bridge was already paired.
- **The status bar's route says what the app will do.** With Auto chosen and
  no bridge paired, it reads "Route: direct", since that is where a request
  goes; it reads "Route: auto" once a bridge is paired. Before, it said
  "Route: auto" either way.
- **Each send now says what it did, under the response's status line.** The
  status line ends with where the request went ("Direct to
  api.example.com"); choose it and the exchange record opens: whether the
  request left from this page or through the Local Bridge, the host, each
  vault secret filled (by its variable's name and where it is set, never
  its value), what was masked with *** in what is kept, and what history
  kept. A screen reader hears the same first line when a send ends. Before,
  nothing said whether a vault secret went with a request, or what history
  had masked. After a success the record stays closed; after a send that
  got no response it opens with what the browser reported and Send through
  the Local Bridge, which used to sit in the body.
- **The design audit has a fourth pass: a red-team review that compares
  Wayfarer with the API clients people already use.** A new page gives the
  review in full, with the screenshots it cites. It walked five everyday
  tasks from a fresh browser and found 22 new problems, among them a
  token's source named wrongly on the Auth tab, a variable marked secret
  that was saved in plain text, and "Saved in this browser only" shown while the
  browser had not promised to keep the data. The plan now fixes those
  first, asks the maintainer about three larger reworks and a new theme,
  and measures the app's fonts, one of which draws capital I and
  lowercase l the same at the app's working size.
- **The design audit has a third pass, against Apple's Human Interface
  Guidelines and WCAG 2.2, with its findings placed in the plan's
  sessions.** A new page, hig-review, gives the review in full, with the
  screenshots it cites; the audit gains its 70 findings, from an
  Environments dialog that throws away unsaved edits to a send that a
  screen reader never hears, and says which earlier findings it confirms,
  extends or reopens. The plan now fixes those that block a task or fail
  WCAG first, before the rest of the response's rebuild.

- **The design docs say what the composer's rebuild changed.** The
  baseline records the first request and the copy to a teammate measured
  again after it: 35 inputs and 2, the copy now ending on the screen's
  "Copied as cURL.". The audit marks the composer's findings fixed, with
  the change that fixed each.

- **The design docs have a voice guide.** A new page, Voice, says what
  the app calls each thing, how it words an error, a question and a limit,
  that every label is in sentence case ("Add header", not "Add Header"),
  and that a shortcut is shown in the keys of the reader's own system
  (⌘K on a Mac, Ctrl+K elsewhere) instead of both at once. It rewrites the
  twenty strings the app shows on the most screens as examples. The app's
  own words change view by view as the redesign reaches each.

- **The design docs say what the eight core tasks cost today.** A new
  page counts the clicks, keys and characters each takes on the app as it
  is, and how long the app takes to answer, from a first request to
  finding one sent last week, with how it was measured. A first request
  is 36 inputs, nearly all of them the address typed; adding a secret is
  135, 56 of them the vault's passphrase typed twice. The redesign is
  measured against these numbers; the same tasks in the other API clients
  are still to be timed.

- **The design audit covers Firefox, WebKit and the screens it had
  skipped.** Its second pass reads every screen of the design baseline and
  adds 20 findings, each with the part of the redesign that takes it: among
  them, a run of an imported collection sends without its scripts and
  offers no way to review them from the run; a failed request reads "0
  Unknown Error", whether the name did not resolve or the server sent no
  CORS header; Ctrl+K opens nothing below 1,200 px or from a field; Copy
  as cURL says nothing; and Firefox and WebKit draw their own arrows in
  number fields. The audit now lists each screen with its findings, or
  says it has none.

- **The design docs have a record of every screen as it looks today.** A
  new page, Design baseline, lists the 49 screens, dialogs and menus the
  redesign will be measured against, from the first run to each pane of
  Settings. Each is captured at four widths (360, 390, 820 and 1,440 px)
  in both themes, in Chromium, Firefox and WebKit, and CI compares
  Chromium's captures with the committed ones on every pull request so
  that a change to a screen shows up as a picture.

- **The design docs say what became of each problem the audit found, and
  where every action of the app is going.** Each of the audit's findings
  now has a status: fixed (15, each with the change that fixed it, checked
  on the screen), or open with the part of the redesign that takes it (21,
  two of them found while checking). A new page, Information architecture,
  maps where each of the app's 271 actions lives after the redesign, and a
  test keeps that list equal to the app's.

### Fixed

- **The benchmark counts its eight tasks again, from a new run.** Two
  counts were wrong after the last design session's changes: task 4 (a secret that never
  touches disk) still opened the toolbar's environment list and chose the
  environment already in use, two actions too many, and task 2 (import a
  Postman collection and run it) was counted by hand as 8 with a File…
  step that an empty sidebar does not ask for. Run again in Docker on
  2026-11-05, task 2 takes 7 actions, task 3 takes 8 and task 4 takes 18,
  with new recordings of all ten. Moving from Postman now says 7 clicks,
  not 11.

- **The site's pictures of the app show the app as it is now.** The
  landing's screenshots, in both themes and on a phone, were taken before
  the final design pass: they showed a Settings tab where the composer now
  has Network, the sidebar's old empty state and a separate path field
  under the response's search. They are taken again from today's build.
  The script that takes them waited half a second for a fade the app no
  longer has; it now waits for the response's body, the fonts and any
  transition still running.

- **You can choose No environment, and it stays chosen.** Once an
  environment existed, the toolbar's list offered only environments, so
  there was no way back to sending without one. It now has No
  environment at the top. Before, even that state did not last: the
  next change to any environment, a change made in another browser tab,
  or a reload put the first environment back in use, and your requests
  were sent with its variables again. Making a new environment still puts
  it in use when none is, and deleting the one in use still hands over to
  the first.

- **A response tab chosen while a request is on its way stays chosen.**
  The last response now stays on screen while the next one is sent, and
  its tabs can be clicked. Before, choosing Tests or Headers then did
  nothing: the new response arrived and switched back to Body. A send
  still opens at Body, as before, unless you pick another tab while it
  is out.

- **The claims ledger's IDs stay on one line.** Beside the long
  statements, the ID column broke a claim's ID one character a line. The
  page's last CI result, with the number of claims, now comes first,
  under the title, instead of after the paragraphs on how the ledger
  works.

- **The comparison pages are re-read and say only what their sources
  say.** Every fact about Postman, Bruno, Yaak, Hoppscotch and Insomnia
  was read on 19 October and is now read again on 4 November 2026, with
  its source. Several were wrong or overstated: the one-user limit on
  Postman's Free plan was credited to Postman but sourced to Yaak's blog;
  the Bruno page implied Wayfarer alone encrypts secrets, when Bruno
  encrypts them on disk too; Insomnia's cloud was called end-to-end
  encrypted, where Insomnia says that is optional; and Postman's Native
  Git, Yaak's web version and each rival's AI were missing. Every
  sentence about Wayfarer on those pages now names its claim, or the file
  that says so for the licence and the first release, and a test holds
  them to it. "Moving from Postman" uses the app's current names for the
  import and the script review, replaces "a few minutes" with the
  benchmark's count (11 clicks to import, trust and run), and says how to
  go back to Postman.

- **Design notes no longer pass for documentation.** The site published
  the 30 design records under `docs/design/` beside the user docs, listed
  them in the sitemap and in `llms.txt`, and cut off the "designed, not
  built" line at their top, so an assistant reading the site could say
  Wayfarer has team sharing and Git sync. It has neither. Those pages now
  tell search engines not to list them (except the benchmark and the
  research the comparison pages rest on), their descriptions start
  "Design record, not user documentation" and keep their status, and
  `/docs/` groups the docs into guides, reference, trust, operations and
  design records. The AI flows' design record no longer says AI is not
  built.

- **Addresses, hosts, header names and methods are never drawn under
  13 px.** A host or a flag set in JetBrains Mono inside a small line (the
  exchange record, the bridge's set-up, History, the tree's methods) came
  out at 12 px, where its 0 and O are hard to tell apart, and response
  header names had moved into the text face. They are all the wire's face
  at 13 px now.

- **Importing a collection again says what it changes, and can be
  undone.** Every item of a Wayfarer collection file was marked
  "Replaces", whether it was stored or not and whether it differed. Each
  is now New, Same or Changes, and after the import an Undo puts back the
  collection as it was.

- **Green and red mean a status again, nothing else.** The environment in
  use, the Local Bridge route and an unlocked vault were drawn in
  success's green, and "0 failed" in the error red with its glyph. They
  are in the label's own colour now; red appears when a test fails.

- **Things are called the same everywhere.** The body's type select is
  "Body type", not a second "Body"; the environment editor's tab says
  "Name / Value" over columns named Name and Value; the palette says
  "Request history", as the toolbar does; script headings are in sentence
  case; Settings no longer writes the Mac's ⌘K on every platform; and the
  environments pane, with none made, says how to make one.

- **Empty places are a line of text again, not a dashed box.** The
  Secrets dialog, and the Timings and Tests tabs before a send, drew a
  dashed box around their one sentence, and the Secrets dialog kept a
  card for the vault's state. Both are plain lines now.

- **Labels are in sentence case again, and nothing in the wire's face is
  under 13 px.** Some section labels and Settings' subheads had gone back
  to spaced capitals, and table column heads and the method badges in
  History and the palette were JetBrains Mono at 12 px, where its 0 and O
  are hard to tell apart.

- **In Safari, the status bar and the backup reminder say Safari's seven
  days.** Safari deletes a site's data after seven days without a visit
  unless the app is added to the Dock, and only Settings said so. The
  status bar now reads "Kept by Safari for 7 days without a visit", and
  the reminder says how to keep the data.

- **The Local Bridge's set-up after a failed send says what the bridge
  needs.** It gave a command and a pairing code, and left out that the
  command runs in a terminal with Node.js 22.21 or later, that Chrome and
  Edge ask about the local network the first time, and that Safari
  reaches the bridge from the hosted app only over HTTPS. It says all
  three now.

- **When a request's scripts did not run, the response says so where you
  look.** The note that its scripts wait for a review was inside the
  response's Tests tab, while the response opens on Body. It is now under
  the status line, above the tabs.

- **A run says before it starts that its scripts wait for a review.**
  The run view promised each request would be sent "with its scripts"
  even when an imported collection's scripts had not been reviewed, so
  the first run tested nothing. It now says the scripts are held and
  offers the review before you press Run.

- **A collection run can be found from the command palette.** Run… was
  only in a collection's or folder's context menu, opened with a
  right-click or Shift+F10. Type "run" in the palette (Ctrl+K or ⌘K) and
  each collection is there, and the selected folder too.

- **Before you make a vault, the app says there is none.** It said
  "Vault locked" in the status bar, the Secrets dialog and Settings, and
  offered to change the passphrase or export a vault that did not exist.
  It now says "No vault", and the Secrets dialog offers to create one.

- **A collection's or folder's settings no longer drop your edits on
  Escape.** Escape, × or Cancel closed the dialog and lost every change,
  scripts included, without a word. With changes, closing now asks
  first, and Keep editing keeps them.

- **New request no longer throws away what you typed.** The drawer's New
  request button and the palette's command emptied the open tab, unsaved
  edits and all, with no question. They now open a new tab, as New tab
  does, and the palette has one command for both.

- **A query parameter's name and value have room at large text.** At
  200% text beside the collections tree, Params left each field about
  47 px wide, two letters of "kind". Params now wraps its rows by the room
  it has, as Headers does; on a phone a parameter takes two lines, not
  four.

- **A larger text size in the browser gives the narrower layout, as zoom
  does.** With the browser's default text at twice its size, a 1,440 px
  window kept the wide layout: the collections tree beside the page took
  half of it, and the address, the toolbar and the status bar were cut
  off. The layout's widths now grow with the text, so that window is laid
  out as a 720 px one. At the default size nothing moves.

- **A request opened from history gets a tab of its own.** It replaced
  the open request's tab with no sign it had, and the collections tree
  kept showing the replaced request as selected. It now opens beside it,
  and an empty new tab is the only one it takes. The tree's selection
  follows the open tab: its request, or none when the tab holds a
  request that is not saved.

- **A request you sent and never saved is not marked unsaved.** History
  keeps every send, yet a tab whose request was never saved kept its
  unsaved dot after each send, and closing it asked whether to discard
  changes history already had. After a send that history keeps, such a
  tab is clean until you edit it again.

- **A tab bar with more tabs than fit says so.** The bar scrolls
  sideways with no scrollbar, so the fifth request tab at 1,440 px was
  cut off under New tab with nothing to say more were there. The side
  that holds tabs out of view now fades.

- **A screen reader names each row by what it holds.** In Params,
  Headers, a form body, a multipart body and the variables dialogs, a
  row's controls were named by their place ("Send parameter 2", "Headers
  value, row 3") or not at all ("Remove part" on every row). They now
  say the row's name: "Send page", "Value of Accept", "Remove upload",
  and "Header name, 2 of 3" for the field that holds it.

- **The site's header fits a narrow window again when its fonts do not
  load.** Since the mark became an inline drawing, a header set in a
  fallback face could be 9 px wider than a 360 px window, so the page
  scrolled sideways.

- **A model call's row in History is named by what it shows.** Its name
  for a screen reader was a sentence of its own that left out the model's
  name, so the words on the row were not all in it (WCAG 2.5.3); it is
  now the row's text, starting "Model call,". The AI views are checked
  with axe and against the window's width at 320, 390, 820 and 1,440 px,
  in both themes and three engines.

- **The Tests tab says "Status code".** It was the last label in title
  case.

- **The question about a moved request says what Yes allows.** When a
  script sends a request with a vault secret to another host, the button
  names the host ("Send to api.example.com"), and in a run it says the
  answer holds for the rest of the run ("… for this run"), which a plain
  "Send" did not.

- **The "different host" question says what Send allows.** When a
  script moved a request that uses a vault secret to another host during a
  run, the button said only "Send", though one click let every later
  request of the run go there. It now says "Send to {host} for this run"
  (and "Send to {host}" for a single send); "Don't send" is "Do not send".

- **Number fields have no browser arrows, and a dialog opened by a click
  has no focus ring.** Firefox and Safari drew their own up and down
  arrows in every number field (the timeout, the history size, a run's
  iterations); the arrow keys still step the number. Safari drew the
  keyboard's focus ring on the first control of a dialog opened with the
  mouse; it now shows once a key is pressed.

- **The Local Bridge's own error is no longer shown as the server's.**
  When the bridge could not reach a server (a name that does not
  resolve), the response showed "502" and the bridge's message as if a
  server had sent them, while the record said no response came. It now
  says "No response" with the bridge's words, as for any failed send.

- **A switched-off query parameter is kept.** Opening a request, editing
  its address or saving it dropped every parameter whose box was
  unchecked, and an imported Postman request warned that it would.

- **High contrast mode keeps five marks it lost, and values read left to
  right on a right-to-left page.** With Windows' contrast themes (forced
  colours), the environment select's focus, a tab's unsaved dot, the
  response's timing bars, the storage meter in Settings and the line that
  shows where a dragged request will land had vanished, since they were
  drawn as backgrounds or shadows; each is now drawn in a system colour.
  On a page set right to left, an address read
  "content/json?kind=pets/{{baseUrl}}" and the response editor drew
  nothing: every monospace value and the editor now read left to right.

- **`npm audit` reports 0 again.** Two moderate advisories had appeared
  in development tools, never shipped to the browser: `minimatch` before
  11.0.1 (used by ESLint, typescript-eslint and Stryker) and `qs` 6.16.0
  (under the publishing tool's REST client). Both are overridden to fixed
  versions (`minimatch` 11.0.4, `qs` 6.17.1); lint and Stryker's dry run
  pass with them.

- **Tab goes from a tab straight to what is in its pane.** A pane that
  holds a control is no longer a stop of its own on the way, so a walk
  through the composer with Tab has three fewer empty stops. A pane with
  nothing to focus in it is still one, so its text can be scrolled to.

- **A screen reader hears what a send did, and every error that appears
  after an action.** The response pane says "Sending…" when a send starts
  and then the status line's words, "200 OK, 16.3 ms, Direct", or the
  first sentence of what went wrong. The address's error, a wrong
  passphrase, the import report and the banners (an update, the backup
  reminder, storage refused, a reset in another tab) are read out when
  they appear, and the field they are about is marked and points to them.
  Before, these were drawn in places a screen reader was not told about,
  so a send ended in silence.

- **A send that got no response says so in the app's own words, and
  nothing stands in for the server.** The status line reads "No
  response", the pane says what the browser cannot tell apart (a name
  that does not resolve, a refused connection, or CORS), quotes what the
  browser reported ("Failed to fetch" in Chrome), and offers Send through
  the Local Bridge, which can tell. An offline browser is said so. Before,
  the app drew "0 Unknown Error" as if a server had sent it, and history,
  HAR exports and runs kept those words. An error status with an empty
  body now says "No body returned." instead of a sentence the app made
  up, and a server's body is shown in its own colour, not red.

- **`npm audit` reports 0 again.** Advisories published on 2026-10-26
  and 2026-10-27: DOMPurify 3.4.16 (one critical, one high; it comes with
  Monaco) is 3.4.17 through the existing override, undici 7.29.1 (high;
  wrangler's, used only to deploy) is 7.30.1 with wrangler 4.153.0, and
  fast-uri 3.1.8 (moderate; Stryker's) is 3.1.9.

- **What a control says is the start of its name, so voice control finds
  it by what is on the screen.** Settings' "Clear…", "Manage…" and
  "Reset…" now read "Clear history…", "Manage secrets…" and "Reset all
  data…"; the import report's Import and Cancel, the backup reminder's
  Not now, a secret's "Staging.apiKey" chip and a variable's chip are
  named by their own words; and a history entry is named by its address.
  Before, these were named "Confirm import", "Dismiss backup reminder",
  "Locate apiKey in environment Staging" and so on, which a person saying
  what they see did not reach. The import report now starts with the
  keyboard on Import.

- **The Auth tab says where a token's value comes from, not only where the
  auth is set.** A request that inherits a bearer token from its
  collection now reads, for instance, "Bearer token is sent, from
  collection "Shop". {{token}} comes from the environment Local, as a
  vault secret." Before, it named only the collection, even when the
  environment's vault secret was what went out. The variables of the auth
  a request is sent with now have chips under the address, like those of
  the address, the headers and the body, and a variable whose value is a
  vault secret says "From the vault" there.

- **The environment editor no longer throws away what you typed.** Each
  variable, the name and the description are saved as you leave the
  field, so closing the editor with × or Escape, or choosing another
  environment, keeps every edit; the Save changes button is gone. Before,
  an edit not yet saved was lost without a word. A row with a value and no
  name now says it is not kept, instead of disappearing, and a write the
  browser refuses says so under the editor.
- **An unchecked checkbox, the option the keys are on in a list, and the
  grey text on a warning can all be seen.** An unchecked box now has a
  border of 3:1 or more against the page, where its hairline was 1.2:1; the
  option the arrow keys are on in a select's list has a mark at its start,
  where its tint alone was 1.1:1; and the "Unlock to reveal" line under a
  stored secret reads at 4.5:1 on its yellow fill in the dark theme, where
  it was 4.48:1.
- **Marking a variable secret with no vault now makes the vault in that
  row and keeps the variable secret.** The row asks for the passphrase
  itself and, once the vault is made, stores the variable as its
  reference at once. Before, a second dialog made the vault and the
  variable stayed plain text, to be saved as such; and a secret could be
  stored in the vault for a variable that was never saved. With a locked
  vault, the row marks the variable once you unlock it. A row with no
  name or no value says why it cannot be marked, and Add variable puts
  the keyboard in the new row.

- **A save that does not land says so.** When the browser refuses to write
  a request, or the request was deleted in another tab, the line under the
  address now says which, and your edits stay. Before, the only sign was
  that the tab's unsaved dot stayed. Save also keeps the keyboard while it
  saves: it used to be switched off for that moment, which sent focus to
  the page, so the next key went nowhere.

- **A ticked checkbox's tick is readable in the dark theme.** It is now
  dark on the light green box, 7:1; before, it was white, 2.6:1, below
  the 3:1 a control's mark needs. The light theme is unchanged.

- **The split between the request and the response moves without a drag.**
  A click on the left half of its line moves it a tenth of the way left, a
  click on the right half a tenth right, and a double click puts it back.
  Before, it moved only by dragging or with the arrow keys.

### Changed

- **The deployment guide says what a rollback takes back.** The site and
  the app are one deploy, so `wrangler rollback` returns both to the
  version chosen; the guide now says so, and how to check each after it:
  `/version.json` for the site, and for the app the reload its update
  banner asks for (W4).

- **The comparison pages carry the benchmark.** Each page, Wayfarer vs
  Postman, Bruno, Yaak, Hoppscotch and Insomnia, now opens with a table at
  a glance (where it runs, account, where collections are kept, secrets,
  Git, team sharing, AI, price), then the eight benchmark tasks: Wayfarer's
  number of actions, each a link to its recording, beside the steps the
  rival's own documentation gives, with the page and the date it was read.
  A rival has no seconds, because it was not run. Then where the rival is
  ahead, how Wayfarer differs (AI off until you add a provider, and a
  vault secret that is never stored as plaintext, on every page), who
  should pick which, how to move your work, and a close with Open
  Wayfarer. The index has the same table for every rival, the eight tasks
  against the fewest actions any rival documents, and a new "behind" item
  for the two tasks where Wayfarer takes more. The numbers are read from
  `docs/design/benchmark.md` when the site is built, so the pages cannot
  drift from it, and the site serves the ten recordings at `/benchmark/`;
  before, they were links to GitHub. Moving from Postman names the
  controls as the app has them now ("Import and review scripts…").

- **The reach plan is no longer a page of the site.** `docs/design/reach.md`
  is the maintainer's working list of where Wayfarer will be posted; it was
  published at `/docs/design/reach/` (hidden from search engines) and linked
  from the README. It stays in the repository, and the site and the README
  leave it out. A doc that says `<!-- off-site -->` gets no page, and the
  link check does not ask the README to link it.

- **The landing shows the app at work in three short recordings.** Its
  picture of the app was one screenshot of the whole window, which a
  phone shrank until nothing in it could be read. In its place are three
  clips of five or six seconds: the first request, the record of where a
  request went and what history kept masked, and a collection run's
  report. Each is recorded at a phone's width, in the page's theme, and
  plays only when you press Play; until then it shows its last frame,
  and its steps are written out beside it. They come from the app's own
  build with made-up answers, so no recording touched a real server, and
  `npm run gen:recordings` makes them again. The site's security policy
  now allows video from its own files (`media-src 'self'`), and nothing
  else changed in it.

- **On a phone, Send fills its row and the response's status takes two
  lines, not three.** Send was an 88 px button at the left of the row
  under the address, with empty space beside it; it now runs to the
  row's end. The status line put the code and its reason on one line,
  the time, the size and where the request went on a second, and the
  Export button on a third. The code, reason, time and size are now one
  line, with where the request went and Export on the next, at its end;
  on a wider pane they all share one line, as before. The method field
  is as wide as its method (it was 76 px around "GET"), which gives the
  address the room.

- **The line between the request and the response reaches the status
  bar.** It stopped 16 px short, in the page's bottom margin, so it read
  as a line that had run out rather than an edge between two panes. It
  now runs to the status bar, beside the response or above it, and each
  pane keeps that room inside itself. In forced colours (Windows High
  Contrast) the line was not drawn at all, which left the two panes with
  nothing between them and the handle that resizes them invisible; it is
  now drawn in the text colour, and in the highlight colour under the
  pointer.

- **The collections tree fits more requests.** Each row took 40 px, so a
  laptop screen showed about a quarter fewer requests than other API
  clients. Rows are now 32 px apart with a mouse or trackpad. On a touch
  screen they stay 36 px tall, so a finger still has room. The sidebar's
  header is lighter too: Import and New are plain text buttons instead of
  two outlined boxes, and "Collections" is set in a heavier weight so the
  title still leads.

- **The app calls each thing by one name, and its errors say what to do.**
  The vault was "secrets" in some places and "vault" in others: the
  unlock dialog is now "Unlock vault", the phone toolbar's button "Lock
  vault" or "Unlock vault", and "Make a vault" is "Create vault", as the
  buttons already said. The History button and drawer are "History", as
  the Settings section was, not "Request history". A response came back
  as an "answer" in a few places, and the route badge said "Via bridge";
  they now say "response" and "Local Bridge". The red pill on a request
  that skips the certificate check reads "Certificate not checked", the
  words of the checkbox that sets it, instead of "TLS verification off".
  Several errors now say what happened and what to do next. A timeout
  reads "No response within 30.0 s, the request timeout." instead of
  "Timed out after 30000 ms". A TRACE request names the Network tab
  where its route is set. A missing bridge token says to pair again in
  Settings › Local Bridge, where it used to say to type the token in. A
  file that is not a collection is no longer called "invalid". Long notes
  are shorter: the script review no longer counts scripts that are
  listed under it, and the vault's line in Secrets says one thing where
  three lines said it before. "Folder (optional)" is "Folder", Restore
  and the environments' Import and Export end in "…" because they open a
  picker or a dialog, and history's size reads "1 to 5,000".

- **The first screen offers each thing once.** An empty app showed Import
  three times (the sidebar's Import menu, the empty sidebar's Import… and
  the response pane's Import a collection…) and New twice. The sidebar's
  Import and New menus now appear once a collection exists; until then
  the empty sidebar's New collection and Import… are the way in. The empty
  response pane keeps Paste a cURL command and drops its import. Both empty
  states are a line of text at the top, left-aligned where the first row
  or the status line will be, without the folder picture. A request with
  an address now reads "Send this request (Ctrl+Enter) and its response
  shows here." In Params and Headers the empty row is no longer ticked
  before it has a name, and it is ticked when you type one. Add parameter,
  Add header and Add field were greyed out while the last row lacked a
  name or a value, with nothing to say why; they are always enabled now,
  and with a row that has no name they put the caret in its name.

- **Environments says "none yet" once.** With no environment, the list
  said what an environment is and offered New environment, and the empty
  pane beside it said to make one with New environment too. The pane is
  now empty until there is something to choose; with environments and
  none open, it says "Choose an environment to edit its variables."

- **Green means a status again, and the screens around it are quieter.**
  "Connected", "Paired", "Reachable", "Saved" and a vault's finished
  action were drawn in success's green, as a passing test is; they are
  now the secondary label. Each passing test was a green card with a
  green border; the Tests tab is now plain rows, the glyph alone in green
  or red, and a failed test's message in red under its name. A status
  code is drawn one way everywhere (the response, History and a run's
  table): the code in its colour, the reason beside it in grey, no pill.
  A disabled button was the button at 60 % opacity, a grey slab that read
  as a third tone; it is now a quiet fill with grey words. A dialog opened
  with focus, and a ring, on its × button; focus now starts on its
  content, and a dialog whose first mark is disabled (Import while the
  file is read) no longer drops focus to the page. The import report's
  warnings are a line with a warning glyph instead of an amber card, and
  each starts with a capital ("Request "Login". …"); Import as duplicate
  and the HAR export's Include credentials are checkbox rows, not cards.
  A run's table right-aligns its numbers, keeps Show record (was
  "Record") and Open in a column of their own, and has no Iteration
  column for a run of one iteration. Settings rows have titles at the
  size of the list beside them, Route says only what the chosen option
  does, and its choice is as wide as its options. Every text field and
  select has the same surface, the toolbar's environment is no longer the
  only pill, the Auth tab puts each label above its field, the script
  review names each script before its kind and marks "Not reviewed yet"
  only beside scripts that were trusted, a WebSocket's Disconnect is
  outlined so Send message is the one filled button, and a flag such as
  `--cert` no longer breaks across lines.

- **Sending keeps the last response on screen, and nothing beside Send
  moves.** Pressing Send used to empty the response pane, and the button
  turned into a "Cancel" 11 px wider than Send, which pushed the address
  field left. Now the last response stays where it was. If the answer
  takes longer than a second, the status line shows a spinner and
  "Sending… 1.2 s" in place of the status, and the old response under it
  is dimmed until the new one arrives. The button says Stop, at Send's
  width. A run's button says Stop run, and a stopped request or run says
  "You stopped the request." or "You stopped the run."

- **One way to write a duration, and one way to draw a status.** The
  status line said "18.1 ms", History said "18ms", a run's table said
  "1534 ms" and Timings said "0.26 ms". Every duration is now whole
  milliseconds under a second ("18 ms") and tenths of a second from one
  ("1.5 s"). History and a run's table draw a status code as the status
  line does, as a badge in its tone. History used to colour 3xx and 4xx
  alike, and the run's table had no colour at all.

- **The response body has more room.** A JSON body had two rows of
  controls above it: the search with its count and arrows, then a
  separate field for a path. Now there is one field. Type a path such as
  `data.items[*].id` (or one that starts with `$`, `.` or `[`) and it
  filters the body, with "Filtering by path" beside it; type anything
  else and it searches. The count and the arrows show only while you are
  searching. The Headers tab also uses the pane's full height: the list
  used to stop at 288 px and scroll inside itself, with empty pane below.

- **A new environment is put in use when none is.** If you chose No
  environment and then made one, the first environment in the list was
  put back in use, not the one you made. Now the new one is. After you
  name it, focus moves to its row, or to its Use button when another
  environment is in use, so switching takes one key. Before, focus was
  lost when the name field closed.

- **"Settings" means one thing.** The request's tab for its route,
  redirects and certificate check is now **Network**. A collection's
  menu item is **Collection settings…** and a folder's is **Folder
  settings…**. Before, all three were called "Settings", the same name
  as the app's Settings dialog.

- **The website's front page says what Wayfarer is, and how it compares.**
  The headline is now "The API client that opens in a tab"; before, it
  was a promise ("Your requests go to your API") with nothing to say what
  the product was, and that line now heads the demo. A new table, "What
  the others ask of you first", sets Wayfarer beside Postman, Bruno, Yaak,
  Insomnia and Hoppscotch on five questions (an install, an account, a
  secret only your passphrase opens, why a request failed, a shared team
  workspace), with each rival's answer linked to its own documentation and
  dated. Its last row says plainly that Wayfarer has no shared workspace
  yet. The page now covers AI, the reasons a request failed and the
  Postman move in blocks of their own, each naming the claims that back
  it, and the demo gains a Sent / Kept in history switch that shows the
  same key in clear as it went out and masked as history keeps it; it
  works without script. The second button goes to "Moving from Postman"
  instead of the docs index. The picture of the app follows the page's
  theme, and on a phone it is the app's phone layout instead of the whole
  window shrunk past reading. The dotted grid, the resting shadows and the
  rules between sections are gone. Lighthouse (mobile, median of three):
  performance 100, accessibility 100, SEO 100.

- **The site's header fits a phone.** "Open Wayfarer" took two lines at
  320 and 390 px. The theme switch now sits in the menu below 1,024 px,
  the name is the mark alone below 384 px, and the blog and the roadmap
  links moved to the footer.

- **The site is easier to find and to quote.** Titles say "API client",
  since "Wayfarer" alone is also a pair of sunglasses, and the comparison
  pages are "Wayfarer vs …". `llms.txt` lists what Wayfarer does, each
  line with its claim, and what it does not do; `llms-full.txt` holds the
  user docs in one file. A claim's chip links to its own row of the
  ledger and is named by the claim. The sitemap gives the day each page
  last changed, the front page's structured data names the maintainer,
  the source and the features (from the ledger), and docs, comparisons
  and posts have structured data of their own. The app's page title is
  "Wayfarer API client". Each comparison page links to the others, the
  docs it relies on and the benchmark.

- **The site's changelog and roadmap are pages you can read.** The
  changelog opens with a list of versions, each with its date and one
  line on what it brought, and folds each version's notes under its
  heading, with only the latest release open. The notes not yet released
  are under "Coming in the next release". Before, the page was the whole
  file in one column, about 76,000 pixels tall on a desktop, starting
  with the file's boilerplate and "[Unreleased]". The roadmap now says
  what 3.0 brings, what comes next and what comes later (sharing with a
  team), each item as what you get. Before, it listed the design plan's
  tasks by their IDs, research and reviews among them. Both pages are
  still made from `CHANGELOG.md` and the design plan when the site is
  built.

- **A new mark, and the name in one weight.** The mark is now a W drawn
  as one trail, its last leg ending at a dot: the host a request reaches.
  The old one, a thin hook with a small dot, was a grey smudge in a
  browser tab (its line was under a pixel wide at 16 px) and read as a
  lower-case "r". The new line is half again as heavy, so the favicon,
  the installed app's icons, the site's header and the social images all
  show a W at 16 px. The name "Wayfarer" is now set in Bold in the app,
  as the site already set it; the app used SemiBold beside the mark and
  a lighter weight in the toolbar.

- **A collection's or a folder's settings open in a tab, and their
  variables can be secrets.** Collection settings… and Folder settings…
  in the tree's menu, the palette's "Settings of {name}…" and a variable's
  chip open the settings as a tab
  beside your requests, one tab for each collection or folder, as
  Environments does. Before, they were a dialog over a page you could not
  reach, with its own Save and a question when you closed it with changes.
  Now each field is written when you leave it. The variables have the
  environment editor's rows: a switch that turns one off and keeps its
  value, a lock that moves its value into the vault, and a JSON view.
  Before, a collection's token could not be locked, and an export wrote
  it in plain text; a locked one is exported as its `{{$secret.…}}`
  reference. Each script editor is 320 px tall, from 150. Editing a collection's
  or a folder's script that waits for review still does not approve it.

- **The response goes under the request when the two have no room side
  by side.** In a 820 px window, or a 1,024 to 1,400 px window with the
  sidebar pinned, the request and the response were two columns of 300 to
  420 px: the status line wrapped to three lines, a parameter's value went
  under its name, and the JSON body scrolled sideways. Now, when the
  composer itself is narrower than 62 em (992 px at the default text
  size), the response sits under the request at full width, with the line
  between them across; drag it, or focus it and use Up and Down. The
  request takes two fifths of the height until you move the line, and the
  position you choose is kept apart from the one beside. Settings ›
  General › Response keeps the response beside the request or under it at
  any width, and the palette has "Put the response under the request" and
  "Put the response beside the request". At 1,440 px with the sidebar
  pinned nothing changes.

- **An import with scripts can end in their review.** When the file is
  one collection with scripts, the import's report has a third button,
  Import and review scripts…. It imports the collection untrusted, as
  Import does, and opens the script review on it; Trust these scripts is
  still the only thing that approves them, and Not now leaves them
  waiting. Before, the review was reached by opening a request and its
  Scripts tab, or from a run that had already sent without the scripts.
  Importing a Postman collection and running it with its scripts takes 8
  actions instead of 11. A review opened for a collection (from the
  import or a run) also shows that collection's scripts when the open tab
  is a history entry with scripts of its own: before, it showed and
  cleared the entry's, and the collection stayed unreviewed.

- **The plan records the final design pass as done.** It lists what the
  final design session changed, the choices it made,
  and what it left for later sessions.

- **The design audit lists what the final design pass changed.** Each
  item of its four reviews names the pull request that made it, or the
  session that has it next, and seven findings the pass made are added,
  three of them fixed.

- **The design captures show the app as the final design pass left it.** The
  Chromium baseline of every screen is taken again after the final
  design pass.

- **The design captures show the app as the fifth pass's fixes left it.** The
  Chromium baseline of every screen is taken again after the fixes of
  the fifth pass.

- **Every problem the last design review found has a decision.** The
  smaller ones that remain are listed for the first work after 3.0, and
  the design audit says why each of the others is fixed or kept as it is.
  The test of whether Wayfarer can be told from its rivals with its logo
  hidden passed, so its last open finding of identity is closed.

- **The design audit has a fifth pass, on the release candidate.** Every
  screen was reviewed again in Chromium, Firefox and WebKit, and both
  earlier design reviews were repeated, with the test of whether the app
  can be told from its rivals with the logo hidden. It can: the record of
  what each send did is on the primary screen, and no rival shows one.
  The pass found 32 problems and four that came back, two of them losing
  unsaved edits without a question (New request, and a collection's
  settings closed with Escape).

- **Five people walk through the app, and each step that fails is in the
  audit.** A new design doc follows a solo developer, a privacy-bound
  engineer, a tester, an occasional user and a team leaving Postman
  through their first ten minutes and their tenth day. Of 69 steps, 18
  failed, from 12 causes, now twelve findings: among them, a run
  is reached only from a context menu, and the app says the vault is
  locked before there is one.

- **The design research cites its sources and says what changed.** Each
  point now has the rival's, the standard's or the browser's own page,
  read on 2026-11-04, or is marked unverified, and a dated changelog ends
  it. Two conclusions changed: Wayfarer is not the only client that sends
  from a browser tab with nothing installed (Hoppscotch and Scalar do
  too), and Bruno now holds the position on AI the research gave
  Wayfarer.

- **A benchmark puts Wayfarer's eight core tasks beside its rivals'.**
  Each task is measured on the app, with a recording, and set beside the
  steps Postman, Bruno, Yaak, Hoppscotch and Insomnia document for it.
  Wayfarer is fastest or tied on four of the eight; it is the only one
  that keeps a secret off disk for free and the only one whose failure
  screen names the cause, and it is behind on importing a collection,
  adding an environment and finding last week's request.

- **The website looks like the app.** The site had its own palette, an
  indigo for links and buttons, and a display face (Bricolage Grotesque)
  the app never uses. It now takes its colours, faces, corners and motion
  from the same design tokens as the app, in both themes: ink for
  actions, Atkinson Hyperlegible Next for text, JetBrains Mono for
  addresses and code, and a type scale of its own built from the same
  face. The pages' social images take the same colours. Lighthouse's
  mobile scores for the landing stay at 100.

- **The design captures show the app as a design session left it.** The
  Chromium baseline of every screen is taken again: Params wraps its rows,
  a run's tab selects no row in the tree, and a tab bar with more tabs
  than fit fades on that side.

- **The design review's stress states are checked in Firefox and
  WebKit.** The October review ran narrow windows, large text,
  right-to-left, forced colours and the error states in Chromium alone.
  They now have captures in all three engines, and the touch targets are
  measured without their parents. They found three problems, two of them
  fixed in this release (a larger text size in the browser, and Params
  at large text); the third, a checkbox 1 px short of its spacing on a
  phone, is open.

- **The design audit's status lines match `main`.** Five findings were
  still marked open though their fixes had shipped: the palette's
  shortcut below 1,200 px (U-049, fixed in #484) and four of motion
  (U-079 and U-121 to U-123, fixed in #442). They now name their fixes.
  The rest of one finding, names joined from parts, is accepted until a plan
  takes up translation.

- **The site's picture of the app is the app as it is.** The landing
  page showed the app from before the redesign: the old colours, the old
  mark and icons, a toolbar and a composer that have since changed. It
  now shows today's app, with the ink theme, the new mark and the new
  icons.

- **Icons are Wayfarer's own, one style, as heavy as the words beside
  them.** The 44 icons were Material Symbols at weight 300, their lines
  half as thick as the text's stems. They are now a set drawn for
  Wayfarer on one grid, with round ends and a line as thick as the
  labels' (0.083 of the icon's size against 0.084 to 0.094 em). Icons in
  buttons, the tree's arrows, a select's and a section's chevrons are
  drawn at 16 px beside text and 18 px alone, where some were 22 to
  28 px to make up for Material's thin, padded glyphs.

- **The mark is drawn in the theme's ink, and the installed app has icons
  cut for each use.** The app's sidebar and the site show the mark in the
  colour Send is drawn in, light on the dark theme and dark on the light
  one, where it was a blue-to-violet gradient in both. The favicon follows
  the browser's light or dark scheme. The manifest lists the full mark at
  192 and 512 px for places that show an icon as it is, and one 512 px
  maskable icon, padded for the platform's cut; before, every icon was
  marked both, so the cut art was shown where the full mark belonged.

- **The size budgets are reset to the first download as it is now.**
  The first download is 1,113,075 B raw and 311,316 B gzip; the budgets
  are reset to it as before (raw × 1.05 to warn, × 1.10 to fail, gzip
  × 1.10): 1169kb, 1225kb and 342,448 B. They were last reset at
  1,028,906 B: the build of 2026-11-03's first commit was already over the
  warning (1,073 kB), and four design sessions added about
  14 kB raw, 5 kB gzip (the tabs' strip and menus, the palette, undo, the
  environments tab and the run's actions), measured input by input
  against that commit with `ng build --stats-json`. The gzip size was
  within 800 B of its gate.

- **The design docs say what a design session fixed.** Each audit finding it
  closed names its pull request; the plan says what is done and
  what is left (the screen-reader checks, NVDA and VoiceOver, are the
  maintainer's), records the working text size (13 px, captions 12 px)
  for a later step to build, and the baseline has task 5 measured again.

- **Patch and minor updates of the build tools and the site.** Angular's
  CLI, build and Aria 22.2.4 (Aria fixes the combobox error that a select
  destroyed before its first render threw), Next.js 16.4.3 for the site,
  ESLint 10.13.0, typescript-eslint 8.72.0, knip 6.42.1 and PostCSS
  8.5.31; GitHub's CodeQL action 4.39.1, with CodeQL 2.27.3. Nothing the
  app does changes.

- **A send's answer appears the moment it arrives.** The response, its
  status line and a tab's pane no longer fade in, and a request on its way
  shows nothing for its first second, then "Sending…" and the time so far.
  Before, every send flashed grey loading bars and faded the answer in
  over 300 ms, so a 16 ms reply looked slower than the network was. Send
  no longer shrinks while it is pressed, the chips no longer lift when the
  pointer is on them, showing the sidebar no longer slides the page, and a
  change of theme no longer fades the colour of every button.

- **The browser tests run by hand, before a deploy, not on each pull
  request.** End-to-end tests in Chromium, Firefox and WebKit and the
  design capture are a workflow of their own, run on `main` once a batch of
  work has merged; a deploy refuses a commit they have not passed, and the
  claims page names that run. Before, every pull request waited about 25
  minutes for them, and again after each merge before it. The unit tests
  and Lighthouse no longer install system packages, whose download hung
  for 50 minutes at a time; the browser tests' install is tried again, ten
  minutes a try, three tries.

- **Choosing a file no longer looks like the browser's own control.** A
  binary body, a file part of a multipart form and the vault's import now
  show the file's name, or "Drop a file here, or" and a Choose a file…
  button. You can drop a file onto the field, and remove a chosen one.
  Before, each drew an outlined "Choose file" beside "No file chosen", the
  browser's own words, took no dropped file (the browser opened it in the
  tab), and kept a file until another was chosen.

- **A send held back by a variable with no value says so, once.** With
  `{{base}}` unset, Send now says "{{base}} has no value, so the address
  is not complete." Before, it said the address was not a URL, a line
  below repeated "Missing: base", and the chip said it a third time; the
  chip stays. With an address typed and nothing sent yet, the response
  pane now offers Send and its keys, not a cURL command and an import.

- **The Timings tab's notes say what each part is, plainly.** "The
  browser looked up the host's address", "The browser opened the
  connection" and so on, in sentences, where they read "Lookup time to
  resolve the host name to an IP address", "TLS/SSL if HTTPS is used" and
  "including headers if available" (the app knows they are included).

- **On a wide window the response gets the larger part of the split.**
  From 1,440 px the response starts with 55% of the space beside the
  sidebar and the request with 45%. Before, the request had 55%, so beside
  the pinned sidebar the response was 432 px wide, its body editor about
  390 px. Below 1,440 px the request keeps the larger part, so its six
  tabs fit. A split you chose is kept as before, and a double click on the
  line puts back the default.

- **The status bar says whether the browser will keep your data, and the
  backup reminder comes sooner when it will not.** It says "Kept in this
  browser" once the browser has promised to keep the data, and "Saved in
  this browser, which may delete it" while it has not, and those words
  open Settings, Data and storage. In that case the
  reminder to back up comes at the first save and then every 5 days, since
  Safari deletes such data after seven days without a visit. Before, the
  bar said "Saved in this browser only" either way and the reminder waited
  14 days, so data could go before the first reminder.

- **Empty tabs of a response and a few error lines say what they mean.**
  The Timings tab says "Send the request and its timings show here.", and
  a response with no headers says so, or says that the browser let the
  page read none of them. A WebSocket that did not open says "The
  connection did not open."; an error after it opened is still the
  browser's error with no reason. A token request that fails says it got
  no token, and the one a browser blocks names the Local Bridge without
  pointing at a file in the repository. The script review's button is
  "Trust these scripts".

- **A copy says what it copied.** Copy as cURL, the code copies and the
  response's Copy as cURL and Copy as HAR now say, for a few seconds, what
  went to the clipboard: "Copied as cURL.", and when something in it was
  masked, "Its credentials are replaced by ***." (or its vault secrets).
  A vault secret's reference copied as written says so, and a copy the
  browser refused says nothing was copied. Before, the menu closed and
  nothing on the screen said whether anything was copied, or what was
  left out of it.

- **A field's placeholder is in the app's face.** "Type an address, or
  paste a cURL command", "Key" and "Value" were drawn in the monospace that
  the app keeps for what is typed and sent, so the app's own words looked
  like a value. A placeholder that shows an example of the value, such as
  `us-east-1` or an identity provider's address, stays in monospace.

- **The status line gives the response's size, always.** It showed one
  only when the server sent `Content-Length`, so a chunked answer had
  none; it is now the bytes that arrived when there is no header. Sizes
  are written as `voice.md` writes them: "716 B", "2.4 kB".
- **Reviewing a collection's scripts shows each one on its own.** The
  review lists every script under the name of its request, folder or
  collection, marks the ones you have not reviewed before (new, or changed
  since, as after a re-import), and says when a script calls something
  Wayfarer does not have, such as `pm.vault.get`. A character that draws
  nothing or changes the order text is shown in (a way to hide code from a
  reader) is written as its code point, with a warning. Before, every script was
  run together in one editor, each under a comment line, with no mark on
  any of them.

- **The editors are set in the app's monospace, with plain brackets.** A
  response's JSON, a body, the scripts and the review of scripts were drawn
  in a proportional face (Inter), because the app gave every element its
  own face and Monaco's lines took it instead of the editor's; brackets were
  in Monaco's blue, green and brown by depth, and a focused editor drew
  its own thin blue line beside the app's focus ring. Now the editor's text
  is JetBrains Mono at the app's size, its brackets are the text's colour,
  and only the app's ring shows focus.

- **OAuth 2.0's redirect URI and Get token come first.** With the
  authorization code grant, the redirect URI to register with the identity
  provider and the token's state, with Get token, are right under the
  grant; before, they came after nine fields, below the fold. The fields
  read "Sign-in address" and "Token address", the auth types and
  grants are in sentence case ("Bearer token", "Client credentials"), and
  the Type and Grant selects line up.

- **A double click on Send sends.** Send turns into Cancel while a
  request is on its way, so the second click of a double click stopped the
  request the first had sent. The second click now does nothing.

- **A fetched GraphQL schema is shown above the query.** After Fetch
  schema, its types are listed in a box of their own under the button, with
  the app's chevrons instead of the browser's triangles; before, the list
  came after the query and the variables, out of view.
- **The composer is one surface, not boxes inside boxes.** The request,
  its variables and its parts are no longer each drawn in a card inside
  another card; the request and the response are told apart by the line
  between them. The Body tab is there for every method, so the tabs no
  longer move when you switch from POST to GET; a GET or HEAD request with
  a body says it is sent without one. A new or opened request starts on
  Params, not Headers, so an address with a query shows its parameters.
  The × that removes a header, a parameter, a form field or a test is grey
  until you point at it; before, every row showed it in red. On a phone,
  the request and the response are two tabs, and sending opens the
  response; before, the response was below every part of the request.

- **On a phone a response's headers read as name over value.** Each
  header had two columns of about 110 px, so
  `access-control-allow-credentials` broke after every hyphen and a value
  broke inside its words ("DELE TE"). In a narrow pane a header is now two
  lines, and a long name or value breaks inside a word only when nothing
  else fits.

- **A new request is a new tab.** The address row's + and "Start a new
  request instead" are gone: both emptied the tab you were in. New tab
  (the + beside the tabs, or ⌥T or Alt+T) is the one way to start a request, and the
  request you were working on stays in its own tab.

- **A WebSocket has controls of its own, and its log can be read.** With a
  `ws://` address the method field and Copy as cURL are gone (WS stands in
  the method's place), the connection's state is beside Connect and
  Disconnect, and the note about what a WebSocket carries is a tooltip on
  Subprotocols, where it was a paragraph above every connection. The log
  shows all messages, or only what came in or went out, can be searched,
  and shows a JSON message formatted on a press. "Must be JSON" reads
  "Check it is JSON before sending".

- **The composer's words follow the voice guide.** "Add header", "Edit as
  text" (was "Bulk edit"), "Save to collection…", "Pre-request script",
  and placeholders in sentence case. The address reads "Type an address,
  or paste a cURL command", has a name for screen readers, and its error
  is said under it in plain words: "Type an address to send the request."
  instead of "Endpoint is a Required value", and "The address is not a URL
  a request can go to." instead of "Please enter a valid URL". "Send
  anyway" is a button, not a link drawn with the browser's border.

- **A first request is the address and Enter.** When the app opens on an
  empty request, the caret is already in the address (except on a phone,
  where it would open the keyboard), so typing an address and pressing
  Enter sends it: 35 inputs, against 36 before. The empty response now
  offers to paste a cURL command or import a collection, the empty
  sidebar to make a collection or import one, and the empty environments
  list to make an environment; before, each said there was nothing there
  and offered nothing.

- **Each item of the status bar is one button that says what it
  is.** "Route: auto", "Vault locked", "Secrets" and "Theme: system" are
  the buttons themselves, named by those words, and the theme button
  goes from system to light to dark. Before, each was an icon button
  with its state as separate text beside it, a screen reader heard a
  name that did not match the words on screen, and the theme button
  flipped between light and dark only, so "system" could not be chosen
  again from there. Locking or unlocking the vault is now announced.

- **Send and Save have keys, and every shortcut is shown where it
  works.** ⌘↵ (Ctrl+Enter on Windows and Linux) sends the request and ⌘S
  (Ctrl+S) saves it, from anywhere in the page, inside the body or script
  editor too, as in Postman. Enter in the address sends as well; before,
  it did nothing, and Send had no key at all. Send's, Save's and the tabs'
  tooltips show their keys, the command palette shows each command's keys
  beside it, and Settings, Shortcuts lists the keys from the same list the
  palette uses, so it can no longer miss one. Keys are shown for your own
  system only, instead of "⌘K / Ctrl+K".

- **The top bar is the page's own header, and Angular Material is gone
  from the app, which loads 18 kB less (5.0 kB compressed).** The bar looks
  and behaves as before: the same height, colours, edge and controls, in
  the same order for Tab, and in high-contrast mode it keeps its outline.
  It was the last widget from the Material library; with it go the
  library's theme and the 169 colour and shape settings it read. The size
  budgets are reset to the new first download: initial 1,028,906 B raw
  and 283,709 B gzip; budgets 1081kb, 1132kb and 312,080 B.

- **Checkboxes are the browser's own, drawn by Wayfarer, and the app loads
  5.6 kB less.** They look and behave as before: the same box, tick and
  colours, the same focus ring, and Tab reaches each one in every browser,
  Safari included. Three details differ. Each box sits 1 px lower and
  1 px further right, in the middle of its space; before, it sat in the
  space's top left corner. A checkbox's text is set like the rest of the
  app's text, a little narrower; before, it kept the letter spacing of the
  old widget library. In high-contrast mode a checked box is filled with
  the system's highlight colour and its tick drawn in the highlight's text
  colour; before, it was outlined.

- **Text fields are the browser's own fields, drawn by Wayfarer, and the
  app loads 15 kB less.** They look and behave as before. Three details
  differ. A field of several lines (bulk headers, a WebSocket message)
  has its resize handle in its corner; before, it sat inside the padding.
  The address bar is 41 px tall in every browser; Firefox and Safari drew
  it half a pixel shorter. A field focused in a scrolled pane now comes
  fully into view; before, only its text did. In high-contrast mode a
  focused field is outlined in the system's highlight colour.

- **The code is formatted by Prettier, and CI holds it there.** Nothing
  in the app or the site changes: compared build against build, the
  templates' text and the site's pages render as they did. Before, the code
  had no formatter, and line lengths and wrapping varied from file to
  file. `npm run format` writes it; `npm run format:check` runs in CI.

- **The icon in a square button sits in its middle, and Send keeps its
  edge in high-contrast mode.** Before, the icon of the outlined square
  buttons (New request, Copy as cURL and Save beside the address, New
  collection, New environment) sat 4 px left of the button's centre, and
  with Windows' high contrast (forced colours) the Send button lost its
  fill and with it any sign of being a button. Now the icon is centred and
  Send has a border there. Every button is now the browser's own, drawn
  by the app, in place of Angular Material's, and looks and behaves as
  before otherwise. The app's first download is 44 kB smaller (5.7 kB
  compressed); the size budgets are reset to it: initial 1,156,487 B raw
  and 309,291 B gzip; budgets 1215kb, 1273kb and 340,221 B.

- **A busy spinner still looks busy when you ask your system for less
  motion.** Before, with reduced motion the spinner in a button (Save,
  Pair, Test connection, Run self-tests) and beside a live stream, a run or
  a sign-in shrank to a dot, which did not read as anything. Now it is a
  ring with a gap, in the colour of the text around it, that turns once
  every 1.2 seconds, and with reduced motion stands still as that ring.
  Angular Material's spinner is gone, and the app's first download is 8.3 kB smaller (1.4 kB
  compressed); the size budgets are reset to it: initial 1,200,527 B raw
  and 314,968 B gzip; budgets 1261kb, 1321kb and 346,465 B.

- **Tooltips are the app's own, everywhere, and reach the keyboard and a
  screen reader where they did not.** Before, more than half of the app's
  tooltips were the browser's own (the toolbar's buttons, the status bar,
  the environments' and collections' headers), shown after a wait
  in the system's look, and the explanations beside the response's
  Timings (Duration, Transfer, Encoded, Decoded, Waterfall, each phase)
  and on the "TLS verification off" pill showed only under the pointer:
  the Tab key never reached them. Now every tooltip is one kind, shown at
  once on hover and when a key moves focus to what it explains, and the
  Timings' info icons and the pill are tab stops whose text a screen
  reader reads. A tooltip stays while the pointer is on it, follows its
  button when the page scrolls, and closes on Escape, a press, or the
  pointer or focus leaving; Escape inside a dialog closes the dialog too,
  as before, and elsewhere is no longer swallowed by an open tooltip. A
  tap shows none. Its text is the app's footnote size (12 px on a 16 px
  line), and a past request's details card sits 8 px under its entry,
  inside the window's edge. The bars of the Timings no longer repeat in a
  tooltip the time printed beside them. Angular Material's tooltip is
  gone, and the app's first download is 25.8 kB smaller (7.3 kB
  compressed); the size budgets are reset to it: initial 1,208,803 B raw
  and 316,342 B gzip; budgets 1270kb, 1330kb and 347,977 B.

- **Dialogs and the side drawers are the browser's own modal dialogs, and
  while one is open the page behind it is out of reach.** Before, the page
  behind an open drawer was only marked as outside it: a script kept the
  keyboard in the drawer, and the page itself stayed in reach of a screen
  reader. Now the page behind any dialog or drawer is inert until it
  closes. Focus starts where it did, Tab and Shift+Tab (and Option+Tab in
  Safari) stay inside, Escape and a click outside close as before, and
  focus goes back to the button that opened it. Escape now also closes a
  dialog when nothing in it has focus, and the page takes the next key at
  once. A drawer still slides in, and now closes at once, as a dialog does.
  A dialog's title is set as the drawers' headings are (15 px, from 16 px).
  A collection's menu opened in the navigation drawer, the details card of
  a past request, and a copy that falls back to the browser's old copy
  command now work from inside a dialog or a drawer. Angular Material's
  dialog and drawer are gone, and the app's first download is 65.9 kB
  smaller (14.4 kB compressed); the size budgets are reset to it: initial
  1,234,615 B raw and 323,599 B gzip; budgets 1297kb, 1359kb and
  355,959 B.

- **A select's list ticks the chosen option, and shows the one the keys
  are on apart from it.** Before, the chosen option, the one under the
  pointer and the one the arrow keys had reached had the same faint
  background, so from the keyboard you could not tell where you were from
  what was chosen. Selects are now built on Angular Aria, with Angular
  Material's select gone. The keys are the same: on a closed select the
  arrows, Home, End and a letter choose an option; Enter, Space and
  Alt+ArrowDown open the list; there, Enter, Space, Tab and a click choose,
  and Escape closes it with nothing changed. The app's first download is
  40.6 kB smaller (11.2 kB compressed), and the size budgets are reset to
  it: initial 1,300,487 B raw and 338,011 B gzip; budgets 1366kb, 1431kb and
  371,813 B.

- **At 320 px the page no longer scrolls sideways.** That is a small
  phone, or a 1,280 px window zoomed to 400%. The top bar's Settings
  button ran 2 px past the window; the bar now has less padding and a
  narrower environment picker below 360 px. In Safari, with scroll bars
  always shown, the History drawer is no longer pushed 5 px past the
  window's left edge.
  Every screen is now tested at 320 px in all three browsers.

- **On a phone, the export of environments fits its choices in the
  dialog.** Before, in a 390 px window the "Protected variables" choice ran
  past the dialog's edge and "Plain text" was cut off; in WebKit the dialog
  scrolled sideways. Below 480 px each choice now fills its row. The theme,
  the route and the export's choices are now the app's own, drawn over the
  browser's radio buttons, with Angular Material's button toggles gone; they
  look as before, and the keys are the same: the arrows move and choose,
  wrapping at the ends, and Tab stops once on the chosen option. Behind
  this, the app's first download is 21.0 kB smaller (5.0 kB compressed),
  and the size budgets are reset to it: initial 1,341,010 B raw and
  349,207 B gzip; budgets 1409kb, 1476kb and 384,128 B.

- **On a phone, a section of the composer or a past request opens at its
  full height and fades in.** Before, it grew to its height over 0.2 s or
  more, and what was under it slid down with it; the app's other panels
  fade, and now these do too. The sections are built on Angular Aria; the
  keys are the same: Enter or Space opens and closes the focused section,
  and ArrowUp, ArrowDown, Home and End move between the headers. A section
  is now built the first time you open it, then kept. The app's first
  download is 11.8 kB smaller (1.7 kB compressed), and the size budgets are
  reset to it: initial 1,362,009 B raw and 354,216 B gzip; budgets 1430kb,
  1499kb and 389,638 B.

- **Tabs are built on Angular Aria, and Tab from a tab now stops on its
  pane.** This covers the open requests, a request's parts, the response, an
  environment's editor and a collection's settings. The keys are the same:
  arrows (they wrap), Home and End move between tabs, and the tab you land
  on opens. The pane under the tabs is now in the tab order between the tabs
  and what the pane holds, as WAI-ARIA's tabs pattern asks; the pane is
  named by its tab. Getting to the pane's first field takes one more Tab. A pane is now built the first time you open its tab, then
  kept. Behind this, the app's first download is 21 kB smaller (3.9 kB
  compressed), and the size budgets are reset to it: initial 1,373,853 B
  raw and 355,869 B gzip; budgets 1443kb, 1512kb and 391,456 B.

- **Menus are built on Angular Aria, and a click away from a collection's
  menu leaves focus where you clicked.** Before, closing a collection's
  right-click menu by clicking elsewhere sent focus back to the tree row,
  away from what you had just clicked. Its rows now have the same small
  gaps as the app's other menus; before, they sat flush. The keys are the
  same: arrows, Home, End, a letter to jump, Enter or Space to choose,
  Escape to close and Tab to move on.

- **A click on a collection or a folder in the tree now opens or closes
  it, and in a high-contrast theme the selected row is marked.** Before,
  only the small arrow beside its name did, and a click on the name
  selected the row and left it as it was. With Windows' contrast themes
  (forced colours), the selected row looked like every other row, since its
  background was its only mark; it now has a bar at its start. The tree
  is now built on Angular Aria instead of Angular Material, the first of
  the widgets to move; its keys are the same. A name too long for the
  sidebar now ends in "…" at its edge: before, it ran under the edge and was
  cut mid-letter, and in Safari a short name could be cut to two letters.

- **Reduced motion now stops all of the app's motion, and nothing pulses
  forever.** With your system set to reduce motion, hover colours on
  history rows and on other elements still faded over 0.12 s, and the
  address field still scrolled smoothly into view; neither does now. A missing variable's chip pulsed for
  as long as it was there; it pulses twice and then holds still. Switching
  the theme no longer fades every element of the page at once; it is
  instant. What moves, and for how long, is now written down in
  `docs/design/motion.md`.

- **What you type and what a server sends are in a monospace font.** The
  address, every param, header, form and multipart row, the variables, the
  auth fields, the tests, the bridge's address and token, the response's
  search, its header values and an event's id and name now read as code,
  so `l`, `1` and `I` or `O` and `0` are told apart. The address and the
  path filter asked for it before and did not get it: Material's own style
  for an input won. Names, descriptions, passphrases and numbers stay in
  the app's text font. A plain button, such as "Start a new request instead",
  was in the browser's own font, 11 px in Safari on a Mac; buttons and
  fields now take the font of the text around them.

- **No text in the app is smaller than 12 px.** The tree's method tags,
  section labels such as "Collections", the tab's method, chips, captions
  and hints were 10 or 11 px; they are 12 px now. The run view's title had a
  type style that did not exist and came out at the browser's own heading
  size; it is the app's title size now. The type scale is part of the design
  tokens, and a test fails if a stylesheet sets text under 12 px.

- **Selected text is readable in the light theme, and so are the editors'
  line numbers.** The light theme had no selection colours of its own and
  drew selected text white on a pale green, at 1.37:1; it is now dark text
  on a green tint, at 10.7:1 or more on every surface. The code editors' line
  numbers were 2.7:1 on white and 3.2:1 in the dark theme, and are now the
  same grey as other secondary text, at 4.5:1 or more. Behind this, the
  app's colours, radii, motion and fonts are now one set of design tokens
  (`packages/tokens`) from which the stylesheet and the editors' colours
  are both written, so the two can no longer drift apart.

- **The app has new colours: warm neutrals and one teal accent.** The
  indigo and violet gradients, the glow behind Send and the see-through,
  frosted toolbar and dialogs are gone: surfaces are solid, so a dialog no
  longer shows the page behind it. Method colours are the ones Postman uses.
  Text and placeholders now reach 4.5:1 on every surface in both themes
  (placeholders were about 2:1), and the code editors take the same colours.

- **A response's body starts higher.** The status, time, size and route are
  one line, with Export as an icon beside them, and the view, the search and
  the path filter share one row above the body. Before, they took up to
  five rows between them.

- **Settings, Diagnostics, says when an import has waited 5 seconds for
  its file to be read.** The import's report showed "Reading" with nothing
  to say why; the read happens in a worker of its own, and a read that has
  not come back in 5 seconds is now recorded there and in the browser's
  console.

### Fixed

- **The development server's vite is 8.3.4.** 8.3.0, which the Angular
  build pins, is in GHSA-698v-4r3x-3vcv (moderate: on Windows, opening a
  file in an editor from the dev server's error overlay did not escape
  `%`). It is not in the app you load; `npm audit` reports 0 again.

- **The 6-hourly production check tests the release production runs.** It
  ran the newest release's tests, and a release is tagged before it is
  deployed: v2.6.0's tests, which look for the app at `/app/`, ran against
  v2.5.0 and opened a "production is failing" issue (#398) while production
  was fine. The deploy now names its release at `/version.json`, and the
  check reads it and runs that release's tests.
- **Every change merged to `main` keeps its own test run, so each one can be
  deployed.** A merge cancelled the run of the change merged just before it
  when that run was still going or waiting, and only a finished run of
  `main` can be deployed: the 2.6.0 release's run was cancelled twice this
  way. A pull request's new commit still cancels its older run.

- **`wayfarer-cli` 2.0.2: a request that gets no connection says why, as a
  command line can.** It said what the app says in a browser: that the host
  "may not allow cross-origin requests from this site (CORS)", that "the
  browser does not reveal which", and that the Local Bridge could relay the
  request. None of that applies outside a browser. It now gives Node's
  reason (`fetch failed (ECONNREFUSED)`, `(ENOTFOUND)`) and asks to check
  the address, that the host resolves and that it accepts connections. The
  app's message is unchanged.

## [2.6.0] - 2026-10-19

The website, and the app at `/app/`. `/` is now Wayfarer's site: a front
page, the docs with a search, comparisons with five other API clients, a
blog, the changelog, the roadmap and the claims ledger. The app is at
`/app/`, where the window is the workspace: the request and its response
side by side from 768 px, a status bar for the route and the vault, and a
request's route and redirects in its own Settings tab.

**Before you open this release, back up your workspace** (Settings, Data
and storage, in the version you have now). A browser that used Wayfarer
before starts empty: the data now lives in a database of a new name, and
the old one is not read. Restore the backup after.

### Changed

### Changed

- **Each page of the website has a picture and a summary for when it is
  shared or found.** A link posted in a chat or a social network shows the
  page's own title, description and image; the site has a sitemap and an
  `llms.txt`.

- **What a screen reader says matches what is on screen, in two places.**
  A request in the collections reads as it shows, method first ("GET
  List users"); it was read as its name alone. The button under the
  parameters says "Add parameter", as it is named; it showed "Add
  Param". Angular 22.2.3, Playwright 1.64.1, axe-core 4.14, Vitest 5.0.5
  and Wrangler 4.151; axe 4.14 checks this (WCAG 2.5.3) and found both.

- **Cancel and the request timeout are a claim with tests (C-042).** A
  request on its way can be cancelled, and Settings, Requests, sets a
  timeout, none by default. Both were there since 2.0 but not in the
  claims ledger or the README's list.

- **The docs say where Wayfarer will be listed and announced, and when**
  (`docs/design/reach.md`). Nothing has been posted yet.

- **The website has a blog, with an RSS feed.** The first posts are the
  2.5.0 release notes and how the claims ledger works.

- **The website compares Wayfarer with Postman, Bruno, Yaak, Hoppscotch and
  Insomnia, and has a guide to moving from Postman.** Each fact about
  another product links to the page it came from and says when it was
  read, and one list says where Wayfarer is behind.

- **Closing a dialog over another leaves focus in the one under it.** When
  the element a dialog had come from could not take focus back (an import's
  report over Settings, opened from a hidden file field; in Safari a click
  does not focus a button), focus fell to the page, and Escape and Tab no
  longer reached the dialog still open. It now goes to that dialog.

- **There is one version of Wayfarer, and the app no longer talks about
  others.** The banners about data an earlier version stored, a tab running
  an older Wayfarer, an update held up by another tab, and an update made
  in another tab are gone, with the code that checked for them. The data
  now lives in a database named `wayfarer`, made on a browser's first
  open. **What this release does to data:** a browser that used Wayfarer
  before starts empty; what it stored under the project's first name is
  not read. Back up the workspace (Settings, Data and storage) before
  opening this release, and restore it after. The service worker that
  removed the first builds' Angular worker is gone from the site's root.
  The "Update available" prompt for a new deploy stays.

- **A status bar says where a request goes and what holds its secrets.**
  The toolbar was six icons with no words, two of them the vault. It now
  holds the environment, Environments, History and Settings; from 768 px a
  bar under the panes shows the route ("Route: Auto"), whether the vault
  is locked, the secrets, where the data is kept, and the theme, each with
  the button it was. The name Wayfarer is on the screen once, and the page
  runs to the window's edges: an 8 px margin the browser adds was left
  around everything. On a phone the lock stays in the toolbar.

- **A JSON or XML response takes the height of its pane.** Beside the
  request, its body was a box of 300 px whatever the window; it now fills
  the response pane below the tabs and grows with the window. On a phone
  it keeps its height.

- **The window is the workspace.** From 768 px wide, the request and its
  response fill the window, side by side, and each scrolls inside itself;
  the page no longer scrolls, so the response is never below the fold. The
  environments are no longer at the bottom of the page: **Environments**,
  beside the environment in the toolbar, opens them, and so does a click
  on one of a request's environment variables, which shows that variable.
  The command palette has them too. On a phone the page scrolls as before.
  A dialog no longer blurs the page behind it, which only dims: with one
  dialog over another, two blurs of the whole window made the page stutter
  on a machine without a graphics card.

- **Focus stays in the Secrets dialog.** After the passphrase was changed,
  the vault exported or imported, or a secret deleted, the button that had
  focus was gone and focus fell to the page, so Escape no longer closed the
  dialog and a keyboard user lost their place. Focus now goes back to the
  button that opened the form, or to the next secret.

- **Settings, Diagnostics, says when saving a secret takes more than 5
  seconds**, and whether the encryption or the write to storage is the step
  still waiting.

- **A run's report says what happened before it lists it.** It counts what
  passed, what failed and what was skipped, shows how far a run has got,
  and can show the failed requests alone. An error that two or more
  requests ended with is said once above the table, with how many it was,
  and each of those rows says "Same error as above": a run against a host
  the page cannot reach repeated the same three lines on every row.

- **A request's route, redirects and certificate check are in its Settings
  tab.** They sat above every request with a sentence of explanation each,
  followed by a section on what the browser does, and pushed the request
  and its response down the page. They are now the request's Settings tab,
  beside Params, Headers, Auth and Scripts, with what the browser does to
  the request written out there. What will go wrong is still said above
  the request: an address the browser will block, a header it will not
  send, and a red "TLS verification off" while the certificate check is
  off.

- **One click opens a request, and the collections show each request's
  method.** A request in the sidebar opened only on a double click, which
  no other API client asks for, so a click seemed to do nothing. A click,
  or Enter on the focused row, now opens it. Each request's method
  (`GET`, `POST`, `DEL`) is shown before its name, in its colour.

- **The website has a new design and a light theme.** The front page now
  plays a request and lists every request that left the tab, shows the
  app, says what changed in Postman's free plan with its sources, and
  answers common questions. Site and app share one logo and one theme
  setting: switch to light or dark on either and the other follows. The
  site is built with Next.js and Tailwind; it still loads nothing from
  another site, and runs no script that is not one of its own files.

- **The trust center says what the website measures: nothing.** It has no
  analytics, no counter and no cookie, and loads nothing from another
  site; every script it runs is one of its own files.

- **The website has the changelog, a roadmap, and the claims' test results.**
  `/changelog/` is this file; `/roadmap/` lists the plan's phases and tasks,
  each done or not. The claims ledger shows, on each claim's row, the CI run
  whose tests the deployed site passed, with its date and commit.

- **The docs are pages of the website, with a search.** Each file of
  `docs/` is a page at `/docs/`, its links to other docs leading to their
  pages, and a search box finds a page by a word in it. The search runs in
  your browser from the site's own files and sends what you type nowhere.
  The front page's claim IDs now open the ledger on the site.

- **Wayfarer's website has a front page.** It says what Wayfarer is, shows
  the app with a request and its response, and links each thing it says
  the app does to the claim and test behind it in the claims ledger. Before,
  `/` had two sentences and a link.

- **The app moves to `/app/`, and `/` is the start of Wayfarer's website.**
  Before, the address opened the app and there was no page that said what
  Wayfarer is. The site's first page says it in two sentences and links to
  the app; a page that does not exist is now a 404 with that link, not the
  app. (What you stored before is not read: see "There is one version of
  Wayfarer" below.) **If you use OAuth 2.0 sign-ins, register the new
  redirect URI with your identity provider**:
  `https://<host>/app/oauth/callback` (the Auth tab shows it). The site
  runs only scripts of its own files and loads nothing from another
  address; its own Content-Security-Policy says so.

- **Wayfarer is deployed at v2.5.0, and the Local Bridge and the command
  line are on npm.** `npx wayfarer-bridge` and `npx wayfarer-cli` work, each
  published from this repository with a provenance attestation. The README
  no longer says they are not on npm.

- **The npm pages of `wayfarer-bridge` (3.0.1) and `wayfarer-cli` say what
  each package does today.** The bridge's still said it was not on npm and
  linked to files by paths that do not open from npmjs.com. Both now have
  real output from the published packages, a table of the bridge's error
  answers and what to do about each, how to call the bridge with `curl`, a
  table of Newman's flags and their `wayfarer-cli` equivalents, the reports'
  format, and a CI example. `wayfarer-bridge` 3.0.1 changes nothing else.

- **The vault's record and each encrypted secret no longer carry a
  version field (`v`):** there is one shape, and nothing checks for
  another. A vault file from this version has no `v` either; a file
  written before still opens, the field is ignored.

### Fixed

- **The release has its SBOM and checksums.** The first tag of 2.6.0 made
  no GitHub release: `npm sbom` refused the website's package, which had no
  version. It has one now, and CI builds the SBOM on every change, so a tag
  cannot be the first to find out.

- **Alt+T right after typing an address opens a tab whose address field is
  empty.** Pressed before the app had drawn the last keystroke, the new tab
  was selected but its address field went on showing the previous tab's
  address, though the new tab's request had none.

- **`wayfarer-cli` 2.0.1: `--out` with a folder that did not exist yet.**
  2.0.0 ran the whole collection, then failed to write its reports with
  `ENOENT` and exited `2`, the code that says nothing was run. The CI example
  in `docs/cli.md` writes to `--out reports`, so on a fresh checkout it
  failed this way. The folder is now made before the first request; if it
  cannot be made, the run stops there with exit code `2` and nothing sent.

- **A click on a menu item as the menu opened could be lost.** While a
  menu animated open it took no pointer events: a click pressed on an item
  and released a moment later, once the animation had begun, chose nothing
  and left the menu open. An opening menu now takes the click.

## [2.5.0] - 2026-10-15

Hardening and the release gate (Phase 7). The app is held to WCAG 2.2 AA
and to performance budgets in CI, can be used by keyboard alone, and shows
its own diagnostics. A threat model links every mitigation to a tested
claim, and each release attaches the build, an SBOM and checksums.

**What to know before you update:** files have one shape now, with no
number in their `$id`, and a file an earlier version exported is refused:
export again after you update. Data stored by 2.4.0 is kept; from now on,
an update that changes how data is stored removes what an earlier version
stored, once, with a notice. Local Bridge 3.0.0 relays at `/relay` and
keeps its token in `~/.wayfarer-bridge`: update it and pair again.

### Added

- Settings → Diagnostics: version and commit, browser, storage, database,
  service worker, Local Bridge; self-tests; the last 200 errors and the
  Content-Security-Policy violations. Copy report and Open GitHub issue
  hold nothing of a request you sent.
- A threat model (`docs/threat-model.md`): each trust boundary, its threats
  by STRIDE, and the tested claim behind each mitigation.
- "Break the sandbox": a public challenge in `SECURITY.md`, with a hall of
  fame in the Trust Center. No money.
- `docs/self-hosting.md`.
- Each release attaches the built folder, a CycloneDX SBOM and SHA-256
  checksums.
- CI holds the app to performance budgets (Lighthouse desktop 90 or more,
  LCP within 2 s, TBT within 200 ms; typing within 100 ms a key with five
  tabs open) and checks that Monaco, the script engine, GraphQL, the
  OpenAPI importer and the YAML parser stay out of the first load.
- CI checks that every doc link leads to a file and that the README links
  every doc, and that the README's feature list is the claims ledger.

### Changed

- Files have one `$id` each, with no number: `wayfarer/collection`,
  `wayfarer/environments`, `wayfarer/workspace`, `wayfarer/vault`,
  `wayfarer/run`.
- An update that changes how data is stored removes what an earlier version
  stored, once, with a notice. There is no conversion.
- Local Bridge 3.0.0 relays at `/relay`; `/health` answers
  `{ ok, name, version }`, with no protocol number or capabilities. Use the
  bridge of the same release as the page.
- `wayfarer-cli` 2.0.0 reads the files of this version.
- Every axe scan checks WCAG 2.2 A and AA at every impact; none is found.
- The README's feature list is the claims ledger. The security questionnaire
  is now the Trust Center's "Procurement answers".
- Size budgets reset to the new baseline: initial 1,386,465 B raw,
  358,979 B gzip (+7,128 and +1,605 over 2.4.0, for Diagnostics and the
  accessibility work); budgets 1456kb / 1525kb / 394,800 B.
- Internal: services use the repositories directly (the `Idb` facade is
  gone), and `meta.version`, `schemaVersion` and the ID alias types are
  gone.

### Fixed

- The app starts faster: the code editor loads with the first editor shown,
  not with every page.
- A dialog that asks for a name, a passphrase or a command opens with focus
  on that field; Enter in a new item's name creates it.
- Focus stays on Send through a send.
- Opening a drawer moves focus into it at once (#223).
- A code editor shows a focus ring.
- Two auth fields filled at once, as a password manager does, are both kept.
- Run pressed just after choosing a data file waits for the file.

### Security

- Publishing the Local Bridge or the CLI no longer runs their dependencies'
  code in the job that holds the npm token.

## [2.4.0] - 2026-10-14

The Local Bridge becomes a first-class route, and collections run from the
command line. A request, a collection or the device chooses its route:
Direct, Local Bridge, or Auto, which sends through the bridge when the page
gets no answer and asks first when the server may have received the
request. Local Bridge 2.2.0 speaks protocol 2: bodies as bytes, decompressed
responses, timings, a `Host` of your own, certificate verification off for
one request, a certificate authority and a proxy of your own, HTTPS on
loopback, and pairing with a code instead of copying a token.
`wayfarer-cli` runs a collection, a workspace backup or a Postman file in a
terminal or a CI job, with the app's own engine and the app's results.

**Nothing stored is removed by this version.** The database goes from
version 12 to 13: each folder's folders and requests are numbered again as
one list, so a run follows the order of the list and of a Postman file.

**What to know before you rely on it:**

- The page speaks the bridge's protocol 2 only: an older Local Bridge is
  refused with a message that says to update it.
- Auto may send a request twice when a server received it and answered
  without the CORS headers the browser needs: the browser reports both the
  same way (said in `docs/browser-limits.md`).
- The command line runs a file's scripts only with `--allow-scripts`, and
  sends every request directly. It is not on npm yet: the first publish is
  a separate step (`docs/runbook.md`); until then, build it from a clone.
- The first bundle is 1,379,337 B (357,374 B gzip), 1.2% more than 2.3.0:
  the route, the badge, the bridge's pane and the road a request takes,
  now in the shared engine. The size budgets are reset to this baseline
  (warning at 1,448 kB, error at 1,517 kB, 393,100 B gzip).

### Added (releases to npm)

- **The Local Bridge and the command line can be published to npm** from
  a tag (`bridge-v<version>`, `cli-v<version>`), with npm's provenance:
  the npm page then says which build of this repository made the package.
  Each release installs the package it is about to publish into an empty
  folder and runs it first. The first publish is the maintainer's
  (`docs/runbook.md`); until then, both run from a clone.
- `docs/cli.md` has a GitHub Actions job that runs a collection on every
  push and keeps the JUnit report.

### Added (command line)

- **`wayfarer-cli`, a command-line runner** (`packages/cli`; not on npm
  yet, see `docs/cli.md` to build it). `wayfarer-cli run <file>` runs a
  Wayfarer collection, a workspace backup or a Postman collection, with an
  environment (`-e`), a data file (`-d`) and a number of iterations (`-n`),
  and writes the reports the app's run view saves (`--reporter
  cli,json,junit`). It exits with 1 when a test fails or a request gets no
  response, so a CI job can run it. It sends with the app's own engine: the
  same scripts in the same order, the same variables, vault and checks,
  and a test holds its results to the app's for the same run.

- **A file's scripts run only with `--allow-scripts`.** In the app a
  collection from a file runs its scripts after you have reviewed them; a
  file carries no review, so without the flag a collection with scripts is
  not run, and nothing is sent.

- **The vault from the command line**: a workspace backup brings its vault,
  or `--vault-file` names an exported one; the passphrase is read from
  `WAYFARER_VAULT_PASSPHRASE`, never from an argument. Every request goes
  straight from Node: the Local Bridge adds nothing there.

### Changed (the road a request takes)

- **How a request is sent now lives in the shared engine**, so that the
  command-line runner, coming next, sends exactly as the app does: the
  scripts in their order, what they set, the vault, the check that no
  secret's placeholder reaches the network, the route, the assertions, and
  what history keeps. Nothing you see in the app changes; before, this was
  part of the app alone and a second runner would have had to copy it.

### Added (routes)

- **A route for every request: Direct, Local Bridge or Auto.** A request
  may name its own (the composer's **Route**), a collection may name one for
  its requests (its settings, **Route**), and otherwise the device's applies
  (Settings → Local Bridge → **Route**, which replaces the switch "Route
  requests through the bridge"). Before, the bridge was on for every request
  or for none, and a request the browser could not send just failed.

- **Auto is the default.** It sends from the page, and when the page gets no
  answer, through the Local Bridge: at once when the request cannot have
  reached the server (the browser's preflight failed first) or is a GET,
  HEAD or OPTIONS; otherwise it asks first, since the server may have
  received it. A response, whatever its status, is never sent again. With
  no bridge token in the tab or the vault, Auto is Direct.

- **Each response says where it came from**: Direct or Via bridge.
- A stored "bridge on" reads as the route Local Bridge; "off" reads as Auto.
  A collection's route is written to its file and checked on import; no
  stored data changes shape (the database stays at version 13).
- CONNECT, TRACE and TRACK need the route Local Bridge (the message says
  so); an OAuth token request that gets no answer says to send it through
  the bridge.

### Added (Local Bridge 2.2.0)

- **Pairing.** The bridge prints a pairing code when it starts; type it in
  Settings → Local Bridge and press Pair, and the bridge gives the page its
  token, which is saved as a typed one is (in the vault while it is
  unlocked). Nothing to copy. A code works once, and three wrong codes in a
  row lock pairing for a minute. Pasting the token still works.

- **HTTPS on loopback**: `--cert` and `--key` start the bridge over HTTPS
  with a certificate of yours. Safari does not reach `http://127.0.0.1`
  from the hosted app; the bridge's README shows how to make one with
  `mkcert` or `openssl`. The bridge makes none itself.

- **Settings → Local Bridge explains Chrome's question** about the local
  network before it is asked: allow it, the bridge is on this computer.
- The bridge answers a preflight that asks for the private network
  (`Access-Control-Allow-Private-Network: true`).

### Added (Local Bridge 2.1.0)

- **Timings through the Local Bridge.** The Timings tab shows the name
  lookup, the TCP connection, the TLS handshake, the wait for the first
  byte and the rest of the response, measured by the bridge on its own
  connection. Before, a request through the bridge had no breakdown at all
  ("CORS-limited timings").

- **Do not verify the server's certificate**, a setting of a request, in
  the composer beside Follow redirects. Through the Local Bridge such a
  request accepts any certificate (self-signed, expired, for another name);
  the request and its response carry a red "TLS verification off" pill.
  Sent directly it changes nothing: a browser always verifies. A request a
  script sends and an OAuth token request are always verified.

- **A `Host` header of your own is sent through the bridge.** Before, the
  bridge took it off and the composer said so.

- **`--ca <file>`** starts the bridge trusting your own certificate
  authority besides the public ones.

- **`HTTP_PROXY`, `HTTPS_PROXY` and `NO_PROXY`** are honoured by the bridge,
  through Node's own support: the bridge now needs Node 22.21, or 24.5 and
  later (before: 20.19).
- These are additions to protocol 2. Local Bridge 2.0.0 would refuse the
  new field and drop the `Host` header, so the app reads the bridge's
  `/health` first and, for a bridge that lists neither, sends nothing and
  says to update it. A request that needs neither works with 2.0.0 as
  before.
- The composer's note for the Local Bridge names the `Accept-Encoding` the
  bridge adds.

### Fixed

- **Deleting a folder deletes the folders inside it.** Before, they moved up
  one level with their requests, which was written when the list showed
  every folder side by side; since folders are drawn inside their folder, a
  deleted folder left its inner folders standing where it had been. The
  question before the deletion now says how many folders and requests go
  with it.

- **Duplicate on a folder copies the folders inside it**, at every depth,
  each with its requests and in its place. Before, the copy held the
  folder's own requests only.

### Changed (Local Bridge 2.0.0, protocol 2)

- **The Local Bridge relays bytes.** A file, a multipart form and a binary
  body can be sent through it; before, the app refused them ("cannot relay
  a file or multipart body yet"). A response comes back as the bytes the
  server sent: before, the bridge read every body as UTF-8 unless its type
  looked binary, so text in another charset and binary data under a text
  type were damaged.

- **A compressed response through the bridge is decoded** (gzip, deflate,
  Brotli) and shown with both sizes. Before, it was passed on compressed and
  read as text. The 25 MB limit holds for the decoded body too.

- **The request's timeout holds through the bridge.** Before, the bridge
  waited its own 30 seconds whatever the request said.

- **The page and the bridge must be of the same protocol, and say so when
  they are not.** This version of the app needs Local Bridge 2.0.0: with an
  older one a request fails with "does not speak protocol 2", and Settings →
  Local Bridge → Test connection names the bridge's version and says which
  of the two to update. Nothing is sent to a target in that case. Update the
  bridge with the app (`git pull`, then `npm run bridge`).
- The bridge's folder is `packages/bridge` and its package and command are
  `wayfarer-bridge` (before: `local-bridge`, `wayfarer-local-bridge`). Its
  token file stays where it was, `~/.wayfarer-local-bridge/token`.

### Changed

- **A collection runs in the order of its list, and the list is in the order
  of a Postman file.** A folder's folders and requests are now one list: a
  request can stand before a folder, between two folders or after them, and
  drag or Alt+Arrow moves a row among both kinds. Before, the list showed a
  folder's folders first and then its requests, a run sent them that way,
  and an imported Postman or Insomnia file whose requests stood before a
  folder lost that order (the import report said so). Newman sends such a
  file in the file's order, and so does a run now; an export for Postman
  writes the order back.

- **A folder inside a folder is shown inside it.** Only an imported file can
  hold one. Before, the list showed every folder of a collection side by
  side, at the top.
- A new folder, a new request and a copy go to the end of the collection's
  numbering, after every folder and request there is. A copy of a folder
  keeps its requests in the places they had.

- **Nothing stored is removed.** The database goes to version 13: each
  folder's folders and requests are numbered again as one list, folders
  first, so the list looks as it did. A collection file or a workspace
  backup written by an earlier version numbers the two kinds apart; imported
  now, the folders and requests of one parent may stand in another order.

## [2.3.0] - 2026-10-13

A workspace to work in all day. Several requests are open at once, in tabs
that are still there after a reload. A collection or a folder runs as a
whole, with iterations, a data file and reports. A response that is an event
stream is listed as it arrives, and a `ws://` address is a WebSocket to talk
to. A body can be a GraphQL query, checked against the server's schema and
completed from it. Through the optional Local Bridge, redirects are shown
hop by hop and cookies are kept as a browser keeps them.

**Nothing stored is removed by this version.** The database goes from
version 10 to 12: it gains the stores of the tabs and of the cookie jar.

**What to know before you rely on it:**

- A tab is stored as you type, before you save: a token typed into a
  request is text in this browser's storage. Cookies of the jar are too.
  Put what must not be there into the vault.
- The cookie jar and the list of redirects need the Local Bridge, and the
  jar needs Local Bridge 1.1.0, which comes with this version. A browser
  shows a page neither.
- A request that holds a vault secret is not followed by a redirect to
  another host; the redirect is the response.
- A collection run goes in the order of the list, a folder's folders before
  its requests. A Postman file may have them in another order.
- Two libraries are new, `graphql` and `graphql-language-service` (MIT).
  They are fetched with the first GraphQL schema, not with the page.
- The first bundle is 1,362,406 B (351,713 B gzip), 6.4% more than 2.2.0:
  the tabs, the run's view, the event list, the WebSocket view, the cookie
  jar and the GraphQL pane. The size budgets are reset to this baseline
  (warning at 1,430 kB, error at 1,498 kB, 386,800 B gzip).

### Added

- **GraphQL.** A body can be a GraphQL query with its variables: choose **GraphQL** in the Body tab. The query has its own editor, the variables a JSON one, and the request is sent as the one JSON object a GraphQL server reads; `{{variables}}` are replaced in both before that JSON is made. **Fetch schema** asks the request's address for its schema, with the request's own headers, auth and scripts, and without writing anything to history. With a schema the query is checked as you type (a field the schema does not have is underlined and named under the editor), the editor completes fields and arguments, and the schema is listed under the editor: each type with its fields, their arguments and what the schema says of them. A query that does not parse is said without any schema. A schema is kept for its address until the page reloads. A Postman collection's GraphQL body imports as one and exports as one; it used to become JSON text. Two libraries came with it, `graphql` and `graphql-language-service` (MIT, with three small MIT packages); they are fetched with the first schema and are not in the first bundle. See `docs/graphql.md`.
- **A cookie jar, for requests sent through the Local Bridge.** A response's `Set-Cookie` was shown and forgotten, so an API that signs you in with a cookie needed the header copied by hand. Through the bridge the app now keeps what responses set and sends it with later requests to the cookie's domain and path, by the rules browsers follow (host-only and `Domain` cookies, `Path`, `Secure`, `Max-Age` and `Expires`, the `__Secure-` and `__Host-` prefixes). On a redirect, a cookie one hop sets goes out with the next. **Settings, Cookies** lists the jar: change a value, delete a cookie, delete all. Your own `Cookie` header is sent as written and its names win. Sent directly, nothing changes: a page cannot read or fill the browser's jar, and the pane says so. Cookies are kept in this browser's storage as text, like a credential typed into a request; history and exports hold them masked, and a cookie whose value holds a vault secret is kept in the tab's memory only. There is no list of public suffixes: `Domain=com` is refused, `Domain=co.uk` is not. Scripts are not given the jar (`pm.cookies` stays unsupported). Needs Local Bridge 1.1.0, which comes with this version and lists a response's headers one by one; an older one joins `Set-Cookie` headers, and nothing of that is kept. See `docs/browser-limits.md`, "Cookies".
- **Through the Local Bridge, a response's headers are shown one by one.** Two `Set-Cookie` headers were one line joined by a comma.
- **A HAR lists cookies** when it holds the `Cookie` and `Set-Cookie` headers unmasked (an export with credentials). The lists were always empty.
- **Redirects, hop by hop, through the Local Bridge.** Through the bridge a redirect came back as a 3xx and you sent the next request yourself. The app now follows it, 20 redirects at most, each hop as a request of its own through the bridge, and the response lists each one: its status, the address that answered, and its `Location`. A request has a new setting, **Follow redirects**, on unless you switch it off; off, the first 3xx is the response. Sent directly, a request is followed by the browser as before, which shows a page only where it ended, and the setting says so. 301 and 302 turn a POST into a GET, 303 any method but GET and HEAD, 307 and 308 repeat the request; a hop to another origin goes without `Authorization` and `Cookie`. The Local Bridge itself is unchanged: any version relays a hop. See `docs/browser-limits.md`, "Redirects".
- **A request with a vault secret is not followed to another host.** When a redirect would take such a request to another name or port, or to the same host without TLS, the app stops there and the redirect is the response, with a line that says why. A redirect is the server's word, and the secret was written for the host you named. To send the request on, put the new address into it.
- **Collection runs.** **Run…** in the menu of a collection or of a folder opens a tab that runs its requests one after another, in the order of the list. Each request is sent as Send would send it: its scripts, its assertions, the review of imported scripts, the vault. Choose a number of iterations, a delay between requests, **Stop on the first failure**, and a **data file** (CSV with a header line, or a JSON list of objects; 10 MB at most): each iteration gets a row, which a script reads with `pm.iterationData` and a request with `{{name}}`. `pm.execution.setNextRequest` and `pm.execution.skipRequest` now move a run as they move Postman's; each point was checked against Newman 6.2.3. A table fills as the results arrive, with each failed test and its message; **Cancel run** stops within one request. When a run has ended it can be saved as JSON, as JUnit XML for a CI server, and as a HAR 1.2 file, masked as history is. A run is not written to history, its tab is not stored, and it goes on while you work in another tab.
- **Event streams (SSE).** A response of type `text/event-stream` used to appear only once the server ended it, as one text. It is now listed event by event as it arrives: id, event, data, and the time since the response began. The request is sent as any other, with its headers and auth (it is read with `fetch`, not `EventSource`). **Stop** ends a stream and keeps what arrived as the response; **Reconnect** sends the last id as `Last-Event-ID`. The request timeout applies until the first byte. The list holds the newest 500 events, and the Body tab the first megabyte. Through the Local Bridge a stream is shown when it has ended.
- **WebSocket.** An address that starts with `ws://` or `wss://` is connected to: the Send button becomes **Connect**, and the tab shows the connection. You can name subprotocols, send text (or text that must be JSON) with `{{variables}}` replaced, and read a log of every message sent and received with its time and size; when the connection ends, the log has the close code and what it means. A browser adds no header to a WebSocket's handshake, so the request's headers and auth do not go with it, and a vault secret cannot be sent in an address or a message: such a one is refused. Nothing of a connection is stored.
- **A run asks before a vault secret goes to a host a script changed.** A send has asked this of its own pre-request script since v2.1.0. A run compares each request with the variables as they were when the run started, so a script of one request that sets the host of the next is asked about too, once for each host; "Don't send" ends the run.
- **Tabs in the composer.** There was one request at a time: opening a saved request or a history entry replaced what you were working on, changes and response with it. Now a strip above the composer holds a tab per request, each with its own request and the response it last received. **New tab** (Alt+T, Option+T on a Mac), **Duplicate tab** and **Close tab** (Alt+W) are beside the strip and in the command palette; the browser keeps Ctrl/Cmd+T and W for its own tabs, so the app does not use them. A tab shows the method and the saved request's name, or else the address, and a dot when it holds changes that are not saved; closing such a tab asks first. A saved request that is already open goes to its tab, with your edits; a request opened while the open tab has unsaved changes gets a tab of its own. A tab of a saved request says where the request is kept (collection / folder / request). You can leave a tab while its request is on its way: open, switch to or send from another tab, and the response is in the tab that sent it when you come back. Closing a tab that is waiting for a response asks first, and cancels the request.
- **Tabs are kept over a reload.** Each tab is stored in this browser a moment after it changes: the request in it, whether it has unsaved changes, and the saved request it belongs to. After a reload the tabs are back in their order with the same one open, and a tab shows the response of its last send as history kept it. No response and no secret's value is stored with a tab; a variable is stored as its name. A file chosen for a body and never saved has to be chosen again. Two browser tabs of the app share the same tabs: one opened, closed or edited in one appears so in the other, and each browser tab keeps its own open tab. **Reset all data** removes them. The database is version 11; nothing stored before is changed or removed.
- **What you type into a tab is now stored before you save it.** A request being composed used to live in the page's memory until you saved it. A tab is stored as you type, so a token typed into the Auth tab or a header is plain text in this browser's storage from that moment until the tab is closed, as it always was in a saved request. A vault secret is not affected: a tab holds its reference, never its value. A cURL command pasted into the address field is in the open tab like any other request, credentials included; it is still not saved to a collection or to history (the claim on a pasted cURL command said "stores nothing", and now says this). The tabs are not part of a workspace backup (the claim on backups now names what is).
- **A script in a restored tab runs only if it was allowed when the tab was stored.** With each tab the app stores the SHA-256 of every script in it that was allowed to run. After a reload, a script whose digest is not in that list waits for a review, like a script of a history entry.

### Changed

- **The database is version 12.** It adds the store of the cookie jar and removes nothing: what a version 11 database holds is kept.
- **Scripts are ready for collection runs; the run itself comes next.** `pm.iterationData`, `pm.info.iteration`, `pm.info.iterationCount` and, in Postman's older sandbox, `iteration` and `data` now read what a run gives them: the row of its data file and the number of the iteration. A data file's value wins over an environment's in `pm.variables` and in `{{…}}`. In a single send nothing changes: there is no data, and the iteration is 0 of 1. The engine's global object therefore holds seventeen names of the app's, not sixteen: `data` is new, a plain object, empty outside a run. `docs/postman-compatibility.md` says how `pm.execution.setNextRequest` and `skipRequest` will move a run, each point checked against Newman 6.2.3.
- **Settings is a list of sections with one section's pane beside it.** It was one narrow column that scrolled: fifteen cards under each other in a 540 px dialog, with history size, the vault's idle lock and the unresolved-variable switch all filed under "Network". Now: General, Requests, History, Data and storage, Vault, Local Bridge, Shortcuts, About, and a Danger zone of its own at the foot of the list. The dialog keeps one size from pane to pane. On a phone the list is the dialog, a section opens in its place, and "All settings" goes back. Up, Down, Home and End walk the list.
  - **The Local Bridge is a pane of Settings**, not a second dialog that closed the first. The toolbar's bridge button opens Settings there. Nothing is stored until **Save**, which is offered only when something changed; **Discard** puts back what is stored; a bridge switched on with no address is refused with the reason; and a failed **Test connection** says what to check. The token has a show and hide button, and the pane says where the token is kept.
  - **Theme: System, Light or Dark.** System follows your device and changes when it does. **A browser that never chose a theme now follows the system; it was always dark.** A theme you chose before stays chosen.
  - Number settings say their unit (ms, requests, minutes). Storage is shown as a bar with sizes a person reads ("3.6 MB used of 10 GB"); it said "3.6 MB of 10243.6 MB".
  - New: **Clear history** in the History pane (it was only in the history drawer), and **About** links to the changelog, the trust center, the source and the licences.
  - **Fixed in Settings, found by scanning each pane:** the shortcut keys were 4.2:1 on their background and are the primary text colour now; the small grey text and the red button of the danger zone were under 4.5:1 on its red tint, which is a red border now.

### Security

- **The Local Bridge's token is no longer kept as plain text (F83, #266).** It was in this browser's `localStorage`, where anything that can read the app's storage could read it. It is a vault secret now, "Local Bridge token", when the vault is unlocked; with the vault locked or with no vault it is kept in the tab's memory and you enter it again after a reload. A send through the bridge asks for the vault's passphrase when the token is in the vault and the tab does not have it. **A token stored by an earlier version is removed, not moved: enter it once more in Settings, Local Bridge.**

### Fixed

- **A tab did not notice that its saved request was renamed, moved or deleted.** A tab held a copy of its saved request from when it was opened. Renamed in the list, the tab kept the old name; moved to another folder, it was still sent with the old folder's auth, variables and scripts; deleted, the tab still claimed to belong to it. All three lasted until a reload. A tab now follows its saved request at once, also when the change was made in another browser tab; a tab whose request was deleted keeps what it held, as a request that is not saved, and a script of it that waited for a review still waits.
- **A script that hit a limit could stop another tab's script.** Every script ran in one worker. When a script ran out of time or memory the worker was ended, and a script of another tab, or of a collection run, that was running at that moment ended with it: "Script execution was stopped." Each running script now has a worker of its own; one is kept for the next script, so scripts that follow each other start as fast as before.
- **Reset all data could leave one record behind.** A request that was still on its way when you confirmed the reset, or a tab edited a moment before, could write after the database was deleted and before the page reloaded: the write made the database again, with that history entry or that tab in it. After a reset that succeeded, the page now writes nothing until it has reloaded.
- **"Start a new request instead" could be unreadable in the dark theme.** The link above the composer of a saved request was drawn in the browser's own button colours; in Safari's engine on Linux that was dark text on a dark page. It, "Send anyway" and "Reveal" have the app's link colour now.
- **A secret with a `^` in it was not masked where a server sent back the path it was in.** History and exports look for each secret in every form it can take on the wire. For a value inside a URL's path they looked for `^` as it is; a browser of today writes it as `%5E`, and that form was not looked for. A response that repeated such a path (an echo, an error page) was stored with the secret readable, percent-encoded. Both forms are masked now.
- **The Timings tab shows the open tab's own request.** The phases and sizes of a request (DNS, connect, waiting, download) were kept once for the whole app: after a send in one tab, every other tab's Timings showed that request's numbers under its own response. Each tab keeps the timings of its own last send now, and a tab that has not sent shows none.
- **A line break or a tab in a variable's value is no longer dropped from the address.** With `{{note}}` in a query and a value of two lines, the server received the two lines run together: a browser takes tabs and line breaks out of an address before it sends. They are sent percent-encoded now (`%0A`, `%0D`, `%09`), as Postman sends them. In the part of the address that names the host such a character is refused ("Please enter a valid URL") where it used to vanish, so `api⏎.test` is no longer sent to `api.test`.
- **Offline, the editor opens again (F84, #269).** After one visit the app loaded with the network off, but 20 of its 28 lazily loaded files were never kept for offline use, the editor among them: the service worker recognised a file by an upper-case hash in its name, and the build gives most lazy files a mixed-case one. The body editor did not open offline. The worker keeps them now, including the ones a first visit loads before the worker has taken over the page. What is still not there offline is a part of the app this device never loaded; the Trust Center's known limitations say so.
- **The page no longer starts dark and then turns light (F85, #270).** The page was always first drawn in the dark theme, and changed to the theme in use when the app had started: with the light theme, every load began with a dark page that faded to light. Since the theme follows the system by default, that was every load on a device set to light. The theme is now set before anything is drawn.
- **Two warnings Angular wrote to the console in development are gone, with what caused them.** The Params rows were destroyed and rebuilt at every keystroke in the address, and the header rows whenever their list was replaced; both are updated in place now (NG0956). And the command palette held two actions with one id ("New Request", and "New Request in" a selected collection), which Angular warns about (NG0955): each has its own.

## [2.2.0] - 2026-10-12

Bring your work in, and take it out. Wayfarer reads Postman collections and
environments, Insomnia exports, OpenAPI and Swagger descriptions, cURL
commands and HAR files, each with a report of what it could not keep before
anything is stored, and writes cURL, code for three targets, Postman files
and HAR. A collection and a folder can hold auth, variables and scripts for
the requests in them. Two auth types are new: AWS Signature Version 4 and
OAuth 2.0.

**Collections saved by 2.0 or 2.1 are removed the first time this version
opens**, and the page says so: a stored collection, folder and request did
not hold what inheritance needs. Environments, secrets and history are
kept. Collection and backup files are format 3; older files are refused.
See "Changed" below. Nothing else stored changes shape.

The size limits of the page were reset to what it measures now: 1,279,928 B
(325,687 B gzip), 54,698 B more than 2.1.0, for the import and export
dialogs, inheritance, and the two auth types. The importers (157 kB, with
the YAML reader), the code generators, the Postman exporter and the HAR
builder are fetched only when they are used.

Not checked on a deployed site, since no 2.x release has been deployed
yet: the OAuth 2.0 callback page as Cloudflare serves it, and the sign-in
window in Safari itself. `docs/runbook.md` says what to look at after the
first deploy.

### Added

- **A collection and a folder can hold auth, variables and scripts for the requests in them (P4.9).** Right-click a collection or a folder and choose **Settings**. Before this, auth and scripts could only be set request by request, and only a collection had variables (under "Variables", which is now a tab of Settings).
  - **Auth.** The Auth tab of a request has a new type, "Inherit from parent": the request is sent with the auth of the nearest folder that sets one, and otherwise with its collection's. The tab says what will be sent and where it comes from. A request made in a collection starts with it. A request set to "None" sends none, whatever is above it, and one that inherits in no collection sends none.
  - **Variables.** A folder's variable wins over its collection's and loses to the active environment's; of two folders, the nearer one wins. A script reads it with `pm.variables.get`; no object of `pm` writes one (Postman has no folder variables).
  - **Scripts.** A send runs the collection's pre-request script, then each folder's from the outside in, then the request's own, each with the variables the one before left; the post-response scripts run in the same order. A pre-request script that ends in an error stops the send, whichever it is, and the Tests tab names it.
  - **The review covers them.** An imported collection's own script and its folders' wait for the review like its requests', and a request without a script of its own is held back by them. The review dialog lists all of them. The question before a vault secret goes to another host compares the request before the first of these scripts with the request after the last.
  - **Exports mask them.** A credential typed into a collection's or a folder's auth, or into a folder variable with a credential's name, is written as `***` unless the export is "with credentials".

- **Every import shows a report before anything is stored (P4.1).** Whichever Import button you press, the file takes one road: it is read and checked in a worker, so the page stays responsive on a large file; a dialog then says what the file is, how many collections, folders, requests and environments it will add, and what of it could not be kept; and only **Import** stores it. Cancel stores nothing. Before this there were three roads: the Collections panel and the Environments panel each had a dialog of their own, and **Settings imported environments at once, with no preview and no way back**.
  - The report warns about a script that uses a part of Postman's API the app does not have (`pm.cookies.jar`, `require('xml2js')` and the other rows `docs/postman-compatibility.md` lists as not supported), naming the request, folder or collection.
  - A file of no known format is refused with a message that names the formats that are read. A workspace backup picked here is pointed to Settings.
  - A collection file picked with the Environments panel's Import (or the other way round) is imported as what it is.
  - Measured in Chromium on a laptop: a 5 MB file of 5,000 requests in 100 folders shows its report after 0.3 s and is stored after 1.4 s.
  - See [`docs/import.md`](docs/import.md).

- **Copy as cURL carries the body in every mode, and the request can be copied as code (P4.6 a, [#88](https://github.com/AshwinSathian/wayfarer/issues/88)).**
  - **Fixed: a multipart form and a file body were left out of the copied cURL command without a word**, from the composer and from the response's Export menu. The command now has `--form-string` for a text part, `-F 'name=@"file"'` for a file part, `--data-binary '@file'` for a file body, and `--data-urlencode` per field for a form. A file is named, not embedded: run the command where the file is.
  - **Fixed: `HEAD` was copied as `-X HEAD`**, with which curl waits for a body that never comes. It is `--head`.
  - New in the same menu: **Copy as JavaScript (fetch)**, **Copy as Python (requests)**, **Copy as HTTPie**, with credentials masked. The generators are fetched the first time one is used.
  - A value that starts with `@` is never placed where curl or HTTPie would read it as a file. HTTPie cannot be told that such a value is text, so for such a request it copies a comment that says so instead of a command.
  - **Fixed before any release: the comment copied in place of a command could run code in zsh (F70, [#241](https://github.com/AshwinSathian/wayfarer/issues/241)).** For a request that curl or HTTPie cannot be given safely, a comment line is copied that names the form part or the header. The name was in double quotes. bash reads the line as a comment; zsh at a prompt, the default shell of macOS, runs `#` as a command and expands `$(…)` and backticks in its arguments first, so a part named `a=$(…)` in a request from someone else's file ran when the line was pasted. The name is now in single quotes, which no shell expands.
  - Tested by running it: the copied command, run by bash against a local server, sends what the app sends for twelve requests covering every body mode. See [`docs/export.md`](docs/export.md).

- **A cURL command becomes a request, and a HAR file imports (P4.5).**
  - **Paste a cURL command into the address field** and the composer becomes the request it describes: method, address, headers, body, and Basic auth from `-u`. Nothing is stored. Before this, the text was pasted into the address as it was.
  - **Import a cURL command** with the new terminal button in the Collections panel: the import dialog takes the command, shows its report, and stores a collection with the one request on Import.
  - **A HAR 1.2 file** picked with Import becomes a collection with one request per entry. The file picker now also offers `.har` files.
  - Read: `-X`, `-H`, `-d` and its `--data-*` forms, `--data-urlencode`, `-F`, `--form-string`, `-u`, `-b`, `-A`, `-e`, `-G`, `--url`, `-I`; bash quoting (with `$'…'`) and cmd quoting (with `^`); line continuations. `--compressed` is left out with a note and `-k` with a warning; any other option is left out and said.
  - **The command is read, never run, and no file it names is opened.** A body or a part that comes from a file is named for you to choose again.
  - A command copied with "Copy as cURL" pastes back as the same request.
  - See [`docs/import.md`](docs/import.md).

- **A collection and an environment export as Postman files (P4.6 b).**
  - **A collection:** right-click it and choose **Export for Postman…**. The file is a Postman Collection v2.1 file with the collection's folders, variables, auth and scripts at every level, and each request with its address, headers and body in every mode. A request set to "Inherit from parent" has no auth of its own in the file, which is how Postman says it.
  - **The dialog says first what Postman's format has no place for**: the assertions of the Tests tab (Postman has tests only as scripts), a folder's variables (written, but Postman's runner does not read them), and files, which are named and not included.
  - **Credentials are masked** as in the app's own collection file, unless you tick "Include credentials". A vault secret is never written.
  - **An environment:** in "Export environments", choose "File for: Postman" and the environment. A protected variable is of Postman's type `secret`, with no value unless you ask for plain text.
  - **Tested by running it:** a collection with every body mode, and auth and scripts at three levels, is exported and run by Newman, Postman's own runner; its 26 test results are the ones the app's engine gives for the collection.
  - The collection's menu has one more entry. The exporter is fetched the first time a Postman file is asked for. See [`docs/export.md`](docs/export.md).

- **Postman collections and environments import (P4.2).**
  - **A Postman Collection v2.0 or v2.1 file** picked with Import becomes a collection: its folders, variables, auth and scripts at every level, and each request's address, headers and body. A request with no auth of its own inherits, as in Postman.
  - **A Postman environment file** becomes an environment. **Postman's globals** become an environment named "Postman globals", and the report says so: an import does not write over your own globals.
  - **The report says what could not be kept**: an auth type the app does not have (it is left out and sends none; it does not start to inherit another level's credentials), path variables (`/users/:id` becomes the value the file gives, or `{{id}}`), a query parameter that is switched off, a GraphQL body (kept as its JSON text), files, saved responses, a request with no address, and scripts that use what the app does not have.
  - **Scripts are imported, not approved**: they wait for your review.
  - A Collection v1 file is refused with a message that says to export v2.1 from Postman. A file that starts with a byte order mark, or is in UTF-16, is read.
  - **Tested with files other people wrote:** Newman's own integration collections, six of Adyen's API collections and Microsoft Graph's (51 collections, 12 environments) all import; each collection, exported as a Postman file and imported again, is the same collection; and twelve of Newman's collections, run as imported, give exactly the test results Newman gives. The 33 others are listed with the reason each is not compared. Seven of those reasons are faults of the app's script engine that this comparison found ([#248](https://github.com/AshwinSathian/wayfarer/issues/248)); they are not fixed here.
  - A folder and a request can hold a description. It is kept from a file that had one and written back by an export; the app does not show it yet. Nothing stored changes shape.
  - See [`docs/import.md`](docs/import.md).

- **Insomnia exports import (P4.4).** An export in format 4 (JSON or YAML, which older versions of Insomnia write) or format 5 (YAML, `type: collection.insomnia.rest/5.0`) takes the road of every import: a report first, then Import.
  - Kept: folders in folders, requests with their method, address, query, headers and body (text, a form, a multipart form, a file, GraphQL as its JSON), descriptions, and Basic, Bearer and API key auth. A request with no auth of its own inherits its folder's, as Insomnia sends it.
  - `{{ _.name }}` and Insomnia's other ways to write a variable become `{{name}}`. The base environment becomes the collection's variables, each environment under it an environment, a folder's environment the folder's variables.
  - Not kept, and said in the report: Insomnia's scripts (they call its own `insomnia` object, which the app's engine does not have), template tags (`{% response … %}`) and filters, a folder's headers, auth types the app does not have, and gRPC, WebSocket and Socket.IO requests.
  - Tested with 64 files from Insomnia's own repository: the 58 that are exports import, each with the folders, requests and environments a count of the file gives.
  - **A YAML file is read**, with three limits a JSON file does not have: it may be 1 MB (a YAML reader needs far more memory per byte; a file written to be dense took a gigabyte per megabyte when measured), a file that repeats itself through aliases 100 times or more is refused (a "billion laughs"), and a tag makes nothing but text, numbers, lists and maps. The Import buttons now offer `.yaml` and `.yml` files.
  - The message for a file that is not JSON now says "neither JSON nor YAML that can be read", and the message that names the formats names Insomnia's.
  - The YAML reader (`yaml` 2.9.1, ISC) is in the import worker, which is fetched when a file is picked or a cURL command pasted: the worker is 144,444 B (46,734 B gzip), from 36,094 B. The page's first load is 45 B larger.
  - See [`docs/import.md`](docs/import.md).

- **OpenAPI and Swagger descriptions import (P4.3, [#78](https://github.com/AshwinSathian/wayfarer/issues/78)).** An OpenAPI 3.0 or 3.1 description, or a Swagger 2.0 one, in JSON or YAML, picked with any Import button becomes a collection with a request for each operation. Before this such a file was refused as "not a file Wayfarer can import". With it, every importer the plan names is there: Wayfarer's own files, Postman, Insomnia, OpenAPI, cURL and HAR.
  - **A request per operation, in a folder per tag.** The first server is the collection's variable `baseUrl`, and every address starts with `{{baseUrl}}`; a path parameter (`/pets/{petId}`) is the variable `{{petId}}`. Query and header parameters carry the value the file gives (an example, a default, the first of an enum).
  - **A body is written for you.** A JSON body is the file's example, or a value written from the schema: each property with its example or default, and under that a value of its type. A form and a multipart form get their fields from the schema, a file part where the schema says binary.
  - **Auth from the security schemes**: an API key in a header or the query, HTTP Bearer and Basic, on the collection for the file's own `security` and on a request for an operation's. The file holds no credential, so the value is a variable to fill in (`{{apiKey}}`, `{{bearerToken}}`). OAuth 2.0, OpenID Connect and the others the app does not have are left out and said.
  - **Nothing is fetched.** A `$ref` is followed only when it points inside the file. One to another file or to an address is never requested: the importer has no code that could. What it would have described is left out, and the report names each such reference. A schema that holds itself ends there.
  - **No parser library was added** (three were measured; the plan's section 16 has the numbers): the importer is 9,591 B of the app's own code in the import worker (154,248 B with it), fetched when a file is picked, and `npm audit` still reports 0.
  - A description in YAML may be 1 MB, like every YAML file; a larger one is refused with a message that says to convert it to JSON, which may be 10 MB. A Swagger 1.x file, and a description with no operation, are refused with a message.
  - Tested with files other people wrote, at pinned commits: the Petstore as Swagger 2.0 (20 operations), OpenAPI 3.0 (19) and OpenAPI 3.1 (6), and ten of the OpenAPI Specification's own examples. Each of the twelve with operations imports with exactly as many requests as a count of its paths and methods gives.
  - The README's limitation "No OpenAPI import yet" is gone. See [`docs/import.md`](docs/import.md).

- **AWS Signature Version 4 (P4.8).** The Auth tab, and the Settings of a collection or a folder, have a new type, **AWS Signature**: an access key, a secret key, a region, a service, and a session token for temporary credentials. Before this a request to an AWS API, or to anything else that checks Signature Version 4, could not be signed here.
  - **The request is signed as it is sent**, after variables are replaced, scripts have run and the body is made. The app adds `X-Amz-Date`, `Authorization`, `X-Amz-Security-Token` when there is a token, and for S3 the body's hash. It signs the address, `Host`, those headers, `Content-Type`, your `x-amz-` headers and the body's bytes, a file's included.
  - **A multipart form cannot be signed**: the browser writes its boundary as it sends. The send is refused with a message that says so, and nothing is sent.
  - The secret key and the session token are masked in history and in an exported collection like any credential. "Copy as cURL" and the request as code carry no signature: a copied one would be refused minutes later.
  - A Postman file's `awsv4` auth and an Insomnia export's AWS IAM auth are imported as this type (both were left out with a warning before), and the Postman export writes it.
  - Held to AWS's own test suite: twenty of its cases, at a pinned commit, give the suite's canonical request, string to sign and signature. In the built app, in three browsers, the signature that arrives at a local server is computed again by other code from the request that arrived.
  - See [`docs/auth.md`](docs/auth.md), which is new and also says what the other auth types send.

- **OAuth 2.0 (P4.7, half of [#85](https://github.com/AshwinSathian/wayfarer/issues/85)).** The Auth tab, and the Settings of a collection or a folder, have a new type, **OAuth 2.0**. The app gets an access token from your identity provider, sends it as `Authorization: Bearer`, and renews it. Before this you fetched a token elsewhere and pasted it into Bearer Token.
  - **Three grants.** Authorization Code with PKCE: **Get token** opens the provider's sign-in in a window, and the app exchanges the code that comes back. Client Credentials and Password (marked legacy): the token is asked for when the request is sent. The implicit grant is not offered.
  - **The sign-in window answers only to the tab that asked.** The app takes an answer only when it carries the `state` value it made for that sign-in, and says so when it ignored one. It cannot see the window close: **Cancel sign-in** ends the wait, and so do five minutes. For the code grant, register the redirect URI the Auth tab shows (`<the app's origin>/oauth/callback`) with your client.
  - **Where the token is kept.** With the vault unlocked: as a vault secret, encrypted, listed under Manage secrets. With it locked, or with no vault: in the tab's memory only. History and every export hold `Bearer ***`, "with credentials" included, and a script is shown the mask. **Forget token** removes it.
  - **Renewal.** An expired token is renewed when the request is sent, with its refresh token when it has one; a refresh token the provider replaces is replaced here. With "On a 401, get a new token and send once more" ticked, a refused token is renewed and the request sent one more time.
  - **Token endpoints and CORS.** A token request is sent like your own request: from the page, or through the Local Bridge when it is on. Many token endpoints do not allow a browser's origin; the app then says that the endpoint sent no `Access-Control-Allow-Origin` and that the bridge has no such limit. [`docs/browser-limits.md`](docs/browser-limits.md#oauth) has what you can do.
  - "Copy as cURL" and the request as code carry no token: it is fetched when a request is sent.
  - A Postman file's `oauth2` auth, an Insomnia export's OAuth 2 auth and an OpenAPI description's `oauth2` security scheme are imported as this type (all three were left out with a warning before), and the Postman export writes it back. A token held in a file is not imported. The implicit grant is still left out, and the report says so.
  - Not checked by hand in Safari itself: the tests run in Playwright's Chromium, Firefox and WebKit, against a local identity provider, on the production build with its headers.
  - See [`docs/auth.md`](docs/auth.md).

### Changed

- **The HAR export keeps every text body, shows the file first, and takes several history entries (P4.6 c).**
  - **Fixed: a response that was text and not JSON was left out of the HAR** with the comment "omitted (size or type)": XML, HTML, CSV and plain text are in it now, as received. A JSON body is no longer re-indented either: the file has the text the server sent. A body that is not text, or is longer than 256 KB, is still left out, and the comment says which.
  - **Fixed: the file lacked two fields HAR 1.2 requires** (`cookies` on the request and the response, `redirectURL` on the response), which a strict reader refuses. A test now lists every required field.
  - **Fixed: a form, a multipart form and a file body were left out of the HAR.** A form and a multipart form are written as fields; a file is named.
  - New in a response's Export menu: **Export as HAR…**, which shows the file, with "Include credentials" to choose, before you copy or save it.
  - New in History: a box on each entry, **Select all** for what the search shows, and **Export … as HAR…** for the ticked ones in one file, oldest first. History is stored masked, so that file has credentials as `***`.
  - A HAR written here imports again as the same requests.
  - The builder is fetched the first time a HAR is asked for, and is no longer in the first load.
  - See [`docs/export.md`](docs/export.md).


- The message for a file that is not JSON is now "The file is not valid JSON, so it is not a file Wayfarer can import." for every kind of file; the Environments panel said "File does not contain a valid JSON payload."
- **Collections saved by an earlier version are removed by this update, and collection and backup files are format 3.** A stored collection, folder and request did not hold what the settings above need, so the database goes to version 10 and empties those three stores and the body files only they named. Environments, global variables, secrets and history are kept, and the page says once that collections were removed. A collection file or a workspace backup written by 2.0 or 2.1 (`wayfarer/collection/2`, `wayfarer/workspace/2`) is refused with a message that names the format; nothing converts it. This was decided while the app has no users with data to keep (it is not deployed in any 2.x version). Export a collection again to get a format 3 file.
- A pre-request script's failure now reads "The pre-request script of folder "Admin" failed, so the request was not sent." when the script is a folder's or the collection's.

- **The plan for import, export and sign-in (Phase 4) is split into three sessions.** Nothing in the app changes. The first session lets a collection and a folder hold auth, variables and scripts that their requests inherit, builds the one road by which a file is imported (a report first, nothing stored until you agree), writes the cURL command with every kind of body, generates code, and reads a pasted cURL command and a HAR file. The second brings Postman, Insomnia and OpenAPI files in, and Postman files out. The third adds AWS signatures, OAuth 2.0 and a fuller HAR export. One finding on the way: once the app has a second page (the OAuth sign-in's return page), the offline copy of the app would be replaced by it ([#235](https://github.com/AshwinSathian/wayfarer/issues/235)); nothing is wrong today, and it is fixed before that page is added.

### Fixed

- **On a phone, a history entry with a long address shows that it opens ([#264](https://github.com/AshwinSathian/wayfarer/issues/264)).** Below 768 px a history entry is a row that opens, with an arrow at its end. The address was not cut short there, so a long one pushed the arrow far outside the window (to x = 1355 in a 390 px window), and the address ended without an ellipsis. It is cut short now and the arrow stays in the row.

- **The offline app can no longer be replaced by another page of the site ([#235](https://github.com/AshwinSathian/wayfarer/issues/235)).** The service worker stored the last HTML page a navigation loaded as "the app", to show when offline. The app had one HTML page, so that was right. OAuth 2.0 brings a second, the page the sign-in window comes back to, and after one sign-in the offline app would have been that page. The service worker now leaves that page alone. Found before the page existed; nothing released was affected.

- **A vault secret works in every field of the Auth tab ([#261](https://github.com/AshwinSathian/wayfarer/issues/261)).** **Fixed: a request whose Basic username, API key name, or AWS access key, region or service was a protected variable was not sent**, with the message that its vault secret "could not be read (it may have been deleted)". The secret was there: the app looked for secrets in the password, the token and the key's value only, and never read the vault for the other fields. Nothing was sent wrong; the request was refused. Since 2.0.0.

- **A value a script sets keeps its type ([#248](https://github.com/AshwinSathian/wayfarer/issues/248)).** **Fixed: `pm.environment.set("count", 0)` was read back as the text `"0"`**, by the same script, by the next one and in the next send, so `count + 1` gave `"01"` and a test that compared with `0` failed. A number, a boolean, `null`, an object and a list are now read back as what was set, from `pm.environment`, `pm.globals`, `pm.collectionVariables` and `pm.variables`, as in Postman.
  - The value is stored as its JSON with a mark that says so (`"json": true` on the variable's row, also in an exported file). The Variables editor shows that text; a value you edit there is text again.
  - Where a request holds `{{count}}` the value goes in as its text: `0`, `false`, `null`. An object goes in as its JSON, where Postman writes `[object Object]`.
  - `null` set by a script used to be stored as empty text; it is `null` now, and `{{name}}` of it is `null`, as in Postman.
  - `postman.setEnvironmentVariable` and `postman.setGlobalVariable` do as Postman's: a value becomes text unless it is falsy.
  - All of Newman's collections that use only what the app has now give Newman's results: 17 of 17. #248 is closed.

- **A variable's name may hold any character but a brace ([#248](https://github.com/AshwinSathian/wayfarer/issues/248)).** **Fixed: `{{api/key}}`, `{{first name}}` and any other name with more than letters, digits, `_`, `.` and `-` was not replaced**, though the Variables editor let you give it a value: the request went out with the braces in it. Postman takes any name, and a collection imported from Postman may use one. What stands between braces and is not such a plain name is a variable only when you defined one with that name: a body with another language's templates (`{{ user.name | upper }}`) is sent as written, and the composer does not ask about it.

- **Three faults of Postman's older script sandbox, found by running Newman's own collections ([#248](https://github.com/AshwinSathian/wayfarer/issues/248)).**
  - **Fixed: the older `environment` and `globals` objects did not show a value the same script had just set** with `postman.setEnvironmentVariable` or `postman.setGlobalVariable`, or had cleared. They do now, as in Postman. (`pm.environment.set` does not show in them, in Postman either.)
  - **Fixed: a script with `return` outside a function ended in "return not in a function".** Postman runs a script as the body of a function, so `return` ends it. It does here too.
  - **Fixed: two parts of the older sandbox that the app does not have were not said anywhere.** `postman.getResponseCookie` now ends in an error that names the compatibility page (a page is not shown a response's cookies), and an import warns of a script that uses it. The methods the older sandbox added to arrays, numbers and functions (`['a'].none('d')`, `(56).hex()`) are listed as not supported.
  - Two more of Newman's collections now give Newman's results in the app's engine: 14, from 12.

- **The environments list can be used with a screen reader and on a phone ([#251](https://github.com/AshwinSathian/wayfarer/issues/251)).**
  - **Fixed: a row of the list was a button that held three more buttons** (Use for requests, Duplicate, Delete). That is not valid HTML, and a screen reader is not reliably told of buttons inside a button. A row now holds one button that selects the environment and the three beside it; a click anywhere on the row still selects it, and it looks the same.
  - **Fixed: an environment with a long name pushed the view past the window on a phone.** Below 1024 px the list was as wide as its longest name, so at 390 px its buttons, Import, Export and Save were off screen with no way to scroll to them. The name is now cut with an ellipsis.

- **The editor threw an error into the console some seconds after it appeared (F71, [#242](https://github.com/AshwinSathian/wayfarer/issues/242)).** `[createInstance] … depends on UNKNOWN service ICodeLensCache`, and after it the same for `IInlayHintsCache`. Monaco's JSON and TypeScript services bring every editor feature with them when they start, which is after the first editor exists, and a feature that arrives then cannot find the service it registers for itself. The editor worked; the error was in the console in every browser, and in Safari on every load. Every feature is now registered before the first editor. Nothing more is downloaded: the features were in the editor's files already.
- **A Word, Excel or PowerPoint file in a response was shown as text (F72, [#244](https://github.com/AshwinSathian/wayfarer/issues/244)).** A response whose type had "xml" anywhere in its name was decoded as text, and `application/vnd.openxmlformats-officedocument…` (a .docx, .xlsx or .pptx, which is a zip) has it in "openxmlformats". Such a response now gets the hex view and the download of its exact bytes, like any other binary. XML itself (`text/xml`, `application/xml`, anything ending in `+xml`) is text as before.
- **"Import as duplicate" could lift a folder out of its parent (F73, [#249](https://github.com/AshwinSathian/wayfarer/issues/249)).** A folder inside another lost its place, and landed at the top of the copy, whenever it stood before its parent in the file's order: a folder at place 0 inside a folder at place 1. Every importer makes its collection the same way, so a Postman file did the same.

## [2.1.0] - 2026-10-10

Scripts are back. Pre-request and post-response scripts were switched off
in the hosted app since 1.1; they now run in every build, in a sandbox that
is a JavaScript engine of its own, with Postman's `pm` API, the older
`postman.*` globals and five libraries. What works is listed row by row in
[`docs/postman-compatibility.md`](docs/postman-compatibility.md), and each
row is a test.

Nothing stored changes shape in this version. A collection saved before it
has no list of approved scripts yet, so its scripts wait for one review.

The size limits of the page were reset to what it measures now: 1,225,230 B
(310,823 B gzip), 15,433 B more than 2.0.0, for what scripts need of the
page itself. The engine (503 kB) and the libraries are fetched only when a
script runs.

### Added

- **Scripts run again, in every build, the hosted app included.** Pre-request and post-response scripts were switched off in production since 1.1: the old sandbox evaluated them with `new Function`, which the site's Content-Security-Policy forbids, so they failed without a word ([#58](https://github.com/AshwinSathian/wayfarer/issues/58)). They now run in QuickJS, a JavaScript engine compiled to WebAssembly, in its own worker. The browser never evaluates a script's text. The API is the one that was documented: `pm.environment`, `pm.response`, `pm.test`, the small `pm.expect`, `console`; new are `atob`, `btoa` and `setTimeout`.
- **The sandbox is an allow-list.** The engine's global object holds the JavaScript language and those names. There is no `fetch`, no `XMLHttpRequest`, no `WebSocket` and no worker scope inside it to remove, and a new browser API cannot appear there.
- **Limits.** A script is stopped after 5 seconds, at 64 MB, and when it recurses too deep (about 700 to 1,500 calls, depending on the browser), each with its own message; the next script runs in a new engine. The 64 MB is the size the engine's own memory may reach: the engine's built-in limit turned out not to count what a script allocates, and under it a script could take 2 GB ([#220](https://github.com/AshwinSathian/wayfarer/issues/220), found and fixed before any release).
- The engine (about 500 kB) is fetched the first time a script runs, not with the page, and is kept for offline use after that.
- **Postman's `pm` API in scripts.** `pm.environment`, `pm.globals`, `pm.collectionVariables` and `pm.variables` (`get`, `set`, `unset`, `has`, `toObject`, `replaceIn`, `clear`); `pm.request`, which a pre-request script can change before it is sent (method, address, headers, a text or form body); `pm.response` with `pm.response.to.have.status(...)`, `.header`, `.body`, `.jsonBody` and `.to.be.ok`, `.success`, `.error`; `pm.info`; and `pm.expect`, which is now Chai's `expect`. What Postman has and Wayfarer does not (`pm.cookies`, `pm.visualizer`, `pm.vault`) says so by name when a script calls it.
- **Scripts written for Postman's older sandbox run as they are:** `postman.setEnvironmentVariable` and its siblings, `postman.getResponseHeader`, `tests["name"] = true`, `responseBody`, `responseCode`, `responseTime`, `responseHeaders`, `request`, `environment`, `globals`. A collection of ten such requests gives the same 30 test names and results in Wayfarer as in Newman, Postman's own runner, and a test holds it to that.
- **`pm.sendRequest`.** A script can make a request, for example to fetch a token before the request that needs it. The script engine still has no network: the script asks the app, which sends the request the way it sends yours (no cookies, no cache, no `Referer`, your timeout, the Local Bridge if it is on). At most 10 per run. `pm.sendRequest` never reads the vault: a request that holds a secret's reference is refused and nothing is sent. Each one is a line in the console.
- **What approving a script means is now written down** (`docs/scripts.md`, Trust Center): a pre-request script can change where your request goes (`pm.request`, or a variable the address is built from), and the request carries its secrets there. The sandbox keeps a script away from the browser, not away from the request you let it run beside. Read a script before you trust it.
- **`require` in scripts**, for the libraries Postman scripts use most: `chai`, `crypto-js` (4.2.0), `lodash`, `moment` and `uuid`, and `atob` and `btoa` by that road too. A library runs inside the engine like the script that asks for it, and can reach nothing more. Each is a file of its own (11 to 75 kB), fetched the first time a script names it and kept for offline use; the page itself did not grow. In `crypto-js`, MD5, SHA-1, SHA-256, the two HMACs and the UTF-8, hex and base64 encodings are computed by the app instead of the interpreter, with the same results. Any other module is refused by name: `WayfarerUnsupportedError: require('xml2js') is not supported`. The licences of the five are in `/3rdpartylicenses.txt`.

- **A post-response script sees the request as it was sent.** `pm.request` (and the older `request`) in a post-response script used to be the request as you composed it, `{{variables}}` and all. It is now what went out: variables replaced, the Auth tab's header among the headers, the address the request went to. A vault secret in it reads `***`.
- **A script can set a protected variable without unprotecting it.** `pm.environment.set` on a variable that is a vault secret used to replace the variable's reference with the new value as plain text, in the environment. The value is now encrypted into the same secret and the variable stays protected, so a script that refreshes a token can keep it in the vault. With the vault locked the change is refused and the console says so. A script's value is never stored in place of a protected variable's reference, also when another tab protected the variable a moment before.
- **A list of what works of Postman's script API:** [`docs/postman-compatibility.md`](docs/postman-compatibility.md), 123 rows (79 supported, 27 partial with a note that says what differs, 17 not supported). It is written from the tests themselves, one per row, and CI fails when the two differ, so it cannot say more than the app does. The README's "small `pm` subset" line and its known-limitation bullet ([#77](https://github.com/AshwinSathian/wayfarer/issues/77)) are gone. An error such as `pm.cookies.get() is not supported — see docs/postman-compatibility.md#pm-cookies` now points at a section that exists.
- **Scripts are fast enough, and a test keeps them so.** A script that signs a 1 KB text with `CryptoJS.HmacSHA256`, parses a 1 MB JSON response and runs 50 `pm.test` assertions takes about 40 ms (36 ms in Chrome, 43 ms in Firefox, 40 ms in Safari's engine, on a laptop); the first script of a session, with the engine and two libraries downloaded, about 80 to 140 ms. CI fails if that script ever needs more than 300 ms there.
- **How long each part of a send took**, on one line in the Tests tab when a script ran: `Pre-request script 12 ms · Request 340 ms · Post-response script 8 ms`. The request's own time was already measured without the scripts; now theirs is shown beside it.

### Security

- **The app asks before a script sends a secret to another host.** When the pre-request script of a send has moved the request to another host (by `pm.request.url`, or by a variable the address is built from) and the request uses a vault secret, a dialog names both hosts before the vault is read. "Don't send" sends nothing and puts back the variables that script set, and the old value of a vault secret it replaced, so sending again asks again. This compares one send: a host that an earlier script stored in a variable is not asked about, and `docs/scripts.md` says so. Reviewing a script before you trust it remains the control.
- **Scripts that came from somewhere else wait for you.** The scripts of an imported collection, of one restored from a backup, and of a history entry no longer run when the request is sent. The Scripts tab says so and offers a review: every script of the collection in one read-only view, and "I trust these scripts". The collection then keeps the SHA-256 of each script you approved, and a script runs only if its own digest is there, so a later import that changes one makes it wait again. Scripts you write and save in a collection you made run as before. Saving a script you have not reviewed does not approve it ([#98](https://github.com/AshwinSathian/wayfarer/issues/98)).
- **The sandbox is tested by trying to get out of it.** A suite of escape attempts runs from inside a script in Chromium, Firefox and WebKit, under the production headers: every road to the global object, every network API, dynamic `import()`, a forged result, and changes to built-in objects. The browser makes no request while a script runs ([#59](https://github.com/AshwinSathian/wayfarer/issues/59)).
- **What a script writes is masked like history is.** A vault secret or a credential of the request reads `***` in a script's console output, test names, messages and errors, also when the server sent it back and the script read it from the response. A variable a script sets after the response cannot take a vault secret out of the vault: the secret is masked in the value that is stored.
- A collection saved before this change has no list of approved scripts yet: its scripts wait for one review. Nothing stored was removed.
- The Content-Security-Policy gains one keyword: `script-src 'self' 'wasm-unsafe-eval'`, so that the engine can be compiled. `eval`, `new Function` and inline script stay forbidden, and a test asserts the directive is exactly that.

### Fixed

- A script that never ended inside a promise or an `async` function was stopped after 5 seconds without a word: no failed row, no message ([#225](https://github.com/AshwinSathian/wayfarer/issues/225)). It now says "Script timed out after 5000 ms" like any other.

- A script that failed left no trace: a syntax error, a name that does not exist or a timeout, and the request went out as if it had no script ([#213](https://github.com/AshwinSathian/wayfarer/issues/213)). The Tests tab now shows a failed row with the error.
- A script's `console` output went nowhere, though the docs said the Tests tab showed it. It does now, under "Console": up to 1,000 lines and 1 MB.

### Changed

- **A pre-request script that fails stops the send**, as in Postman. Until now the request went out anyway, without whatever the script was meant to add: a signature, a token. Now nothing is sent; the Tests tab opens with the tests that ran before the error, the error and the console. A `pm.test` that fails is not an error and does not stop the request.
- **Scripts written for the earlier `pm` subset may need three small changes**, all to match Postman: `pm.expect(x).to.be.ok()`, `.null()` and `.undefined()` are written without the call (`.to.be.ok`); `pm.environment.get` of a name that has no value gives `undefined`, not `null`; and `pm.response.json()` throws when the body is not JSON instead of giving `null`. `pm.environment.set(name, "")` now stores an empty value; use `unset` to remove a variable.

- **The plan for scripts (Phase 3) is split into two sessions.** Nothing in the app changes. The first session rebuilds the sandbox: scripts on a QuickJS engine under the site's strict policy, a review step before a collection's scripts may run, limits on time and memory, and a test suite of escape attempts. The second adds the Postman-compatible script API. One finding on the way: a script's console output and its error were never shown ([#213](https://github.com/AshwinSathian/wayfarer/issues/213)); it is hidden today because scripts are disabled, and is fixed with the new sandbox.

## [2.0.0] - 2026-10-10

The second major version: one request model stored in a new shape, secrets
that reach the wire and nowhere else, a vault with one data key, history
that masks credentials, every body type and response type, and a composer
that says what the browser will do.

**Data and files from 1.x are not carried over.** Wayfarer 2 does not
convert what an earlier version stored; it removes it the first time it
opens and says so once. This was decided while the app had no users with
data to keep. What each database version removed on the way to version 9:

| Database version | Removed by its upgrade |
|---|---|
| 5 | Everything an earlier version stored: collections, folders, requests, environments, secrets and history |
| 8 | Secrets (the vault now encrypts under one data key) |
| 9 | History (an older entry held `Authorization` as it was sent) |

Versions 6 and 7 removed nothing. A collection or environment file
exported by 1.x has no `$id` and is refused on import. Nothing is backed up
before the upgrade; if you have data in 1.x that you need, export it there
first and re-create it by hand.

### Breaking

- **Data saved by earlier versions is removed.** Wayfarer now stores
  requests, environments and collections in a new shape (database version
  5) and does not convert the old one: the first time this version opens,
  collections, folders, requests, environments, secrets and history from
  an earlier version are deleted, and the page says so once. Nothing is
  backed up. This was decided while the app has no users with data to keep.

- **History saved by earlier versions is removed.** History now keeps
  credentials masked (database version 9). An entry of before held the
  headers as they were sent, `Authorization` included, so the first time
  this version opens, history is deleted and the page says so once.

- **Exports and copies mask credentials.** **Copy as cURL**, **Copy as
  HAR** and a collection's **Export** now write `***` where a credential
  was. Each has a "with credentials" twin beside it for when you need
  the real values. A vault secret is masked in both.

- **A request with a `{{variable}}` that has no value is not sent** until
  you choose **Send anyway**. It was sent with the text `{{variable}}` in
  it. Settings can switch this back.

- **Secrets saved by earlier versions are removed.** The vault now
  encrypts every secret under one data key (database version 8) and
  cannot read secrets that each had a key of their own. The first time
  this version opens, stored secrets are deleted and the page says so
  once; collections, environments and history stay. A variable that used
  a removed secret keeps its reference and needs its value again.

- **Collection and environment files from earlier versions no longer
  import.** A file now starts with `"$id": "wayfarer/collection/2"` (or
  `wayfarer/environments/2`), and a file without it is refused with that
  reason. Export again from this version.

### Added

- **The response is shown by its type.** JSON is formatted as before; XML
  is indented; an HTML response opens as a preview of the page; an image
  is drawn; any other binary body is a hex dump (its first 64 KB) with the
  download beside it. A list above the body switches the view, so an HTML
  or XML body can always be read as the text that was sent. Before, HTML
  and XML were plain text and a binary body could only be downloaded.

- **The HTML preview cannot do anything.** It is drawn in a frame with no
  permissions: the page's scripts do not run, it loads nothing from the
  network (images, styles and fonts on other sites stay blank), and
  clicking a link or a button does nothing.

- **Filter a JSON response by path.** Type `data.items[*].id` above the
  body to see only that part; `[*]` takes every item of a list. Ctrl+F
  (Cmd+F on a Mac) inside the body opens the editor's find.

- **JSON over 5 MB opens as plain text**, with a note; choose JSON to
  format it anyway.

- **The Headers tab says when headers are missing.** A response from
  another origin shows only the headers a browser lets a page read; the
  tab now says so. A header sent twice is listed twice.

- **The composer says what the browser will do to your request.** A browser
  silently drops headers a page may not set (`Cookie`, `Host`, `Origin` and
  others), asks the server for leave before many requests (a CORS
  preflight), and blocks `http://` addresses from an HTTPS page. Under the
  address bar, **What the browser does to this request** now says which of
  these applies before you send, names each header that will not arrive,
  and lists what the browser adds and what Wayfarer leaves out (`Referer`,
  cookies). With the Local Bridge on it says what the bridge changes.
  `docs/browser-limits.md` explains each item. Before, a `Cookie` header
  you typed simply never arrived.

- **Workspace backup and restore.** Settings, **Back up**, writes every
  collection, request, environment, the global variables and the vault
  (still encrypted) to one file, with history if you tick it; **Restore**
  replaces what is stored with a file's content after checking all of it.
  Restored collections are untrusted until approved, like any import.
  Before, only single collections and the environments could be exported
  (#74).

- **A reminder to back up** when the last backup is more than 14 days
  old, with **Not now**.

- **Wayfarer asks the browser to keep your data** the first time you save
  something, and Settings says what the browser answered and how much
  space is used. In Safari, Settings also explains that Safari deletes a
  site's data after seven days without a visit and how installing the app
  prevents that (#73).

- **Environment export asks about protected variables.** They are left
  out by default: the file has no secret and no reference to one. It
  wrote the references before, which pointed at nothing on another
  machine. You can instead include the references with the encrypted
  vault beside them, or write plain text after typing a confirmation
  (#74).

- **Vault secrets work in requests.** A protected variable is sent as
  its value when the vault is unlocked. If the vault is locked, the
  passphrase is asked for first; close that dialog and nothing is sent.
  A secret's `{{$secret.…}}` reference is never sent. Before, a request
  that used a protected variable was always refused (#60).

- **Nothing stored or copied holds a secret.** Every vault secret and
  credential of a request is masked in history, in **Copy as cURL** and
  **Copy as HAR**, also where the server sent it back, and also when it
  arrives percent-encoded, JSON-escaped or inside base64 (as in Basic
  credentials). Before, history kept `Authorization` in plain text (#71)
  and a collection export wrote auth fields as typed (#72).

- **History keeps more, and less of it.** An entry now holds the request
  as you composed it (variables not resolved), what was sent, and the
  response: status, headers and a text body up to 1 MB. Opening an entry
  shows that response again. History keeps the newest 500 entries
  (Settings, **History size**), where it grew without limit, and
  **Keep response bodies in history** switches the bodies off.

- **Search history** by URL, method or status.

- **Change the vault passphrase.** Secrets, **Change passphrase**. The
  old passphrase stops working at once and no secret is re-encrypted.
  Before, the passphrase could not be changed at all (#66).

- **The vault locks itself** after 15 minutes without a key press or a
  click. Settings, **Lock the vault when idle**, takes 1 to 240 minutes,
  or 0 for never. **Locking in one tab locks every tab.**

- **Vault file.** Secrets, **Export vault** writes every secret, still
  encrypted, to a file that opens with the vault's passphrase; **Import
  vault** reads one into this vault. See
  [`docs/secrets.md`](docs/secrets.md).
- Protecting a value shorter than 6 characters warns that it is too short
  to be found and masked where a server sends it back.

- **Variables for a collection, and global variables.** A collection has
  its own variables (right-click it, **Variables**) and there are global
  ones (**Global variables** in the Environments panel). `{{name}}` takes
  the active environment's value, then the collection's, then the global
  one. Before, only the active environment had variables.

- **A variable's value may use other variables**, up to 10 deep: with
  `url` set to `https://{{host}}/v1`, `{{url}}` is the whole address.
  Variables that refer to each other in a circle are not sent, and the
  composer says which.

- **Dynamic variables**: `{{$guid}}`, `{{$randomUUID}}`, `{{$timestamp}}`,
  `{{$isoTimestamp}}`, `{{$randomInt}}` and `{{$randomAlphaNumeric}}` give
  a new value on every send. See [`docs/variables.md`](docs/variables.md).
- A collection file now holds the collection's `variables`, and a file
  without that field is refused. Stored collections keep their data: the
  database moves to version 7 and each collection gets an empty list.

- **Two tabs stay in step.** A collection, a request, an environment or a
  history entry saved in one tab appears in the other within a second;
  before, the other tab showed it only after a reload.

- **Any HTTP method.** The method is a field you can type in (`PURGE`,
  `PROPFIND`, `REPORT`, …), with the seven common ones in the menu beside
  it. What you type is sent in upper case. It was a list of seven.
  `CONNECT`, `TRACE` and `TRACK` are not sent from the browser, which
  refuses them, and the page says so; the Local Bridge can send them.
  A collection file may hold any such method.

- **Body types.** The Body tab now offers **None**, **Raw** (JSON, text,
  XML, HTML or JavaScript, sent exactly as typed), **Form (URL-encoded)**,
  **Multipart** (text fields and files) and **Binary file**. Before, a body
  could only be a JSON object. `Content-Type` follows the body type unless
  you set the header yourself. A file can be 50 MB at most; saved with a
  request, it is kept in this browser and deleted with the request.
- The Body tab is there for every method except `GET` and `HEAD` (it was
  there for `POST`, `PUT` and `PATCH` only), and the body is kept when you
  change the method.

- **Bulk edit** on the Headers tab: the headers as text, one `Name: value`
  per line, for pasting a block of them. A line that starts with `#` is
  kept without being sent.
- Each header row has a switch for whether it is sent.

- **Header rows are saved as rows.** A saved request keeps its headers in
  the order you wrote them and keeps a name that appears twice. Before,
  headers were saved as one value per name. Environment variables are
  saved the same way. A file may also mark a row as switched off: it is
  kept and not sent (the composer has no switch for it yet).

- **The body is saved as text**, as it is written, where it used to be
  saved as a parsed JSON value.
- When Wayfarer is updated while it is open in another tab, that tab says
  "Wayfarer was updated in another tab — reload" (it used to say the data
  had been reset). When an old tab is holding the data, the new one says
  "Close other Wayfarer tabs to finish the update" and carries on when they
  are closed. A tab running an older Wayfarer than the stored data says
  that, where it used to say the browser was blocking storage.
- An imported collection is marked as not yet trusted to run scripts.
  Scripts are still switched off in every build, so nothing changes yet.

- **Cancel.** While a request is in flight, **Send** becomes **Cancel**;
  pressing it stops the request at once. There was no way to stop one.

- **Request timeout**, under Settings, Network: the milliseconds after which
  a request is given up, with "Timed out after N ms" in place of a
  response. The default, 0, waits for as long as it takes, as before.
- A redirected request says so: "Redirected to" and the address the
  response came from, beside the status.

### Changed

- **Size budgets reset.** The first load is 1,209,797 B (306,352 B
  gzipped): 58,068 B more than 1.4.0 (1,151,729 B), for the vault,
  masking, history, backup, the response viewers, the HTML preview and
  the browser notes. The limits are that
  measurement times 1.05 and 1.10: 1270 kB (warning) and 1330 kB (error),
  and 336,900 B gzipped.

- **The Basic / JSON switch is gone.** A JSON body is edited as text (it
  was also editable as rows, which could only hold text values: a row
  holding `42` was sent as `"42"`). Headers are edited as rows or with Bulk
  edit (the JSON view could not hold a header twice, or their order).
- A new request no longer starts with a `Content-Type: application/json`
  header row, and a request sent with no body no longer sends `{}`.
- Variables in a raw body are filled in as text, wherever they stand:
  `{"n": {{count}}}` is now sent as `{"n": 3}`.
- History keeps a text body as the text that was sent. A file or a
  multipart body is not copied into history.
- A file or multipart body cannot go through the Local Bridge yet; the
  request says so and is not sent.
- The initial download is 1,122.70 kB (282.11 kB compressed), down from
  1,134.07 kB: the two editors that went were larger than the body types
  that came. The size budgets are reset to the new measurement.

- **Requests are sent with the browser's `fetch`**, and carry nothing of
  Wayfarer's own: no `Referer`, no cookies, no cached answer. `Accept` is
  what you set, or `*/*`; it used to be `application/json, text/plain, */*`
  whenever you set none.

- **The duration no longer includes a pre-request script's time.** It is
  measured around the request alone.
- A response body over 50 MB is offered as a download and not read into
  the page.
- The initial download is 1,134.07 kB (282.44 kB compressed), down from
  1,151.73 kB: Angular's HTTP client is no longer part of it. The size
  budgets are that measurement plus 10%.

- For contributors: the repository is an npm workspace, and the parts of
  Wayfarer that do not need a browser page start moving into
  `packages/core`, which a command-line runner will share later. Nothing
  changes in the app.
- For contributors: the request composer is ten small components over one
  draft of the request, where it was one 889-line component. Later work
  (body types, tabs) is added to those. Nothing changes on screen: 192
  screenshots at three widths, in both themes and three browsers, are
  identical to the previous build.

### Fixed

- **Nothing moves when a response arrives.** The status bar slid 10 px
  into place and overshot, the status badge grew and shrank, and the body
  slid up, for about a third of a second. A press on **Export** or on a
  tab in that moment could land beside it and do nothing. A response now
  fades in where it is; so does a tab's content when you switch tabs, and
  the composer's sections on a phone when the page loads
  ([#119](https://github.com/AshwinSathian/wayfarer/issues/119)).

- **The composer keeps its tab when the window is resized.** Making the
  window narrower than 768 px and wide again put the composer back on
  Headers, whatever tab was open, and on a phone-sized window the section
  that opened was Headers instead of the one you were in
  ([#177](https://github.com/AshwinSathian/wayfarer/issues/177)).
- A test on the response body could find things that are not in the body:
  `Body.constructor exists` passed for any JSON object. A path now reads
  only what the JSON holds
  ([#207](https://github.com/AshwinSathian/wayfarer/issues/207)).

- **A wrong vault passphrase is always refused.** With no secret stored
  yet, any passphrase "unlocked" the vault, and a secret saved then was
  encrypted under whatever had been typed. The passphrase you choose is
  now the vault's from the moment you choose it (#66).

- **Two tabs no longer overwrite each other's environment variables.**
  Saving an environment wrote all of its variables as the tab had them, so
  a variable another tab had added since was lost. A save now writes only
  what you changed (#94).

- A JSON body that is an array, a string or a number can be written and
  is sent as written (#65).
- With a multipart body, a `Content-Type` header of your own is flagged:
  it replaces the one that names the boundary between the parts.

- Exporting a collection wrote each request's assertions sorted by their
  internal id, so they came back in a different order. They keep the order
  you gave them (#182).
- Opening a saved request whose body is a JSON array turned the body into
  an object with the keys `0`, `1`, …, and saving wrote that back. A body
  that is not an object is now left as it is (#183).
- A header named `__proto__` is sent, and appears in **Copy as cURL**. It
  was silently left out of both.

- **Environments editor.** Editing a variable removed a row you had just
  added and not named yet. Opening an environment that came from a file
  switched its switched-off variables back on and dropped the first of two
  variables with the same name, and the next save stored that. Rows now
  change only where you change them; the JSON view shows the variables in
  use (#188).
- Deleting a folder that had folders inside it (from an imported file)
  left them attached to a folder that no longer existed, and an export
  wrote that. They now move up one level (#190).
- After two tabs saved the same environment at the same moment, one of
  them could go on showing its own copy without the other tab's variable
  until something else changed. It now shows what is stored (#195).
- A tab told that its data was reset in another tab no longer tries to
  read the stores when that other tab writes again; it logged an error
  each time (#192).

### Security

- The Content-Security-Policy now allows `blob:` images and `blob:`
  frames, for the image and HTML previews; a frame can show nothing else.
  `frame-ancestors` changed from `'none'` to `'self'`: Safari applies that
  rule to the preview's own frame, so `'none'` left the preview blank
  there. No other site can put Wayfarer in a frame, as before.

## [1.4.0] - 2026-10-09

Everything merged after 1.3.0: the interface moves to Angular Material, the
layout holds from 360 px up, and a round of security and robustness fixes.
No stored data changes.

### Changed

- **The interface is built on Angular Material**, themed from Wayfarer's
  own design tokens so the look stays the same in both themes: tooltips,
  buttons, tabs, accordions, the Basic / JSON switch, selects, menus,
  dialogs and confirmations, drawers, the collections tree, text fields,
  checkboxes, the toolbar and the busy spinners. A tooltip now sits about
  4 px further from its button. What Material has no component for stays
  the app's own: the resizable split, the history details card, loading
  skeletons, and the variable chips. The initial download grows to
  1,155.22 kB from 722.84 kB (288 kB from 199 kB compressed); the size budgets
  are reset to the new baseline.
- At this release the initial download measures 1,151.73 kB (287.42 kB
  compressed), 3.49 kB below the figure above, after unused styles were
  removed. The size budgets are that measurement plus 10%.
- The tick box beside each query parameter is drawn like the app's other
  checkboxes and has a name for screen readers. It was the browser's own,
  unnamed.
- In the collections tree a letter key jumps to the next row that starts
  with it, and `*` opens every folder beside the current row.
- The page behind an open drawer can still be scrolled with the wheel. It
  was held still.
- 160 lines of styles nothing used are gone (old panel, segmented-control
  and status-bar classes, five animations). The initial download is 3 kB
  smaller.
- Fifteen design tokens and five text-size classes nothing read are gone
  (spare shadows, glows, gradients and the largest heading sizes). Nothing
  on screen changes; the stylesheet is 1.7 kB smaller.

- **Selects follow the native one's keys.** Enter or Space opens the list.
  An arrow key or a letter on a closed select changes the value straight
  away; it used to open the list.
- The text in a select starts 12 px from its edge. It touched the border.
- **Folder (optional)** in Save to Collection is cleared by choosing
  **No folder** from the list. It had a small clear button.

- **Import** under Settings, Environments, is a real button: it can be
  reached and pressed with the keyboard. It was a label around a hidden
  file field.
- The roadmap describes the code as it is
  today: its first section says what is done, what is merged but not
  released, and what comes next. It still described the app as it was
  before 37 later changes.
- Tailwind CSS 3 to 4. Its configuration is now the `@theme` block in
  `src/styles.css`; `tailwind.config.js` and autoprefixer are gone. One thing
  looks different: cards and panels whose markup asked for a border
  (`border border-separator`) now have it. With Tailwind 3 and its reset
  switched off, those borders had a width but no style, so they never drew.
- `npm audit` reports no known vulnerabilities.
- **First load is about 27% smaller** (716 kB instead of 983 kB; 198 kB
  instead of 241 kB compressed). The Monaco editor's stylesheet was part of
  the first download; it now loads with the editor. The size budgets are
  tightened to match.
- Monaco editor 0.54 to 0.57. Only what the app uses is bundled: the JSON
  service and the TypeScript service. The CSS and HTML language services and
  their two workers (1.8 MB) are gone. Scripts now have JavaScript syntax
  colouring.
- `/3rdpartylicenses.txt`, the licence texts of every bundled package, is
  served with the app. The build wrote it one folder above what is deployed,
  so the notices the MIT and Apache licences require did not ship. It now
  also covers what Monaco bundles (DOMPurify, marked).
- Playwright 1.64, wrangler 4.149, knip 6.39, axe 4.13. `npm audit` is down
  from 16 findings to the 9 that come with Tailwind 3 at build time.
- Leftovers of the Angular 22 upgrade are gone: `standalone: true`,
  `styleUrls`, `withInterceptorsFromDi()` (there are no DI interceptors),
  `fullTemplateTypeCheck` and `useDefineForClassFields: false`. The app now
  registers `provideBrowserGlobalErrorListeners()`, as a new Angular 22 app
  does, so uncaught errors and unhandled rejections reach `ErrorHandler`.
- `tsconfig.json` matches what `ng new --strict` writes: `noImplicitOverride`,
  `noPropertyAccessFromIndexSignature`, `noImplicitReturns`,
  `noFallthroughCasesInSwitch`, `isolatedModules`, `module: preserve` and
  `strictInputAccessModifiers`. Web workers compile against ES2022, like the
  app, instead of ES2018.
- `favicon.ico` lives in `public/`; the empty `src/assets` folder is removed.
- Code follows more of the Angular style guide: `host` metadata instead of
  `@HostListener`, `[class]` bindings instead of `ngClass`, single imports
  (`NgTemplateOutlet`, `DatePipe`, `JsonPipe`) instead of `CommonModule`, and
  lifecycle hooks that are not `async`.
- Lint is type-aware and fails on a dropped promise
  (`no-floating-promises`, `no-misused-promises`), a component that is not
  `OnPush`, `@HostListener`/`@HostBinding`, a signal used without calling it,
  and an `async` lifecycle hook.
- Files and classes are named as the Angular style guide now asks: no
  `.component`, `.directive`, `.service`, `.util` or `.models` in file names,
  and no `Component`, `Directive` or `Service` at the end of class names
  (`collections-sidebar.ts`, `CollectionsSidebar`). Services are named for
  what they do: `MainService` is `HttpTransport`, `CollectionsService` is
  `CollectionsStore`. `ng generate` produces these names without overrides.
  `CLAUDE.md` and `CONTRIBUTING.md` state the rules.
- Checks for environments the app cannot run in are gone (`typeof window`,
  `typeof Worker`, three copies of a `structuredClone` fallback). On a
  plain-http page the vault now says it needs https or localhost.
- `CLAUDE.md` and `CONTRIBUTING.md` carry the rules for styling and layout,
  Monaco, dependencies and the bundle, and the Local Bridge.
- A database upgrade that fails part-way is rolled back, so the database
  keeps its old version instead of a half-applied schema.
- Identifiers come from one `newId()` helper. Seven copies with a
  `Math.random()` fallback are gone; where `crypto.randomUUID` is missing
  (a copy served over plain http) it uses `crypto.getRandomValues`.

### Fixed

- For contributors: an end-to-end run no longer also runs the two support
  servers' own test suites. Playwright picked them up by file name and ran
  them inside every collection, outside its report.
- For contributors: the layout tests also run at 390 px, the phone width
  at which the header was once wider than the screen.

- **Text meets the 4.5:1 contrast minimum in both themes, on every view.**
  In the light theme the green of a 200 was 1.85:1 on its badge and the
  orange of a warning 1.83:1; method badges, the label on a primary button
  (2.98:1 in the dark theme) and small labels in the history drawer were
  also under it. Primary buttons are now the brand indigo.
- The list of response headers can be scrolled with the keyboard.

- **The URL field can be typed in on a small laptop or tablet.** Between
  768 and about 1000 px wide, with the sidebar open, the field shrank to a
  16 px sliver beside its buttons. The buttons now move to the next line
  when there is no room for both.

- **The app is usable on a tablet and in a narrow window.** From 768 to
  1199 px wide the collections sidebar stayed pinned open. At 820 px that
  left the request and the response about 150 px each: a header's name
  field was 20 px wide and a JSON response wrapped at every character. At
  1024 px the Scripts tab was cut off and a header read "Content-" and
  "applicatio". Below 1200 px the sidebar now opens over the page from the
  toolbar button, as it does on a phone, and starts closed.

- **Switching to the light theme no longer hides "No environment".** The
  text in the toolbar's environment box stayed white on the light toolbar
  for half a second after the switch.

- **"Update available" no longer appears on a first visit.** On a slow
  machine the service worker could take the page over before the app heard
  it had installed, and the app took that first install for a new version.

- **Clear all history** shows its tooltip. The button named one, but the
  toolbar never loaded the code that draws it.
- `{{constructor}}`, `{{toString}}` and other names that exist on every
  JavaScript object no longer resolve to engine internals; like any unset
  variable, they stay as typed.
- Basic auth credentials are encoded as UTF-8 (RFC 7617), as browsers and
  curl do. Characters outside Latin-1 (`€`, `日本`) used to fail the send, and
  accented Latin-1 characters (`é`) went out as Latin-1 bytes; plain ASCII
  credentials are unchanged.
- A protected-variable placeholder inside Basic auth credentials is now
  caught before the send. Base64 hid it from the check, so the literal
  placeholder (never the secret) went on the wire.
- A body or header key named `__proto__` is sent and exported as data.
- When the browser gives the app no storage (some private windows, storage
  blocked for the site), a banner says so. The app used to carry on in
  memory without a word: history vanished with the tab, and every save of a
  collection, environment or secret failed.
- The editor's icon font is part of the offline cache.
- **Nothing runs past the edge of the window any more.** On first load the
  request card was 49 px wider than its column, so the Send button was cut
  off until a response arrived; on a phone, and beside the pinned sidebar
  below 1024 px, the whole page scrolled sideways. The app had no
  `box-sizing: border-box` rule, which every width class assumes. Below
  1024 px the toolbar now keeps lock, history and settings; secrets, the
  bridge and the theme stay reachable from Settings.
- Dark theme: the request sections on a phone were a pale grey block with
  near-black text, and the arrows of selects and the icons in menus were
  almost invisible (1.2:1). They use the theme's own surface and label
  colours now.
- The request tabs wrap instead of sliding under the Basic/JSON switch when
  the pane is narrow.

- **Test connection** in the Local Bridge settings no longer writes the
  URL being tested into the saved settings while the check runs.
- The Local Bridge answers 502 when a target's response is over 25 MB,
  instead of holding all of it in memory.
- Importing environments rejects a variable whose value is not text.
- DOMPurify, which the Monaco editor bundles, is 3.4.16 (GHSA advisories
  against 3.4.15 and earlier).
- The `C`, `N` and `Delete` shortcuts act only while focus is in the
  collections panel, as Settings says. They fired from anywhere on the page
  outside a text field.
- Editing a row in the **Params** tab rewrites only the query of the URL
  field. It used to rebuild the whole URL, which lower-cased a `{{baseUrl}}`
  host and percent-encoded a `{{token}}` value (neither resolved afterwards),
  added `https://` and a trailing slash, and dropped the rows when the URL
  did not parse.
- A query parameter whose value is a `{{variable}}` is sent once, resolved.
  It went out twice: resolved, and again as the literal placeholder.
- The vault's lock state updates everywhere at once. Views other than the
  toolbar could keep showing the previous state after an unlock or a lock.
- Locking the vault clears every secret value revealed on screen.

### Security

- Local Bridge: a request whose `Host` is not a loopback name is refused
  (DNS rebinding); the token file and its folder are set back to owner-only
  at every start; the token can come from `WAYFARER_BRIDGE_TOKEN` instead
  of the command line, and must be 16 characters or more; a wrong argument
  is an error, not a silent default.
- Responses carry `Strict-Transport-Security` (one year, this host only),
  `Cross-Origin-Opener-Policy: same-origin` and
  `Cross-Origin-Resource-Policy: same-origin`.
- A collection or environment file over 10 MB is refused by size before it
  is read into memory.

- **The vault derives its key with 600,000 PBKDF2 iterations** (OWASP's 2023
  minimum for SHA-256), up from 200,000. Secrets saved by an earlier version
  cannot be read; there were none in use.
- The vault passphrase is used exactly as typed. Spaces at either end were
  removed without a word.

- **Copy as cURL** no longer lets an imported collection run commands or read
  files when its output is pasted into a shell: the method is quoted unless it
  is a plain verb, and the body goes out with `--data-raw` (a body starting
  with `@` was read from a local file by `-d`).
- Importing a collection now rejects a request whose method is not GET, POST,
  PUT, PATCH, DELETE, HEAD or OPTIONS.

- **Reset all data** now also clears the Local Bridge token and every other
  `wayfarer:` setting in the browser. It cleared two keys, one of them unused.
- The Local Bridge's default allowed origins name the hosted app
  (`wayfarer.ashwinsathian.com`) instead of its old domain.
- The deploy workflow refuses a CI run that did not come from a push to
  `main`, so a pull request from a fork branch named `main` cannot be shipped.

## [1.3.0] - 2026-10-07

The app moves to Angular 22 and drops PrimeNG. Every dialog, menu, select,
tab, tooltip, tree and the split are now Wayfarer's own components, built on
the Angular CDK. Nothing about the layout or the colours is meant to change;
the differences that remain are listed in the pull request that finished the
work, with before and after screenshots.

### Changed

- **Angular 20.3 to 22.2, TypeScript 6, Vitest 5** for unit tests, with a
  coverage gate (lines of `src/app` at 70% or more; 75.8% today).

- **PrimeNG, `@primeng/themes` and `primeicons` are removed.** The first
  load is about 42% smaller (initial JavaScript and CSS, 989,854 B instead of
  1,707,095 B; 284,702 B instead of 443,272 B compressed). The size budgets are
  tightened to match.
- The Trusted Types policy no longer allows any string to become HTML.
- Keyboard use is complete in every dialog, drawer, menu, select, tab list,
  tree and the split: focus moves in, stays in, and returns; Escape closes the
  top-most thing only. In the collections tree, arrows walk it, F2 renames,
  Shift+F10 opens the menu and Alt+Up or Alt+Down reorders.
- A dialog opened from the phone navigation drawer is no longer clipped to the
  drawer.
- The split between the composer and the response can be moved with the
  keyboard and stops at its minimum sizes.
- Deploys are manual from the CLI (`wrangler versions upload`, check the
  preview, `wrangler versions deploy`); see `docs/deployment.md`. The
  `deploy.yml` and `preview.yml` workflows are removed. They had failed on
  every run since 2026-07-30 for lack of Cloudflare secrets.

### Fixed

- The history and navigation drawers could leave an invisible layer that
  swallowed every click (#111).
- Large responses were parsed on the main thread because the JSON worker was
  never bundled (#109).
- Dark "secondary" buttons were unreadable (1.03:1) and some text on
  confirmations and danger buttons was below the contrast minimum (#114).
- Copying through the clipboard fallback left keyboard focus on the page body
  (#122).
- An Escape pressed while a context menu was opening could close the drawer
  around it and leave the menu open (#125); the menu could offer the previous
  row's actions for one frame.

### Security

- **The vault derives its key with 600,000 PBKDF2 iterations** (OWASP's 2023
  minimum for SHA-256), up from 200,000. Secrets saved by an earlier version
  cannot be read; there were none in use.
- The vault passphrase is used exactly as typed. Spaces at either end were
  removed without a word.
- The content security policy is unchanged. `style-src` still needs
  `'unsafe-inline'`: Monaco writes style attributes for every line it draws,
  and Angular, the CDK and 13 template lines add inline styles. The reasons
  are recorded in `security/csp.json` and the plan.
- No `innerHTML`, `bypassSecurityTrust*` or `eval` was added.

## [1.1.0] - 2026-09-28

A September 2026 audit found features that failed without telling you and
docs that claimed more than the code does. This release fixes what can be
fixed now, disables the rest with a visible explanation, and corrects the
docs. Every finding is an issue labelled `audit-2026-09`.

### Disabled

- **Scripts in production builds**, including the hosted app. The sandbox
  evaluates scripts with `new Function`, which the site's CSP forbids, so
  every script failed without an error. The Scripts tab shows a banner;
  Tests-tab assertions still run. Scripts return on a QuickJS sandbox (#58).

- **Sending requests that reference a vault secret.** The placeholder
  `{{$secret.<id>}}` went out literally. The request is now blocked with an
  inline error; vault resolution ships in v2.0 (#60).

- **Offline support.** The service worker faked `504 Gateway Timeout` on
  network failures, so it was replaced by Angular's safety worker, which
  unregisters itself (#63).

### Fixed

- Non-JSON responses (HTML, XML, text) show as text instead of
  `{"error":{},"text":…}`; binary responses offer a byte-exact download
  (#61, #62).
- Network failures show a network-error message with DNS/CORS guidance
  instead of a synthetic `504` or `0 Unknown Error` (#63).
- `{{vars}}` resolve in the Auth tab and at any depth of a JSON body; nested
  bodies are no longer sent as `"[object Object]"`, and numbers and booleans
  keep their types (#64, #65).
- Reset All Data reports failure when another tab blocks it, and other tabs
  show a reload banner. Each tab opened three database connections at
  startup and leaked two; it now opens one (#94).

### Changed

- Fonts are self-hosted and icons are inline SVG: no requests to Google.
  Icon-only buttons have real accessible names (#75, #90).
- README, Trust Center, security questionnaire, and the secrets, scripts,
  storage and Local Bridge docs now match the code, with Known limitations
  sections. Cloudflare is named as the static host (#70, #73, #75, #82).
- Settings shows the app version.
- CI e2e serves the build with production's headers (`e2e/support/prod-server.mjs`).

### Added

- `docs/runbook.md`: Cloudflare zone hardening, deploy secrets, npm name
  reservation.
- Tripwire e2e tests for each audit finding fixed here.

**Also in this release:** the work below landed after 1.0.0 but was never tagged.

### Added

- **Domain cutover + CI/CD**: deployed to Cloudflare (Workers with static
  assets, the currently-recommended path over the legacy Pages product,
  same CDN/edge) at `wayfarer.ashwinsathian.com`. `.github/workflows/deploy.yml`
  now auto-deploys to production on every push to `master` that CI passes
  (gated on the `CI` workflow's own conclusion, not a duplicate check).
  `.github/workflows/preview.yml` uploads a Cloudflare Workers Version for
  every PR, a real, working preview URL that never receives production
  traffic, and comments it on the PR. `api-sandbox.ashwinsathian.com` was
  never actually deployed (confirmed directly against the account before
  this change), so no redirect was needed from it.
- A Trust Center (`docs/trust-center.md`) and a pre-answered procurement
  security questionnaire (`docs/security-questionnaire.md`), so a security
  reviewer can find the data-residency, encryption, subprocessor, and
  compliance-status facts in one place instead of filing a ticket.
- `/.well-known/security.txt` (RFC 9116) for automated vulnerability-scanner
  discovery, linked from `SECURITY.md`.

- **Local Bridge** (`local-bridge/`): an optional, zero-dependency companion
  process that relays requests to CORS-restrictive or intranet-only APIs a
  browser tab structurally cannot reach. Binds to `127.0.0.1` only, gates
  every relay call on both an Origin allowlist and a persisted,
  constant-time-compared token. Run it with `npm run bridge`; enable it
  from the new router icon in the app toolbar. See `local-bridge/README.md`
  for the full security model and known limitations.
- `BridgeService` and a Local Bridge settings dialog in the app shell for
  configuring and testing the connection to a running bridge instance.
  `MainService.sendRequest()` now routes through the bridge when enabled,
  re-deriving the same success/error response shape a direct fetch would
  produce so the rest of the request pipeline (scripts, assertions,
  history) is unaffected either way.
- A `local-bridge` CI job running the companion's own `node --test` suite.
- **Save to Collection**: the request composer can now actually save its
  contents into a collection. Previously the only way to add a request to a
  collection was the sidebar's "New Request" prompt (name + method only,
  empty URL), with no way to ever edit it again. `CollectionsService`/
  `CollectionsRepository`/`IdbService` gain a real `updateRequest()`, and the
  composer gets a **Save** action (icon button next to Send) that writes the
  full current state (method, URL, headers, body, auth, pre/post-request
  scripts, and tests) back to the bound request, plus a **Save to
  Collection** dialog (name + collection + optional folder picker) for a
  request that isn't bound to one yet. Closes the gap between this and the
  README's existing "saved to a Collection for later reuse" claim, which
  wasn't actually possible before this change.
- An explicit **New Request** action (icon button in the composer, and the
  previously-inert mobile sidebar button, which only closed the drawer and
  didn't touch the composer at all) that clears the form and drops any
  collection-request binding.
- Folder/collection icons in the collections tree. Previously a folder and
  a collection both rendered as plain, indistinguishable label text.
- Six more command palette (⌘K) actions: New Request, Send Request, Focus
  Address Bar, toggle theme, open History, lock/unlock secrets, open Local
  Bridge settings, Reset All Data, registered alongside the existing
  collection/folder commands. The palette previously had exactly one
  command ("New Collection").

- **A dedicated Secrets management view** (`SecretsManagerComponent`), a
  dialog matching the Local Bridge settings dialog's visual/interaction
  pattern, listing every secret across every environment in one place with
  lock-aware reveal, rename, delete, and a "locate" chip that jumps to
  wherever a secret is referenced. Previously secrets were only manageable
  as flagged rows buried inside the Environments editor, under-signposting
  the "vault" concept the first-use flow sets up. Reuses `SecretsService`/
  `SecretCryptoService`/`SecretsRepository` for all crypto and persistence;
  added the missing `listAll()`/`renameSecret()`/`deleteSecret()` aggregate
  methods to `SecretsRepository`. Registered in the command palette and a
  toolbar icon button.

- **A dedicated Settings surface** (`SettingsComponent`) consolidating the
  theme toggle, environments export/import, Reset All Data, Local Bridge
  settings, and a keyboard-shortcuts reference (a live list of every
  registered command-palette action), previously scattered across the
  toolbar and command palette with no single home. Registered in the
  command palette and a toolbar icon button.

- **A resizable split between the request composer and the response
  viewer** on desktop widths (PrimeNG `p-splitter`), replacing a
  fixed-width centered layout that left large amounts of dead canvas at
  1024–1440px+. The chosen split ratio persists across reloads.
- A `prefers-reduced-motion` convention (a CSS override plus a
  `prefersReducedMotion()` helper for the one Angular-animations-driven
  surface a media query can't reach), the app's first. Tab switches
  (composer, response viewer, environments editor, mobile accordion),
  response arrival, and dialog open/close now animate deliberately using
  the existing spring-easing design tokens, respecting that setting.

### Changed

- **Test runner migrated from Karma/Jasmine to Vitest**, running in real
  headless Chromium via Vitest's Playwright browser provider rather than
  jsdom. jsdom doesn't faithfully implement the Web Workers/IndexedDB/
  WebCrypto APIs that `script-sandbox.service.spec.ts` (the sandbox-escape
  regression suite) and several other specs genuinely exercise. All 21 spec
  files ported; `karma.conf.js` and the Karma/Jasmine dependencies removed.

- **Zoneless change detection adopted** (`provideZonelessChangeDetection()`).
  `zone.js` is now fully removed from the repo, dev and prod (confirmed
  by a 0-byte `polyfills` chunk in the production build). Zoneless CD
  flushes signal writes to the DOM asynchronously rather than
  synchronously-post-event, which surfaced one real race in an existing e2e
  test; fixed by asserting on an auto-retrying condition instead of
  chaining actions blindly, the correct pattern for zoneless UIs generally.
- Completed the signal-based Angular migration: `inject()` everywhere (0
  remaining constructor-parameter DI), and the two remaining
  `@ViewChild("editorHost")` setter-pattern queries (`json-editor`,
  `script-editor`) migrated to `viewChild()` + `effect()`.
- Split the six most oversized files in the codebase into cohesive
  services/components/utils behind their existing public APIs, so no
  consumer outside each split file needed to change. `api-params.component.ts`
  (1,174 → 868 lines: extracted `RequestSaveService`, `AuthEditorComponent`,
  and several `shared/http/*.util.ts` helpers), `collections-sidebar.component.ts`
  (732 → 572: extracted `CollectionImportService` and tree/context-menu
  utils), `response-viewer.component.ts` (649 → 432: extracted timing/export
  utils), `idb-core.service.ts` (555 → 280 + two new schema/migration
  files), `collections.repository.ts` (538 → 260 + two new per-aggregate
  repositories), `environments-manager.component.ts` (451 → 383: extracted
  `EnvironmentImportService`).
- Rebuilt the mobile composer as a strictly single-panel-at-a-time
  accordion (previously all tabs rendered simultaneously, stacked and
  unlabeled, at narrow widths) and fixed Monaco initializing inside
  zero-width containers by waiting for a resolved non-zero width before
  creating the editor instance.

### Fixed

- **Monaco's background language workers (JSON/CSS/HTML/TypeScript validation
  and completion) had never actually run in the deployed production build.**
  They were loaded via `import("monaco-editor/.../*.worker?worker")`, a
  Vite-specific dynamic-import convention that happened to work under
  `ng serve` only because Angular's dev server is Vite-based. Angular's
  production builder (`ng build`, esbuild but not Vite) doesn't implement
  that convention at all: it silently imported each worker file as an
  ordinary module with no exports, so every worker constructor resolved to
  `undefined`. Verified directly: a production build's worker imports were
  `undefined` 5/5 times, and the identical dev-mode code was a real
  constructor 5/5 times, confirmed structurally by the production bundle
  finally emitting genuine, separately-named `*-worker.js` chunks
  (`json-worker`, `css-worker`, `html-worker`, `typescript-worker`,
  `editor-worker`) after the fix, which it never had before. Found while
  chasing an unrelated CI e2e flake (below) that only reproduced against a
  cold/production environment, never a warm local dev server. Fixed by
  switching to Angular's own `new Worker(new URL(...))` syntax, the same
  builder-native mechanism `script-sandbox.service.ts`'s worker already
  uses, via five thin wrapper files under `src/app/shared/monaco/workers/`
  (one per worker; each just re-exports monaco-editor's own worker script
  so the builder has a literal, statically-analyzable entry point to
  bundle).
- A PrimeNG `ConfirmDialog` accessibility bug, live in production the whole
  time: its "headless" custom-content mode (used here for the design
  system's warning-icon styling) always auto-generates an `aria-labelledby`
  pointing at an internal header `<span>` that headless mode never actually
  renders, leaving every open confirm dialog (clear history, reset all
  data, delete secret, etc.) with a permanently dangling accessible-name
  reference for screen reader users. An existing attempted fix
  (`fixConfirmDialogAriaLabelledBy()`) was a silent no-op: its selector
  (`[data-pc-name="dialog"]`) didn't match what this PrimeNG version
  actually renders (`data-pc-name="t"`). Corrected the selector to
  `.p-confirmdialog[role="alertdialog"]` (the class axe itself reports as
  the violating node) and replaced a bare `setTimeout(fn)`, a Zone-era
  "run after this render" idiom, with `afterNextRender()`, the correct
  zoneless-safe equivalent.
- CI's e2e job now builds once and serves the static production output
  (via Python's stdlib `http.server`, no new dependency) instead of
  running `ng serve`, and three accessibility-spec timing assumptions that
  only held by coincidence under the slower dev server were hardened:
  waiting for a genuinely-open `pTooltip` to close (Playwright's `click()`
  leaves the cursor exactly where it clicked, and the toolbar's cURL button
  sits right next to Send) rather than scanning with one incidentally left
  open, and broadening a dormant-dialog-shell detector from one specific
  placeholder-comment string to the general shape (any element whose sole
  content is an HTML comment), since Secrets Manager's and Settings' own
  confirm dialogs share the same closed-shell pattern already documented
  for the pre-existing one. None of this was reproducible before switching
  off the dev server, which is exactly why it had never been caught.

- **A successful Send no longer wipes the entire composer.** `sendRequest()`
  called `resetForm()` unconditionally after every send: method, URL,
  headers, body, and auth all vanished the instant a response arrived, with
  no way to tweak a header and resend, the single most basic workflow every
  API client supports. The composer now stays exactly as composed; the new
  explicit "New Request" action is the only thing that clears it.
- Loading a saved collection request into the composer (double-click in the
  sidebar) silently dropped its auth config, pre/post-request scripts, and
  tests. The tree only ever emitted a lossy history-shaped object carrying
  method/url/headers/body. It now emits the full `RequestDoc` and the
  composer's new `loadCollectionRequest()` restores everything.
- The Send button's `styleClass="send-btn"` was silently a no-op: PrimeNG's
  `pButton` *attribute* directive (as opposed to the `<p-button>`
  *component*) never exposed a `styleClass` input, so the button had been
  falling back to the theme's default primary-button color the whole time
  instead of the intended gradient. Switched to a plain `class` binding,
  which Angular merges onto the host element regardless of directive
  support. This surfaced a real, previously-masked WCAG AA violation: the
  default primary color (`#a5b4fc`) only has a 1.99:1 contrast ratio against
  white button text (needs 4.5:1), masked in the existing accessibility
  e2e test because the send-then-clear bug above used to disable the button
  (and thus exempt it from the contrast check) immediately after every send.
  `--gradient-accent`'s start stop is now a darker `#405DD0` (was `#4C6EF5`,
  itself only 4.32:1) so the button clears AA at every point along the
  gradient.
- The disabled "Copy as cURL" button rendered as an indistinguishable empty
  box. Wrapped in a non-disabled span carrying a tooltip explaining why it's
  disabled and a real `not-allowed` cursor (disabled native `<button>`s
  ignore author `cursor` in most browsers). Surfaced a real pre-existing
  bug while wiring this up: `ApiParamsComponent` had no `styleUrls` at all,
  so `api-params.component.css` was dead code.
- A real `@defer (on viewport)` reliability gap: its `IntersectionObserver`
  trigger could be missed entirely under rapid viewport/tab churn,
  permanently stranding a Monaco JSON editor on "Loading editor…" even with
  a genuinely non-zero-width container. Reproduced concretely with an
  instrumented Playwright script, not guessed at; fixed with an
  `on timer(400ms)` fallback trigger (OR semantics) on both Monaco-hosting
  `@defer` blocks.
- A pre-existing accessibility-test timing flake: the a11y suite scanned
  for violations immediately after the response status badge's text
  appeared, which could catch the duration/size pills mid-`animate-fade-in`
  transition, where interpolated opacity temporarily dropped their
  effective text contrast below 4.5:1 even though the token itself is
  5.31:1 at rest. Fixed by waiting for the animation to settle before
  scanning, instead of a transitional frame.
- A tooltip color-contrast bug the new cURL-button tooltip surfaced
  (`--label-secondary` on `--canvas-overlay` measured 4.27:1); switched to
  `--label-secondary-on-fill`.

## [1.0.0] - 2026-07-21

**This project has been renamed from "API Sandbox" to "Wayfarer."** Same app,
same local-first storage model, same MIT license: only the name and visual
identity changed. We're saying this out loud rather than treating it as a
cosmetic footnote. The whole point of this project is that nothing about how
your data is stored or who can gate access to it should ever change without
you being told plainly.

### Changed

- Renamed the project "API Sandbox" → "Wayfarer" across the app UI, docs,
  package metadata, build/CI configuration, and the GitHub repository. The
  physical IndexedDB database name, and the collection/environment export
  schema `$id`s, are intentionally left unchanged (renaming them would force
  a lossy data migration or break already-exported files against a domain
  that isn't live yet); see `docs/storage.md` for the full reasoning.
- Replaced the iOS System Blue accent (`#0A84FF`/`#007AFF`) with an ownable
  "Wayfarer Indigo" hue across both the dark and light themes, including the
  brand gradient, focus rings, and the GET method color that previously
  matched the old accent 1:1.
- Replaced the app's mark with a route/waypoint glyph (a bending route line
  ending in a filled waypoint dot), regenerated across the favicon and the
  full PWA icon set, and added an `apple-touch-icon` link that was previously
  missing.
- HAR exports now report `Wayfarer` as the creator tool (only affects newly
  generated exports; previously exported files are unaffected).

### Added

- A Playwright `e2e` job in CI (`.github/workflows/ci.yml`), closing the gap
  the CI config's own `TODO` had tracked since Playwright specs landed in the
  `e2e/` directory but were never wired into the pipeline.
- OSS repository hygiene: `LICENSE` (MIT), `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`
  (Contributor Covenant v2.1), `SECURITY.md`, GitHub issue forms
  (`.github/ISSUE_TEMPLATE/bug_report.yml`, `feature_request.yml`, `config.yml`),
  `.github/PULL_REQUEST_TEMPLATE.md`, `.github/CODEOWNERS`, a CI workflow
  (`.github/workflows/ci.yml`: lint, unit test, production build with
  budget enforcement, plus the e2e job above), and `.github/dependabot.yml`
  (weekly npm + GitHub Actions updates).
- `docs/scripts.md` documenting the real, verified `pm.*` scripting API
  surface and the current script-sandbox isolation model (including its
  known limitation; see the Security section below).
- README badges (build status, license, coverage placeholder).

### Documentation

- Reconciled the product roadmap doc: removed the "destroy this file"
  instruction and marked the shipped scripts/assertions rows as done in its
  competitive gap table.
- Rewrote `README.md` for the Wayfarer identity: removed stale NDJSON export
  claims (the feature was never shipped), brought the feature list current
  (scripts, assertions, history drawer, secrets vault, command palette), and
  linked the new CONTRIBUTING/CODE_OF_CONDUCT/SECURITY docs.

### Security

- **The vault derives its key with 600,000 PBKDF2 iterations** (OWASP's 2023
  minimum for SHA-256), up from 200,000. Secrets saved by an earlier version
  cannot be read; there were none in use.
- The vault passphrase is used exactly as typed. Spaces at either end were
  removed without a word.
- Pre/post-request scripts now execute inside a dedicated Web Worker
  (`script-runner.worker.ts`) instead of via `new Function()` on the main
  thread, closing a sandbox-escape gap where a script could re-acquire
  `fetch`/`document`/etc. as a language primitive regardless of
  name-shadowing. The worker realm has no `window`, `document`, cookies,
  `localStorage`, or main-thread memory access by construction, and the
  worker additionally strips its own network/storage-capable globals before
  evaluating any script. A regression suite (`script-sandbox.service.spec.ts`)
  asserts the original escape (`Function("return typeof fetch")()`
  re-acquisition) is closed. See `docs/scripts.md` for the full, verified
  isolation model.

## [0.1.0] - 2026-07-20

Reconstructed from the commit history up to this point; not a tagged
release yet.

### Added

- Pre/post-request scripts (Monaco-backed editor) and a visual test
  assertion builder, with a new **Tests** tab in the response viewer and a
  `pm.environment` / `pm.response` / `pm.test` / `pm.expect` scripting API.
- Secrets vault first-use passphrase setup flow.
- History drawer with date-grouped, relative timestamps.
- Collections tree "load into composer" with scroll-to-focus behavior.
- Copy as cURL, a dedicated Query Params editor, an Auth tab
  (Bearer / Basic / API Key), and PWA activation.
- Collections/folders/requests CRUD with drag-and-drop reorder, inline
  rename, and deterministic import/export.
- Environment manager with a dropdown switcher, `{{var}}` resolution
  chips, and per-variable focus from the request editor.
- Encrypted secrets at rest via PBKDF2 (200k iterations, SHA-256) +
  AES-GCM-256, with lock/unlock UI and ciphertext-only IndexedDB storage.
- "Reset All Data" action to clear IndexedDB and local settings in one
  guarded click.
- The "Obsidian" design system: design tokens, typography and color
  normalization, light/dark theme parity, a custom Monaco theme, and a
  dedicated motion/animation pass.
- Support for additional HTTP verbs and body type selectors in the
  request composer; a Monaco JSON editor mode.

### Fixed

- Invalid/unparseable URLs are now validated before sending, instead of
  silently resolving against the app's own origin.
- Response body/column rendering and layout fixes across the composer and
  response viewer.
- PrimeNG type-compliance fix (`contrastColor` replacing `inverseColor`)
  for theme integration.

### Removed

- NDJSON export, removed from the app. The README previously described
  it in three places after removal, which has since been corrected.

### Changed

- Method-verb color coding in the method selector.
