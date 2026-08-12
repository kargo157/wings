# WINGS UI — AWS Amplify Deployment Guide

Deploy the WINGS React frontend to AWS Amplify (serverless hosting).

---

## Prerequisites

- GitHub account with access to `kargo157/wings` repository
- AWS account with Amplify service access
- Branch: `main` or your feature branch ready to deploy

---

## Method 1: Automatic Deployment (Recommended)

### Step 1 — Connect Repository to Amplify

1. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify)
2. Click **"Create app"** → **"Host web app"**
3. Select **GitHub** as source control
4. Authorize AWS to access your GitHub account
5. Select repository: `kargo157/wings`
6. Select branch: `main` (or your feature branch)
7. Click **"Next"**

### Step 2 — Configure Build Settings

Amplify should auto-detect this as a Vite+React app. Verify:

**Build Command:**
```bash
npm run build
```

**Base Directory:**
```
dist/
```

**Environment Variables:**
Add the following:
```
VITE_API_URL = https://wings-api.yellanti.in
NODE_ENV = production
```

For staging/development, use:
```
VITE_API_URL = https://staging-api.yellanti.in
```

Click **"Next"** and **"Save and Deploy"**

### Step 3 — Trigger Deploys

Once connected, Amplify will:
- **Auto-deploy** whenever you push to the connected branch
- Display build/deploy status in the Amplify console
- Show live URL (e.g., `https://main.xxxxx.amplifyapp.com`)

---

## Method 2: Manual Trigger (From Console)

1. Go to [AWS Amplify Console](https://console.aws.amazon.com/amplify)
2. Select your app: **WINGS**
3. Click the **"Main"** branch tile
4. Click **"Redeploy this version"** button
5. Monitor the build progress

---

## Method 3: Trigger via Git Push

Simply push to the connected branch:

```bash
git push origin main
```

Amplify automatically triggers a build within seconds.

---

## Build Process

Amplify runs:
1. `npm install` — Install dependencies
2. `npm run build` — Compile TypeScript + build with Vite
3. Deploy `dist/` folder to CDN

**Build time:** ~2-3 minutes

---

## Monitor Deployment

### In Amplify Console:
- **App settings** → **Deployments** tab shows all builds
- Click any deployment to see:
  - Build logs
  - Deploy status
  - Live URL
  - Commit details

### Via CLI:
```bash
# View deployment status
aws amplify get-app --app-id <APP_ID>

# View latest deployment
aws amplify list-deployments --app-id <APP_ID> --branch-name main
```

---

## Environment Variables

### For Production (`main` branch):
```env
VITE_API_URL=https://wings-api.yellanti.in
NODE_ENV=production
```

### For Staging:
```env
VITE_API_URL=https://staging-api.yellanti.in
NODE_ENV=development
```

**To update in Amplify:**
1. App settings → **Environment variables**
2. Edit per branch if needed
3. Redeploy

---

## Common Issues & Fixes

### "Build fails with npm install error"
- Check `package.json` for invalid dependencies
- Run `npm install` locally and commit `package-lock.json`

### "Blank page after deploy"
- Check browser console for API errors
- Verify `VITE_API_URL` is set correctly
- Verify API is responding at that URL

### "Old content still showing"
- Clear browser cache
- Hard refresh: **Cmd+Shift+R** (Mac) or **Ctrl+Shift+R** (Windows)
- Amplify may need 5-10 minutes to propagate CDN changes

### "API calls return 403/CORS errors"
- Check API backend CORS config allows Amplify domain
- Backend `CLIENT_URL` should include your Amplify domain

**Update backend `.env`:**
```env
CLIENT_URL=https://your-amplify-url.amplifyapp.com
```

---

## Rollback to Previous Version

If a deployment breaks production:

1. Go to **Deployments** tab
2. Find the last working version
3. Click **"Redeploy"** on that version
4. Amplify will re-deploy from that commit

---

## Production Domain (Custom)

To use your own domain (`wings.yellanti.in`):

1. Amplify console → **App settings** → **Domain management**
2. Click **"Add domain"**
3. Enter: `wings.yellanti.in`
4. Amplify provides DNS records to add to your registrar
5. Wait for DNS propagation (~5-30 minutes)

---

## Deployment Checklist

Before each production deploy:

- [ ] All tests pass: `npm run lint && npm run build`
- [ ] No console errors
- [ ] API endpoints tested against staging/prod API
- [ ] Environment variables correct in Amplify console
- [ ] Git branch is up to date with main

---

## Quick Commands

```bash
# Local test before deploy
npm run build && npm run preview

# Check build output
ls -lah dist/

# Deploy manually
git push origin main
# Then monitor in Amplify console
```

---

## Support

- **Amplify Docs:** https://docs.aws.amazon.com/amplify/
- **React + Vite Deploy:** https://vitejs.dev/guide/ssr.html#setting-up-the-dev-server
- **API Issues:** Check `VITE_API_URL` env var and backend CORS settings
