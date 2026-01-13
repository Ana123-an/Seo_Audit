# SEO Analyzer - Deployment Guide

## Project Overview

This is a complete SEO analysis tool similar to Woorank that analyzes websites and provides comprehensive SEO insights including:

- Meta tag analysis
- Heading structure validation
- Image optimization checks
- Link analysis (internal/external)
- Technical SEO metrics
- Content evaluation
- Overall SEO scoring

## Architecture

### Backend
- **Supabase Edge Functions** for URL analysis and crawling
- **Supabase Database** for storing analysis results and history
- Custom SEO analysis algorithm with 4-component scoring

### Frontend
- **React + TypeScript** with Vite
- **Tailwind CSS** for styling
- **Lucide React** for icons
- Beautiful, responsive UI with real-time results

## Prerequisites

Before deploying to Vercel, ensure you have:

1. A [GitHub account](https://github.com)
2. A [Vercel account](https://vercel.com)
3. Your project pushed to a GitHub repository

## Step-by-Step Deployment to Vercel

### Step 1: Push Code to GitHub

If you haven't already, initialize a git repository and push to GitHub:

```bash
git init
git add .
git commit -m "Initial commit: SEO Analyzer"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/seo-analyzer.git
git push -u origin main
```

### Step 2: Connect Vercel to Your Repository

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click "Add New..." → "Project"
3. Select "Import Git Repository"
4. Paste your GitHub repository URL
5. Click "Continue"

### Step 3: Configure Project Settings

In the Vercel import dialog:

**Project Name:** `seo-analyzer` (or your preferred name)

**Build Command:** `npm run build`

**Output Directory:** `dist`

**Environment Variables:** Add the following variables from your `.env` file:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

These values are found in your `.env` file in the project root.

### Step 4: Deploy

Click "Deploy" and wait for Vercel to build and deploy your application.

Once complete, Vercel will provide you with a live URL (e.g., `https://seo-analyzer.vercel.app`)

## Environment Variables

The project requires these environment variables, which are automatically provided in the development environment:

- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key

These are accessed via Vite's environment variable system (`import.meta.env`).

## Database Setup

The database schema is already created with:

- `websites` table - stores URLs being analyzed
- `seo_analyses` table - stores analysis results
- `analysis_details` table - stores detailed findings

Row-level security (RLS) is configured to allow public access to analysis submissions and results.

## Edge Function

The SEO analyzer edge function is deployed at:

```
/functions/v1/seo-analyzer
```

**Request Format:**
```json
{
  "url": "example.com",
  "sessionId": "unique-session-id"
}
```

**Response Format:**
```json
{
  "success": true,
  "analysisId": "uuid",
  "scores": {
    "overallScore": 75,
    "seoScore": 80,
    "technicalScore": 70,
    "onPageScore": 75,
    "authorityScore": 65
  },
  "findings": {
    "Meta Tags": {...},
    "Headings": {...},
    ...
  }
}
```

## Features Implemented

### SEO Analysis Checks

✓ Meta Title & Description Analysis
✓ Heading Structure (H1-H6)
✓ Image Alt Tags Optimization
✓ URL Structure
✓ Page Speed Indicators
✓ Mobile Friendliness
✓ HTTPS/SSL Check
✓ Sitemap Detection
✓ Robots Meta Tags
✓ Keyword Analysis
✓ Content Length & Readability
✓ Internal & External Links
✓ Social Metadata (OG Tags)
✓ Overall SEO Score Calculation

### Scoring System

The overall score is calculated from 4 components:

1. **SEO Score (35% weight)** - Meta tags, content, heading structure
2. **Technical Score (25% weight)** - SSL, mobile-friendliness, sitemap, charset
3. **On-Page Score (25% weight)** - Images, links, content quality
4. **Authority Score (15% weight)** - Social metadata, backlink indicators

Each score is on a 0-100 scale.

## Troubleshooting

### "Failed to analyze website" Error
- Check if the URL is valid and accessible
- Some websites may block automated crawling
- Check browser console for CORS errors

### Empty Results
- The analysis function may have timed out
- Try with a simpler website
- Check Supabase edge function logs

### Deployment Fails
- Verify environment variables are set correctly
- Check build logs in Vercel dashboard
- Ensure package-lock.json is up to date

## Local Development

To run locally:

```bash
npm install
npm run dev
```

Visit `http://localhost:5173` in your browser.

## Project Structure

```
src/
├── App.tsx                 # Main application component
├── components/
│   ├── URLInput.tsx       # URL input form
│   ├── ScoreCard.tsx      # Score display component
│   └── ResultsPanel.tsx   # Results display component
├── index.css              # Global styles
└── main.tsx              # Entry point

supabase/
└── functions/
    └── seo-analyzer/      # Edge function for analysis
        └── index.ts       # Main analyzer logic
```

## Support & Customization

### Extending Analysis Features

To add more analysis checks, modify the `analyzeSEO` function in the edge function:

1. Add new analysis function (e.g., `checkPerformance()`)
2. Add results to the `findings` object
3. Update the scoring algorithm in `calculateScores()`

### Customizing Scores

Edit the `calculateScores()` function in the edge function to adjust:
- Point values for each check
- Weight distribution between components
- Score thresholds

## Performance Notes

- Analysis typically completes in 5-15 seconds depending on website size
- Edge function has a 15-second timeout
- Large websites may require optimization

## Security

- RLS policies ensure data isolation
- No authentication required for demo (can be added)
- Supabase service keys are secure in edge functions
- Client uses anonymous key for database access

## Next Steps After Deployment

1. Test the deployment with various websites
2. Monitor analytics and performance
3. Consider adding user authentication
4. Implement result caching for duplicate analyses
5. Add more advanced SEO metrics (backlinks, page speed, etc.)
6. Create API documentation for third-party integrations

---

For issues or questions, check the browser console and Supabase edge function logs.
