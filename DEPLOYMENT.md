# Equipment & Material Tracking Deployment

## Quick Live Test Deployment

This app is a static site. To make it live for testing, deploy the contents of this folder:

- `index.html`
- `styles.css`
- `app.js`
- `workbook-data.json`

Recommended quick hosts:

- Netlify Drop
- Vercel static project
- GitHub Pages

For the fastest non-technical test, use Netlify Drop:

1. Go to Netlify Drop.
2. Drag the `equipment-material-tracking` folder onto the page.
3. Netlify will create a live URL.
4. Share that URL with testers.

## Important Data Note

The app requires Supabase for shared project data, authenticated access, recovery snapshots, and submittal files. Editing is disabled whenever the shared database is unavailable, while unsaved browser changes remain queued for retry.

## Shared Updating Version

For shared testing where multiple users update the same project data:

1. Create a Supabase project.
2. Run `supabase-schema.txt` in the Supabase SQL Editor.
3. Add the project URL and anon key to `supabase-config.js`.
4. Commit and push the config update to GitHub.
5. Set the Supabase Authentication Site URL and redirect URL to the deployed app URL.
6. Sign up with `jasonb@neearth.com` to create the first Administrator account.

## Password reset setup

In Supabase **Authentication > URL Configuration**, set the Site URL to
`https://www.neearthprojectmanagement.com/` and allow both that URL and
`https://www.neearthprojectmanagement.com/?type=recovery` in Redirect URLs.
Keep the standard Reset Password email link (`{{ .ConfirmationURL }}`) unless
the mail system opens one-time links before the recipient. A link to the home
page alone cannot verify the user's account.

For mail systems that prefetch links, after deploying this version, use the
following link in the **Reset Password** email template in place of the
standard link. Do not include both links. The token stays in the URL fragment
and the app only verifies it after the user selects **Continue**.

```html
<a href="https://www.neearthprojectmanagement.com/#type=recovery&amp;token_hash={{ .TokenHash }}">Reset password</a>
```

Test with a designated test account using **Forgot Password?** and the newest
email. Confirm the account shown on **Set New Password**, update it, then
sign out and sign back in. Never share reset links or paste them into logs.

## Deployment Package Contents

The current deployable app folder is:

`/Users/jbabbidge/Documents/Codex/2026-06-15/equipment-material-tracking/outputs/equipment-material-tracking`
