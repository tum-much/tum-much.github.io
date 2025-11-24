# tum-much.github.io

A lightweight issue radar for the TUM community. The site fetches public issues from `tum-much/tum-much.github.io`, scores each one by `likes + comments`, and surfaces the hottest discussions first.

## Highlights

- 🔥 Hype ranking: every issue receives a heat score (`+1` reactions + comments) and the list is sorted automatically.
- ⏱️ Hourly refresh: the client polls GitHub every hour, and visitors can hit “Refresh now” to force an update at any time.
- 🔗 Native GitHub: all submissions still happen inside GitHub Issues, so we inherit reactions, threading, search, and permissions.

## Local preview

```bash
git clone https://github.com/tum-much/tum-much.github.io.git
cd tum-much.github.io
# Open the file directly in your browser
xdg-open index.html
```

> This is a pure static site, so no build step is required. For a local HTTP server you can run `npx serve .` or any equivalent tool.

## Deploying to GitHub Pages

Because the repository follows the `username.github.io` naming convention, pushing to `main` automatically redeploys the site (root directory). If Pages is not enabled yet:

1. Visit **Settings → Pages**.
2. Under **Build and deployment** choose **Deploy from a branch**.
3. Select branch `main` and folder `/ (root)`.
4. Save and wait a couple of minutes, then browse to `https://tum-much.github.io`.

Once live, any new issue, like, or comment will be reflected on the page within an hour, or immediately after clicking the refresh button.
