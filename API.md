# API

All calls are local and authenticated by Homey on its built-in API. No public manifest routes.

- GET /api/app/dev.charlesderidder.flowmanager/status – web status and redacted settings
- GET /api/app/dev.charlesderidder.flowmanager/overview – Flow list, storage and history metadata
- POST /api/app/dev.charlesderidder.flowmanager/configure – settings patch
- POST /api/app/dev.charlesderidder.flowmanager/manage – action dispatcher

Standalone server: GET /api/overview or POST /api/manage. Use HTTP Basic with configured credentials, or explicitly selected LAN-only mode. All POSTs require Content-Type application/json and X-Flow-Manager: 1. Use an IP address (not a hostname), on a trusted network. Credentials travel in cleartext over HTTP; avoid WAN.

PowerShell example:
```powershell
$base = 'http://192.168.178.20:8088'
$cred = Get-Credential
$auth = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($cred.UserName + ':' + $cred.GetNetworkCredential().Password))
$headers = @{ Authorization = "Basic $auth"; 'X-Flow-Manager' = '1' }
Invoke-RestMethod "$base/api/overview" -Headers $headers
Invoke-RestMethod "$base/api/manage" -Method Post -Headers $headers -ContentType 'application/json' -Body '{"action":"sync"}'
```

HomeyScript (authenticated Homey Manager API, when available):
```javascript
const app = await Homey.apps.getApp({ id: 'dev.charlesderidder.flowmanager' });
return await app.apiGet('/overview');
```
Check the HomeyScript version's available API calls before use.

Actions (POST JSON object with action):
- overview, sync, health, backup (no extra parameters)
- revision: key, revision (latest if absent)
- compare: key, before, after (version IDs)
- dependencies: key, revision
- analysis: optional refresh (boolean), cached structural findings and optimization recommendations
- cardSearch: query, includeHistory (boolean)
- restorePreview: key, revision, options
- bulkPreview: keys array, options
- favorite: key, revision, pinned (boolean)
- purge: key, confirm:true; only unprotected trash
- exportFlow: key, revision. Result filename, mime, Base64 data
- exportFull: current live standard and advanced Flows ZIP with matching metadata
- exportArchive: optional keys array, format "json" or ZIP default
- importPreview: file (Base64 JSON or Flow Manager ZIP), options
- importApply: file, options
- restore: key, revision, options
- bulkRestore: keys array, options
- backupDownload / backupPreview: name, location ("local", "nas", "webdav"); preview also takes options
- backupRestore: name, location, options
- configure: settings (patch)

Restore options: mode "new", "overwrite", "restoreAll" (matching IDs overwritten, missing IDs created), or archive-only "history"; confirm:true for execution; optional targetId (existing single-flow target), name, mapping object old ID → new ID, includeDeleted:true (archive restore). Preview returns canApply, entries, blockers, targets, mappings, and deviceInventoryVerified. Live import rechecks all references immediately before writes; missing/unknown recognized references and unavailable device inventory block the entire batch. There is no allowMissing bypass. The history-only mode does not write Homey Flows. Restore results report per-Flow status, actual ID and disabled state. Unrelated target Flows are never deleted; newly allocated IDs are remapped for recognized links. New ID dependency cycles block before writes; on API failure later items stop, without transactional rollback. Technical diagnostics do not guarantee hidden script references.
