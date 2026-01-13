interface ScoreCardProps {
  label: string;
  score: number;
  isMain?: boolean;
}

export default function ScoreCard({ label, score, isMain = false }: ScoreCardProps) {
  const getColor = (score: number) => {
    if (score >= 80) return 'from-green-400 to-emerald-500';
    if (score >= 60) return 'from-yellow-400 to-orange-500';
    if (score >= 40) return 'from-orange-400 to-red-500';
    return 'from-red-400 to-red-600';
  };

  const getTextColor = (score: number) => {
    if (score >= 80) return 'text-green-700';
    if (score >= 60) return 'text-yellow-700';
    if (score >= 40) return 'text-orange-700';
    return 'text-red-700';
  };

  const getBackgroundColor = (score: number) => {
    if (score >= 80) return 'bg-green-50';
    if (score >= 60) return 'bg-yellow-50';
    if (score >= 40) return 'bg-orange-50';
    return 'bg-red-50';
  };

  const getLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Poor';
  };

  return (
    <div className={`${getBackgroundColor(score)} rounded-xl p-4 border border-gray-200 flex flex-col items-center justify-center text-center ${isMain ? 'lg:col-span-1 md:col-span-2' : ''}`}>
      <div className={`relative w-20 h-20 mb-3 ${isMain ? 'w-24 h-24' : ''}`}>
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-gray-200"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="url(#gradient)"
            strokeWidth="8"
            strokeDasharray={`${(score / 100) * 283} 283`}
            strokeLinecap="round"
            className="transition-all duration-1000"
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="currentColor" className={getColor(score)} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-2xl font-bold ${getTextColor(score)} ${isMain ? 'text-4xl' : ''}`}>
            {score}
          </span>
        </div>
      </div>
      <h3 className={`font-bold text-gray-900 ${isMain ? 'text-lg' : ''}`}>{label}</h3>
      <p className={`text-xs text-gray-600 mt-1 ${getTextColor(score)}`}>{getLabel(score)}</p>
    </div>
  );
}
