
import React, { useState } from 'react';
import type { FormulaResponse } from '../types';

const AnalysisIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><line x1="10" y1="9" x2="8" y2="9"></line></svg>
);
const FormulaIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
);
const GuideIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>
);
const ExampleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
);
const WarningIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
);
const CopyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
);
const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
);
const CorrectIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>;
const WandIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2 18l-2 4 4-2 16.36-16.36a1.21 1.21 0 0 0 0-1.72Z"/><path d="m14 7 3 3"/></svg>;
const ThumbsUpIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v12"/><path d="M18.37 12.87a2 2 0 0 0-1.2-3.22l-4.03-1.42a2 2 0 0 0-2.25 1.16L9.36 12H7v10h12.1a2 2 0 0 0 1.98-2.32l-1.3-6.5a2 2 0 0 0-1.4-1.31Z"/></svg>;


interface CardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  headerActions?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, icon, children, className = '', headerActions }) => (
  <div className={`bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80 ${className}`}>
    <div className="flex items-center justify-between gap-3 mb-4">
      <div className="flex items-center gap-3">
        <div className="text-emerald-600">{icon}</div>
        <h3 className="text-xl font-bold text-slate-700">{title}</h3>
      </div>
       {headerActions && <div>{headerActions}</div>}
    </div>
    <div className="space-y-3 text-slate-600">{children}</div>
  </div>
);

interface ProgressBarProps {
    progress: number;
    status: string;
    className?: string;
}

interface InlineProgressBarProps {
    progress: number;
    status: string;
    onCancel?: () => void;
}

const InlineProgressBar: React.FC<InlineProgressBarProps> = ({ progress, status, onCancel }) => {
    const progressPercent = Math.max(0, Math.min(100, progress));
    const isError = progress < 0;
    const isComplete = progress >= 100;
    
    return (
        <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                        isError ? 'bg-red-100' : 
                        isComplete ? 'bg-emerald-100' : 'bg-blue-100'
                    }`}>
                        {isError ? (
                            <svg className="w-3 h-3 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        ) : isComplete ? (
                            <svg className="w-3 h-3 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        ) : (
                            <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                        )}
                    </div>
                    <span className={`text-sm font-medium ${
                        isError ? 'text-red-700' : 
                        isComplete ? 'text-emerald-700' : 'text-blue-700'
                    }`}>
                        {status}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    {!isError && (
                        <span className="text-xs text-slate-500 font-mono">
                            {progressPercent}%
                        </span>
                    )}
                    {onCancel && !isComplete && !isError && (
                        <button
                            onClick={onCancel}
                            className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-600 bg-slate-100 hover:bg-red-50 px-2 py-1 rounded-md transition-colors"
                            aria-label="İşlemi iptal et"
                        >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            İptal
                        </button>
                    )}
                </div>
            </div>
            
            {!isError && (
                <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                            isComplete ? 'bg-emerald-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
            )}
        </div>
    );
};

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, status, className = '' }) => {
    const progressPercent = Math.max(0, Math.min(100, progress));
    const isError = progress < 0;
    
    return (
        <div className={`bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm ${className}`}>
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                        isError ? 'bg-red-100' : 
                        progress >= 100 ? 'bg-emerald-100' : 'bg-blue-100'
                    }`}>
                        {isError ? (
                            <svg className="w-3 h-3 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        ) : progress >= 100 ? (
                            <svg className="w-3 h-3 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        ) : (
                            <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse" />
                        )}
                    </div>
                    <span className={`text-sm font-medium ${
                        isError ? 'text-red-700' : 
                        progress >= 100 ? 'text-emerald-700' : 'text-blue-700'
                    }`}>
                        {status}
                    </span>
                </div>
                {!isError && (
                    <span className="text-xs text-slate-500 font-mono">
                        {progressPercent}%
                    </span>
                )}
            </div>
            
            {!isError && (
                <div className="w-full bg-slate-200 rounded-full h-2">
                    <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                            progress >= 100 ? 'bg-emerald-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${progressPercent}%` }}
                    />
                </div>
            )}
        </div>
    );
};

interface ResultDisplayProps {
    result?: FormulaResponse;
    onCorrectError: () => void;
    onTryLive: (formula: string) => void;
    livePreviewFormula: string | null;
    onConfirmFormula: () => void;
    onWriteToExcel?: (formula: string) => void;
    isExcelAddin?: boolean;
    onNewRequest?: () => void;
    // Progress bar props for streaming mode
    showProgress?: boolean;
    progress?: number;
    progressStatus?: string;
    onCancelStream?: () => void;
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ 
    result, 
    onCorrectError, 
    onTryLive, 
    livePreviewFormula, 
    onConfirmFormula, 
    onWriteToExcel, 
    isExcelAddin,
    onNewRequest,
    showProgress = false,
    progress = 0,
    progressStatus = '',
    onCancelStream
}) => {
  const [copied, setCopied] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const isLivePreviewMode = result ? livePreviewFormula === result.formula.code : false;

  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result.formula.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Show nothing if no result yet and not in progress mode
  if (!result && !showProgress) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      {/* Formula Card */}
      <Card 
        title={showProgress && !result ? "Formül Oluşturuluyor" : "Oluşturulan Formül"} 
        icon={<FormulaIcon />} 
        className="lg:col-span-2"
        headerActions={
            result ? (
            <div className="flex items-center gap-2">
                {/* Yeni İstek Başlat Butonu */}
                {onNewRequest && (
                    <button
                        onClick={onNewRequest}
                        className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors text-white bg-emerald-600 hover:bg-emerald-700"
                        aria-label="Yeni bir formül isteği başlat"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Tekrar Başlat
                    </button>
                )}
                {/* Excel'e Yazma Butonu (sadece Add-in modunda) */}
                {isExcelAddin && onWriteToExcel && (
                    <button
                        onClick={() => onWriteToExcel(result.formula.code)}
                        className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors text-white bg-blue-600 hover:bg-blue-700"
                        aria-label="Formülü Excel'e yaz"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                        </svg>
                        Excel'e Yaz
                    </button>
                )}
                 <button
                    onClick={() => {
                        onConfirmFormula();
                        setConfirmed(true);
                    }}
                    disabled={confirmed}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                        confirmed
                            ? 'text-slate-400 bg-slate-100 cursor-not-allowed'
                            : 'text-slate-500 hover:text-emerald-600 bg-slate-100 hover:bg-emerald-100'
                    }`}
                    aria-label="Bu formülün çalıştığını onayla ve kütüphaneye ekle"
                 >
                     {confirmed ? <CheckIcon /> : <ThumbsUpIcon />}
                     {confirmed ? 'Onaylandı' : 'Çalıştı & Onayla'}
                 </button>
                 <button
                    onClick={() => onTryLive(result.formula.code)}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                        isLivePreviewMode
                            ? 'text-white bg-emerald-600 hover:bg-emerald-700'
                            : 'text-slate-500 hover:text-emerald-600 bg-slate-100 hover:bg-emerald-100'
                    }`}
                    aria-label="Formülü veriniz üzerinde canlı deneyin"
                >
                    <WandIcon />
                    {isLivePreviewMode ? 'Önizlemeyi Kapat' : 'Verimde Dene'}
                </button>
                <button
                    onClick={onCorrectError}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-amber-600 bg-slate-100 hover:bg-amber-100 px-3 py-1.5 rounded-lg transition-colors"
                    aria-label="Formül hatasını düzelt"
                >
                    <CorrectIcon />
                    Hata Düzelt
                </button>
            </div>
            ) : null
        }
      >
        {/* Show inline progress bar if streaming */}
        {showProgress && !result && (
            <InlineProgressBar
                progress={progress}
                status={progressStatus}
                onCancel={onCancelStream}
            />
        )}
        
        {/* Show formula content if result is available */}
        {result && (
            <>
                <div className="bg-slate-100 p-4 rounded-lg flex items-center justify-between font-mono text-sm text-slate-800">
                  <code>{result.formula.code}</code>
                  <button 
                    onClick={handleCopy} 
                    className="p-2 rounded-md bg-slate-200 hover:bg-slate-300 transition-colors"
                    aria-label="Formülü kopyala"
                  >
                    {copied ? <CheckIcon /> : <CopyIcon />}
                  </button>
                </div>
                <p className="mt-3 text-slate-500 italic">📝 {result.formula.description}</p>
            </>
        )}
      </Card>
      
      {/* Analysis Card - only show if result is available */}
      {result && (
      <Card title="Talep Analizi" icon={<AnalysisIcon />}>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
            <strong className="font-semibold text-slate-500">Kaynak:</strong> <span>{result.analysis.source}</span>
            <strong className="font-semibold text-slate-500">Hedef:</strong> <span>{result.analysis.target}</span>
            <strong className="font-semibold text-slate-500">İşlem Türü:</strong> <span>{result.analysis.type}</span>
            <strong className="font-semibold text-slate-500">Karmaşıklık:</strong> <span>{result.analysis.complexity}</span>
        </div>
      </Card>
      )}

      {/* Guide Card - only show if result is available */}
      {result && (
      <Card title="Nasıl Kullanılır" icon={<GuideIcon />}>
        <ol className="list-decimal list-inside space-y-2">
          {result.guide.steps.map((step, index) => (
            <li key={index}><span className="font-semibold">{step.split(':')[0]}:</span>{step.split(':')[1]}</li>
          ))}
        </ol>
        {result.guide.tip && (
          <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-800">
            <span className="font-bold">💡 İpucu:</span> {result.guide.tip}
          </div>
        )}
      </Card>
      )}
      
      {/* Example Card - only show if result is available */}
      {result && result.example && result.example.scenario && (
        <Card title="Örnek Kullanım" icon={<ExampleIcon />}>
          <p className="text-sm italic">"{result.example.scenario}"</p>
          <p className="mt-2 text-sm"><strong>Formül sonucu:</strong> <span className="font-mono bg-slate-100 px-2 py-1 rounded">{result.example.result}</span></p>
        </Card>
      )}

      {/* Warnings Card - only show if result is available */}
      {result && result.warnings && result.warnings.length > 0 && result.warnings[0].error && (
        <Card title="⚠️ Dikkat Edilecekler" icon={<WarningIcon />} className="bg-amber-50 border-amber-200">
          <ul className="space-y-2 text-sm text-amber-900">
            {result.warnings.map((warning, index) => (
              <li key={index}>
                <strong className="font-bold">{warning.error}:</strong> {warning.solution}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
};
