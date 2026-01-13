import { useState } from 'react';
import { ArrowRight, AlertCircle } from 'lucide-react';

interface URLInputProps {
  onAnalyze: (url: string) => void;
  loading: boolean;
}

export default function URLInput({ onAnalyze, loading }: URLInputProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const isValidUrl = (urlString: string): boolean => {
    try {
      let testUrl = urlString;
      if (!testUrl.startsWith('http')) {
        testUrl = 'https://' + testUrl;
      }
      new URL(testUrl);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a website URL');
      return;
    }

    if (!isValidUrl(url)) {
      setError('Please enter a valid URL');
      return;
    }

    onAnalyze(url);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="url" className="block text-sm font-semibold text-gray-900 mb-3">
            Website URL
          </label>
          <input
            id="url"
            type="text"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError('');
            }}
            placeholder="example.com"
            disabled={loading}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-all"
          />
        </div>

        {error && (
          <div className="flex gap-2 p-3 bg-red-50 rounded-lg border border-red-200">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Analyzing...
            </>
          ) : (
            <>
              Analyze Website
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>

        <div className="space-y-3 text-sm text-gray-600">
          <p className="font-semibold text-gray-900">What we check:</p>
          <ul className="space-y-1.5">
            <li className="flex gap-2">
              <span className="text-blue-600">•</span>
              <span>Meta tags and descriptions</span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-600">•</span>
              <span>Heading structure</span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-600">•</span>
              <span>Image optimization</span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-600">•</span>
              <span>Links and content</span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-600">•</span>
              <span>Technical SEO metrics</span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-600">•</span>
              <span>Mobile friendliness</span>
            </li>
          </ul>
        </div>
      </form>
    </div>
  );
}
