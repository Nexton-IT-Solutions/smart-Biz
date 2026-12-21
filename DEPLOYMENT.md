# Deploying to Netlify through GitHub

## Connect the repository

1. Push this project to a GitHub repository.
2. In Netlify, choose **Add new site** → **Import an existing project** and select GitHub.
3. Select the repository and keep the detected build settings: `npm run build` with `dist` as the publish directory. These are also defined in `netlify.toml`.
4. Add the environment variable below in the site's **Environment variables** settings before deploying.

| Variable | Value |
| --- | --- |
| `VITE_API_BASE_URL` | The backend origin, for example `https://smarttbiz-backend-1.onrender.com` |

Use only the backend origin here; the app adds `/api/v1` itself. This is a client-side Vite variable and must not contain secrets. Trigger a deploy after adding or changing it.

## Continuous deployment

After the GitHub repository is connected, Netlify builds and deploys commits pushed to the selected production branch. Pull requests can also get deploy previews if enabled in the Netlify site's Deploy settings.

The Netlify redirect rule in `netlify.toml` serves the React app entry point for client-side routes, so refreshing a nested route works correctly.

If API requests fail after deployment, confirm that the backend is online and allows the deployed Netlify site origin in its CORS configuration.