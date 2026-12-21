# Test report – 1.0.0 (21 December 2026)

## Completed locally

- `npm ci`: installed the official pinned homey-api dependency and its locked dependencies.
- `npm run check`: checked JavaScript syntax, JSON files, generated Homey manifest, API handlers and both UI copies.
- `npm test`: 12/12 passed, including automatic discovery, deduplication, deletion and retention, failed enumeration, pre-restore safety, disabled restore, legacy/ZIP import, encrypted local backup, two WebDAV destinations with partial failure, authentication, CSRF, traversal, comparison, and scheduling.
- UI smoke test in jsdom: standalone dashboard and native Homey Settings adapter; navigated all pages, opened a flow, compared versions, opened restore dialog. This was DOM-level testing with simulated API responses, not a visual browser screenshot or a physical Homey.
- Official Homey CLI 4.6.6 `homey app validate`: **passed publish level**. Permission homey:manager:api requires more thorough App Store review.
- `npm audit --omit=dev`: 0 high/critical, 4 moderate package reports (one transitive parseuri ReDoS advisory GHSA-6fx8-h7jm-663j propagating through legacy socket.io-client and engine.io-client to homey-api). The registry did not provide the advertised patched parseuri 2.0.0. Do not force an untested SDK downgrade; monitor the upstream package and upgrade after a compatible release. The app does not expose a Socket.IO endpoint or take arbitrary SDK URLs from web clients. No guarantee of vulnerability-free code.

## Mandatory live checks before production

1. Install on actual Homey Pro and SHS, confirm the official createAppAPI works on both and that WebSocket events and periodic synchronization capture standard and advanced edits.
2. Enable standalone web server through authenticated Settings; check LAN reachability, custom port, incorrect credentials and disabled mode. Confirm that native Homey settings remain usable with server stopped.
3. Create and edit disposable standard and advanced flows; compare card snapshots, inspect folder/enable metadata, delete, restore as new, and overwrite. Verify disabled status and protected pre-restore snapshot.
4. Test JSON from the original application, ZIP from Flow Manager, import to history, backup restore, missing app/device/variable references and ID remapping. Verify all workflow cards, triggers and tokens after restoration, without enabling sensitive automation.
5. Test actual Synology and remote WebDAV with valid HTTPS certificates, local notifications, restart persistence and quota behaviors. Confirm scheduled backups after selected times. Test disk-full or offline destinations.
6. Review App Store requirements, publish source repository and add actual source/bugs/support addresses.

No flows on your Homey were modified by these tests. The original source was reviewed via publicly available GitHub pages, but full checkout was blocked, so the app is a separate implementation rather than a literal fork. Original JSON formats are supported, but existing private history does not migrate automatically.

## 1.0.1 language update

- 13/13 automated tests passed (including all 179 UI/status translations, accepted language settings, metadata and notification coverage).
- DOM smoke checks passed in NL, EN, DE and FR for the standalone dashboard and native Homey Settings adapter.
- Technical API errors, raw JSON payloads, and previously stored diagnostic text are intentionally retained in their original language.
- Change the current UI language with the header selector; use Settings → Language → Save to retain the selected language across sessions.

## 1.1.0 – diagnostics, full backup and migration (21 December 2026)

- Clean `npm ci --ignore-scripts` succeeded; `npm run check` passed (19 JavaScript files, JSON and native UI mirrors).
- 21/21 automated tests passed, including strict missing-device blocking, no unsafe bypass, explicit mapping, newly assigned cross-Flow IDs, cyclic dependency preflight, fresh full-current backup, structural diagnostics, card-argument search and card-catalog device schemas.
- Eight DOM smoke scenarios passed (all four languages, standalone and native Settings), including the new navigation pages and wizard confirmation/recheck behavior. jsdom is an isolated development test tool, not a production dependency.
- Official Homey CLI: `homey app validate` passed against **publish** level. The broad API permission still requires extra Homey review.
- `npm outdated --json`: no outdated direct dependencies. Official homey-api 3.21.3 is current. No Multer or Express.
- `npm audit --omit=dev`: 0 high, 0 critical, 4 moderate package reports, all linked to one indirect parseuri ReDoS advisory: https://github.com/advisories/GHSA-6fx8-h7jm-663j. The suggested forced fix would downgrade the official SDK; it is not applied. The App Store reviewer may ask about this. Weekly Dependabot and an audit gate for high/critical advisories are configured. All transitive dependencies cannot be presumed current merely because the official direct SDK is current.
- Structural analysis is not a runtime fault history; optimization is advisory. Device verification covers recognized references and available card schemas, not arbitrary scripts or opaque third-party text. Actual Pro/SHS, NAS and WebDAV live verification remains necessary; no user's real Flows were changed.

## 1.1.1 – security update

- GHSA-6fx8-h7jm-663j / CVE-2024-36751: the legacy regular-expression parser was replaced in the actual dependency tree (not suppressed in npm audit). Official homey-api 3.21.3, socket.io-client 2.5.0 and engine.io-client 3.5.6 stay unchanged for protocol compatibility. parseuri 3.0.2 is not a drop-in replacement: it exports a named ESM function and uses different fields; forcing it would break the legacy CommonJS clients.
- Added local dependency flow-manager-uri-compat 1.0.0, with source, MIT license, tarball and scoped overrides. Uses Node's native URL validation and bounded string operations; malformed or oversized transport URLs are rejected. No third-party parser or new install hooks. This is a local compatibility fix, not an upstream SDK release.
- Clean npm ci succeeded; syntax checks and 25/25 tests passed on Node 22.24.0 and Node 24.24.0. New tests verify that both actual legacy clients load the replacement source bytes; representative IPv4, IPv6, host, port and query forms; input limits; and real loopback WebSocket Engine.IO and Socket.IO namespace/event exchange with protocol 3.
- npm audit --omit=dev: 0 known vulnerabilities, including 0 moderate, high or critical. CI now fails on moderate or higher. Check vendor package source independently; audit databases do not review local custom code.
- Official Homey CLI publish-level validation passed; the generated .homeybuild retains the local tarball and a clean npm ci there resolved the adapter and returned a clean audit, too.
- Updated compatibility to Homey firmware >=12.9.0 and Node.js >=22 in accordance with official Homey SDK requirements: https://apps.developer.homey.app/upgrade-guides/node-22. No changes to app identity, archive format or prior features.
- Actual Pro/SHS live testing, independent security review and final App Store approval remain necessary. None of the user's live Flows have been modified.

## 1.1.1 – dependency audit hardening (21 December 2026)

- Full `npm audit`: 0 vulnerabilities, including development dependencies.
- The current Homey CLI remains 4.6.6; the audit's suggested forced downgrade to Homey 3.7.1 was not applied.
- Compatible overrides pin `got` 11.8.6, `sharp` 0.35.6, `tmp` 0.2.7 and `uuid` 11.1.1.
- `npm test`, `npm run check` and publish-level Homey validation pass with the overrides. A real PNG metadata smoke test passed with the overridden `sharp` build.
- `.homeybuild` remains limited to 45 app files; Homey CLI and its development dependencies are not packaged.
