import { CheckCircle, AlertCircle, XCircle, Info } from 'lucide-react';

interface ResultItem {
  title: string;
  status: string;
  message: string;
}

interface ResultsPanelProps {
  category: string;
  items: ResultItem[];
}

export default function ResultsPanel({ category, items }: ResultsPanelProps) {
  const getIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'fail':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass':
        return 'bg-green-50 border-green-200';
      case 'fail':
        return 'bg-red-50 border-red-200';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200';
      default:
        return 'bg-blue-50 border-blue-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    const categoryColors: Record<string, string> = {
      'Meta Tags': 'bg-blue-100 text-blue-700',
      'Headings': 'bg-purple-100 text-purple-700',
      'Images': 'bg-pink-100 text-pink-700',
      'Links': 'bg-indigo-100 text-indigo-700',
      'Technical SEO': 'bg-emerald-100 text-emerald-700',
      'Content': 'bg-cyan-100 text-cyan-700',
    };
    return categoryColors[category] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
      <div className="flex items-center gap-3 mb-6">
        <div className={`px-3 py-1 rounded-full text-sm font-semibold ${getCategoryIcon(category)}`}>
          {category}
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg border flex gap-3 transition-all ${getStatusColor(item.status)}`}
          >
            <div className="flex-shrink-0 mt-0.5">
              {getIcon(item.status)}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 text-sm">{item.title}</h4>
              <p className="text-sm text-gray-600 mt-1 break-words">{item.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
