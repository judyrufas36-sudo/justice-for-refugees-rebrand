# Migration incomplete

## Gate results

| Gate | Result | Evidence |
|---|---|---|
| Source baseline | Blocked | `typescript_validate_runtime` was not exposed; no pristine source baseline was captured before migration edits. The manual production-homepage observation is not a substitute. |
| Target install, tests, typecheck, and build | Passed locally | `npm ci` succeeded; all 6 Vitest tests passed; typecheck and Next.js production build succeeded on Node v24.20.0. |
| Target routes and static assets | Passed locally | 10 Next.js routes returned HTTP 200; all 8 configured legacy redirects returned HTTP 308; representative image, PDF, and verification URLs returned HTTP 200. |
| Admin authentication and content read | Passed with test-only local configuration | Login and authenticated content retrieval succeeded using ephemeral local credentials. The production admin password/session configuration and app-level DB access remain unverified. |
| TiDB persistence | Blocked | The `site_content` schema is applied to TiDB `jreno`, and connection variables are configured in Vercel Production, Preview, and Development. App-level reads and writes have not been tested. |
| Minimum Node.js runtime | Blocked | Next.js 16 requires Node.js 20.9 or newer. Validation ran only on Node v24.20.0; the runtime-floor change remains unapproved. |
| Vercel cutover | Blocked | Vercel still serves the original static site; the latest redeploy reused the existing static source. Runtime approval, Vercel admin-password/session configuration, and target deployment validation remain outstanding. |
| Source framework removal | Not started | Original HTML/CSS/JavaScript remains in the repository pending parity and cutover approval. |

The eval plan is recorded at `.tsupgrader/runtime-validation/eval-plan.json`, but the runtime-validation tool and its persisted standalone result are unavailable in this session. Direct local checks above do not replace that required result.
