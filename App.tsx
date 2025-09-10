
import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import type { WorkbookData, SheetData, ColumnAnalysis, AppResult, HistoryItem, LoginCredentials, RegisterData, UserHistory } from './types';
import { generateFormula, analyzeExcelData, generateMacro, generateWebSearchStream, calculateFormula } from './services/geminiService';
import { RequestManager } from './services/enhancedAIService';
import { ResultDisplay } from './components/ResultDisplay';
import { MacroResultDisplay } from './components/MacroResultDisplay';
import { WebSearchResultDisplay } from './components/WebSearchResultDisplay';
import { HistoryDisplay } from './components/HistoryDisplay';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { HelpCenterModal } from './components/HelpCenterModal';
import { ExampleDetailModal } from './components/ExampleDetailModal';
import { helpContent } from './data/helpContent';
import LandingPage from './components/LandingPage';
import AboutPage from './components/AboutPage';
import FAQ from './components/FAQ';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import UserProfilePage from './components/UserProfilePage';
import ExcelOutputGuidePage from './components/ExcelOutputGuidePage';
import PricingPage from './components/PricingPage';
import ExcelWelcomePage from './components/ExcelWelcomePage';
import { ModernNavbar } from './components/ModernNavbar';
import EnhancedNavbar from './components/EnhancedNavbar';
import { EnhancedExcelInterface } from './components/EnhancedExcelInterface';
import { PerformanceMonitorComponent } from './components/PerformanceMonitor';
import ModernFooter from './components/ModernFooter';
import AdminPanel from './components/AdminPanel';
import AdminLoginPage from './components/AdminLoginPage';
import AccessibilityProvider, {
    AccessibleButton,
    LiveRegion,
    useBreakpoint,
    ProgressiveDisclosure
} from './components/AccessibilityEnhancements';
import ErrorBoundary from './components/ErrorBoundary';
import './styles/accessibility.css';
import './styles/excel-addin.css';
import { AuthService } from './src/services/authService';
import { excelAddIn } from './src/services/excelAddin';
import useExcelMode from './src/hooks/useExcelMode';


declare const XLSX: any;

// --- ICONS ---
const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
);
const ExcelIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {/* Excel file background */}
        <rect x="3" y="2" width="15" height="20" rx="2" ry="2" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.5" />
        {/* Corner fold */}
        <path d="M15 2v4a2 2 0 0 0 2 2h4" fill="none" stroke="#16a34a" strokeWidth="1.5" />
        {/* Grid lines */}
        <line x1="6" y1="8" x2="15" y2="8" stroke="#16a34a" strokeWidth="0.8" />
        <line x1="6" y1="12" x2="15" y2="12" stroke="#16a34a" strokeWidth="0.8" />
        <line x1="6" y1="16" x2="15" y2="16" stroke="#16a34a" strokeWidth="0.8" />
        <line x1="9" y1="6" x2="9" y2="19" stroke="#16a34a" strokeWidth="0.8" />
        <line x1="12" y1="6" x2="12" y2="19" stroke="#16a34a" strokeWidth="0.8" />
        {/* Excel X symbol */}
        <path d="M7 10l2 2m0-2l-2 2" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M13 14l2 2m0-2l-2 2" stroke="#16a34a" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
);
const BrainIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v1a2.5 2.5 0 0 1-2.5 2.5h-1A2.5 2.5 0 0 1 6 5.5v-1A2.5 2.5 0 0 1 8.5 2h1Z"></path><path d="M14.5 2A2.5 2.5 0 0 1 17 4.5v1a2.5 2.5 0 0 1-2.5 2.5h-1a2.5 2.5 0 0 1-2.5-2.5v-1A2.5 2.5 0 0 1 12.5 2h2Z"></path><path d="M6 10a2.5 2.5 0 0 1 2.5 2.5v1A2.5 2.5 0 0 1 6 16H5a2.5 2.5 0 0 1-2.5-2.5v-1A2.5 2.5 0 0 1 5 10h1Z"></path><path d="M18 10a2.5 2.5 0 0 1 2.5 2.5v1a2.5 2.5 0 0 1-2.5 2.5h-1a2.5 2.5 0 0 1-2.5-2.5v-1A2.5 2.5 0 0 1 15 10h1Z"></path><path d="M12 15a2.5 2.5 0 0 1 2.5 2.5v1a2.5 2.5 0 0 1-2.5 2.5h-1a2.5 2.5 0 0 1-2.5-2.5v-1A2.5 2.5 0 0 1 10 15h2Z"></path><path d="M9.5 8.5a2.5 2.5 0 0 0 0 5"></path><path d="M14.5 8.5a2.5 2.5 0 0 1 0 5"></path><path d="M12 8V6.5"></path><path d="M12 17.5V16"></path></svg>
);
const ChevronDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M7 10l5 5 5-5" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="12" cy="12" r="8" fill="none" stroke="#10b981" strokeWidth="0.8" opacity="0.3" />
    </svg>
);
const KeyboardIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="6" width="20" height="12" rx="3" fill="#10b981" fillOpacity="0.1" stroke="#10b981" strokeWidth="1.6" />
        <g fill="#10b981">
            <rect x="4" y="8" width="2" height="2" rx="0.5" />
            <rect x="7" y="8" width="2" height="2" rx="0.5" />
            <rect x="10" y="8" width="2" height="2" rx="0.5" />
            <rect x="13" y="8" width="2" height="2" rx="0.5" />
            <rect x="16" y="8" width="2" height="2" rx="0.5" />
            <rect x="4.5" y="11" width="2" height="2" rx="0.5" />
            <rect x="7.5" y="11" width="2" height="2" rx="0.5" />
            <rect x="10.5" y="11" width="2" height="2" rx="0.5" />
            <rect x="13.5" y="11" width="2" height="2" rx="0.5" />
            <rect x="16.5" y="11" width="2" height="2" rx="0.5" />
            <rect x="6" y="14" width="8" height="2" rx="0.5" />
        </g>
    </svg>
);
const BookOpenIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" fill="#10b981" fillOpacity="0.15" stroke="#10b981" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" fill="#10b981" fillOpacity="0.1" stroke="#10b981" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M12 8v12" stroke="#10b981" strokeWidth="1.2" />
        <g stroke="#10b981" strokeWidth="1" opacity="0.7">
            <path d="M5 9h3M5 12h4M5 15h2" />
            <path d="M16 9h3M15 12h4M17 15h2" />
        </g>
    </svg>
);
const SheetIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" fill="#10b981" fillOpacity="0.1" stroke="#10b981" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M14 2v6h6" fill="none" stroke="#10b981" strokeWidth="1.6" strokeLinejoin="round" />
        <g stroke="#10b981" strokeWidth="1.2" opacity="0.8">
            <path d="M16 13H8M16 17H8M10 9H8" />
        </g>
        <g fill="#10b981" opacity="0.6">
            <circle cx="9" cy="13" r="0.8" />
            <circle cx="9" cy="17" r="0.8" />
        </g>
    </svg>
);
const AttachmentIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
        <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.59a2 2 0 0 1-2.83-2.83l8.49-8.48" stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        <circle cx="12" cy="7" r="1.5" fill="#10b981" fillOpacity="0.8" />
        <circle cx="17" cy="12" r="1" fill="#10b981" fillOpacity="0.6" />
    </svg>
);
const XCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" fill="#10b981" fillOpacity="0.1" stroke="#10b981" strokeWidth="1.8" />
        <g stroke="#10b981" strokeWidth="2.2" strokeLinecap="round">
            <path d="M15 9l-6 6M9 9l6 6" />
        </g>
    </svg>
);
const SpinnerIcon = () => (
    <svg className="animate-spin h-5 w-5 text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);


const generateColumnHeaders = (count: number): string[] => {
    const headers: string[] = [];
    if (count === 0) return [];
    for (let i = 0; i < count; i++) {
        let header = '';
        let temp = i;
        do {
            header = String.fromCharCode(65 + (temp % 26)) + header;
            temp = Math.floor(temp / 26) - 1;
        } while (temp >= 0);
        headers.push(header);
    }
    return headers;
};

const getColumnLetter = (colIndex: number): string => {
    let header = '';
    let temp = colIndex;
    do {
        header = String.fromCharCode(65 + (temp % 26)) + header;
        temp = Math.floor(temp / 26) - 1;
    } while (temp >= 0);
    return header;
};

const formatCellValue = (cell: any): string => {
    if (cell instanceof Date) {
        const day = String(cell.getDate()).padStart(2, '0');
        const month = String(cell.getMonth() + 1).padStart(2, '0');
        const year = cell.getFullYear();
        return `${day}.${month}.${year}`;
    }
    if (cell === null || cell === undefined) {
        return '';
    }
    return String(cell);
};


// URL routing kontrolü
const getInitialView = () => {
    const path = window.location.pathname;
    // Excel eklenti modunu burada kontrol et
    if (path === '/excel-app' || path.startsWith('/taskpane.html')) {
        return 'app'; // Excel eklenti arayüzüne yönlendir
    }
    return 'landing';
};

const App: React.FC = () => {
    // Responsive breakpoint support
    const { isMobile, isTablet, isDesktop, isSmall } = useBreakpoint();

    const [currentView, setCurrentView] = useState<'landing' | 'app' | 'excel-welcome' | 'about' | 'faq' | 'pricing' | 'login' | 'register' | 'profile' | 'settings' | 'excel-guide' | 'admin' | 'admin-login'>(getInitialView());
    const [isExcelAppRoute, setIsExcelAppRoute] = useState(window.location.pathname === '/excel-app');
    const [workbookData, setWorkbookData] = useState<WorkbookData | null>(null);
    const [activeSheet, setActiveSheet] = useState<string>('');
    const [fileName, setFileName] = useState<string>('');
    const [userPrompt, setUserPrompt] = useState<string>('');
    const [mode, setMode] = useState<'formula' | 'macro'>('formula');
    const [excelLanguage, setExcelLanguage] = useState<'tr' | 'en'>('tr');
    const [excelVersion, setExcelVersion] = useState<string>('365');
    const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
    const [analysisResult, setAnalysisResult] = useState<ColumnAnalysis[] | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [result, setResult] = useState<AppResult | null>(null);
    const promptTextareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [databaseHistory, setDatabaseHistory] = useState<UserHistory[]>([]);
    const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
    const [isHelpCenterModalOpen, setIsHelpCenterModalOpen] = useState(false);
    const [useWebSearch, setUseWebSearch] = useState(false);
    const [openExampleGroup, setOpenExampleGroup] = useState<string | null>(null);
    const [selectedExample, setSelectedExample] = useState<any | null>(null);
    const [image, setImage] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [lastPrompt, setLastPrompt] = useState<string>('');
    const [selection, setSelection] = useState<{ start: { row: number, col: number } | null, end: { row: number, col: number } | null }>({ start: null, end: null });
    const [isSelecting, setIsSelecting] = useState<boolean>(false);
    const [livePreviewFormula, setLivePreviewFormula] = useState<string | null>(null);
    const [liveFormulaCell, setLiveFormulaCell] = useState<{ sheet: string, row: number, col: number, value: string, isLoading: boolean } | null>(null);
    const [selectionMode, setSelectionMode] = useState<'cell' | 'row' | 'column'>('cell');
    const abortControllerRef = useRef<AbortController | null>(null);
    const [trustedFormulaLibrary, setTrustedFormulaLibrary] = useState<{ prompt: string; formula: string }[]>([]);

    // Streaming progress UI state
    const [streamProgress, setStreamProgress] = useState<number>(0);
    const [streamStatus, setStreamStatus] = useState<string>('');
    const [streamAbortController, setStreamAbortController] = useState<AbortController | null>(null);

    // Excel host diagnostics
    const [officeAvailable, setOfficeAvailable] = useState<boolean>(typeof (window as any).Office !== 'undefined');
    const [excelApiAvailable, setExcelApiAvailable] = useState<boolean>(typeof (window as any).Excel !== 'undefined');

    // Authentication state
    const [authLoading, setAuthLoading] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);
    const [currentUser, setCurrentUser] = useState<any | null>(null);

    // Excel Add-in state
    const [isExcelAddin, setIsExcelAddin] = useState(false);
    const [excelInitialized, setExcelInitialized] = useState(false);
    const isExcelMode = useExcelMode();

    // Excel add-in içindeysek giriş istemeden karşılama sayfasını göster
    useEffect(() => {
        if (isExcelMode) {
            // Excel mode'dayken sadece eklenti ile ilgili sayfaları göster
            if (currentView === 'landing' || currentView === 'about' || currentView === 'faq' || 
                currentView === 'pricing' || currentView === 'login' || currentView === 'register' || 
                currentView === 'profile' || currentView === 'settings' || currentView === 'admin' || 
                currentView === 'admin-login' || currentView === 'excel-guide') {
                setCurrentView('excel-welcome');
            }
        }
    }, [isExcelMode, currentView]);

    // Initialize Excel Add-in
    useEffect(() => {
        const initializeExcelAddin = async () => {
            try {
                await excelAddIn.initialize();
                setIsExcelAddin(excelAddIn.isRunningInExcel());
                setExcelInitialized(true);
                setOfficeAvailable(typeof (window as any).Office !== 'undefined');
                setExcelApiAvailable(typeof (window as any).Excel !== 'undefined');

                if (excelAddIn.isRunningInExcel()) {
                    setMode('formula'); // Force formula mode in Excel add-in
                    // Load data from Excel automatically
                    try {
                        const workbookData = await excelAddIn.getAllWorkbookData();
                        if (Object.keys(workbookData).length > 0) {
                            setWorkbookData(workbookData);
                            setActiveSheet(Object.keys(workbookData)[0]);
                            setFileName('Excel Workbook');
                            performAnalysis(workbookData);
                        }
                    } catch (error) {
                        // Silent fail for Excel data loading
                    }
                }
            } catch (error) {
                // Silent fail - still allow app to work in browser mode
                setExcelInitialized(true);
            }
        };

        initializeExcelAddin();
    }, []);

    // Poll for Office/Excel globals for a few seconds to reflect late-loading Office.js
    useEffect(() => {
        let mounted = true;
        const start = Date.now();
        const interval = setInterval(() => {
            if (!mounted) return;
            const off = typeof (window as any).Office !== 'undefined';
            const exl = typeof (window as any).Excel !== 'undefined';
            setOfficeAvailable(off);
            setExcelApiAvailable(exl);
            if ((excelInitialized && off) || Date.now() - start > 10000) {
                clearInterval(interval);
            }
        }, 500);
        return () => { mounted = false; clearInterval(interval); };
    }, [excelInitialized]);

    const retryInitializeExcel = async () => {
        try {
            console.log('🔄 Retrying Excel add-in initialization...');
            await excelAddIn.forceInitialize();
            setIsExcelAddin(excelAddIn.isRunningInExcel());
            setExcelInitialized(true);
            setOfficeAvailable(typeof (window as any).Office !== 'undefined');
            setExcelApiAvailable(typeof (window as any).Excel !== 'undefined');
            
            console.log('Excel initialization retry result:', {
                isExcelAddin: excelAddIn.isRunningInExcel(),
                officeAvailable: typeof (window as any).Office !== 'undefined',
                excelApiAvailable: typeof (window as any).Excel !== 'undefined',
                status: excelAddIn.getStatus()
            });
            
            excelAddIn.showNotification('✅ Excel eklenti yeniden başlatıldı!', 'success');
        } catch (e) {
            console.error('Excel add-in initialize retry failed:', e);
            excelAddIn.showNotification('❌ Excel eklenti yeniden başlatma hatası!', 'error');
        }
    };
    
    const debugExcelStatus = () => {
        const status = excelAddIn.getStatus();
        console.log('🔍 Excel Debug Status:', status);
        console.log('App state:', {
            isExcelAddin,
            excelInitialized,
            officeAvailable,
            excelApiAvailable,
            isExcelMode
        });
        
        // Show detailed status in notification
        const statusText = `Office: ${status.officeAvailable ? '✅' : '❌'}, Excel API: ${status.excelAvailable ? '✅' : '❌'}, Context: ${status.hasOfficeContext ? '✅' : '❌'}, Initialized: ${status.isInitialized ? '✅' : '❌'}`;
        excelAddIn.showNotification(`Debug: ${statusText}`, 'info');
    };
    
    const testSimpleFormula = async () => {
        console.log('🧪 Testing simple formula...');
        try {
            const simpleFormula = '=SUM(A1:A10)';
            console.log('Testing formula:', simpleFormula);
            await excelAddIn.writeFormulaToSelectedCell(simpleFormula);
            excelAddIn.showNotification('✅ Test formülü başarıyla yazıldı!', 'success');
        } catch (error) {
            console.error('Test formula failed:', error);
            excelAddIn.showNotification(`❌ Test formülü hatası: ${(error as Error).message}`, 'error');
        }
    };

    // URL routing kontrolü
    useEffect(() => {
        const handlePopState = () => {
            const path = window.location.pathname;
            setIsExcelAppRoute(path === '/excel-app');
            if (path === '/excel-app') {
                setCurrentView('app');
            } else {
                setCurrentView('landing');
            }
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    // Excel mode için CSS class kontrolü
    useEffect(() => {
        if (isExcelMode) {
            document.body.classList.add('excel-mode');
        } else {
            document.body.classList.remove('excel-mode');
        }
    }, [isExcelMode]);

    // Check for existing user session on mount
    useEffect(() => {
        const user = AuthService.getCurrentUser();
        if (user) {
            setCurrentUser(user);
            loadUserHistory(user.id);
        }
    }, []);

    // Load user history from database
    const loadUserHistory = async (userId: string) => {
        try {
            const userHistory = await AuthService.getUserHistory(userId);
            setDatabaseHistory(userHistory);
        } catch (error) {
            // Silently fail for missing tables - app should work without history
            setDatabaseHistory([]);
        }
    };

    // Load Excel data function for add-in (optimized for API limitations)
    const loadExcelData = async () => {
        if (!isExcelAddin) {
            console.warn('Not running in Excel add-in context');
            setError('Bu fonksiyon sadece Excel eklenti ortamında çalışır.');
            return;
        }

        try {
            setIsLoading(true);
            setError('');
            
            // Show initial loading message
            excelAddIn.showNotification('Excel verileri yükleniyor...', 'info');
            
            // Get optimized data (max 3 rows per sheet, all columns)
            const workbookData = await excelAddIn.getAllWorkbookData();

            if (Object.keys(workbookData).length > 0) {
                // Detailed validation and user feedback
                let hasLimitedData = false;
                let totalSheets = 0;
                let sheetsWithData = 0;
                let limitedSheets: string[] = [];
                let maxRowsFound = 0;
                
                Object.entries(workbookData).forEach(([sheetName, sheetData]) => {
                    totalSheets++;
                    if (sheetData.length > 0) {
                        sheetsWithData++;
                        // If we have exactly 3 rows, it might be limited (unless the sheet actually has only 3 rows)
                        if (sheetData.length === 3) {
                            hasLimitedData = true;
                            limitedSheets.push(sheetName);
                        }
                        maxRowsFound = Math.max(maxRowsFound, sheetData.length);
                    }
                });
                
                setWorkbookData(workbookData);
                setActiveSheet(Object.keys(workbookData)[0]);
                setFileName('Excel Workbook');
                
                // Comprehensive user feedback
                let notificationMessage = '';
                let notificationType: 'info' | 'success' | 'error' = 'success';
                
                if (sheetsWithData === 0) {
                    notificationMessage = 'Hiçbir sayfada veri bulunamadı. Lütfen Excel sayfalarınıza veri ekleyin.';
                    notificationType = 'info';
                } else if (hasLimitedData && limitedSheets.length > 0) {
                    if (limitedSheets.length === 1) {
                        notificationMessage = `Excel verileri yüklendi. "${limitedSheets[0]}" sayfasında performans için sadece ilk 3 satır alındı.`;
                    } else if (limitedSheets.length <= 3) {
                        notificationMessage = `Excel verileri yüklendi. ${limitedSheets.slice(0, 3).map(s => `"${s}"`).join(', ')} sayfalarında performans için sadece ilk 3 satır alındı.`;
                    } else {
                        notificationMessage = `Excel verileri yüklendi. ${limitedSheets.length} sayfada performans için sadece ilk 3 satır alındı.`;
                    }
                    notificationType = 'success';
                } else {
                    notificationMessage = `Excel verileri başarıyla yüklendi! ${totalSheets} sayfa, ${sheetsWithData} sayfada veri mevcut.`;
                    notificationType = 'success';
                }
                
                excelAddIn.showNotification(notificationMessage, notificationType);
                
                // Additional detailed console information for transparency
                console.log(`Çalışma kitabı yükleme özeti:`);
                console.log(`- Toplam sayfa: ${totalSheets}`);
                console.log(`- Veri içeren sayfa: ${sheetsWithData}`);
                console.log(`- En fazla satır sayısı: ${maxRowsFound}`);
                if (hasLimitedData) {
                    console.log(`- Performans için sınırlandırılan sayfalar: ${limitedSheets.join(', ')}`);
                    console.log(`- Not: Büyük veri setlerinde API performansı için sayfa başına maksimum 3 satır alınmaktadır.`);
                }
                
                // Perform analysis with limited data
                await performAnalysis(workbookData);
            } else {
                setError('Excel çalışma kitabında hiçbir veri bulunamadı. Lütfen çalışma sayfalarınıza veri ekleyin.');
                excelAddIn.showNotification('Excel çalışma kitabında veri bulunamadı.', 'info');
            }
        } catch (error) {
            console.error('Failed to load Excel data:', error);
            const errorMessage = (error as Error).message;
            setError(`Excel verileri yüklenirken hata oluştu: ${errorMessage}`);
            
            // Context-aware error notification
            if (errorMessage.includes('API kullanılamıyor')) {
                excelAddIn.showNotification('Excel API erişim hatası. Eklentiyi yeniden başlatın.', 'error');
            } else if (errorMessage.includes('zaman aşımı')) {
                excelAddIn.showNotification('Veri yükleme zaman aşımı. Daha küçük veri setleriyle deneyin.', 'error');
            } else {
                excelAddIn.showNotification('Excel verileri yüklenirken hata oluştu.', 'error');
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Write formula to Excel function for add-in
    const writeFormulaToExcel = async (formula: string) => {
        console.log('=== EXCEL WRITE DEBUG START ===');
        console.log('writeFormulaToExcel called with formula:', formula);
        console.log('isExcelAddin status:', isExcelAddin);
        console.log('isExcelMode status:', isExcelMode);
        console.log('excelInitialized status:', excelInitialized);
        console.log('officeAvailable status:', officeAvailable);
        console.log('excelApiAvailable status:', excelApiAvailable);
        console.log('excelAddIn service:', excelAddIn);
        console.log('typeof Office:', typeof (window as any).Office);
        console.log('typeof Excel:', typeof (window as any).Excel);
        
        if (!isExcelAddin) {
            console.warn('Not running in Excel add-in context');
            excelAddIn.showNotification('Bu işlem sadece Excel eklentisi içinde çalışır.', 'error');
            return;
        }

        if (!formula || formula.trim() === '') {
            console.warn('Empty formula provided');
            excelAddIn.showNotification('Geçersiz formül. Boş formül yazılamaz.', 'error');
            return;
        }

        try {
            console.log('Attempting to write formula to Excel...');
            excelAddIn.showNotification('Formül Excel\'e yazılıyor...', 'info');
            
            await excelAddIn.writeFormulaToSelectedCell(formula);
            
            console.log('Formula successfully written to Excel');
            excelAddIn.showNotification('Formül başarıyla Excel\'e yazıldı!', 'success');
        } catch (error) {
            console.error('Failed to write formula to Excel:', error);
            const errorMessage = (error as Error).message;
            
            // If it's an initialization issue, try to reinitialize and retry once
            if (errorMessage.includes('Excel eklenti ortamında çalışmıyorsunuz') || 
                errorMessage.includes('Not running in Excel context')) {
                console.log('🔄 Excel context not detected, attempting to reinitialize...');
                try {
                    await retryInitializeExcel();
                    console.log('Retrying formula write after reinitialization...');
                    await excelAddIn.writeFormulaToSelectedCell(formula);
                    console.log('Formula successfully written after retry');
                    excelAddIn.showNotification('✅ Formül yeniden başlatma sonrası yazıldı!', 'success');
                    return; // Success, exit function
                } catch (retryError) {
                    console.error('Retry also failed:', retryError);
                    excelAddIn.showNotification('❌ Excel eklenti bağlantısı kurulamadı. Eklentiyi kapatıp yeniden açın.', 'error');
                }
            }
            
            // Provide more specific error messages for other errors
            if (errorMessage.includes('Excel API is not available')) {
                excelAddIn.showNotification('Excel API erişilemiyor. Lütfen Excel\'in tam olarak yüklendiğinden emin olun.', 'error');
            } else if (errorMessage.includes('getSelectedRange')) {
                excelAddIn.showNotification('Lütfen Excel\'de bir hücre seçin ve tekrar deneyin.', 'error');
            } else {
                excelAddIn.showNotification(`Formül Excel\'e yazılırken hata oluştu: ${errorMessage}`, 'error');
            }
            console.log('=== EXCEL WRITE DEBUG END (ERROR) ===');
        }
        console.log('=== EXCEL WRITE DEBUG END (SUCCESS) ===');
    };


    const PlusCircleIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9" fill="#10b981" fillOpacity="0.1" stroke="#10b981" strokeWidth="1.8" />
            <g stroke="#10b981" strokeWidth="2.2" strokeLinecap="round">
                <path d="M12 8v8M8 12h8" />
            </g>
            <circle cx="12" cy="12" r="1" fill="#10b981" />
        </svg>
    );

    useEffect(() => {
        try {
            const storedHistory = localStorage.getItem('formulaHistory');
            if (storedHistory) {
                const parsedHistory = JSON.parse(storedHistory);
                if (Array.isArray(parsedHistory)) {
                    setHistory(parsedHistory);
                }
            }
        } catch (error) {
            console.error("Geçmiş localStorage'dan yüklenemedi", error);
            setHistory([]);
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('formulaHistory', JSON.stringify(history));
        } catch (error) {
            console.error("Geçmiş localStorage'a kaydedilemedi", error);
        }
    }, [history]);

    useEffect(() => {
        const textarea = promptTextareaRef.current;
        if (textarea) {
            textarea.addEventListener('paste', handlePaste);
        }
        return () => {
            if (textarea) {
                textarea.removeEventListener('paste', handlePaste);
            }
        };
    }, [promptTextareaRef.current]);

    useEffect(() => {
        try {
            const storedLibrary = localStorage.getItem('trustedFormulaLibrary');
            if (storedLibrary) {
                const parsedLibrary = JSON.parse(storedLibrary);
                if (Array.isArray(parsedLibrary)) {
                    setTrustedFormulaLibrary(parsedLibrary);
                }
            }
        } catch (error) {
            console.error("Güvenilir formül kütüphanesi localStorage'dan yüklenemedi", error);
            setTrustedFormulaLibrary([]);
        }
    }, []);

    useEffect(() => {
        if (trustedFormulaLibrary.length > 0) {
            try {
                localStorage.setItem('trustedFormulaLibrary', JSON.stringify(trustedFormulaLibrary));
            } catch (error) {
                console.error("Güvenilir formül kütüphanesi localStorage'a kaydedilemedi", error);
            }
        }
    }, [trustedFormulaLibrary]);

    const handleToggleLivePreview = (formula?: string | null) => {
        if (!formula || formula === null) {
            setLivePreviewFormula(null);
            setLiveFormulaCell(null);
            return;
        }
        setLivePreviewFormula(prev => {
            const newFormula = prev === formula ? null : formula;
            if (newFormula === null) {
                setLiveFormulaCell(null);
            }
            return newFormula;
        });
    };

    const handleConfirmFormula = (prompt: string, formula: string) => {
        setTrustedFormulaLibrary(prev => {
            if (prev.some(item => item.formula === formula && item.prompt === prompt)) {
                return prev;
            }
            const newItem = { prompt, formula };
            const newLibrary = [newItem, ...prev].slice(0, 50); // Keep library size reasonable
            return newLibrary;
        });
    };



    // Copy macro to clipboard (since direct VBA insertion is restricted)
    const copyMacroToClipboard = async (macroCode: string) => {
        try {
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(macroCode);
                if (isExcelAddin) {
                    excelAddIn.showNotification('Makro kodu panoya kopyalandı. VBA editörüne (Alt+F11) yapıştırabilirsiniz.', 'success');
                } else {
                    alert('Makro kodu panoya kopyalandı!');
                }
            } else {
                // Fallback for older browsers
                const textArea = document.createElement('textarea');
                textArea.value = macroCode;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);

                if (isExcelAddin) {
                    excelAddIn.showNotification('Makro kodu panoya kopyalandı.', 'success');
                } else {
                    alert('Makro kodu panoya kopyalandı!');
                }
            }
        } catch (error) {
            console.error('Failed to copy macro to clipboard:', error);
            if (isExcelAddin) {
                excelAddIn.showNotification('Makro kodu kopyalanamadı.', 'error');
            } else {
                alert('Makro kodu kopyalanamadı.');
            }
        }
    };

    // Authentication handlers
    const handleLogin = async (credentials: LoginCredentials): Promise<void> => {
        setAuthLoading(true);
        setAuthError(null);

        try {
            const user = await AuthService.login(credentials);
            console.log('Login successful:', user);
            setCurrentUser(user);
            await loadUserHistory(user.id);
            setCurrentView('profile'); // Redirect to profile after successful login
        } catch (err) {
            setAuthError(err instanceof Error ? err.message : 'Giriş yapılırken bir hata oluştu');
            throw err; // Re-throw to let the component handle it
        } finally {
            setAuthLoading(false);
        }
    };

    // Admin login handler with special admin credentials
    const handleAdminLogin = async (credentials: LoginCredentials): Promise<void> => {
        setAuthLoading(true);
        setAuthError(null);

        try {
            // Check for demo admin credentials
            if (credentials.email === 'admin@example.com' && credentials.password === 'admin123') {
                const adminUser = {
                    id: 'admin-demo',
                    email: 'admin@example.com',
                    fullName: 'Admin Kullanıcısı',
                    full_name: 'Admin Kullanıcısı',
                    role: 'admin' as const,
                    isAdmin: true,
                    membershipPlan: { id: 'admin', name: 'Admin', type: 'pro' as const },
                    credits: 999999,
                    maxCredits: 999999,
                    createdAt: new Date(),
                    lastLogin: new Date()
                };

                setCurrentUser(adminUser);
                setCurrentView('admin'); // Redirect to admin panel
                return;
            }

            // Try normal login and check if user is admin
            const user = await AuthService.login(credentials);
            if (user.isAdmin || user.role === 'admin' || user.role === 'super_admin') {
                setCurrentUser(user);
                await loadUserHistory(user.id);
                setCurrentView('admin');
            } else {
                throw new Error('Bu hesap admin yetkilerine sahip değil');
            }
        } catch (err) {
            setAuthError(err instanceof Error ? err.message : 'Admin girişi yapılırken bir hata oluştu');
            throw err;
        } finally {
            setAuthLoading(false);
        }
    };

    const handleSignup = async (userData: RegisterData): Promise<void> => {
        setAuthLoading(true);
        setAuthError(null);

        try {
            const user = await AuthService.register(userData);
            console.log('Signup successful:', user);
            alert('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
            setCurrentView('login'); // Redirect to login after successful signup
            setAuthError(null);
        } catch (err) {
            setAuthError(err instanceof Error ? err.message : 'Hesap oluşturulurken bir hata oluştu');
            throw err; // Re-throw to let the component handle it
        } finally {
            setAuthLoading(false);
        }
    };

    const handleForgotPassword = (email: string): void => {
        console.log('Password reset requested for:', email);
        setAuthError(null);
        // For now, just show a simple alert
        alert(`Şifre sıfırlama bağlantısı ${email} adresine gönderildi.`);
    };

    const handleGoogleLogin = async (): Promise<void> => {
        setAuthLoading(true);
        setAuthError(null);

        try {
            // Simulate Google OAuth flow
            await new Promise(resolve => setTimeout(resolve, 2000));

            console.log('Google login successful');
            // Set mock user data for Google login
            setCurrentUser({
                id: '2',
                fullName: 'Google Kullanıcı',
                email: 'google@example.com',
                createdAt: new Date(),
                lastLogin: new Date(),
                membershipPlan: {
                    id: '1',
                    name: 'Ücretsiz Plan',
                    type: 'free',
                    monthlyCredits: 100,
                    price: 0,
                    currency: 'TRY',
                    features: ['Aylık 100 formül', 'Temel destek', 'Genel özellikler'],
                    isActive: true
                },
                credits: 95,
                maxCredits: 100
            });
            setCurrentView('profile'); // Redirect to profile after successful login
        } catch (err) {
            setAuthError(err instanceof Error ? err.message : 'Google ile giriş yapılırken bir hata oluştu');
            throw err;
        } finally {
            setAuthLoading(false);
        }
    };

    const handleGoogleSignup = async (): Promise<void> => {
        setAuthLoading(true);
        setAuthError(null);

        try {
            // Simulate Google OAuth flow
            await new Promise(resolve => setTimeout(resolve, 2000));

            console.log('Google signup successful');
            // Set mock user data for Google signup
            setCurrentUser({
                id: '3',
                fullName: 'Yeni Google Kullanıcı',
                email: 'newgoogle@example.com',
                createdAt: new Date(),
                lastLogin: null,
                membershipPlan: {
                    id: '1',
                    name: 'Ücretsiz Plan',
                    type: 'free',
                    monthlyCredits: 100,
                    price: 0,
                    currency: 'TRY',
                    features: ['Aylık 100 formül', 'Temel destek', 'Genel özellikler'],
                    isActive: true
                },
                credits: 100,
                maxCredits: 100
            });
            setCurrentView('profile'); // Redirect to profile after successful signup
        } catch (err) {
            setAuthError(err instanceof Error ? err.message : 'Google ile kayıt olurken bir hata oluştu');
            throw err;
        } finally {
            setAuthLoading(false);
        }
    };

    // Profile page handlers
    const handleUpdateProfile = async (data: any): Promise<void> => {
        setAuthLoading(true);
        setAuthError(null);

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Update current user
            setCurrentUser((prev: any) => prev ? ({ ...prev, ...data }) : null);
            console.log('Profile updated:', data);
        } catch (err) {
            setAuthError(err instanceof Error ? err.message : 'Profil güncelleme sırasında bir hata oluştu');
            throw err;
        } finally {
            setAuthLoading(false);
        }
    };

    const handleLogout = async () => {
        await AuthService.logout();
        setCurrentUser(null);
        setAuthError(null);
        setCurrentView('landing');
        console.log('User logged out');
    };

    const handleNavigateToApp = () => {
        setCurrentView('app');
    };

    const handleCellClickForPreview = async (rowIndex: number, colIndex: number) => {
        if (!livePreviewFormula || !workbookData || !activeSheet) return;

        const originalFormula = livePreviewFormula;
        let previewValue = originalFormula;

        const baseRowMatch = originalFormula.match(/[A-Z]+(\d+)/);

        if (baseRowMatch) {
            const baseRow = parseInt(baseRowMatch[1], 10);
            const targetRow = rowIndex + 1;
            const offset = targetRow - baseRow;

            if (offset !== 0) {
                const regex = /([$]?[A-Z]+)([$]?)(\d+)/g;
                previewValue = originalFormula.replace(regex, (match, colPart, rowAbsPart, rowNumPart) => {
                    if (rowAbsPart === '$') {
                        return match;
                    }
                    const originalRowNum = parseInt(rowNumPart, 10);
                    const newRowNum = originalRowNum + offset;
                    return `${colPart}${newRowNum > 0 ? newRowNum : 1}`;
                });
            }
        }
        const adjustedFormula = previewValue;

        setLiveFormulaCell({
            sheet: activeSheet,
            row: rowIndex,
            col: colIndex,
            value: '',
            isLoading: true,
        });

        try {
            const currentRowData = workbookData[activeSheet]?.[rowIndex];
            if (!currentRowData) throw new Error("Current row data not found.");

            const calculatedValue = await calculateFormula(
                adjustedFormula,
                currentRowData,
                rowIndex,
                workbookData,
                columnHeaders,
                excelLanguage
            );

            setLiveFormulaCell({
                sheet: activeSheet,
                row: rowIndex,
                col: colIndex,
                value: calculatedValue,
                isLoading: false,
            });
        } catch (err) {
            console.error("Error calculating formula preview:", err);
            setLiveFormulaCell({
                sheet: activeSheet,
                row: rowIndex,
                col: colIndex,
                value: '#HESAPLAMA_HATASI!',
                isLoading: false,
            });
        }
    };

    const handleCellMouseDown = (rowIndex: number, colIndex: number) => {
        if (livePreviewFormula) {
            handleCellClickForPreview(rowIndex, colIndex);
        } else {
            handleMouseDownOnTable(rowIndex, colIndex);
        }
    };

    const handleMouseDownOnTable = (rowIndex: number, colIndex: number) => {
        setIsSelecting(true);
        setSelectionMode('cell');
        setSelection({ start: { row: rowIndex, col: colIndex }, end: { row: rowIndex, col: colIndex } });
    };

    const handleMouseOverTable = (rowIndex: number, colIndex: number) => {
        if (isSelecting && selectionMode === 'cell') {
            setSelection(prev => ({ ...prev, end: { row: rowIndex, col: colIndex } }));
        }
    };

    const handleRowHeaderMouseDown = (rowIndex: number) => {
        setIsSelecting(true);
        setSelectionMode('row');
        setSelection({
            start: { row: rowIndex, col: 0 },
            end: { row: rowIndex, col: sheetData.colCount - 1 }
        });
    };

    const handleRowHeaderMouseOver = (rowIndex: number) => {
        if (isSelecting && selectionMode === 'row' && selection.start) {
            setSelection(prev => ({ ...prev, end: { row: rowIndex, col: sheetData.colCount - 1 } }));
        }
    };

    const handleColumnHeaderMouseDown = (colIndex: number) => {
        setIsSelecting(true);
        setSelectionMode('column');
        setSelection({
            start: { row: 0, col: colIndex },
            end: { row: sheetData.rows.length - 1, col: colIndex }
        });
    };

    const handleColumnHeaderMouseOver = (colIndex: number) => {
        if (isSelecting && selectionMode === 'column' && selection.start) {
            setSelection(prev => ({ ...prev, end: { row: sheetData.rows.length - 1, col: colIndex } }));
        }
    };

    const handleSelectionEnd = useCallback(() => {
        if (!isSelecting || !selection.start || !selection.end) {
            setIsSelecting(false);
            return;
        }

        const { start, end } = selection;

        const minRow = Math.min(start.row, end.row);
        const maxRow = Math.max(start.row, end.row);
        const minCol = Math.min(start.col, end.col);
        const maxCol = Math.max(start.col, end.col);

        let rangeString = '';

        if (selectionMode === 'column') {
            const startColLetter = getColumnLetter(minCol);
            const endColLetter = getColumnLetter(maxCol);
            rangeString = startColLetter;
            if (startColLetter !== endColLetter) {
                rangeString += `:${endColLetter}`;
            }
        } else if (selectionMode === 'row') {
            const startRow = minRow + 1;
            const endRow = maxRow + 1;
            rangeString = `${startRow}`;
            if (startRow !== endRow) {
                rangeString += `:${endRow}`;
            }
        } else { // 'cell' mode
            const startCell = `${getColumnLetter(minCol)}${minRow + 1}`;
            const endCell = `${getColumnLetter(maxCol)}${maxRow + 1}`;
            rangeString = startCell;
            if (startCell !== endCell) {
                rangeString = `${startCell}:${endCell}`;
            }
        }

        const quotedSheetName = activeSheet.includes(' ') ? `'${activeSheet}'` : activeSheet;
        const textToAppend = `${quotedSheetName}!${rangeString}`;

        setUserPrompt(prev => prev ? `${prev.trim()} ${textToAppend} ` : `${textToAppend} `);
        promptTextareaRef.current?.focus();

        setIsSelecting(false);
        setSelection({ start: null, end: null });
    }, [selection, activeSheet, isSelecting, selectionMode]);

    useEffect(() => {
        const handleGlobalMouseUp = () => {
            if (isSelecting) {
                handleSelectionEnd();
            }
        };

        window.addEventListener('mouseup', handleGlobalMouseUp);
        return () => {
            window.removeEventListener('mouseup', handleGlobalMouseUp);
        };
    }, [isSelecting, handleSelectionEnd]);

    const isCellSelected = (rowIndex: number, colIndex: number): boolean => {
        if (!selection.start || !selection.end) return false;

        const minRow = Math.min(selection.start.row, selection.end.row);
        const maxRow = Math.max(selection.start.row, selection.end.row);
        const minCol = Math.min(selection.start.col, selection.end.col);
        const maxCol = Math.max(selection.start.col, selection.end.col);

        return rowIndex >= minRow && rowIndex <= maxRow && colIndex >= minCol && colIndex <= maxCol;
    };


    const performAnalysis = async (data: WorkbookData) => {
        setIsAnalyzing(true);
        setAnalysisResult(null);
        setError('');
        setResult(null);
        setUserPrompt('');
        try {
            const analysis = await analyzeExcelData(data);
            setAnalysisResult(analysis);
        } catch (err: any) {
            setError(err.message || 'Veri analizi sırasında bilinmeyen bir hata oluştu.');
            setWorkbookData(null);
            setFileName('');
        } finally {
            setIsAnalyzing(false);
        }
    };

    // WEB arayüzü için dosya yükleme (Excel Add-in'de kullanılmıyor)
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setFileName(file.name);
            setError('');
            setResult(null);
            setAnalysisResult(null);
            setWorkbookData(null);
            setActiveSheet('');

            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target?.result as ArrayBuffer);
                    const workbook = XLSX.read(data, { type: 'array', cellDates: true });

                    const loadedData: WorkbookData = {};
                    workbook.SheetNames.forEach((sheetName: string) => {
                        const worksheet = workbook.Sheets[sheetName];
                        const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: null });
                        // Web arayüzünde tüm verileri yükle (Excel Add-in'den farklı olarak)
                        loadedData[sheetName] = jsonData;
                    });

                    setWorkbookData(loadedData);
                    setActiveSheet(workbook.SheetNames[0]);
                    performAnalysis(loadedData);
                } catch (err) {
                    setError('Excel dosyası okunamadı. Lütfen dosyanın bozuk olmadığını kontrol edin.');
                    setWorkbookData(null);
                    setFileName('');
                }
            };
            reader.readAsArrayBuffer(file);
        }
    };

    const handleImageUpload = (file: File) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result as string;
                setImage(dataUrl);
                setImagePreview(dataUrl);
            };
            reader.readAsDataURL(file);
        }
    };


    const handleImageFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            handleImageUpload(file);
        }
    };

    const handlePaste = (event: ClipboardEvent) => {
        const items = event.clipboardData?.items;
        if (items) {
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf('image') !== -1) {
                    const file = items[i].getAsFile();
                    if (file) {
                        handleImageUpload(file);
                        event.preventDefault();
                        break;
                    }
                }
            }
        }
    };

    const handleCancel = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            setIsLoading(false);
            setError("Şluşturma işlemi kullanıcı tarafından iptal edildi.");
            abortControllerRef.current = null;
        }
        RequestManager.cancel(); // Cancel any ongoing AI operations
    };
    
    const handleCancelStream = () => {
        if (streamAbortController) {
            streamAbortController.abort();
            setStreamStatus('');
            setStreamProgress(0);
            setStreamAbortController(null);
            setIsLoading(false);
            setError('Akışlı oluşturma iptal edildi.');
        }
    };

    const handleSubmit = async () => {
        if (!workbookData || !userPrompt || !analysisResult) {
            // Provide context-specific error message
            if (isExcelAddin) {
                setError('Lütfen Excel verilerinizi yükleyin ve talebinizi yazın. "Excel Verilerini Yükle" butonunu kullanın.');
            } else {
                setError('Lütfen Excel eklentisini kullanın veya veri yükleyin ve talebinizi yazın.');
            }
            return;
        }

        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        setIsLoading(true);
        setError('');
        setResult(null);
        setLastPrompt(userPrompt);

        if (useWebSearch) {
            setResult({ type: 'web_search', data: { responseText: '', sources: [] } });
            try {
                // Null/undefined kontrolleri ekle
                if (!workbookData || !analysisResult) {
                    throw new Error('Excel verileri veya analiz sonucu eksik.');
                }
                
                const generator = generateWebSearchStream(
                    mode,
                    workbookData,
                    userPrompt,
                    analysisResult,
                    image || null,
                    excelLanguage || 'tr',
                    excelVersion || '365'
                );

                let accumulatedText = '';

                for await (const chunk of generator) {
                    if (signal.aborted) {
                        throw new Error("İşlem iptal edildi.");
                    }
                    accumulatedText += chunk;
                    setResult({ type: 'web_search', data: { responseText: accumulatedText, sources: [] } });
                }

            } catch (err: any) {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'Web araması sırasında bir hata oluştu.');
                }
                setResult(null);
            } finally {
                setIsLoading(false);
                setImage(null);
                setImagePreview(null);
                abortControllerRef.current = null;
            }

        } else {
            try {
                let newResult: AppResult;
                if (mode === 'formula') {
                    try {
                        newResult = await generateFormula(workbookData, userPrompt, analysisResult, excelLanguage, excelVersion, image, trustedFormulaLibrary);
                    } catch (e: any) {
                        // Fallback to streaming on failure/timeouts
                        setError('Standart mod başarısız oldu, akışlı oluşturma deneniyor...');
                        setStreamStatus('Başlatılıyor...');
                        setStreamProgress(0);
                        
                        // Create abort controller for stream cancellation
                        const streamController = new AbortController();
                        setStreamAbortController(streamController);
                        
                        let finalData: any | null = null;
                        try {
                            // Lazy import to avoid circular deps
                            const { generateFormulaStream } = await import('./services/geminiService');
                            for await (const step of generateFormulaStream(workbookData, userPrompt, analysisResult, excelLanguage, excelVersion, image, trustedFormulaLibrary)) {
                                // Check if cancelled
                                if (streamController.signal.aborted) {
                                    throw new Error('İşlem kullanıcı tarafından iptal edildi');
                                }
                                if (typeof step.progress === 'number') setStreamProgress(step.progress);
                                if (step.status) setStreamStatus(step.status);
                                if (step.data) {
                                    finalData = step.data;
                                }
                            }
                            if (!finalData) throw new Error('Akışlı oluşturma sonuç döndürmedi');
                            newResult = { type: 'formula', data: finalData } as AppResult;
                            setError('');
                        } catch (streamErr: any) {
                            throw streamErr;
                        } finally {
                            setStreamStatus('');
                            setStreamProgress(0);
                            setStreamAbortController(null);
                        }
                    }
                } else {
                    newResult = await generateMacro(workbookData, userPrompt, analysisResult, image);
                }

                if (!signal.aborted) {
                    setResult(newResult);
                    const newHistoryItem: HistoryItem = { prompt: userPrompt, result: newResult };
                    setHistory(prevHistory => [newHistoryItem, ...prevHistory].slice(0, 20));

                    // Save to database if user is logged in
                    if (currentUser) {
                        try {
                            const savedHistory = await AuthService.saveHistory(currentUser.id, userPrompt, newResult);
                            setDatabaseHistory(prev => [savedHistory, ...prev]);
                        } catch (error) {
                            console.error('Failed to save history to database:', error);
                            // Don't fail the main flow if database save fails
                        }
                    }
                }

            } catch (err: any) {
                if (err.name !== 'AbortError') {
                    setError(err.message || 'Sonuç oluşturulurken bir hata oluştu.');
                }
                setResult(null);
            } finally {
                setIsLoading(false);
                setImage(null);
                setImagePreview(null);
                abortControllerRef.current = null;
            }
        }
    };

    const handleCorrectError = () => {
        if (!lastPrompt || !result) return;
        let originalPrompt = lastPrompt;
        let incorrectOutput = '';

        if (result.type === 'formula') {
            incorrectOutput = result.data.formula.code;
        } else if (result.type === 'macro') {
            incorrectOutput = result.data.code;
        } else if (result.type === 'web_search') {
            incorrectOutput = result.data.responseText;
        }

        const newPrompt = `--- HATA DÜZELTME İSTEĞİ ---\nÖnceki Talep: "${originalPrompt}"\nHatalı Çıktı:\n\`\`\`\n${incorrectOutput}\n\`\`\`\nLütfen bu çıktıdaki hatayı düzelt.`;
        setUserPrompt(newPrompt);
        promptTextareaRef.current?.focus();
    };

    // New request handler - restart functionality
    const handleNewRequest = () => {
        // Clear all result-related state
        setResult(null);
        setUserPrompt('');
        setLivePreviewFormula(null);
        setLiveFormulaCell(null);
        setError('');
        setImage(null);
        setImagePreview(null);
        
        // Focus on the prompt textarea
        setTimeout(() => {
            promptTextareaRef.current?.focus();
        }, 100);
    };

    const handleAppendCellContentToPrompt = (rowIndex: number, colIndex: number) => {
        if (!workbookData || !activeSheet) return;

        const cellValue = workbookData[activeSheet][rowIndex][colIndex];
        const formattedValue = formatCellValue(cellValue);

        if (formattedValue) {
            setUserPrompt(prev => prev ? `${prev.trim()} "${formattedValue}" ` : `"${formattedValue}" `);
            promptTextareaRef.current?.focus();
        }
    };

    const sheetData = useMemo(() => {
        if (!workbookData || !activeSheet) return { rows: [], colCount: 0 };
        const rows = workbookData[activeSheet];
        const colCount = rows.length > 0 ? Math.max(0, ...rows.map(row => row ? row.length : 0)) : 0;
        return { rows, colCount };
    }, [workbookData, activeSheet]);

    const columnHeaders = useMemo(() => generateColumnHeaders(sheetData.colCount), [sheetData.colCount]);

    const renderMainContent = () => {
        if (result) {
            switch (result.type) {
                case 'formula':
                    return <ResultDisplay
                        result={result.data}
                        onCorrectError={handleCorrectError}
                        livePreviewFormula={livePreviewFormula}
                        onTryLive={handleToggleLivePreview}
                        onConfirmFormula={() => handleConfirmFormula(lastPrompt, result.data.formula.code)}
                        onWriteToExcel={isExcelAddin ? writeFormulaToExcel : undefined}
                        isExcelAddin={isExcelAddin}
                        onNewRequest={handleNewRequest}
                    />;
                case 'macro':
                    return <MacroResultDisplay
                        result={result.data}
                        onCorrectError={handleCorrectError}
                        isExcelAddin={isExcelAddin}
                        onNewRequest={handleNewRequest}
                    />;
                case 'web_search':
                    return <WebSearchResultDisplay
                        result={result.data}
                        onCorrectError={handleCorrectError}
                        onTryLive={handleToggleLivePreview}
                        livePreviewFormula={livePreviewFormula}
                        mode={mode}
                        onNewRequest={handleNewRequest}
                    />;
                default:
                    return null;
            }
        }

        if (!workbookData) {
            // In Excel add-in mode, show different message since data comes from API
            if (isExcelAddin) {
                return (
                    <div className="text-center mt-8 p-8 border-2 border-dashed border-slate-300 rounded-2xl bg-white">
                        <div className="mx-auto bg-gradient-to-br from-blue-100 to-blue-50 w-20 h-20 rounded-3xl shadow-lg flex items-center justify-center ring-4 ring-white ring-opacity-50">
                            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none">
                                {/* Excel API icon */}
                                <rect x="3" y="3" width="18" height="18" rx="2" fill="#3b82f6" fillOpacity="0.2" stroke="#3b82f6" strokeWidth="1.5" />
                                <path d="M8 8l3 3m0-3l-3 3" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
                                <path d="M13 13l3 3m0-3l-3 3" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" />
                                <circle cx="18" cy="6" r="2" fill="#10b981" />
                                <text x="17" y="7" fill="white" fontSize="2" fontWeight="bold">API</text>
                            </svg>
                        </div>
                        <h2 className="mt-4 text-2xl font-bold">Excel verilerinizi yükleyin</h2>
                        <p className="mt-2 text-slate-500">Yukarıdaki "Excel Verilerini Yükle" butonunu kullanarak çalışma kitabınızdaki verileri analiz için alın.</p>
                    </div>
                )
            } else {
                // Web interface - recommend using Excel add-in instead of file upload
                return (
                    <div className="text-center mt-8 p-8 border-2 border-dashed border-slate-300 rounded-2xl bg-white">
                        <div className="mx-auto bg-gradient-to-br from-emerald-100 to-emerald-50 w-20 h-20 rounded-3xl shadow-lg flex items-center justify-center ring-4 ring-white ring-opacity-50">
                            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none">
                                {/* Excel add-in icon */}
                                <rect x="3" y="3" width="18" height="18" rx="2" fill="#10b981" fillOpacity="0.2" stroke="#10b981" strokeWidth="1.5" />
                                <path d="M8 8l3 3m0-3l-3 3" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
                                <path d="M13 13l3 3m0-3l-3 3" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
                                <text x="10.5" y="8.5" fill="#10b981" fontSize="3" fontWeight="bold" fontFamily="monospace">XL</text>
                            </svg>
                        </div>
                        <h2 className="mt-4 text-2xl font-bold">Excel Eklentisini Kullanın</h2>
                        <p className="mt-2 text-slate-500">En iyi deneyim için Excel içindeki eklentiyi kullanın. Verileriniz doğrudan Excel'den API üzerinden alınır.</p>
                        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-sm text-blue-800 font-medium">💡 Excel eklentimiz performans için optimize edilmiştir ve büyük veri setleriyle daha iyi çalışır.</p>
                        </div>
                    </div>
                )
            }
        }

        if (isAnalyzing) {
            return (
                <div className="text-center mt-8 p-8 bg-white rounded-2xl border border-slate-200/80">
                    <div className="mx-auto bg-gradient-to-br from-emerald-100 to-blue-50 w-20 h-20 rounded-3xl shadow-lg flex items-center justify-center animate-pulse ring-4 ring-white ring-opacity-50">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none">
                            {/* AI Analysis icon */}
                            <circle cx="12" cy="12" r="9" fill="#10b981" fillOpacity="0.1" stroke="#10b981" strokeWidth="1.8" />
                            {/* Brain circuits */}
                            <path d="M9 12h6M12 9v6" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
                            <circle cx="9" cy="12" r="1.5" fill="#10b981" fillOpacity="0.3" />
                            <circle cx="15" cy="12" r="1.5" fill="#10b981" fillOpacity="0.3" />
                            <circle cx="12" cy="9" r="1.5" fill="#10b981" fillOpacity="0.3" />
                            <circle cx="12" cy="15" r="1.5" fill="#10b981" fillOpacity="0.3" />
                            {/* Analysis dots */}
                            <circle cx="12" cy="12" r="1" fill="#10b981" />
                            <path d="M8 8l1 1M16 8l-1 1M8 16l1-1M16 16l-1-1" stroke="#10b981" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
                            {/* Loading animation points */}
                            <circle cx="6" cy="12" r="0.5" fill="#10b981">
                                <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" repeatCount="indefinite" />
                            </circle>
                            <circle cx="18" cy="12" r="0.5" fill="#10b981">
                                <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" begin="0.5s" repeatCount="indefinite" />
                            </circle>
                            <circle cx="12" cy="6" r="0.5" fill="#10b981">
                                <animate attributeName="opacity" values="0.3;1;0.3" dur="1.5s" begin="1s" repeatCount="indefinite" />
                            </circle>
                        </svg>
                    </div>
                    <h2 className="mt-4 text-2xl font-bold">Veri analiz ediliyor...</h2>
                    <p className="mt-2 text-slate-500">Yapay zeka, tablonuzun yapısını anlamak için sütunları inceliyor. Bu işlem birkaç saniye sürebilir.</p>
                </div>
            )
        }

        return (
            <div className="mt-8 text-center p-8 bg-white rounded-2xl border border-slate-200/80">
                <h2 className="text-2xl font-bold">Veri başarıyla yüklendi ve analiz edildi!</h2>
                <p className="mt-2 text-slate-500">Şimdi yukarıdaki metin alanına talebinizi yazarak başlayabilirsiniz.</p>
                <div className="mt-6 text-left max-w-4xl mx-auto space-y-4">
                    {helpContent.map(group => (
                        <div key={group.category}>
                            <button
                                onClick={() => setOpenExampleGroup(openExampleGroup === group.category ? null : group.category)}
                                className="w-full text-left flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-lg"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="text-emerald-600">{React.createElement(group.icon)}</div>
                                    <h3 className="font-bold text-slate-700">{group.category}</h3>
                                </div>
                                <ChevronDownIcon />
                            </button>
                            {openExampleGroup === group.category && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-3">
                                    {group.examples.map(ex => (
                                        <button
                                            key={ex.id}
                                            onClick={() => setSelectedExample(ex)}
                                            className="text-left p-3 bg-white border border-slate-200/80 rounded-lg hover:border-emerald-400 hover:bg-emerald-50 transition-colors"
                                        >
                                            <p className="font-semibold text-sm text-slate-800">{ex.title}</p>
                                            <p className="text-xs text-slate-500 mt-1">{ex.description}</p>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        );
    };


    const handleUseExample = (example: any, isMacro: boolean) => {
        if (isMacro) {
            setMode('macro');
        } else {
            setMode('formula');
        }
        setUserPrompt(example.prompt);
        setSelectedExample(null);
        promptTextareaRef.current?.focus();
    };



    // Excel Welcome view (addin ilk açılış)
    if (currentView === 'excel-welcome') {
        return (
            <ExcelWelcomePage 
                onStart={() => setCurrentView('app')}
                onDebugExcel={debugExcelStatus}
                onRetryInitExcel={retryInitializeExcel}
                onTestFormula={testSimpleFormula}
            />
        );
    }

    // Landing page view - Excel mode'da görünmez
    if (currentView === 'landing' && !isExcelMode) {
        return (
            <AccessibilityProvider>
                <div className="min-h-screen flex flex-col bg-slate-50">
                    {/* Live region for screen reader announcements */}
                    <LiveRegion message={error || (isLoading ? 'İşlem devam ediyor...' : '')} priority="polite" />

                    <ModernNavbar
                        currentView={currentView}
                        onViewChange={setCurrentView}
                        onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                        onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                        isAuthenticated={!!currentUser}
                        user={currentUser ? { fullName: currentUser.full_name || currentUser.fullName, profileImage: currentUser.profileImage, role: currentUser.role, isAdmin: currentUser.isAdmin || currentUser.role === 'admin' || currentUser.role === 'super_admin' } : null}
                        onLogout={handleLogout}
                    />

                    <LandingPage
                        onGetStarted={() => {
                            if (currentUser) {
                                setCurrentView('app');
                            } else {
                                setCurrentView('login');
                            }
                        }}
                        currentUser={currentUser}
                        isExcelAppRoute={isExcelAddin}
                    />

                    {/* Global Modals */}
                    {isShortcutsModalOpen && <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />}
                    {isHelpCenterModalOpen && <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />}

                    {/* Performance Monitor */}
                    {/* Only show performance monitor in web interface, not in Excel add-in */}
                    {!isExcelAddin && <PerformanceMonitorComponent />}
                </div>
            </AccessibilityProvider>
        );
    }

    // About page view - Excel mode'da görünmez
    if (currentView === 'about' && !isExcelMode) {
        return (
            <AccessibilityProvider>
                <div className="min-h-screen flex flex-col bg-slate-50">
                    {/* Live region for screen reader announcements */}
                    <LiveRegion message={error || (isLoading ? 'İşlem devam ediyor...' : '')} priority="polite" />

                    <ModernNavbar
                        currentView={currentView}
                        onViewChange={setCurrentView}
                        onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                        onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                        isAuthenticated={!!currentUser}
                        user={currentUser ? { fullName: currentUser.full_name || currentUser.fullName, profileImage: currentUser.profileImage, role: currentUser.role, isAdmin: currentUser.isAdmin || currentUser.role === 'admin' || currentUser.role === 'super_admin' } : null}
                        onLogout={handleLogout}
                    />

                    <AboutPage />

                    {/* Global Modals */}
                    {isShortcutsModalOpen && <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />}
                    {isHelpCenterModalOpen && <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />}

                    {/* Performance Monitor */}
                    {/* Only show performance monitor in web interface, not in Excel add-in */}
                    {!isExcelAddin && <PerformanceMonitorComponent />}
                </div>
            </AccessibilityProvider>
        );
    }

    // FAQ page view - Excel mode'da görünmez
    if (currentView === 'faq' && !isExcelMode) {
        return (
            <AccessibilityProvider>
                <div className="min-h-screen flex flex-col bg-slate-50">
                    {/* Live region for screen reader announcements */}
                    <LiveRegion message={error || (isLoading ? 'İşlem devam ediyor...' : '')} priority="polite" />

                    <ModernNavbar
                        currentView={currentView}
                        onViewChange={setCurrentView}
                        onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                        onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                        isAuthenticated={!!currentUser}
                        user={currentUser ? { fullName: currentUser.full_name || currentUser.fullName, profileImage: currentUser.profileImage, role: currentUser.role, isAdmin: currentUser.isAdmin || currentUser.role === 'admin' || currentUser.role === 'super_admin' } : null}
                        onLogout={handleLogout}
                    />

                    <FAQ />

                    {/* Global Modals */}
                    {isShortcutsModalOpen && <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />}
                    {isHelpCenterModalOpen && <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />}

                    {/* Performance Monitor */}
                    <PerformanceMonitorComponent />
                </div>
            </AccessibilityProvider>
        );
    }

    // Pricing page view - Excel mode'da görünmez
    if (currentView === 'pricing' && !isExcelMode) {
        return (
            <AccessibilityProvider>
                <div className="min-h-screen flex flex-col bg-slate-50">
                    {/* Live region for screen reader announcements */}
                    <LiveRegion message={error || (isLoading ? 'İşlem devam ediyor...' : '')} priority="polite" />

                    <ModernNavbar
                        currentView={currentView}
                        onViewChange={setCurrentView}
                        onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                        onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                        isAuthenticated={!!currentUser}
                        user={currentUser ? { fullName: currentUser.full_name || currentUser.fullName, profileImage: currentUser.profileImage, role: currentUser.role, isAdmin: currentUser.isAdmin || currentUser.role === 'admin' || currentUser.role === 'super_admin' } : null}
                        onLogout={handleLogout}
                    />

                    <PricingPage />

                    {/* Global Modals */}
                    {isShortcutsModalOpen && <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />}
                    {isHelpCenterModalOpen && <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />}

                    {/* Performance Monitor */}
                    <PerformanceMonitorComponent />
                </div>
            </AccessibilityProvider>
        );
    }

    // Login page view - Excel mode'da görünmez
    if (currentView === 'login' && !isExcelMode) {
        return (
            <AccessibilityProvider>
                <LoginPage
                    onLogin={handleLogin}
                    onForgotPassword={handleForgotPassword}
                    onRegisterClick={() => setCurrentView('register')}
                    onAdminLoginClick={() => setCurrentView('admin-login')}
                    onGoogleLogin={handleGoogleLogin}
                    loading={authLoading}
                    error={authError || undefined}
                    onViewChange={setCurrentView}
                    onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                    onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                    isAuthenticated={!!currentUser}
                    user={currentUser ? { fullName: currentUser.full_name || currentUser.fullName, profileImage: currentUser.profileImage } : null}
                    onLogout={handleLogout}
                />

                {/* Global Modals */}
                {isShortcutsModalOpen && <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />}
                {isHelpCenterModalOpen && <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />}

                <PerformanceMonitorComponent />
            </AccessibilityProvider>
        );
    }

    // Register page view - Excel mode'da görünmez
    if (currentView === 'register' && !isExcelMode) {
        return (
            <AccessibilityProvider>
                <SignupPage
                    onSignup={handleSignup}
                    onLoginClick={() => setCurrentView('login')}
                    onGoogleSignup={handleGoogleSignup}
                    loading={authLoading}
                    error={authError || undefined}
                    onViewChange={setCurrentView}
                    onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                    onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                    isAuthenticated={!!currentUser}
                    user={currentUser ? { fullName: currentUser.full_name || currentUser.fullName, profileImage: currentUser.profileImage } : null}
                    onLogout={handleLogout}
                />

                {/* Global Modals */}
                {isShortcutsModalOpen && <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />}
                {isHelpCenterModalOpen && <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />}

                <PerformanceMonitorComponent />
            </AccessibilityProvider>
        );
    }

    // Profile page view - Excel mode'da görünmez
    if (currentView === 'profile' && !isExcelMode) {
        return (
            <AccessibilityProvider>
                <UserProfilePage
                    user={currentUser}
                    userHistory={databaseHistory}
                    onUpdateProfile={handleUpdateProfile}
                    onLogout={handleLogout}
                    onNavigateToApp={handleNavigateToApp}
                    loading={authLoading}
                    error={authError || undefined}
                    onViewChange={setCurrentView}
                    onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                    onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                    onUseHistoryItem={(result) => {
                        setResult(result);
                        setCurrentView('app');
                    }}
                    onDeleteHistoryItem={async (historyId) => {
                        if (currentUser) {
                            try {
                                await AuthService.deleteHistoryItem(currentUser.id, historyId);
                                setDatabaseHistory(prev => prev.filter(h => h.id !== historyId));
                            } catch (error) {
                                console.error('Failed to delete history item:', error);
                            }
                        }
                    }}
                    onClearHistory={async () => {
                        if (currentUser && confirm('Tüm geçmişi silmek istediğinizden emin misiniz?')) {
                            try {
                                await AuthService.clearUserHistory(currentUser.id);
                                setDatabaseHistory([]);
                            } catch (error) {
                                console.error('Failed to clear history:', error);
                            }
                        }
                    }}
                />

                {/* Global Modals */}
                {isShortcutsModalOpen && <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />}
                {isHelpCenterModalOpen && <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />}

                <PerformanceMonitorComponent />
            </AccessibilityProvider>
        );
    }

    // Excel Guide page view - Excel mode'da görünmez
    if (currentView === 'excel-guide' && !isExcelMode) {
        return (
            <ExcelOutputGuidePage
                currentView={currentView}
                onViewChange={setCurrentView}
                onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                isAuthenticated={!!currentUser}
                user={currentUser ? { fullName: currentUser.full_name || currentUser.fullName, profileImage: currentUser.profileImage } : null}
                onLogout={handleLogout}
            />
        );
    }

    // Settings page - Excel mode'da görünmez
    if (currentView === 'settings' && !isExcelMode) {
        return (
            <AccessibilityProvider>
                <div className="min-h-screen flex flex-col bg-gradient-to-br from-emerald-50 to-white">
                    <ModernNavbar
                        currentView={currentView}
                        onViewChange={setCurrentView}
                        onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                        onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                        isAuthenticated={!!currentUser}
                        user={currentUser ? { fullName: currentUser.full_name || currentUser.fullName, profileImage: currentUser.profileImage, role: currentUser.role, isAdmin: currentUser.isAdmin || currentUser.role === 'admin' || currentUser.role === 'super_admin' } : null}
                        onLogout={handleLogout}
                    />

                    <main className="flex-grow max-w-4xl mx-auto py-12 px-4">
                        <div className="text-center">
                            <h1 className="text-4xl font-bold text-slate-800 mb-4 font-['Poppins',_sans-serif]">
                                Ayarlar
                            </h1>
                            <p className="text-2xl text-slate-600 font-['Inter',_sans-serif]">Bu sayfa yakında eklenecek...</p>
                        </div>
                    </main>

                    {/* Only show footer in web interface, not in Excel add-in */}
                    {!isExcelAddin && <ModernFooter />}

                    {/* Global Modals */}
                    {isShortcutsModalOpen && <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />}
                    {isHelpCenterModalOpen && <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />}

                    <PerformanceMonitorComponent />
                </div>
            </AccessibilityProvider>
        );
    }

    // Admin Panel view - Excel mode'da görünmez
    if (currentView === 'admin' && !isExcelMode) {
        return (
            <AccessibilityProvider>
                <AdminPanel
                    onNavigate={setCurrentView}
                    currentUser={currentUser}
                />

                {/* Global Modals */}
                {isShortcutsModalOpen && <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />}
                {isHelpCenterModalOpen && <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />}

                <PerformanceMonitorComponent />
            </AccessibilityProvider>
        );
    }

    // Admin Login page view - Excel mode'da görünmez
    if (currentView === 'admin-login' && !isExcelMode) {
        return (
            <AccessibilityProvider>
                <AdminLoginPage
                    onLogin={handleAdminLogin}
                    onBackToNormalLogin={() => setCurrentView('login')}
                    loading={authLoading}
                    error={authError || undefined}
                    onViewChange={setCurrentView}
                    onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                    onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                    isAuthenticated={!!currentUser}
                    user={currentUser ? { fullName: currentUser.full_name || currentUser.fullName, profileImage: currentUser.profileImage, role: currentUser.role, isAdmin: currentUser.isAdmin || currentUser.role === 'admin' || currentUser.role === 'super_admin' } : null}
                    onLogout={handleLogout}
                />

                {/* Global Modals */}
                {isShortcutsModalOpen && <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />}
                {isHelpCenterModalOpen && <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />}

                <PerformanceMonitorComponent />
            </AccessibilityProvider>
        );
    }



    // Main application view - Excel mode için özelleşmiş
    if (currentView === 'app') {
        return (
            <AccessibilityProvider>
                <div className={`min-h-screen flex flex-col ${isExcelMode ? 'excel-interface bg-slate-50' : 'bg-gradient-to-br from-emerald-50 to-white'}`}>
                    {/* Live region for screen reader announcements */}
                    <LiveRegion message={error || (isLoading ? 'İşlem devam ediyor...' : '')} priority="polite" />

                    {/* Only show navbar in web interface, not in Excel add-in */}
                    {!isExcelAddin && !isExcelMode && (
                        <ModernNavbar
                            currentView={currentView}
                            onViewChange={setCurrentView}
                            onOpenShortcuts={() => setIsShortcutsModalOpen(true)}
                            onOpenHelp={() => setIsHelpCenterModalOpen(true)}
                            isAuthenticated={!!currentUser}
                            user={currentUser ? { fullName: currentUser.full_name || currentUser.fullName, profileImage: currentUser.profileImage } : null}
                            onLogout={handleLogout}
                        />
                    )}

                    <main id="main-content" className={`flex-grow ${isExcelMode ? 'excel-content' : 'max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8'}`} role="main" aria-label="Excel formül yardımcısı ana uygulama">
                        <div className={`${isExcelMode ? 'h-full' : isDesktop ? 'grid grid-cols-12 gap-6' : 'flex flex-col'} ${isExcelMode ? 'p-0' : 'py-8 sm:py-12'}`}>
                            <div className={isDesktop ? 'col-span-8' : 'w-full'}>
                                {/* File Upload and Prompt Section */}
                                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200/80 space-y-responsive">
                                    {/* File Upload Section - only show in web interface, not in Excel add-in */}
                                    {!isExcelAddin && !isExcelMode && !workbookData && (
                                        <div className="text-center py-6">
                                            <div className="mx-auto bg-gradient-to-br from-emerald-100 to-emerald-50 w-24 h-24 rounded-3xl shadow-xl flex items-center justify-center mb-6 ring-4 ring-white ring-opacity-50">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none">
                                                    {/* Upload + Excel icon */}
                                                    <rect x="5" y="7" width="14" height="14" rx="2" fill="#10b981" fillOpacity="0.1" stroke="#10b981" strokeWidth="1.8" />
                                                    {/* Excel grid */}
                                                    <line x1="9" y1="11" x2="15" y2="11" stroke="#10b981" strokeWidth="0.8" opacity="0.6" />
                                                    <line x1="9" y1="14" x2="15" y2="14" stroke="#10b981" strokeWidth="0.8" opacity="0.6" />
                                                    <line x1="9" y1="17" x2="15" y2="17" stroke="#10b981" strokeWidth="0.8" opacity="0.6" />
                                                    <line x1="12" y1="9" x2="12" y2="19" stroke="#10b981" strokeWidth="0.8" opacity="0.6" />
                                                    {/* Upload arrow */}
                                                    <path d="M12 2v7" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
                                                    <path d="M9 5l3-3 3 3" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                    {/* Cloud upload indicator */}
                                                    <path d="M6 3a3 3 0 00-1 5.8" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
                                                    <path d="M18 3a3 3 0 011 5.8" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
                                                    {/* Excel formula bar */}
                                                    <text x="10" y="16" fill="#10b981" fontSize="6" fontWeight="bold" fontFamily="monospace">fx</text>
                                                </svg>
                                            </div>
                                            <h2 className="responsive-text-2xl font-bold text-slate-800 mb-4">
                                                Excel Dosyanızı Yükleyin
                                            </h2>
                                            <p className="responsive-text-lg text-slate-600 mb-8 max-w-md mx-auto">
                                                Formül veya makro oluşturmak için Excel dosyanızı yükleyin
                                            </p>

                                            {/* Modern Excel File Format Guidelines */}
                                            <div className="max-w-2xl mx-auto mb-8">
                                                <div className="bg-white rounded-2xl shadow-sm border border-emerald-200/50 p-6">
                                                    <div className="flex items-center gap-3 mb-4">
                                                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                                                            <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                            </svg>
                                                        </div>
                                                        <div>
                                                            <h3 className="text-lg font-bold text-slate-800">Excel Dosya Formatı Gereksinimleri</h3>
                                                            <p className="text-sm text-slate-600">Desteklenen formatlar: .xlsx, .xls</p>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                        <div className="flex items-start gap-3">
                                                            <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                                </svg>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-semibold text-slate-800">Tüm sütunlar görünür</p>
                                                                <p className="text-xs text-slate-600">Gizli sütunlar varsa açın</p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-start gap-3">
                                                            <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                                </svg>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-semibold text-slate-800">Her sayfa max 10 satır</p>
                                                                <p className="text-xs text-slate-600">Analiz için optimal boyut</p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-start gap-3">
                                                            <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                                </svg>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-semibold text-slate-800">Tüm sayfalar dahil</p>
                                                                <p className="text-xs text-slate-600">Çoklu sayfa desteği</p>
                                                            </div>
                                                        </div>

                                                        <div className="flex items-start gap-3">
                                                            <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                                                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                                                </svg>
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-semibold text-slate-800">Max 10MB dosya</p>
                                                                <p className="text-xs text-slate-600">Hızlı işlem garantisi</p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-xl p-4 border border-emerald-100">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                            </svg>
                                                            <span className="text-sm font-semibold text-emerald-800">Yardıma mı ihtiyacınız var?</span>
                                                        </div>
                                                        <button
                                                            onClick={() => setCurrentView('excel-guide')}
                                                            className="text-sm text-emerald-700 hover:text-emerald-800 font-medium hover:bg-emerald-100 px-3 py-1 rounded-lg transition-all duration-200 flex items-center gap-2"
                                                        >
                                                            <span>Detaylı rehberi görüntüle</span>
                                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            {/* File Upload Drop Zone */}
                                            <div 
                                                onClick={() => fileInputRef.current?.click()}
                                                onDrop={(e) => {
                                                    e.preventDefault();
                                                    const files = e.dataTransfer.files;
                                                    if (files.length > 0) {
                                                        const event = { target: { files } } as React.ChangeEvent<HTMLInputElement>;
                                                        handleFileChange(event);
                                                    }
                                                }}
                                                onDragOver={(e) => e.preventDefault()}
                                                onDragLeave={(e) => e.preventDefault()}
                                                className="cursor-pointer border-2 border-dashed border-emerald-300 rounded-2xl p-8 hover:border-emerald-400 hover:bg-emerald-50/50 transition-all duration-200 group"
                                            >
                                                <div className="text-center">
                                                    <div className="mx-auto w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-emerald-200 transition-colors">
                                                        <UploadIcon />
                                                    </div>
                                                    <p className="text-lg font-semibold text-slate-700 mb-2">Dosya seçin veya sürükleyin</p>
                                                    <p className="text-sm text-slate-500 mb-4">Excel dosyanızı (.xlsx, .xls) buraya yükleyin</p>
                                                    <div className="inline-flex items-center px-6 py-3 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors">
                                                        <UploadIcon />
                                                        <span className="ml-2">Dosya Seç</span>
                                                    </div>
                                                </div>
                                                <input 
                                                    type="file" 
                                                    ref={fileInputRef} 
                                                    onChange={handleFileChange} 
                                                    className="hidden" 
                                                    accept=".xlsx, .xls" 
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Excel Add-in Welcome Message - only show in Excel add-in when no data */}
                                    {isExcelAddin && !workbookData && (
                                        <div className="text-center py-6">
                                            <div className="mx-auto bg-gradient-to-br from-emerald-100 to-emerald-50 w-24 h-24 rounded-3xl shadow-xl flex items-center justify-center mb-6 ring-4 ring-white ring-opacity-50">
                                                <ExcelIcon />
                                            </div>
                                            <h2 className="responsive-text-2xl font-bold text-slate-800 mb-4">
                                                Excel Eklentisi Aktif
                                            </h2>
                                            <p className="responsive-text-lg text-slate-600 mb-8 max-w-md mx-auto">
                                                Excel verilerinizi yükleyin veya doğrudan sütunlarla çalışın
                                            </p>

                                            <div className="space-y-4">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md mx-auto">
                                                    <button
                                                        onClick={loadExcelData}
                                                        className="inline-flex items-center justify-center px-4 py-3 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 transition-colors"
                                                    >
                                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                        Tüm Verileri Yükle
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setWorkbookData({ 'Aktif Sayfa': Array(100).fill(null).map(() => Array(10).fill(null)) as SheetData });
                                                            setActiveSheet('Aktif Sayfa');
                                                            setFileName('Excel Workbook');
                                                        }}
                                                        className="inline-flex items-center justify-center px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors"
                                                    >
                                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                                        </svg>
                                                        Sütunlarla Çalış
                                                    </button>
                                                </div>
                                                <p className="text-sm text-slate-500 mt-4">
                                                    💡 İpucu: "Sütunlarla Çalış" seçeneği ile A1, B2 gibi hücre referansları kullanarak formül oluşturabilirsiniz
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {/* File Info - when workbook is loaded (hide in Excel add-in) */}
                                    {workbookData && !isExcelAddin && (
                                        <div className="flex items-center justify-between mb-4 p-3 bg-slate-50 rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="text-emerald-600"><ExcelIcon /></div>
                                                <span className="font-semibold">{fileName}</span>
                                            </div>
                                            <button
                                                onClick={() => fileInputRef.current?.click()}
                                                className="px-4 py-2 text-sm font-medium text-emerald-600 bg-white border border-emerald-300 rounded-lg hover:bg-emerald-50 transition-colors"
                                            >
                                                Dosyayı Değiştir
                                            </button>
                                        </div>
                                    )}

                                    {/* Mode Selection - available for both web and Excel add-in */}
                                    <div className="flex justify-center mb-4">
                                        <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1">
                                            <button
                                                onClick={() => setMode('formula')}
                                                className={`px-6 py-2 text-sm font-bold rounded-lg transition-colors ${mode === 'formula' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:bg-emerald-100'}`}
                                            >
                                                # Formül Oluştur
                                            </button>
                                            <button
                                                onClick={() => setMode('macro')}
                                                className={`px-6 py-2 text-sm font-bold rounded-lg transition-colors ${mode === 'macro' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:bg-emerald-100'}`}
                                            >
                                                ⚡ Makro Kodu Oluştur
                                            </button>
                                        </div>
                                    </div>

                                    {/* Prompt Textarea */}
                                    <div className="relative">
                                        <textarea
                                            ref={promptTextareaRef}
                                            value={userPrompt}
                                            onChange={(e) => setUserPrompt(e.target.value)}
                                            placeholder={
                                                workbookData
                                                    ? (mode === 'formula'
                                                        ? "Örn: A sütunundaki ad ile B sütunundaki soyadı birleştir."
                                                        : "Örn: A sütunundaki yinelenen kayıtları sil.")
                                                    : "Lütfen önce bir dosya yükleyin..."
                                            }
                                            className="w-full h-36 p-4 pr-12 bg-white text-slate-800 placeholder-slate-400 border-2 border-slate-300 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors resize-none disabled:bg-slate-100"
                                            disabled={!workbookData || isLoading || isAnalyzing}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                                                    handleSubmit();
                                                }
                                            }}
                                        />
                                        {/* Image attachment - hide in Excel add-in */}
                                        {!isExcelAddin && (
                                            <div className="absolute bottom-3 right-3 flex items-center gap-2">
                                                {imagePreview && (
                                                    <div className="relative group">
                                                        <img src={imagePreview} alt="Ekran görüntüsü önizlemesi" className="h-8 w-8 object-cover rounded-md" />
                                                        <button
                                                            onClick={() => { setImage(null); setImagePreview(null); }}
                                                            className="absolute -top-2 -right-2 bg-slate-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            <XCircleIcon />
                                                        </button>
                                                    </div>
                                                )}
                                                <label className="cursor-pointer p-2 rounded-full hover:bg-slate-100 text-slate-500 hover:text-emerald-600 transition-colors">
                                                    <AttachmentIcon />
                                                    <input type="file" className="hidden" onChange={handleImageFileChange} accept="image/*" />
                                                </label>
                                            </div>
                                        )}
                                    </div>

                                    {/* Options and Submit */}
                                    <div className="flex flex-col space-y-4">
                                        {/* Progressive disclosure for advanced options - now available in Excel add-in too */}
                                        <ProgressiveDisclosure
                                            title="Gelişmiş Seçenekler"
                                            defaultOpen={false}
                                            className="border border-slate-200 rounded-lg"
                                        >
                                                <div className="grid-responsive gap-4">
                                                    {mode === 'formula' && (
                                                        <div className="flex items-center gap-2">
                                                            <label className="font-semibold text-slate-600 text-sm">Dil:</label>
                                                            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg">
                                                                <button onClick={() => setExcelLanguage('tr')} className={`px-2 py-0.5 text-xs font-bold rounded-md transition-colors ${excelLanguage === 'tr' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}>TR</button>
                                                                <button onClick={() => setExcelLanguage('en')} className={`px-2 py-0.5 text-xs font-bold rounded-md transition-colors ${excelLanguage === 'en' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500'}`}>EN</button>
                                                            </div>
                                                        </div>
                                                    )}
                                                    {mode === 'formula' && (
                                                        <div className="flex items-center gap-2">
                                                            <label htmlFor="excelVersion" className="font-semibold text-slate-600 text-sm">Versiyon:</label>
                                                            <div className="relative">
                                                                <select
                                                                    id="excelVersion"
                                                                    value={excelVersion}
                                                                    onChange={(e) => setExcelVersion(e.target.value)}
                                                                    className="appearance-none bg-white border border-slate-300 rounded-lg py-1 pl-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                                                                >
                                                                    <option value="365">365 / 2021+</option>
                                                                    <option value="2019">2019</option>
                                                                    <option value="2016">2016</option>
                                                                    <option value="2013">2013 ve Eski</option>
                                                                </select>
                                                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-700">
                                                                    <ChevronDownIcon />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                    <div className="flex items-center gap-2">
                                                        <input
                                                            type="checkbox"
                                                            id="webSearch"
                                                            checked={useWebSearch}
                                                            onChange={(e) => setUseWebSearch(e.target.checked)}
                                                            className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                                        />
                                                        <label htmlFor="webSearch" className="text-sm text-slate-600">🌐 Web Destekli</label>
                                                    </div>
                                                </div>
                                        </ProgressiveDisclosure>

                                        {/* Submit Button */}
                                        <div className="flex justify-center">
                                            {isLoading ? (
                                                <AccessibleButton
                                                    onClick={handleCancel}
                                                    variant="secondary"
                                                    size={isMobile ? 'md' : 'lg'}
                                                    ariaLabel="Oluşturmayı durdur"
                                                    className="w-full sm:w-auto bg-red-600 text-white hover:bg-red-700 touch-target"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect width="12" height="12" x="6" y="6" rx="1" /></svg>
                                                    <span className="ml-2">Durdur</span>
                                                </AccessibleButton>
                                            ) : (
                                                <AccessibleButton
                                                    onClick={handleSubmit}
                                                    disabled={!workbookData || isAnalyzing || !userPrompt}
                                                    size={isMobile ? 'md' : 'lg'}
                                                    ariaLabel={mode === 'formula' ? 'Formül oluştur' : 'Makro kodu oluştur'}
                                                    className="w-full sm:w-auto touch-target"
                                                >
                                                    Oluştur
                                                    {!isMobile && (
                                                        <span className="bg-emerald-700 text-emerald-100 text-xs font-mono ml-3 px-2 py-0.5 rounded-md">Ctrl+Enter</span>
                                                    )}
                                                </AccessibleButton>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Excel Host Diagnostics (visible in Excel mode) */}
                                {isExcelMode && (
                                    <div className="mb-3 text-xs px-3 py-2 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 flex items-center gap-3">
                                        <span>Office: {officeAvailable ? 'OK' : 'bekleniyor...'}</span>
                                        <span>| Excel API: {excelApiAvailable ? 'OK' : 'bekleniyor...'}</span>
                                        <span>| Initialized: {excelInitialized ? 'evet' : 'hayır'}</span>
                                        <span>| InExcel: {isExcelAddin ? 'evet' : 'hayır'}</span>
                                        <button onClick={() => writeFormulaToExcel('=SUM(A1:A10)')} className="ml-2 text-blue-700 hover:text-blue-900 underline text-xs">Test Yaz</button>
                                        <button onClick={retryInitializeExcel} className="ml-2 text-emerald-700 hover:text-emerald-900 underline">Tekrar başlat</button>
                                    </div>
                                )}

                                {/* Streaming Progress (if any) */}
                                {streamStatus && !result && (
                                    <ResultDisplay
                                        onCorrectError={handleCorrectError}
                                        onTryLive={handleToggleLivePreview}
                                        livePreviewFormula={livePreviewFormula}
                                        onConfirmFormula={() => handleConfirmFormula(lastPrompt, result?.formula.code || '')}
                                        isExcelAddin={isExcelAddin}
                                        showProgress={true}
                                        progress={streamProgress}
                                        progressStatus={streamStatus}
                                        onCancelStream={handleCancelStream}
                                    />
                                )}

                                {/* Enhanced Data Preview */}
                                {workbookData && (
                                    <ErrorBoundary>
                                        <EnhancedExcelInterface
                                            workbookData={workbookData}
                                            activeSheet={activeSheet}
                                            onSheetChange={setActiveSheet}
                                            onCellAppend={handleAppendCellContentToPrompt}
                                            onCellClick={handleCellClickForPreview}
                                            livePreviewFormula={livePreviewFormula}
                                            liveFormulaCell={liveFormulaCell}
                                            showDataTypes={true}
                                            enableFiltering={true}
                                            enableSearch={true}
                                            virtualScrolling={true}
                                            maxVisibleRows={100}
                                        />
                                    </ErrorBoundary>
                                )}

                                {error && (
                                    <div className="mt-6 bg-red-100 border border-red-300 text-red-800 p-4 rounded-lg">
                                        <strong>Hata:</strong> {error}
                                    </div>
                                )}

                                {renderMainContent()}
                            </div>

                            {/* History sidebar only on desktop and not in Excel add-in */}
                            {isDesktop && !isExcelAddin && (
                                <div className="col-span-4">
                                    <HistoryDisplay
                                        history={history}
                                        onSelect={(res) => {
                                            setResult(res);
                                            window.scrollTo(0, 0);
                                        }}
                                        onClear={() => {
                                            setHistory([]);
                                            setTrustedFormulaLibrary([]);
                                            localStorage.removeItem('formulaHistory');
                                            localStorage.removeItem('trustedFormulaLibrary');
                                            setResult(null);
                                        }}
                                    />
                                </div>
                            )}

                            {/* Mobile history section - not in Excel add-in */}
                            {!isDesktop && !isExcelAddin && history.length > 0 && (
                                <div className="mt-8">
                                    <HistoryDisplay
                                        history={history}
                                        onSelect={(res) => {
                                            setResult(res);
                                            window.scrollTo(0, 0);
                                        }}
                                        onClear={() => {
                                            setHistory([]);
                                            setTrustedFormulaLibrary([]);
                                            localStorage.removeItem('formulaHistory');
                                            localStorage.removeItem('trustedFormulaLibrary');
                                            setResult(null);
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    </main>
                    <KeyboardShortcutsModal isOpen={isShortcutsModalOpen} onClose={() => setIsShortcutsModalOpen(false)} />
                    <HelpCenterModal isOpen={isHelpCenterModalOpen} onClose={() => setIsHelpCenterModalOpen(false)} />
                    <ExampleDetailModal example={selectedExample} onClose={() => setSelectedExample(null)} onUse={handleUseExample} />

                    {/* Performance Monitor - only show in web interface, not in Excel add-in */}
                    {!isExcelAddin && <PerformanceMonitorComponent />}

                    {/* Footer - only show in web interface, not in Excel add-in */}
                    {!isExcelAddin && <ModernFooter />}
                </div>
            </AccessibilityProvider>
        );
    }

    // For any other view, return null (this shouldn't happen as all views are handled above)
    return null;
};

export default App;
