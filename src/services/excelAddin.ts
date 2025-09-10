// Excel Add-in API Integration
declare const Office: any;
declare const Excel: any;

export class ExcelAddInService {
    private static instance: ExcelAddInService;
    private isInitialized: boolean = false;

    private constructor() {}

    public static getInstance(): ExcelAddInService {
        if (!ExcelAddInService.instance) {
            ExcelAddInService.instance = new ExcelAddInService();
        }
        return ExcelAddInService.instance;
    }

    /**
     * Initialize Office.js
     */
    public async initialize(): Promise<void> {
        console.log('=== EXCEL INITIALIZATION DEBUG START ===');
        console.log('Starting Excel add-in initialization...');
        
        const waitForOffice = (): Promise<void> => {
            return new Promise((resolve) => {
                // If Office global already present, resolve immediately
                if (typeof (window as any).Office !== 'undefined') {
                    console.log('Office.js already available, proceeding...');
                    resolve();
                    return;
                }
                console.log('Waiting for Office.js to load...');
                // Otherwise poll up to 10s
                const start = Date.now();
                const interval = setInterval(() => {
                    if (typeof (window as any).Office !== 'undefined') {
                        console.log('Office.js loaded after', Date.now() - start, 'ms');
                        clearInterval(interval);
                        resolve();
                    } else if (Date.now() - start > 10000) {
                        console.log('Timeout waiting for Office.js (10s)');
                        clearInterval(interval);
                        resolve();
                    }
                }, 100);
            });
        };

        await waitForOffice();
        
        const OfficeAny = (window as any).Office;
        console.log('Office available after wait:', typeof OfficeAny !== 'undefined');
        console.log('Office.onReady available:', typeof OfficeAny?.onReady === 'function');

        return new Promise((resolve) => {
            if (typeof OfficeAny !== 'undefined' && typeof OfficeAny.onReady === 'function') {
                OfficeAny.onReady((info: any) => {
                    console.log('Office.onReady callback called with info:', info);
                    console.log('Host type:', info?.host);
                    console.log('Excel host type constant:', OfficeAny.HostType?.Excel);
                    
                    if (info && info.host === OfficeAny.HostType.Excel) {
                        console.log('✅ Successfully initialized in Excel context');
                        this.isInitialized = true;
                        resolve();
                    } else {
                        console.log('⚠️ Running in different Office app or browser');
                        this.isInitialized = false;
                        resolve();
                    }
                });
            } else {
                console.log('❌ Office.js not available; likely running outside Office host');
                // Check if we're actually in Office context but onReady is not available
                if (OfficeAny && OfficeAny.context && OfficeAny.context.host === OfficeAny.HostType?.Excel) {
                    console.log('✅ Found Office context directly, marking as initialized');
                    this.isInitialized = true;
                } else {
                    this.isInitialized = false;
                }
                resolve();
            }
        });
    }

    /**
     * Force re-initialization of the Excel add-in
     */
    public async forceInitialize(): Promise<void> {
        console.log('🔄 Forcing Excel add-in re-initialization...');
        this.isInitialized = false; // Reset flag
        return this.initialize();
    }

    /**
     * Get detailed status information
     */
    public getStatus(): any {
        const OfficeAny = (window as any).Office;
        return {
            officeAvailable: typeof OfficeAny !== 'undefined',
            excelAvailable: typeof (window as any).Excel !== 'undefined',
            isInitialized: this.isInitialized,
            hasOfficeContext: OfficeAny?.context !== undefined,
            hostType: OfficeAny?.context?.host,
            excelHostType: OfficeAny?.HostType?.Excel,
            isExcelHost: OfficeAny?.context?.host === OfficeAny?.HostType?.Excel,
            platform: OfficeAny?.context?.platform,
            onReadyAvailable: typeof OfficeAny?.onReady === 'function'
        };
    }

    /**
     * Check if running inside Excel
     */
    public isRunningInExcel(): boolean {
        const OfficeAny = (window as any).Office;
        
        // Enhanced debugging for initialization status
        console.log('=== isRunningInExcel DEBUG ===');
        console.log('Office available:', typeof OfficeAny !== 'undefined');
        console.log('Office.context available:', OfficeAny?.context !== undefined);
        console.log('Office.context.host:', OfficeAny?.context?.host);
        console.log('Office.HostType.Excel:', OfficeAny?.HostType?.Excel);
        console.log('Is host Excel?:', OfficeAny?.context?.host === OfficeAny?.HostType?.Excel);
        console.log('isInitialized flag:', this.isInitialized);
        console.log('Office.onReady function available:', typeof OfficeAny?.onReady === 'function');
        
        // Check if we're actually in Office context, even if not "initialized" through onReady
        const hasOfficeContext = typeof OfficeAny !== 'undefined' && 
                                OfficeAny.context && 
                                OfficeAny.context.host === OfficeAny.HostType.Excel;
        
        console.log('hasOfficeContext (direct check):', hasOfficeContext);
        console.log('Original method result:', typeof OfficeAny !== 'undefined' && this.isInitialized);
        console.log('=== END isRunningInExcel DEBUG ===');
        
        // Return true if we have Office context for Excel, even if initialization flag is not set
        return hasOfficeContext || (typeof OfficeAny !== 'undefined' && this.isInitialized);
    }

    /**
     * Get selected range data from Excel
     */
    public async getSelectedRangeData(): Promise<any[][]> {
        if (!this.isRunningInExcel()) {
            throw new Error('Not running in Excel context');
        }

        const ExcelAny = (window as any).Excel;
        if (typeof ExcelAny === 'undefined') {
            throw new Error('Excel API is not available');
        }
        return ExcelAny.run(async (context: any) => {
            const range = context.workbook.getSelectedRange();
            range.load(['values', 'address']);
            await context.sync();
            return range.values;
        });
    }

    /**
     * Get all worksheet names
     */
    public async getWorksheetNames(): Promise<string[]> {
        if (!this.isRunningInExcel()) {
            throw new Error('Not running in Excel context');
        }

        const ExcelAny = (window as any).Excel;
        if (typeof ExcelAny === 'undefined') {
            throw new Error('Excel API is not available');
        }
        return ExcelAny.run(async (context: any) => {
            const worksheets = context.workbook.worksheets;
            worksheets.load('items/name');
            await context.sync();
            return worksheets.items.map((sheet: any) => sheet.name);
        });
    }

    /**
     * Get worksheet data - optimized for API limitations
     * Returns maximum 3 rows but all columns
     */
    public async getWorksheetData(sheetName: string): Promise<any[][]> {
        if (!this.isRunningInExcel()) {
            throw new Error('Excel eklenti ortamında çalışmıyorsunuz. Lütfen bu uygulamayı Excel içindeki eklenti olarak kullanın.');
        }

        const MAX_ROWS_PER_SHEET = 3; // API limitation

        const ExcelAny = (window as any).Excel;
        if (typeof ExcelAny === 'undefined') {
            throw new Error('Excel API kullanılamıyor. Lütfen Excel eklentisinin doğru yüklendiğinden emin olun.');
        }
        
        try {
            return await ExcelAny.run(async (context: any) => {
                try {
                    const sheet = context.workbook.worksheets.getItem(sheetName);
                    const usedRange = sheet.getUsedRange();
                    
                    if (usedRange) {
                        usedRange.load(['rowCount', 'columnCount']);
                        await context.sync();
                        
                        // Log info about data limitations for transparency
                        if (usedRange.rowCount > MAX_ROWS_PER_SHEET) {
                            console.log(`Sayfa "${sheetName}": ${usedRange.rowCount} satır mevcut, performans için ilk ${MAX_ROWS_PER_SHEET} satır alınacak.`);
                        }
                        
                        // Get only the first 3 rows but all columns
                        const rowsToGet = Math.min(usedRange.rowCount, MAX_ROWS_PER_SHEET);
                        const colsToGet = usedRange.columnCount;
                        
                        if (rowsToGet > 0 && colsToGet > 0) {
                            const limitedRange = sheet.getRangeByIndexes(0, 0, rowsToGet, colsToGet);
                            limitedRange.load('values');
                            await context.sync();
                            return limitedRange.values;
                        }
                    }
                    
                    return [];
                } catch (innerError: any) {
                    throw new Error(`"${sheetName}" sayfası okunamadı: ${innerError.message}`);
                }
            });
        } catch (error: any) {
            if (error.message.includes('ItemNotFound')) {
                throw new Error(`"${sheetName}" adında bir sayfa bulunamadı. Lütfen sayfa adını kontrol edin.`);
            } else if (error.message.includes('InvalidArgument')) {
                throw new Error(`"${sheetName}" sayfasında geçersiz veri aralığı. Sayfa boş olabilir veya veri yoktur.`);
            } else if (error.message.includes('GeneralException')) {
                throw new Error(`"${sheetName}" sayfasından veri okunurken Excel genel hatası oluştu. Lütfen tekrar deneyin.`);
            }
            throw error; // Re-throw other errors with original message
        }
    }

    /**
     * Write formula to selected cell
     */
    public async writeFormulaToSelectedCell(formula: string): Promise<void> {
        console.log('=== EXCEL SERVICE WRITE DEBUG START ===');
        console.log('writeFormulaToSelectedCell called with:', formula);
        console.log('isRunningInExcel():', this.isRunningInExcel());
        console.log('Office available:', typeof (window as any).Office !== 'undefined');
        console.log('Excel available:', typeof (window as any).Excel !== 'undefined');
        console.log('isInitialized:', this.isInitialized);
        console.log('Current host type:', (window as any).Office?.context?.host);
        console.log('Current platform:', (window as any).Office?.context?.platform);
        
        if (!this.isRunningInExcel()) {
            throw new Error('Excel eklenti ortamında çalışmıyorsunuz. Lütfen bu uygulamayı Excel içindeki eklenti olarak kullanın.');
        }

        const ExcelAny = (window as any).Excel;
        if (typeof ExcelAny === 'undefined') {
            throw new Error('Excel API kullanılamıyor. Lütfen Excel eklentisinin doğru yüklendiginden emin olun.');
        }
        
        if (!formula || typeof formula !== 'string' || formula.trim() === '') {
            throw new Error('Geçersiz formül. Boş veya geçersiz formül yazılamaz.');
        }
        
        try {
            return await ExcelAny.run(async (context: any) => {
                console.log('Excel.run context created');
                
                const range = context.workbook.getSelectedRange();
                console.log('Selected range obtained');
                
                // Load range info for debugging
                range.load(['address', 'rowCount', 'columnCount']);
                await context.sync();
                
                console.log('Selected range address:', range.address);
                console.log('Range dimensions:', range.rowCount, 'x', range.columnCount);
                
                // Clean and validate the formula
                const cleanFormula = formula.trim();
                console.log('Original formula:', formula);
                console.log('Cleaned formula:', cleanFormula);
                
                // Ensure formula starts with '=' if it's not already there
                const finalFormula = cleanFormula.startsWith('=') ? cleanFormula : '=' + cleanFormula;
                console.log('Final formula to write:', finalFormula);
                
                // Validate formula is not empty after cleaning
                if (!finalFormula || finalFormula === '=') {
                    throw new Error('Formül boş veya geçersiz format.');
                }
                
                // Check if range is a single cell (required for formula writing)
                if (range.rowCount !== 1 || range.columnCount !== 1) {
                    throw new Error('Lütfen tek bir hücre seçin. Çoklu hücre seçimi formül yazma için desteklenmez.');
                }
                
                console.log('Writing formula to single cell:', finalFormula);
                
                // Write formula to the selected cell
                range.formulas = [[finalFormula]];
                
                await context.sync();
                console.log('Formula successfully written to Excel');
                console.log('=== EXCEL SERVICE WRITE DEBUG END (SUCCESS) ===');
            });
        } catch (error: any) {
            console.error('Error in writeFormulaToSelectedCell:', error);
            console.log('Error details:', {
                name: error.name,
                message: error.message,
                code: error.code,
                stack: error.stack
            });
            console.log('=== EXCEL SERVICE WRITE DEBUG END (ERROR) ===');
            
            // Provide more specific error messages based on error type
            if (error.message?.includes('InvalidSelection')) {
                throw new Error('Geçersiz hücre seçimi. Lütfen tek bir hücre seçin ve tekrar deneyin.');
            } else if (error.message?.includes('InvalidBinding')) {
                throw new Error('Excel bağlantısı geçersiz. Lütfen eklentiyi yeniden başlatın.');
            } else if (error.message?.includes('AccessDenied')) {
                throw new Error('Excel\'e erişim reddedildi. Lütfen dosyanın salt okunur olmadığından emin olun.');
            } else if (error.message?.includes('InvalidArgument')) {
                throw new Error('Geçersiz formül formatı. Lütfen formülü kontrol edin.');
            } else {
                throw new Error(`Excel\'e formül yazma hatası: ${error.message}`);
            }
        }
    }

    /**
     * Write formulas to a range
     */
    public async writeFormulasToRange(
        sheetName: string, 
        startRow: number, 
        startCol: number, 
        formulas: string[][]
    ): Promise<void> {
        if (!this.isRunningInExcel()) {
            throw new Error('Not running in Excel context');
        }

        const ExcelAny = (window as any).Excel;
        if (typeof ExcelAny === 'undefined') {
            throw new Error('Excel API is not available');
        }
        return ExcelAny.run(async (context: any) => {
            const sheet = context.workbook.worksheets.getItem(sheetName);
            const range = sheet.getRangeByIndexes(
                startRow, 
                startCol, 
                formulas.length, 
                formulas[0].length
            );
            range.formulas = formulas;
            await context.sync();
        });
    }

    /**
     * Get all workbook data (all sheets) - optimized for API limitations
     * Returns maximum 3 rows per sheet but all columns
     */
    public async getAllWorkbookData(): Promise<{ [sheetName: string]: any[][] }> {
        if (!this.isRunningInExcel()) {
            throw new Error('Excel eklenti ortamında çalışmıyorsunuz. Lütfen bu uygulamayı Excel içindeki eklenti olarak kullanın.');
        }

        const result: { [sheetName: string]: any[][] } = {};
        const MAX_ROWS_PER_SHEET = 3; // API limitation
        let totalSheetsProcessed = 0;
        let sheetsWithLimitedData = 0;

        const ExcelAny = (window as any).Excel;
        if (typeof ExcelAny === 'undefined') {
            throw new Error('Excel API kullanılamıyor. Lütfen Excel eklentisinin doğru yüklendiğinden emin olun.');
        }
        
        try {
            await ExcelAny.run(async (context: any) => {
                try {
                    const worksheets = context.workbook.worksheets;
                    worksheets.load('items');
                    await context.sync();

                    if (worksheets.items.length === 0) {
                        throw new Error('Çalışma kitabında hiçbir sayfa bulunamadı.');
                    }

                    for (const sheet of worksheets.items) {
                        try {
                            sheet.load('name');
                            await context.sync();
                            
                            const usedRange = sheet.getUsedRange();
                            
                            if (usedRange) {
                                usedRange.load(['rowCount', 'columnCount', 'address']);
                                await context.sync();
                                
                                // Log detailed info about data limitations
                                if (usedRange.rowCount > MAX_ROWS_PER_SHEET) {
                                    sheetsWithLimitedData++;
                                    console.log(`Sayfa "${sheet.name}": ${usedRange.rowCount} satır, ${usedRange.columnCount} sütun - Performans için ilk ${MAX_ROWS_PER_SHEET} satır alınacak.`);
                                }
                                
                                // Get only the first 3 rows but all columns
                                const rowsToGet = Math.min(usedRange.rowCount, MAX_ROWS_PER_SHEET);
                                const colsToGet = usedRange.columnCount;
                                
                                if (rowsToGet > 0 && colsToGet > 0) {
                                    // Get the limited range (first 3 rows, all columns)
                                    const limitedRange = sheet.getRangeByIndexes(0, 0, rowsToGet, colsToGet);
                                    limitedRange.load('values');
                                    await context.sync();
                                    
                                    result[sheet.name] = limitedRange.values;
                                    totalSheetsProcessed++;
                                } else {
                                    result[sheet.name] = [];
                                    console.log(`Sayfa "${sheet.name}": Boş sayfa`);
                                }
                            } else {
                                result[sheet.name] = [];
                                console.log(`Sayfa "${sheet.name}": Kullanılan aralık bulunamadı`);
                            }
                        } catch (sheetError: any) {
                            console.error(`Sayfa "${sheet.name}" işlenirken hata:`, sheetError);
                            result[sheet.name] = []; // Continue with empty data for this sheet
                        }
                    }
                } catch (contextError: any) {
                    throw new Error(`Çalışma kitabı verilerine erişimde hata: ${contextError.message}`);
                }
            });

            // Provide summary information
            console.log(`İşlenen sayfa sayısı: ${totalSheetsProcessed}`);
            if (sheetsWithLimitedData > 0) {
                console.log(`${sheetsWithLimitedData} sayfada veri sınırlandırıldı (performans için ilk 3 satır).`);
            }

            if (Object.keys(result).length === 0) {
                throw new Error('Çalışma kitabında hiçbir veri bulunamadı. Lütfen Excel sayfalarınıza veri eklediğinizden emin olun.');
            }

            return result;
        } catch (error: any) {
            if (error.message.includes('InvalidBinding')) {
                throw new Error('Excel bağlantısı geçersiz. Lütfen eklentiyi yeniden başlatın.');
            } else if (error.message.includes('GeneralException')) {
                throw new Error('Excel genel hatası oluştu. Lütfen çalışma kitabını kaydedin ve tekrar deneyin.');
            } else if (error.message.includes('Timeout')) {
                throw new Error('Excel API zaman aşımına uğradı. Veri setiniz çok büyük olabilir, lütfen daha küçük verilerle deneyin.');
            }
            throw error; // Re-throw other errors with original message
        }
    }

    /**
     * Show notification message in Excel
     */
    public showNotification(message: string, type: 'info' | 'error' | 'success' = 'info'): void {
        console.log(`[${type.toUpperCase()}] ${message}`);
        
        // Try to show a toast notification in Excel if available
        try {
            const OfficeAny = (window as any).Office;
            if (this.isRunningInExcel() && OfficeAny && OfficeAny.context) {
                // Try different notification methods
                if (OfficeAny.context.ui && OfficeAny.context.ui.displayDialogAsync) {
                    // For more complex notifications, we'd use dialog API
                    // For now, just use console and try browser notification
                } else if (OfficeAny.context.platform) {
                    // Platform-specific notifications
                }
                
                // Fallback to browser notification if supported
                if ('Notification' in window && Notification.permission === 'granted') {
                    const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
                    new Notification(`${icon} Excel Formül Yardımcısı`, {
                        body: message,
                        icon: '/favicon.ico',
                        tag: 'excel-formula-helper'
                    });
                } else {
                    // Try to show in status bar or create a simple popup
                    const alertType = type === 'success' ? 'Başarılı' : type === 'error' ? 'Hata' : 'Bilgi';
                    // For development, we can use alert, but in production this should be more subtle
                    if (type === 'error') {
                        console.error(`${alertType}: ${message}`);
                        // Could show a more subtle notification here
                    } else {
                        console.info(`${alertType}: ${message}`);
                    }
                }
            }
        } catch (notificationError) {
            console.warn('Failed to show notification:', notificationError);
        }
        
        // Always show in console for debugging
        const emoji = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
        console.log(`${emoji} Excel Notification [${type.toUpperCase()}]: ${message}`);
    }

    /**
     * Insert VBA macro code into workbook
     */
    public async insertVBAMacro(macroCode: string, moduleName: string = 'Module1'): Promise<void> {
        if (!this.isRunningInExcel()) {
            throw new Error('Not running in Excel context');
        }

        // Note: Direct VBA insertion requires special permissions and may not be available in all environments
        // This is a placeholder for the functionality
        this.showNotification(
            'VBA makro kodu oluşturuldu. Lütfen VBA editörüne (Alt+F11) giderek kodu manuel olarak yapıştırın.',
            'info'
        );
        
        // Copy macro code to clipboard if possible
        if (navigator.clipboard) {
            await navigator.clipboard.writeText(macroCode);
            this.showNotification('Makro kodu panoya kopyalandı.', 'success');
        }
    }

    /**
     * Get cell address from row and column indices
     */
    public getCellAddress(row: number, col: number): string {
        let columnName = '';
        let temp = col;
        
        while (temp >= 0) {
            columnName = String.fromCharCode(65 + (temp % 26)) + columnName;
            temp = Math.floor(temp / 26) - 1;
        }
        
        return `${columnName}${row + 1}`;
    }

    /**
     * Highlight cells in Excel
     */
    public async highlightCells(
        sheetName: string, 
        startRow: number, 
        startCol: number, 
        endRow: number, 
        endCol: number,
        color: string = '#FFFF00'
    ): Promise<void> {
        if (!this.isRunningInExcel()) {
            throw new Error('Not running in Excel context');
        }

        const ExcelAny = (window as any).Excel;
        if (typeof ExcelAny === 'undefined') {
            throw new Error('Excel API is not available');
        }
        return ExcelAny.run(async (context: any) => {
            const sheet = context.workbook.worksheets.getItem(sheetName);
            const range = sheet.getRangeByIndexes(
                startRow, 
                startCol, 
                endRow - startRow + 1, 
                endCol - startCol + 1
            );
            range.format.fill.color = color;
            await context.sync();
        });
    }
}

// Export singleton instance
export const excelAddIn = ExcelAddInService.getInstance();
