# Changelog

## 1.1.1 – security update
- Replaced vulnerable legacy parseuri with an independently implemented bounded CommonJS transport adapter. Retained official homey-api and existing socket protocols.
- Added compatibility, malformed-input and actual local WebSocket transport tests; tightened audit gate to moderate.
- Aligned runtime requirements with official SDK: Homey firmware >=12.9.0 and Node.js >=22.

## 1.1.0 – diagnostics, full backup and migration
- Scheduled structural error analysis and separate optimization recommendations.
- Search across current and historical Flow cards.
- Fresh full live backup and full archive restore.
- Strict preflight, device mapping wizard, cross-Flow ID mapping and disabled restoration.
- Weekly Dependabot and CI dependency/security checks; official homey-api 3.21.3.

## 1.0.1 – language update
- German and French dashboard, settings, Homey App Store metadata and notification translations.
- Locale-aware dates and status labels. Existing app ID and storage retained.

## 1.0.0 – initial release
- Independent implementation with local dashboard and authenticated Homey settings fallback.
- Automatic flow identity, version history, compression, protected pre-restore snapshots, trash and storage quotas.
- JSON/ZIP import/export, disabled restoration, duplicate, bulk operations, health / dependency checks, activity and backup.
- Local AES-GCM encrypted archive, independent Synology/WebDAV backups, Dutch/English, no telemetry.
