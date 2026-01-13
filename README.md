# SEO Analyzer

A comprehensive website SEO analysis tool built with React, Vite, and Supabase. Analyzes websites without using third-party SEO APIs, providing detailed insights similar to Woorank.

## Features

### Comprehensive SEO Analysis

- **Meta Tags Analysis** - Title, description, keywords, Open Graph tags
- **Heading Structure** - H1-H6 tag validation and presence checks
- **Image Optimization** - Alt text coverage and optimization
- **Link Analysis** - Internal and external link counting
- **Technical SEO** - SSL/HTTPS, mobile-friendliness, sitemap, robots.txt detection
- **Content Evaluation** - Word count, readability assessment, paragraph structure
- **Authority Signals** - Social metadata, robots meta tags, indexability
- **Overall SEO Scoring** - Weighted calculation across 4 categories

### User Experience

- Clean, modern interface with real-time analysis
- Beautiful score visualization with circular progress indicators
- Category-based results organization
- Responsive design for mobile and desktop
- Loading states and error handling

## Quick Start

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view it in your browser.

### Production Build

```bash
npm run build
```

The project will be built in the `dist/` directory, ready for deployment.

## How It Works

### Architecture

```
User Input
    ↓
React Frontend
    ↓
Supabase Edge Function
    ↓
URL Crawling & HTML Analysis
    ↓
SEO Metrics Extraction
    ↓
Score Calculation
    ↓
Database Storage
    ↓
Results Display
```

### Analysis Process

1. **URL Submission** - User enters website URL in the frontend
2. **Edge Function Processing** - Backend fetches and parses HTML
3. **Content Analysis** - Multiple analysis functions extract SEO data
4. **Scoring** - Weighted algorithm calculates scores across 4 categories
5. **Storage** - Results saved to Supabase database
6. **Display** - Results shown in real-time with visualizations

### Scoring System

**Overall Score = (SEO × 0.35) + (Technical × 0.25) + (On-Page × 0.25) + (Authority × 0.15)**

#### SEO Score (35% weight)
- Meta title quality and length
- Meta description presence and quality
- Keyword presence
- Content length (300+ words)
- H1 tag count and usage

#### Technical Score (25% weight)
- HTTPS/SSL certificate
- HTTP status code
- Viewport/mobile configuration
- Character set declaration
- Sitemap presence

#### On-Page Score (25% weight)
- Image alt text coverage
- Internal link count
- External link count
- Paragraph structure
- Content depth (1500+ words)

#### Authority Score (15% weight)
- Open Graph tags presence
- Meta robots configuration
- Indexability signals
- Social metadata

## Analysis Checks

### Meta Tags
- Title tag (optimal: 50-60 characters)
- Meta description (optimal: 155-160 characters)
- Viewport configuration
- Character set (UTF-8)
- Open Graph tags (og:title, og:description, og:image)

### Heading Structure
- H1 tag presence and count (should be exactly 1)
- H2-H6 tags presence
- Heading hierarchy validation

### Images
- Alt text coverage percentage
- Image count and optimization indicators
- Sample of images found

### Links
- Internal link count
- External link count
- Link distribution analysis

### Technical SEO
- HTTPS/SSL implementation
- Mobile responsiveness
- Sitemap.xml detection
- Robots.txt compliance

### Content
- Total word count
- Readability assessment (Poor/Average/Good)
- Paragraph count and distribution

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite 5
- **Styling**: Tailwind CSS 3
- **Icons**: Lucide React
- **Backend**: Supabase Edge Functions
- **Database**: Supabase PostgreSQL

## Project Structure

```
seo-analyzer/
├── src/
│   ├── components/
│   │   ├── URLInput.tsx        # URL input form component
│   │   ├── ScoreCard.tsx       # Score visualization
│   │   └── ResultsPanel.tsx    # Results display panel
│   ├── App.tsx                 # Main application
│   ├── index.css               # Global styles
│   └── main.tsx                # Entry point
├── supabase/
│   └── functions/
│       └── seo-analyzer/       # Edge function
│           └── index.ts        # Analysis logic
├── DEPLOYMENT.md               # Vercel deployment guide
└── package.json
```

## Database Schema

### websites table
- `id` (UUID, primary key)
- `url` (TEXT, unique)
- `domain` (TEXT)
- `created_at` (TIMESTAMPTZ)
- `updated_at` (TIMESTAMPTZ)

### seo_analyses table
- `id` (UUID, primary key)
- `website_id` (UUID, foreign key)
- `url` (TEXT)
- `status` (TEXT: pending, analyzing, completed, failed)
- `overall_score`, `seo_score`, `technical_score`, `on_page_score`, `authority_score` (INTEGER)
- `findings` (JSONB)
- `metadata` (JSONB)
- `session_id` (TEXT)
- `created_at`, `completed_at` (TIMESTAMPTZ)

### analysis_details table
- `id` (UUID, primary key)
- `analysis_id` (UUID, foreign key)
- `category` (TEXT)
- `findings` (JSONB)
- `created_at` (TIMESTAMPTZ)

## Environment Variables

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

These are automatically configured in the `.env` file.

## API Endpoint

**POST** `/functions/v1/seo-analyzer`

**Request:**
```json
{
  "url": "example.com",
  "sessionId": "unique-session-id"
}
```

**Response:**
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
    "Images": {...},
    "Links": {...},
    "Technical SEO": {...},
    "Content": {...}
  }
}
```

## Limitations & Considerations

- **No Third-Party APIs** - Uses manual HTML parsing, no external SEO data
- **Single Page Analysis** - Analyzes only the provided URL, not the entire site
- **Crawling Limitations** - Some websites may block automated requests
- **Execution Time** - Limited to 15-second edge function timeout
- **JavaScript Content** - HTML parsing cannot execute JavaScript; relies on source HTML

## Performance Indicators

- Average analysis time: 5-15 seconds
- Database queries: Optimized with indexes
- Edge function cold start: ~1 second
- Frontend bundle size: ~157KB (gzipped: 50KB)

## Customization Guide

### Adding New Analysis Checks

1. Create new analysis function in edge function:
```typescript
function checkNewFeature(html: string) {
  // analysis logic
  return { /* results */ };
}
```

2. Add to `analyzeSEO()` function
3. Include in findings object
4. Update scoring algorithm

### Adjusting Scoring Weights

Edit `calculateScores()` in edge function:
- Change component weights (should total 1.0)
- Adjust point values for individual checks
- Modify score thresholds and ranges

### Custom Styling

Edit `tailwind.config.js` to customize:
- Colors and gradients
- Typography scales
- Spacing and sizing
- Animation timings

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed Vercel deployment instructions.

Quick deploy:
1. Push code to GitHub
2. Import repository in Vercel
3. Add environment variables
4. Deploy

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Development Scripts

```bash
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run typecheck    # TypeScript type checking
```

## Code Quality

- TypeScript for type safety
- ESLint for code standards
- Responsive design principles
- Accessibility considerations
- CORS headers in edge functions

## Known Issues

- Some corporate/government websites may block crawling
- Very large websites may timeout
- JavaScript-rendered content not analyzed
- Redirects are followed but not reported separately

## Future Enhancements

- Backlink analysis integration
- Page speed metrics with Lighthouse
- Keyword density and LSI analysis
- Competitor analysis
- Historical tracking and trends
- Custom report generation
- API rate limiting and authentication
- Machine learning for improved scoring

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or feature requests, check:
1. Browser console for errors
2. Supabase edge function logs
3. Network tab in developer tools
4. Project documentation files

---

Built with by developers for developers. Perfect for SEO audits, site optimization, and competitive analysis.
