# Migration plan

Source and target stay in the same repository/package: `E:\Justice For Refeguess`. Keep the original HTML files intact until target parity is validated.

| ID | Work item | Source evidence | Target design | Dependencies | Validation | Status |
|---|---|---|---|---|---|---|
| M1 | Establish baseline and migration inventory | 13 HTML files; `index.html` contains 11 concatenated documents; no package/test setup | Capture a deterministic source baseline and preserve evidence | None | Runtime-validation standalone baseline and source-route checks | blocked: `typescript_validate_runtime` was not exposed; pristine pre-migration baseline was not captured. Manual production-homepage observation recorded |
| M2 | Create Next.js foundation | No `package.json`, TypeScript config, or app router | Add Next.js App Router, typed scripts/config, shared layout, and accessible navigation | M1 | `npm ci`, tests, typecheck, and production build | complete: all checks passed on Node v24.20.0 |
| M3 | Preserve public assets and verification endpoint | `upload/`, `pdf/`, Google verification HTML | Copy only public images/resources into `public/`; preserve verification endpoint | M2 | Check referenced assets and verification route | complete: 96 images and 14 public PDFs copied; sample image, PDF, and verification URL returned HTTP 200 |
| M4 | Rebuild public site and routes | Home, background, blog, gallery, and three location pages | Rebrand the public experience while preserving mission, programs, resources, and existing page destinations | M2, M3 | Build and route/asset smoke checks | complete: 10 target routes returned HTTP 200; 8 legacy redirects returned HTTP 308 to expected destinations |
| M5 | Add TiDB content schema and typed repository | No database integration | Store editable site content in TiDB; static seed content remains available only when database env is entirely absent | M2 | Type-check; verify DB-backed read/write after deployment | partial: schema applied to TiDB `jreno` and connection variables configured in Vercel; app-level persistence remains unverified |
| M6 | Add secure admin dashboard | No admin route or authentication | Environment-configured login, signed HttpOnly session cookie, structured content editor, and protected read/write API | M5 | Auth/API tests and browser flow; DB-backed save test after deployment | partial: auth tests and local login/content API flow pass with ephemeral credentials; admin password and session secret are not configured in Vercel |
| M7 | Preview and cutover | Vercel static deployment currently serves original site | Validate target on Vercel, preserve old URLs with redirects, then switch deployment | M1-M6 | Runtime validation, route checks, and user cutover approval | blocked by unapproved Node.js 20.9+ runtime floor, missing Vercel admin configuration, and unavailable runtime-validation tool |

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| Application framework | Static HTML/CSS/JavaScript | Next.js App Router | User requested Next.js and an admin experience | Keep static deployment; hosted CMS | `npm ci`, 6 tests, typecheck, production build, routes, and legacy redirects passed locally | approved change |
| Runtime floor | No Node.js requirement | Node.js 20.9+ (Next.js 16) | Required by target framework | Older Next.js; retain static site | Official Next.js installation docs specify Node.js 20.9 minimum; tested on Node v24.20.0, not on the minimum | blocked pending explicit approval |
| Content persistence | Repository files | TiDB Cloud | Required for persistent edits | Static JSON; hosted CMS | Schema applied to TiDB `jreno`; connection variable names configured in Vercel Production, Preview, and Development; app-level read/write not tested | blocked pending app-level validation |
| Production delivery | Vercel static `Other` | Vercel Next.js runtime | Required for dynamic admin routes and persistence | Keep current deployment | Existing site is live; target deployment pending | blocked pending cutover validation |
