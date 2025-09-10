import React from 'react';

interface ExcelWelcomePageProps {
  onStart: () => void;
  onDebugExcel?: () => void;
  onRetryInitExcel?: () => void;
  onTestFormula?: () => void;
}

const ExcelWelcomePage: React.FC<ExcelWelcomePageProps> = ({ onStart, onDebugExcel, onRetryInitExcel, onTestFormula }) => {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-blue-50 p-6">
      <div className="w-full max-w-sm text-center space-y-6">
        {/* Welcome Message */}
        <div className="space-y-3">
          <div className="mx-auto w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="3" fill="#10b981" fillOpacity="0.1" stroke="#10b981" strokeWidth="1.5" />
              <path d="M8 8l3 3m0-3l-3 3" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M13 13l3 3m0-3l-3 3" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" />
              <rect x="7" y="7" width="10" height="1" fill="#10b981" fillOpacity="0.3" />
              <rect x="7" y="10" width="10" height="1" fill="#10b981" fillOpacity="0.3" />
              <rect x="7" y="16" width="10" height="1" fill="#10b981" fillOpacity="0.3" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-slate-800">Hoş Geldiniz!</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Excel Formül Yardımcısı ile yapay zeka destekli formüller oluşturun
          </p>
        </div>

        {/* Features List */}
        <div className="space-y-2 text-left">
          <div className="flex items-center gap-3 text-sm text-slate-700">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
            <span>Akıllı formül önerileri</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-700">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
            <span>Makro oluşturma</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-700">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
            <span>Veri analizi</span>
          </div>
        </div>

        {/* Start Button */}
        <button
          onClick={onStart}
          className="w-full flex items-center justify-center gap-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-4 shadow-lg transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-emerald-300 hover:scale-105"
          aria-label="Excel Formül Yardımcısı'nı Başlat"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M8 5l8 7-8 7V5z" fill="currentColor" />
          </svg>
          <span className="font-semibold">Başlayın</span>
        </button>

        {/* Quick Tip */}
        <div className="bg-white/50 rounded-lg p-3 text-xs text-slate-600">
          <strong>İpucu:</strong> Excel verilerinizi yükleyerek hemen formül oluşturmaya başlayabilirsiniz.
        </div>
        
        {/* Debug Controls - Only show if handlers are provided */}
        {(onDebugExcel || onRetryInitExcel || onTestFormula) && (
          <div className="space-y-2 mt-4">
            <div className="text-xs text-slate-500 text-center">Debug Araçları</div>
            <div className="grid gap-2">
              <div className="grid grid-cols-2 gap-2">
                {onDebugExcel && (
                  <button
                    onClick={onDebugExcel}
                    className="text-xs px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors"
                  >
                    🔍 Debug
                  </button>
                )}
                {onRetryInitExcel && (
                  <button
                    onClick={onRetryInitExcel}
                    className="text-xs px-3 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-md transition-colors"
                  >
                    🔄 Yeniden Başlat
                  </button>
                )}
              </div>
              {onTestFormula && (
                <button
                  onClick={onTestFormula}
                  className="text-xs px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md transition-colors w-full"
                >
                  🧪 Test Formül (=SUM(A1:A10))
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExcelWelcomePage;