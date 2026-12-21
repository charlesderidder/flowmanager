# Flow Manager 1.1.2

A local, independent Homey app for managing Standard Flows and Advanced Flows. In-app Homey-authenticated dashboard plus a standalone configurable HTTP web server. Intended for Homey Pro and Homey Self-Hosted Server (SDK 3, local, firmware >=12.9.0, Node.js 22+). **Live Homey certification/testing is still required.**

## Features

- Automatic discovery by ID and initial snapshots; realtime events and periodic reconciliation.
- Version history, metadata, card-by-card comparison, exact encoded storage per record and total history archive bytes. Favorite and latest revisions are protected; deletion history stays in the trash.
- Standard and Advanced Flow JSON downloads, archive export (JSON/ZIP), import preview, merge historical archives, duplicate, restore deleted Flow as new, or overwrite an existing selected Flow. Partial restore can explicitly omit cards that reference devices which no longer exist. Imported/restored Flows stay disabled and existing versions are pinned before overwrite.
- Automatic structural error analysis: recognized missing Flow, app, device, variable, folder and card dependencies, broken Flows when Homey reports them, dangling links and likely unreachable Advanced Flow cards.
- Optimization recommendations for duplicate actions, conditions and Flow definitions and cyclic references; no automatic rewriting of Flows. This is static analysis, not a complete runtime execution log.
- Search current or historical Flow cards by ID, title, arguments or known device name.
- Migration wizard with device/variable/Flow/folder mapping, suggested matches by unique name and driver, fresh mandatory preflight, explicit confirmation and disabled restoration. Missing or unknown recognized references block all live import operations; device inventory must be available. Opaque references in scripts or third-party free-text fields cannot be guaranteed.
- One-click backup of all current standard and advanced Flows; complete archive with revision history and trash; bulk restore with per-Flow results, activity log, Homey notifications, configurable retention, sync and automatic backup intervals or daily/weekly schedules. Failed scheduled backups and newly discovered health issues produce deduplicated notifications.
- Local encrypted backups and two independent WebDAV destinations (e.g. Synology and remote server), folder discovery for subfolder selection, and manual download/restore from known locations.
- Dutch, English, German and French UI, no telemetry or remote UI dependencies, separate App ID.
- Authenticated native Homey app API and local REST interface.

## Installation

See [INSTALLATIE.md](INSTALLATIE.md) for PowerShell, Homey Pro/SHS, NAS and security. See [API.md](API.md) for examples. See [TESTING.md](TESTING.md) for verification and remaining live checks.

Open Homey → Apps → Flow Manager → Settings. This Homey popup is only the secure bootstrap and launcher for the standalone server. Configure the initial port/login and start the server there. Once running, click **Open web dashboard**: all Flow Manager management and settings are available in the built-in web server. The default port is 8088. Browse to http://HOMEY-IP:8088 on your trusted LAN. If an app container reports an internal IP, use the IP of the host running Homey instead.

## Storage and safety

History records use gzip, content hashes and AES-256-GCM encrypted storage in /userdata/flow-manager; keys are stored in Homey app settings. The archive is written with atomic rename. No data from other apps is read. Current versions, pinned revisions and protected pre-restore snapshots are never removed automatically. Trash retention is configurable. Limits are soft when protected data exceeds them. Local backup limits are separate; remote retention is managed on the WebDAV server. Exported JSON/ZIP and remote ZIP backups are intentionally portable but **not encrypted at rest**. Use HTTPS WebDAV, access controls and storage encryption on the destination. Do not expose the HTTP listener to the Internet; LAN-without-login exposes read/write management to trusted local clients.

Full current backup includes each live Flow and safe device-matching metadata. Scheduled full archives add all stored revisions and trash. Neither is a complete Homey system backup: devices themselves, app settings/secrets, credentials, Homey configuration and runtime history are not backed up. Restore all overwrites matching IDs and creates missing ones; it never deletes other target Flows. Deleted source Flows are skipped unless selected. Homey allocates new IDs; recognized cross-Flow links are automatically remapped in dependency order. Cycles that need new IDs are blocked before writes. Import history alone does not create or alter Homey Flows. There is no transactional rollback on network failure; inspect per-Flow results. Archives are limited to 50 MiB uncompressed and 2 MiB per Flow.

## Dependencies

The only external direct runtime npm dependency is the official `homey-api` 3.21.3. A small independently implemented local compatibility package (`flow-manager-uri-compat` 1.0.0, included as an npm tarball and readable source) replaces legacy `parseuri@0.0.6` specifically under Socket.IO 2.5.0 and Engine.IO 3.5.6. It uses bounded string operations and Node's native URL validation instead of the vulnerable regular expression; the official SDK and transport protocol versions are unchanged. Security overrides pin compatible fixed versions of development-tool transitive dependencies such as `got`, `sharp`, `tmp` and `uuid`. A full `npm audit` reports no known vulnerabilities. See SECURITY.md and TESTING.md.

No Express, Multer, remote CDN or telemetry. The lockfile fixes reproducible versions; GitHub CI fails on moderate or higher advisories; Dependabot checks weekly. On upstream updates, retest whether the override can be removed.

## License and credits

GPL-3.0-only. See LICENSE and ATTRIBUTION.md. Not an official Homey product.
