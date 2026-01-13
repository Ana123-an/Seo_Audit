# Quick Deployment to Vercel

## Prerequisites
- GitHub account
- Vercel account (free)
- Project already pushed to GitHub

## 5-Minute Setup

### Step 1: Push to GitHub (if not already done)

```bash
git init
git add .
git commit -m "SEO Analyzer - Ready for deployment"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/seo-analyzer.git
git push -u origin main
```

### Step 2: Go to Vercel Dashboard

Visit: https://vercel.com/dashboard

### Step 3: Create New Project

1. Click "Add New..." → "Project"
2. Click "Import Git Repository"
3. Paste: `https://github.com/YOUR_USERNAME/seo-analyzer.git`
4. Click "Continue"

### Step 4: Configure Build Settings

In the Vercel configuration page, set:

**Project Name:** seo-analyzer

**Framework Preset:** Vite

**Build Command:** `npm run build`

**Output Directory:** `dist`

**Install Command:** `npm install`

Leave "Root Directory" empty (or `.`)

### Step 5: Add Environment Variables

Click "Environment Variables" and add:

| Key | Value |
|-----|-------|
| `VITE_SUPABASE_URL` | `https://0ec90b57d6e95fcbda19832f.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJib2x0IiwicmVmIjoiMGVjOTBiNTdkNmU5NWZjYmRhMTk4MzJmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4ODE1NzQsImV4cCI6MTc1ODg4MTU3NH0.9I8-U0x86Ak8t2DGaIk0HfvTSLsAyzdnz-Nw00mMkKw` |

(These values are in your `.env` file)

### Step 6: Deploy

Click **"Deploy"** and wait 2-3 minutes

When complete, you'll see: `https://seo-analyzer.vercel.app` (your actual URL)

## Verify Deployment

1. Visit your deployed URL
2. Enter a website (e.g., `example.com`)
3. Click "Analyze Website"
4. Wait for results (5-15 seconds)

## Success Indicators

✓ Website loads without errors
✓ Can enter URLs and submit forms
✓ Analysis completes and shows scores
✓ Results display with categories

## Troubleshooting

### "Cannot find module" error
→ Check that `.env` variables are set correctly

### Analysis times out
→ Edge function may be cold starting
→ Try a simpler website first
→ Check Supabase edge function logs

### Blank results
→ Check browser console for errors
→ Verify Supabase credentials in `.env`

## After Deployment

### Monitor Your Deployment
- Vercel Dashboard shows traffic and performance
- Check build logs if something fails
- Review edge function logs in Supabase

### Update Code Later
Any push to `main` branch auto-deploys to Vercel

### Custom Domain (Optional)
In Vercel project settings → "Domains" to add custom domain

## Production Tips

1. **Add Caching** - Results for same URL return instantly
2. **Rate Limiting** - Prevent abuse with API limits
3. **Authentication** - Add user accounts if needed
4. **Monitoring** - Use Vercel Analytics and Sentry for errors

## What's Deployed

- React frontend application
- Vite build optimization
- Supabase edge function (backend)
- Supabase database (results storage)
- Tailwind CSS styling

## Important Files

- `src/App.tsx` - Main UI
- `src/components/` - Reusable components
- `supabase/functions/seo-analyzer/index.ts` - Analysis logic
- `.env` - Configuration (DO NOT commit)

## Need Help?

1. **Vercel Logs**: Dashboard → Project → "Deployments" → Recent Deploy
2. **Edge Function Logs**: Supabase Dashboard → Functions → seo-analyzer
3. **Browser Console**: F12 → Console tab for client errors
4. **Read DEPLOYMENT.md** for detailed guide

---

**Your site will be live at:** `https://seo-analyzer.vercel.app` (after deployment completes)
