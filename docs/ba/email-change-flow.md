# Email change flow

Source diagram: [email-change-flow.mmd](./email-change-flow.mmd)

```mermaid
flowchart TD
  A[Profile information<br/>Email pencil] --> B["/feed/me/edit/email<br/>Reauth step"]

  B --> C{Has password?}
  C -->|Yes| D[Enter password<br/>or request OTP]
  C -->|No| E[Send code to current email<br/>cooldown on resend]
  D --> F[Verify step-up]
  E --> F
  F -->|Fail| B
  F -->|Pass| G[Enter new email]

  G --> H{Valid new address?}
  H -->|Empty / invalid / same as current| G
  H -->|OK| I[POST change request<br/>with password or code]

  I -->|OK| J[Sent state]
  I -->|Error| G

  J --> J1[Link emailed to NEW address]
  J --> J2[Alert emailed to OLD address]
  J --> J3[Prototype inbox shows verify link]
  J --> K{Next action}
  K -->|Back to profile| A
  K -->|Start over| B
  K -->|Open verify link| L["/api/feed/me/email/verify"]

  L --> M{Token result}
  M -->|Invalid / expired| N[Change-email page<br/>invalid link error]
  M -->|Address taken| O[Change-email page<br/>claimed error]
  M -->|Success| P[Update email<br/>sync creator if needed]
  P --> Q[Destroy all sessions]
  Q --> R[Alert OLD address: completed]
  R --> S["/account/email-changed<br/>Success screen"]
  S --> T[Sign in CTA → /]
  T --> U[Log in with NEW email]
  U --> A
```