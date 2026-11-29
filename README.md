# PROJECT 100M

Static mission and ranked-execution app. Open index.html or deploy this folder to GitHub Pages. No build, subscription or backend is required.

## Privacy and storage

The published source contains neutral profiles, no personal message library, photos, birth date or financial baseline. Changes entered in the app stay in localStorage on that browser and origin. Browser storage is not encrypted and anyone using that browser profile can open the app. No analytics, remote assets or network API requests are used. The host still receives ordinary page requests.

This is a public static site, not an authenticated private dashboard. Backups contain your private data: transfer them privately and never commit them here. Import replaces rather than merges data. PC, phone, different browsers and file:// copies each have separate storage. Clearing site data or using private browsing can lose progress.

## Desktop and phone

Open the same HTTPS URL in your browser. On iPhone, Safari → Share → Add to Home Screen. A manifest supports standalone opening. Closed-app push and offline delivery are not configured. See UPGRADE-NOTES.md for private character imports and notification behavior.

## GitHub Pages

In repository Settings → Pages, choose Deploy from a branch, main, / (root), then Save. Only sanitized app files belong in this repository. Authentication and a secure shared database would be needed for automatic cross-device sync.
