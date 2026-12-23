# J-RENO website

The public website is built with Next.js App Router. Its content can be managed at `/admin` and stored in TiDB Cloud.

## Local development

Next.js 16 requires Node.js 20.9 or newer.

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`. Run the available checks with:

```powershell
npm test
npm run typecheck
npm run build
```

## TiDB Cloud setup

1. In TiDB Cloud, open the cluster's SQL Editor and run [`db/schema.sql`](./db/schema.sql).
2. Create a local `.env.local` from [`.env.example`](./.env.example). Fill in the connection values shown by the cluster's **Connect** dialog. The app requires a TLS connection and defaults to port `4000`.
3. Configure `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET`. Generate a random secret with:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

4. Add the same variables to the Vercel project under **Settings > Environment Variables** for the environments you use, then redeploy.
5. Visit `/admin`, sign in, and edit the homepage, programs, stories, gallery, or resource list. Saving updates the `site_content` record in TiDB and the public pages read the saved content.

## Media uploads

Production media uploads require a **public Vercel Blob store** connected to the project and its `BLOB_READ_WRITE_TOKEN` configured for Production and Preview. Uploads go directly from the browser to Blob, avoiding Vercel Function request-size limits; the server authorizes each upload using the admin session. Local development writes files to `public/upload`; those files are not deployed or shared with production.

Do not commit `.env.local` or paste database passwords into chat. The `.env*` ignore rule excludes local environment files while keeping `.env.example` in source control.

Without the admin environment variables, sign-in at `/admin` is disabled. After admin access is configured, the editor can preview bundled starter content, but it reports that saves are unavailable until TiDB is connected.
