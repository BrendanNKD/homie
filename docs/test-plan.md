# QA test plan

| ID | Level | Scenario | Expected result | Gate |
|---|---|---|---|---|
| FR-1 | Build/browser | Load dashboard | Four populated, consistent KPI cards | Required |
| FR-2 | Browser | Inspect spending/category charts | Six periods and category percentages are understandable | Required |
| FR-3 | Browser | Search and filter | Rows update; empty state can clear filters | Required |
| FR-4 | Browser | Inspect renewals | Entries are date-ordered with reminder labels | Required |
| FR-5A | Browser | Submit valid subscription | Modal closes, success status appears, totals/list update | Required |
| FR-5B | Browser | Submit empty/invalid fields | Dialog remains open and accessible errors appear | Required |
| FR-6A | Browser | 1440×900 and 390×844 layouts | No horizontal viewport overflow; primary content usable | Required |
| FR-6B | Accessibility | Keyboard/dialog/labels | Visible focus, labeled controls, Escape closes dialog | Required |
| NFR-2 | Build | Production build | Succeeds without runtime service | Required |
| NFR-3 | Security | Audit and headers | No high/critical production advisory; headers present | Required |

QA reports every reproducible defect with steps and expected/actual behavior. Full-stack implementation fixes it, then QA reruns the failing case and the regression suite until all required cases pass.
