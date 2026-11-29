# Accountability upgrade

The existing browser app, localStorage key, RP rules, financial snapshots, missions, goals and history are retained. Migration adds character IDs and an accountability state without resetting progress. Legacy submitted messages are preserved with review required before activation.

## Private setup

Open Characters → Import private character JSON and select your local `private/character_messages.json`. This file is intentionally absent from the public repository. It merges profiles, original submissions and active libraries while preserving RP, finances, missions, goals, uploaded photos and existing message edits. Repeating the import is safe. Shared category assignments refer to the same message records. An alias policy can consolidate profiles, preserving old profile data and reassigning messages/history. Excluded profiles are disabled by the private policy.

The importer supports `format: "project100m-characters"`, `schemaVersion: 2`, `characters`, `submittedMessages`, `messages`, optional `activationPolicy`, `preferences`, and `notificationHistory`. Each character has an ID, name, categories, optional aliases and blocked categories. Active message records have an ID, source ID, character ID, original text, categories, events, tone, weight, enabled state, display count and last-displayed timestamp. Originals remain separate from editable active revisions.

## Delivery behavior

- In-app delivery works only while open and visible. Persistent plans and deduplication survive reloads. On return, stale routine reminders are skipped. This does not guarantee timer execution while suspended.
- The default timezone is America/New_York with daylight saving adjustment. Settings allow modifying the windows, daily budget, category budgets, protected periods and global pause.
- Routine defaults: one morning briefing, up to four random check-ins/warnings, four task notifications, one social check-in and two ranked-result notifications. Total routine limit is 12. Recorded major milestones can exceed that limit; they still respect quiet/protected time and pause.
- Scheduled-start reminders require an explicit mission start time. A missed-start alert requires a committed active match, 15-minute grace and no logged start/progress. Deadline alerts require an explicit deadline. Random check-ins never adjust RP.
- Choose the current actual mission in Missions. Timed focus sessions take precedence over routine category windows. Running focus timers and scheduled training intervals suppress random interruption. Completed, excused and protected tasks do not receive overdue reminders.
- Victory, defeat and demotion are based on an archived match. Financial milestone messages require a user-marked documented or realized snapshot, not an estimate. Recording a milestone is not independent verification of financial claims.
- There is no automatic 9 PM match closure. Close the match to record its actual result. Delivery after the quiet window is suppressed; the system never invents a result.

## Devices and privacy

GitHub Pages hosts public code only. No private directory, JSON library, photographs or personal message defaults are published. The local preview and publishing process both use explicit public file allowlists. `.gitignore` includes `private/`; ignoring files alone is not an access-control system.

There is no authenticated backend, automatic cross-device sync, push subscription, service worker scheduler or closed-app Web Push. No notification permission is requested. A manifest enables standalone Home Screen opening. iPhone installation and background delivery have not been tested on physical devices.

Each browser/origin stores separate unencrypted local data. Export/import private character JSON transfers profiles, libraries, preferences and history while retaining progress. The original full-backup import remains a deliberate replacement operation with a confirmation and local recovery snapshot. Never commit or upload backups publicly. Browser storage can be lost when site data is cleared or private browsing ends.

## Validation

Automated coverage includes preserved progress, original-text fidelity, merge aliases, excluded profiles, shared categories, event/tone matching, random rotation, DST conversion, protected periods, routine budgets, achievements, actual-result hooks, persistent plans, deduplication and all existing views. Browser QA covers the private import, photo upload/replacement, simulated notifications and desktop/phone layouts. This is not physical-iPhone or closed-app push certification.
