# Deployment runbook

## Vercel preparation

1. Obtain owner approval for the exact public repository and deployment. Select a distribution license before presenting the repository as open source.
2. Import the approved repository into Vercel using the Next.js preset. Use the repository root, Node.js 22+, `npm ci` and `npm run build`. No custom output directory is needed.
3. For a safe demonstration, set `AI_MODE=demo`. For live inference, configure the server variables documented in README; never expose keys through public variables. Configure supported model IDs and provider spending limits. Apply platform firewall/rate limiting before enabling anonymous paid inference.
4. Set `NEXT_PUBLIC_REPOSITORY_URL` only to the real approved repository. Redeploy after changing public build variables.
5. Verify `/`, `/workspace`, `/docs`, `/api/config` and a generate/optimize/audit journey on the actual production URL. Check demo labeling or real provider usage, error handling, mobile layout, history and export. Inspect deployed client assets for credential leakage.
6. Record the actual URL and deployment ID only after verification; then add the verified link to README.

## Configuration and rollback

`next.config.ts` includes prompt reference files in the API function trace. The route's maximum duration is 30 seconds and provider requests time out after 25 seconds. No database migration is required. Secrets belong in the hosting environment and must never enter Git.

Rollback by promoting the previous known-good deployment through Vercel. Disable live inference immediately with `AI_MODE=demo` and redeploy if provider configuration fails. Preserve user exports; browser-local history is not backed up by hosting.

No Vercel credentials, repository remote, deployment ID or live URL has been established during local preparation. Public push and deployment remain unperformed.
