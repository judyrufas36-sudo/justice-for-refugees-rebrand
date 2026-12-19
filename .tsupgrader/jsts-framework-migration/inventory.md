# Source inventory

## Scope and baseline

- Repository/package: `E:\Justice For Refeguess`
- Source: hand-authored static HTML, inline CSS/JavaScript, `styles.css`, and `script.js`; no package manifest, lockfile, test runner, or framework configuration was present.
- Target: Next.js App Router, deployed through the existing Vercel project, with TiDB Cloud persistence for editable site content.
- Production source snapshot: https://justice-for-refugees-rebrand.vercel.app/
- Manual baseline evidence: the production homepage loaded in Chrome and showed the expected J-RENO document title. The `typescript_validate_runtime` tool was not exposed in the session, and no pristine source baseline was captured before migration edits; source-baseline comparison remains blocked.
- Baseline classification: `source-baseline-blocked` (validation-tool unavailable; source deployment itself is reachable).

## Source units

- 13 root HTML files were discovered.
- 7 public site pages are tracked by `.gitignore`: `index.html`, `background.html`, `blog.html`, `gallary.html`, and three Arua/Adjumani location pages.
- `index.html` is 250,466 bytes and contains 11 concatenated HTML documents, each with its own title/body boundary. The standalone mission, objectives, programs, impact, gallery, resource, donation, partners/team, and contact content are interleaved in this file.
- `profile2.html`, invoice, receipt, and invoice-generator pages are excluded from the public site by `.gitignore`; they are not migration scope.
- `google0f994dfb11106a09.html` is a separate verification file and must remain available.
- The source has 96 image files in `upload/` and 17 PDFs in `pdf/`. The public copy contains all 96 images and 14 PDFs; three invoice/receipt/profile PDFs are excluded. Content links reference nine named support PDFs, including a case-mismatched `user_guide.pdf` link.
- `styles.css` and `script.js` exist, but the main public pages also embed large duplicated styles and scripts inline. `script.js` includes navigation, counters, forms, scroll effects, analytics, and PWA behaviors; no API endpoint is configured for contact/newsletter forms.

## Existing public behavior

- Home sections: hero slider, impact counters, mission/vision, objectives, programs, impact stories, calls to action, gallery, downloadable resources, donation, partners/team, and contact.
- Additional pages: organization background, GBV article, gallery, and three location landing pages.
- Gallery source generates 88 images and random categories, while the repository contains 96 image files; the source gallery can therefore refer to missing or incorrectly categorized files.
- The production host is Vercel. The existing project was detected as `Other` and served the repository-root `index.html` without a build.

## Contract changes

| Contract | Source value | Target value | Why required | Alternatives considered | Validation evidence | Approval status |
|---|---|---|---|---|---|---|
| Application framework | Static HTML/CSS/JavaScript | Next.js App Router | User requested Next.js and an editable admin experience | Keep static host; use a hosted CMS | Next.js official App Router documentation reviewed; target build/runtime checks pending | approved change |
| Runtime floor | No Node.js runtime requirement | Node.js 20.9+ (Next.js 16 requirement) | Required by the requested target framework | Older Next.js release; retain static hosting | Next.js official installation docs state minimum Node.js 20.9; installed runtime is 24.20.0 | blocked pending explicit approval |
| Content persistence | Files bundled with repository | TiDB Cloud content table | Required for persistent admin edits | Static JSON; another hosted CMS | Schema applied to TiDB `jreno` and connection variable names configured in Vercel Production, Preview, and Development; app-level read/write remains unverified | blocked pending app-level validation |
| Production delivery | Vercel static `Other` deployment | Vercel Next.js deployment | Required to run Next.js routes and server-side admin APIs | Keep current static deployment | Existing production deployment loads; target deployment not yet validated | blocked pending cutover gate |
