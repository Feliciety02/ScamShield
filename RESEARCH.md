# Research and design rationale
Sources consulted December 2026. Official guidance supports indicator categories, not the numerical weights or a claimed accuracy rate.

- FBI, Spoofing and Phishing: https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/spoofing-and-phishing — misleading domain spelling, identity impersonation, verification requests. Maps to brand and URL rules. The implementation uses literal brand matching, not a comprehensive typo-distance algorithm.
- Google, Social Engineering: https://developers.google.com/search/docs/monitor-debug/security/social-engineering — deceptive lookalike pages and URL verification. Maps to domain and HTTP indicators. HTTPS alone is not proof of legitimacy.
- Google Safety Center: https://safety.google/safety/security-tips/ — unusually low prices and time pressure. Maps to shopping and urgent wording rules.
- Philippine Information Agency, BSP warns against phishing, smishing and vishing: https://pia.gov.ph/news/bsp-warns-media-information-officers-against-phishing-smishing-vishing/ — Philippine financial scam context and suspicious links. Maps to local brand references and message analysis.
- National Cyber Security Center advisory: https://www.ncsc.gov.ph/post/public-advisory-beware-of-phishing-website-targeting-the-senior-citizens — fake government website impersonation. Maps to government brand references.
- Chrome extension content scripts: https://developer.chrome.com/docs/extensions/reference/manifest/content-scripts — isolated execution and automatic injection.
- Chrome permissions: https://developer.chrome.com/docs/extensions/reference/permissions-list — navigation, notifications and storage APIs.
- Chromium extension security FAQ: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/extensions/docs/security_faq.md — packaged code and extension isolation.

## Proposed empirical validation
Use a dated public phishing corpus and a representative benign international website corpus in an isolated offline URL-only test harness. Deduplicate and split by domain and time to prevent leakage. Label uncertain records separately. Report precision, recall, F1, false positives per 1000 benign visits, and latency percentiles. Evaluate by region, script and language, including Filipino and English separately. Calibrate thresholds on a validation split and report final metrics on held-out data. No corpus was downloaded or empirical performance claimed in this release.

## International guidance
- FTC: https://consumer.ftc.gov/articles/how-recognize-avoid-phishing-scams — unexpected account requests and deceptive links.
- UK NCSC: https://www.ncsc.gov.uk/collection/phishing-scams — recognition and independent verification.
- NIST: https://www.nist.gov/itl/smallbusinesscyber/guidance-topic/phishing — requests for credentials, payment or urgent action.
