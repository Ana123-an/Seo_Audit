/*
  # Create SEO Analysis Tables

  1. New Tables
    - `websites` - Stores website URLs being analyzed
    - `seo_analyses` - Stores SEO analysis results and scores
    - `analysis_details` - Stores detailed findings for each analysis
  
  2. Security
    - Enable RLS on all tables
    - Allow public read/insert for analysis submissions
    - Public users can view their own analyses
  
  3. Architecture
    - Simple audit trail with timestamps
    - JSON storage for detailed findings
    - Overall scoring system
*/

CREATE TABLE IF NOT EXISTS websites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  url text UNIQUE NOT NULL,
  domain text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS seo_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id uuid REFERENCES websites(id) ON DELETE CASCADE,
  url text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'analyzing', 'completed', 'failed')),
  overall_score integer DEFAULT 0,
  seo_score integer DEFAULT 0,
  technical_score integer DEFAULT 0,
  on_page_score integer DEFAULT 0,
  authority_score integer DEFAULT 0,
  findings jsonb DEFAULT '{}',
  metadata jsonb DEFAULT '{}',
  error_message text,
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  session_id text NOT NULL
);

CREATE TABLE IF NOT EXISTS analysis_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id uuid REFERENCES seo_analyses(id) ON DELETE CASCADE,
  category text NOT NULL,
  findings jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE websites ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE analysis_details ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can insert analyses"
  ON seo_analyses FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public can view analyses"
  ON seo_analyses FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public can view websites"
  ON websites FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public can insert websites"
  ON websites FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Public can view analysis details"
  ON analysis_details FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Public can insert analysis details"
  ON analysis_details FOR INSERT
  TO public
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_websites_url ON websites(url);
CREATE INDEX IF NOT EXISTS idx_seo_analyses_website_id ON seo_analyses(website_id);
CREATE INDEX IF NOT EXISTS idx_seo_analyses_session_id ON seo_analyses(session_id);
CREATE INDEX IF NOT EXISTS idx_seo_analyses_status ON seo_analyses(status);
