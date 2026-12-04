# ScamShield 0.3.0
An experimental, privacy-first Chrome Manifest V3 extension. No server, dependencies, telemetry, remote reputation lookup, browsing history or account required.

## Global coverage
The extension works on supported HTTP(S) pages regardless of country. The bundled brand references cover selected international and Philippine services; they are incomplete and not a definitive allowlist. URL and form checks are language-independent; message rules and interface support English and Filipino only. No geolocation is used.

## Install
Extract ZIP. Open chrome://extensions, enable Developer mode, select Load unpacked, choose the `ScamShield` folder (the one containing `manifest.json`). Pin ScamShield. Refresh existing tabs. Chrome will request access to HTTP(S) pages because automatic scanning requires it. Use only on sites where you accept local inspection. Chrome internal pages, restricted pages and subframes are not scanned. Incognito is not enabled by default.

## Behavior
Navigation triggers URL checks in the service worker; content scripts check the current top-level page after load and on DOM changes. No form values are read. The extension processes the URL and up to 24,000 characters of visible text in memory; it sends only risk level and notification flag to the extension worker, and findings to the popup on demand. Local storage holds language and notification preference only. No extension-origin network connections are permitted by CSP; content script and worker contain no network calls. OS notifications may be retained by the OS. Browser-provided APIs and the browser's own behavior are separate from this extension. Manual messages are processed in popup memory and are not stored. Disable desktop warnings in the popup. Warnings are advisory and do not block navigation. Keep Chrome Safe Browsing enabled.

## Test
`node --test tests/*.cjs` (Node 18+). See TEST-RESULTS.txt for synthetic test results. JS syntax checked. Manual browser acceptance checks: load unpacked, open a normal website, verify popup; open a local synthetic fixture containing urgent action and send your OTP wording, verify badge, overlay, notification; dismiss; navigate away; test Filipino language and manual message. Do not visit real phishing sites to test. The included fixture can be served via `python -m http.server 8000` from the project root and opened at http://localhost:8000/tests/fixture.html. No sensitive data should be entered.

## Limits and release gates
Heuristic prototype, not a validated phishing classifier. Scores are indicator weights, not probabilities. Thresholds 20/45 are engineering choices, not research-calibrated. Brand reference domains are a expanded international illustrative list, not a comprehensive verified allowlist. Text on legitimate security education sites can trigger alerts; attackers may evade rules. No domain-age, live reputation, image/logo analysis, malware detection or full iframe coverage. The fixed viewport overlay can be suppressed by hostile pages; toolbar badge is separate. Notifications depend on Chrome/OS settings. No store submission or real-world accuracy benchmark performed. Before public release, verify all brand domains with official institutions, benchmark against time-separated benign and phishing datasets, measure precision/recall and false-positive rate, profile resource use, test redirects/SPAs and Chrome versions, review privacy and permissions, and conduct independent security review. Do not label sites confirmed scams based on these rules.

See RESEARCH.md for sources and mapping.

## Simplified interface
The popup displays plain-language findings and a recommended action first. Technical findings, manual message checks and settings are expandable. No numerical risk score is shown. The popup supports English and Filipino, keyboard navigation, visible focus, system dark mode and text labels in addition to warning colors. Accessibility conformance has not been independently evaluated. In-page warnings remain English. A high-risk escalation can reopen a dismissed caution warning.
