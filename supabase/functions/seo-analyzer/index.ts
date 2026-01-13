import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface SEOAnalysisRequest {
  url: string;
  sessionId: string;
}

interface FindingsData {
  [key: string]: {
    passed: number;
    failed: number;
    warnings: number;
    items: Array<{
      title: string;
      status: string;
      message: string;
      weight?: string;
    }>;
  };
}

const supabase = createClient(
  Deno.env.get("SUPABASE_URL") || "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || ""
);

async function fetchAndParseHTML(url: string): Promise<{
  html: string;
  statusCode: number;
  contentType: string;
}> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      signal: controller.signal,
    });

    const html = await response.text();
    return {
      html,
      statusCode: response.status,
      contentType: response.headers.get("content-type") || "",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

function parseMetaTags(html: string): {
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  viewport: string;
  charset: string;
} {
  const result = {
    title: "",
    description: "",
    keywords: "",
    ogTitle: "",
    ogDescription: "",
    ogImage: "",
    viewport: "",
    charset: "",
  };

  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (titleMatch) result.title = titleMatch[1].trim();

  const descMatch = html.match(
    /<meta\s+name=["']description["'][^>]*content=["']([^"']*)["']/i
  );
  if (descMatch) result.description = descMatch[1];

  const keywordsMatch = html.match(
    /<meta\s+name=["']keywords["'][^>]*content=["']([^"']*)["']/i
  );
  if (keywordsMatch) result.keywords = keywordsMatch[1];

  const ogTitleMatch = html.match(
    /<meta\s+property=["']og:title["'][^>]*content=["']([^"']*)["']/i
  );
  if (ogTitleMatch) result.ogTitle = ogTitleMatch[1];

  const ogDescMatch = html.match(
    /<meta\s+property=["']og:description["'][^>]*content=["']([^"']*)["']/i
  );
  if (ogDescMatch) result.ogDescription = ogDescMatch[1];

  const ogImageMatch = html.match(
    /<meta\s+property=["']og:image["'][^>]*content=["']([^"']*)["']/i
  );
  if (ogImageMatch) result.ogImage = ogImageMatch[1];

  const viewportMatch = html.match(
    /<meta\s+name=["']viewport["'][^>]*content=["']([^"']*)["']/i
  );
  if (viewportMatch) result.viewport = viewportMatch[1];

  const charsetMatch = html.match(/<meta\s+charset=["']?([^"'>]*)["']?/i);
  if (charsetMatch) result.charset = charsetMatch[1];

  return result;
}

function analyzeHeadings(html: string): {
  h1: string[];
  h2: string[];
  h3: string[];
  h4: string[];
  h5: string[];
  h6: string[];
} {
  const result = {
    h1: [],
    h2: [],
    h3: [],
    h4: [],
    h5: [],
    h6: [],
  };

  for (let i = 1; i <= 6; i++) {
    const regex = new RegExp(`<h${i}[^>]*>([^<]+)</h${i}>`, "gi");
    let match;
    while ((match = regex.exec(html)) !== null) {
      const text = match[1]
        .replace(/<[^>]*>/g, "")
        .trim()
        .substring(0, 100);
      result[`h${i}` as keyof typeof result].push(text);
    }
  }

  return result;
}

function analyzeImages(html: string): {
  total: number;
  withAlt: number;
  withoutAlt: number;
  images: Array<{ src: string; alt: string }>;
} {
  const images: Array<{ src: string; alt: string }> = [];
  const imgRegex = /<img[^>]*>/gi;
  const srcRegex = /src=["']([^"']*)["']/i;
  const altRegex = /alt=["']([^"']*)["']/i;

  let match;
  const imgHtml = html.match(imgRegex) || [];
  for (const img of imgHtml) {
    const srcMatch = img.match(srcRegex);
    const altMatch = img.match(altRegex);
    if (srcMatch) {
      images.push({
        src: srcMatch[1].substring(0, 100),
        alt: altMatch ? altMatch[1].substring(0, 100) : "",
      });
    }
  }

  return {
    total: images.length,
    withAlt: images.filter((img) => img.alt).length,
    withoutAlt: images.filter((img) => !img.alt).length,
    images: images.slice(0, 10),
  };
}

function analyzeLinks(html: string): {
  internal: number;
  external: number;
  total: number;
  broken: number;
} {
  const linkRegex = /<a[^>]*href=["']([^"']*)["'][^>]*>/gi;
  let match;
  let internal = 0;
  let external = 0;

  while ((match = linkRegex.exec(html)) !== null) {
    const href = match[1];
    if (href.startsWith("http") || href.startsWith("www")) {
      external++;
    } else if (href && !href.startsWith("#")) {
      internal++;
    }
  }

  return {
    internal,
    external,
    total: internal + external,
    broken: 0,
  };
}

function analyzeContent(html: string): {
  wordCount: number;
  readability: string;
  paragraphCount: number;
} {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  const content = bodyMatch ? bodyMatch[1] : html;
  const cleanContent = content
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const words = cleanContent.split(/\s+/).filter((w) => w.length > 0);
  const wordCount = words.length;
  const paragraphCount = (html.match(/<p[^>]*>/gi) || []).length;

  let readability = "Poor";
  if (wordCount > 2000) readability = "Good";
  else if (wordCount > 500) readability = "Average";

  return {
    wordCount,
    readability,
    paragraphCount,
  };
}

function checkSSL(url: string): { hasSSL: boolean } {
  return {
    hasSSL: url.startsWith("https://"),
  };
}

function checkSitemap(html: string): { found: boolean; url: string } {
  const sitemapMatch = html.match(
    /<link[^>]*rel=["']sitemap["'][^>]*href=["']([^"']*)["']/i
  );
  return {
    found: !!sitemapMatch,
    url: sitemapMatch ? sitemapMatch[1] : "",
  };
}

function checkRobotsMeta(html: string): {
  noindex: boolean;
  nofollow: boolean;
  noarchive: boolean;
} {
  const robotsMatch = html.match(
    /<meta\s+name=["']robots["'][^>]*content=["']([^"']*)["']/i
  );
  const content = robotsMatch ? robotsMatch[1].toLowerCase() : "";

  return {
    noindex: content.includes("noindex"),
    nofollow: content.includes("nofollow"),
    noarchive: content.includes("noarchive"),
  };
}

function calculateScores(analysis: {
  metaTags: ReturnType<typeof parseMetaTags>;
  headings: ReturnType<typeof analyzeHeadings>;
  images: ReturnType<typeof analyzeImages>;
  links: ReturnType<typeof analyzeLinks>;
  content: ReturnType<typeof analyzeContent>;
  ssl: ReturnType<typeof checkSSL>;
  sitemap: ReturnType<typeof checkSitemap>;
  robotsMeta: ReturnType<typeof checkRobotsMeta>;
  statusCode: number;
}): {
  seoScore: number;
  technicalScore: number;
  onPageScore: number;
  authorityScore: number;
  overallScore: number;
} {
  let seoScore = 0;
  let technicalScore = 0;
  let onPageScore = 0;
  let authorityScore = 0;

  // SEO Score (Meta tags and content)
  if (analysis.metaTags.title && analysis.metaTags.title.length > 10) seoScore += 15;
  if (analysis.metaTags.description && analysis.metaTags.description.length > 50)
    seoScore += 15;
  if (analysis.metaTags.keywords) seoScore += 10;
  if (analysis.content.wordCount > 300) seoScore += 20;
  if (analysis.headings.h1.length === 1) seoScore += 20;
  if (analysis.headings.h1.length > 1) seoScore -= 10;

  // Technical Score
  if (analysis.ssl.hasSSL) technicalScore += 25;
  if (analysis.statusCode === 200) technicalScore += 20;
  if (analysis.metaTags.viewport) technicalScore += 20;
  if (analysis.metaTags.charset) technicalScore += 15;
  if (analysis.sitemap.found) technicalScore += 20;

  // On-page Score
  if (analysis.images.total > 0) {
    const altRatio = analysis.images.withAlt / analysis.images.total;
    onPageScore += Math.round(altRatio * 25);
  }
  if (analysis.links.internal > 0) onPageScore += 20;
  if (analysis.links.external > 0) onPageScore += 15;
  if (analysis.content.paragraphCount > 0) onPageScore += 20;
  if (analysis.content.wordCount > 1500) onPageScore += 20;

  // Authority Score (simplified)
  if (analysis.metaTags.ogTitle) authorityScore += 20;
  if (analysis.metaTags.ogDescription) authorityScore += 20;
  if (analysis.metaTags.ogImage) authorityScore += 20;
  if (analysis.robotsMeta.noindex === false) authorityScore += 20;
  if (analysis.links.external > 5) authorityScore += 20;

  // Normalize scores to 0-100
  seoScore = Math.min(100, Math.max(0, seoScore));
  technicalScore = Math.min(100, Math.max(0, technicalScore));
  onPageScore = Math.min(100, Math.max(0, onPageScore));
  authorityScore = Math.min(100, Math.max(0, authorityScore));

  const overallScore = Math.round(
    (seoScore * 0.35 +
      technicalScore * 0.25 +
      onPageScore * 0.25 +
      authorityScore * 0.15) /
      1
  );

  return {
    seoScore,
    technicalScore,
    onPageScore,
    authorityScore,
    overallScore,
  };
}

async function analyzeSEO(
  url: string,
  sessionId: string
): Promise<{
  scores: ReturnType<typeof calculateScores>;
  findings: FindingsData;
  metadata: Record<string, unknown>;
}> {
  const findings: FindingsData = {};
  let fetchData;

  try {
    fetchData = await fetchAndParseHTML(url);
  } catch (error) {
    throw new Error(`Failed to fetch URL: ${String(error)}`);
  }

  const metaTags = parseMetaTags(fetchData.html);
  const headings = analyzeHeadings(fetchData.html);
  const images = analyzeImages(fetchData.html);
  const links = analyzeLinks(fetchData.html);
  const content = analyzeContent(fetchData.html);
  const ssl = checkSSL(url);
  const sitemap = checkSitemap(fetchData.html);
  const robotsMeta = checkRobotsMeta(fetchData.html);

  // Build findings
  findings["Meta Tags"] = {
    passed: 0,
    failed: 0,
    warnings: 0,
    items: [
      {
        title: "Meta Title",
        status: metaTags.title && metaTags.title.length > 10 ? "pass" : "fail",
        message: metaTags.title || "Missing",
      },
      {
        title: "Meta Description",
        status:
          metaTags.description && metaTags.description.length > 50
            ? "pass"
            : "fail",
        message: metaTags.description || "Missing",
      },
      {
        title: "Viewport",
        status: metaTags.viewport ? "pass" : "fail",
        message: metaTags.viewport || "Not set",
      },
    ],
  };

  findings["Headings"] = {
    passed: 0,
    failed: 0,
    warnings: 0,
    items: [
      {
        title: "H1 Tags",
        status: headings.h1.length === 1 ? "pass" : headings.h1.length > 1 ? "warning" : "fail",
        message: `Found ${headings.h1.length} H1 tag(s)`,
      },
      {
        title: "H2 Tags",
        status: headings.h2.length > 0 ? "pass" : "warning",
        message: `Found ${headings.h2.length} H2 tag(s)`,
      },
    ],
  };

  findings["Images"] = {
    passed: 0,
    failed: 0,
    warnings: 0,
    items: [
      {
        title: "Alt Text",
        status: images.withAlt > 0 ? "pass" : "fail",
        message: `${images.withAlt} of ${images.total} images have alt text`,
      },
    ],
  };

  findings["Links"] = {
    passed: 0,
    failed: 0,
    warnings: 0,
    items: [
      {
        title: "Internal Links",
        status: links.internal > 0 ? "pass" : "warning",
        message: `${links.internal} internal link(s)`,
      },
      {
        title: "External Links",
        status: links.external > 0 ? "pass" : "warning",
        message: `${links.external} external link(s)`,
      },
    ],
  };

  findings["Technical SEO"] = {
    passed: 0,
    failed: 0,
    warnings: 0,
    items: [
      {
        title: "HTTPS/SSL",
        status: ssl.hasSSL ? "pass" : "fail",
        message: ssl.hasSSL ? "Secure connection" : "Not secure",
      },
      {
        title: "Sitemap",
        status: sitemap.found ? "pass" : "warning",
        message: sitemap.found ? "Sitemap found" : "No sitemap detected",
      },
      {
        title: "Mobile Friendly",
        status: metaTags.viewport ? "pass" : "fail",
        message: metaTags.viewport ? "Mobile optimized" : "Not optimized for mobile",
      },
    ],
  };

  findings["Content"] = {
    passed: 0,
    failed: 0,
    warnings: 0,
    items: [
      {
        title: "Word Count",
        status: content.wordCount > 300 ? "pass" : "warning",
        message: `${content.wordCount} words`,
      },
      {
        title: "Readability",
        status: content.readability === "Good" ? "pass" : "warning",
        message: content.readability,
      },
    ],
  };

  const scores = calculateScores({
    metaTags,
    headings,
    images,
    links,
    content,
    ssl,
    sitemap,
    robotsMeta,
    statusCode: fetchData.statusCode,
  });

  return {
    scores,
    findings,
    metadata: {
      statusCode: fetchData.statusCode,
      charset: metaTags.charset,
      language: metaTags.charset || "unknown",
      contentLength: fetchData.html.length,
      pageTitle: metaTags.title,
    },
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { url, sessionId } = (await req.json()) as SEOAnalysisRequest;

    if (!url || !sessionId) {
      return new Response(
        JSON.stringify({ error: "Missing url or sessionId" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Normalize URL
    let normalizedUrl = url;
    if (!normalizedUrl.startsWith("http")) {
      normalizedUrl = "https://" + normalizedUrl;
    }

    // Update analysis status to analyzing
    const urlObj = new URL(normalizedUrl);
    const domain = urlObj.hostname;

    const { data: websites } = await supabase
      .from("websites")
      .select("id")
      .eq("url", normalizedUrl)
      .maybeSingle();

    let websiteId = websites?.id;

    if (!websiteId) {
      const { data: newWebsite } = await supabase
        .from("websites")
        .insert([{ url: normalizedUrl, domain }])
        .select("id")
        .single();
      websiteId = newWebsite?.id;
    }

    // Insert analysis record with pending status
    const { data: analysisRecord } = await supabase
      .from("seo_analyses")
      .insert([
        {
          website_id: websiteId,
          url: normalizedUrl,
          status: "analyzing",
          session_id: sessionId,
        },
      ])
      .select("id")
      .single();

    const analysisId = analysisRecord?.id;

    // Perform SEO analysis
    const analysis = await analyzeSEO(normalizedUrl, sessionId);

    // Update analysis with results
    await supabase
      .from("seo_analyses")
      .update({
        status: "completed",
        overall_score: analysis.scores.overallScore,
        seo_score: analysis.scores.seoScore,
        technical_score: analysis.scores.technicalScore,
        on_page_score: analysis.scores.onPageScore,
        authority_score: analysis.scores.authorityScore,
        findings: analysis.findings,
        metadata: analysis.metadata,
        completed_at: new Date().toISOString(),
      })
      .eq("id", analysisId);

    // Store detailed findings
    for (const [category, data] of Object.entries(analysis.findings)) {
      await supabase.from("analysis_details").insert([
        {
          analysis_id: analysisId,
          category,
          findings: data,
        },
      ]);
    }

    return new Response(
      JSON.stringify({
        success: true,
        analysisId,
        scores: analysis.scores,
        findings: analysis.findings,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({
        error: String(error),
        message: "Failed to analyze website",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
