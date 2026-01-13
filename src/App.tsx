import { useState } from 'react';
import { Zap, CheckCircle, AlertCircle, XCircle, BarChart3, Loader } from 'lucide-react';
import URLInput from './components/URLInput';
import ResultsPanel from './components/ResultsPanel';
import ScoreCard from './components/ScoreCard';

interface AnalysisResult {
  success: boolean;
  analysisId: string;
  scores: {
    seoScore: number;
    technicalScore: number;
    onPageScore: number;
    authorityScore: number;
    overallScore: number;
  };
  findings: Record<string, {
    passed: number;
    failed: number;
    warnings: number;
    items: Array<{
      title: string;
      status: string;
      message: string;
    }>;
  }>;
}

function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [analyzedUrl, setAnalyzedUrl] = useState<string>('');

  const handleAnalyze = async (url: string) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setAnalyzedUrl(url);

    try {
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/seo-analyzer`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({
            url,
            sessionId,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Analysis failed');
      }

      const data = (await response.json()) as AnalysisResult;
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze website');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10">
        <header className="border-b border-white/20 backdrop-blur-sm bg-white/5">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-600 p-3 rounded-lg">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">SEO Analyzer</h1>
                <p className="text-gray-600 text-sm">Comprehensive website SEO analysis and optimization insights</p>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="sticky top-8">
                <URLInput onAnalyze={handleAnalyze} loading={loading} />
              </div>
            </div>

            <div className="lg:col-span-2">
              {!result && !loading && !error && (
                <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
                  <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Ready to analyze</h2>
                  <p className="text-gray-600">Enter a website URL to get started with a comprehensive SEO analysis</p>
                </div>
              )}

              {loading && (
                <div className="bg-white rounded-2xl shadow-lg p-12 flex flex-col items-center justify-center min-h-96 border border-gray-100">
                  <Loader className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                  <h2 className="text-xl font-bold text-gray-900 mb-2">Analyzing website</h2>
                  <p className="text-gray-600">This may take a moment...</p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 rounded-2xl shadow-lg p-8 border border-red-200">
                  <div className="flex gap-4">
                    <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-bold text-red-900 mb-1">Analysis Failed</h3>
                      <p className="text-red-700">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {result && (
                <div className="space-y-8">
                  <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
                    <h2 className="text-2xl font-bold text-gray-900 mb-6">Analysis Results</h2>
                    <p className="text-sm text-gray-500 mb-6">URL: <span className="font-mono text-gray-700 break-all">{analyzedUrl}</span></p>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                      <ScoreCard
                        label="Overall"
                        score={result.scores.overallScore}
                        isMain={true}
                      />
                      <ScoreCard
                        label="SEO"
                        score={result.scores.seoScore}
                      />
                      <ScoreCard
                        label="Technical"
                        score={result.scores.technicalScore}
                      />
                      <ScoreCard
                        label="On-Page"
                        score={result.scores.onPageScore}
                      />
                      <ScoreCard
                        label="Authority"
                        score={result.scores.authorityScore}
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {Object.entries(result.findings).map(([category, data]) => (
                      <ResultsPanel
                        key={category}
                        category={category}
                        items={data.items}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
}

export default App;
