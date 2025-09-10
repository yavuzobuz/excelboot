import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { 
    FORMULA_SYSTEM_PROMPT_JSON,
    FORMULA_SYSTEM_PROMPT_WEB_SEARCH,
    MACRO_SYSTEM_PROMPT_JSON,
    MACRO_SYSTEM_PROMPT_WEB_SEARCH,
    ANALYSIS_SYSTEM_PROMPT
} from '../constants';
import { helpContent } from '../data/helpContent';
import type { WorkbookData, FormulaResponse, ColumnAnalysis, MacroResponse, AppResult } from '../types';
import {
    AIServiceError,
    ValidationError,
    TimeoutError,
    RateLimitError,
    ResponseValidator,
    RetryManager,
    RequestManager,
    PerformanceMonitor,
    ResponseProcessor
} from './enhancedAIService';
import { CacheService } from './performanceOptimizations';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

type TrustedFormula = {
    prompt: string;
    formula: string;
};

const formatFormulaLibraryForPrompt = (library: TrustedFormula[]): string => {
    if (!library || library.length === 0) return "";

    let libraryString = "--- GÜVENİLİR FORMÜL KÜTÜPHANESİ (Doğru Çalıştığı Onaylanmış Formüller) ---\n";
    
    library.forEach(item => {
        libraryString += `
# Kullanıcı Talebi: ${item.prompt}
# Onaylanmış Doğru Formül:
${item.formula}
---
`;
    });
    return libraryString;
};


const generateColumnHeaders = (count: number): string[] => {
    const headers: string[] = [];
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


const formatExcelDataForPrompt = (data: WorkbookData, aggressive: boolean = false): string => {
  let formattedString = "";
  let totalCells = 0;
  const maxCells = aggressive ? 50 : 100; // Limit total cells for large datasets
  
  for (const sheetName in data) {
    if (totalCells >= maxCells) break;
    
    formattedString += `Sayfa: ${sheetName}\n`;
    const sheetData = data[sheetName];
    if (sheetData.length === 0) {
        formattedString += "(Boş sayfa)\n\n";
        continue;
    }
    
    // Sadece ilk 2-3 satır ve anlamlı sütunları al
    const maxRows = Math.min(aggressive ? 2 : 3, sheetData.length);
    const colCount = sheetData.length > 0 ? Math.max(0, ...sheetData.map(row => row ? row.length : 0)) : 0;
    const headers = generateColumnHeaders(colCount);
    
    // Find meaningful columns (non-empty in first few rows)
    const meaningfulCols = new Set<number>();
    for (let rowIndex = 0; rowIndex < maxRows && rowIndex < sheetData.length; rowIndex++) {
        if (!sheetData[rowIndex]) continue;
        for (let colIndex = 0; colIndex < Math.min(colCount, 20); colIndex++) { // Max 20 columns
            const cell = sheetData[rowIndex][colIndex];
            const formattedCell = formatCellValue(cell);
            if (formattedCell.trim() && formattedCell.length < 100) { // Skip very long cells
                meaningfulCols.add(colIndex);
            }
        }
    }
    
    const relevantCols = Array.from(meaningfulCols).slice(0, aggressive ? 8 : 15); // Limit columns
    
    // Başlık satırını ekle
    if (maxRows > 0 && sheetData[0] && relevantCols.length > 0) {
        const headerRow = [];
        for (const colIndex of relevantCols) {
            const cell = sheetData[0][colIndex];
            const formattedCell = formatCellValue(cell).substring(0, 50); // Truncate long headers
            if (formattedCell.trim()) {
                headerRow.push(`${headers[colIndex]}: ${formattedCell}`);
                totalCells++;
            }
        }
        if (headerRow.length > 0) {
            formattedString += `Başlık: ${headerRow.join(' | ')}\n`;
        }
    }
    
    // Örnek veri satırları
    for (let rowIndex = 1; rowIndex < maxRows && totalCells < maxCells; rowIndex++) {
        if (!sheetData[rowIndex]) continue;
        const rowItems = [];
        for (const colIndex of relevantCols) {
            if (totalCells >= maxCells) break;
            const cell = sheetData[rowIndex][colIndex];
            const formattedCell = formatCellValue(cell).substring(0, 50); // Truncate long values
            if (formattedCell.trim()) {
                rowItems.push(`${headers[colIndex]}: ${formattedCell}`);
                totalCells++;
            }
        }
        if (rowItems.length > 0) {
            formattedString += `Veri${rowIndex}: ${rowItems.join(' | ')}\n`;
        }
    }
    formattedString += '\n';
  }
  
  if (totalCells >= maxCells) {
    formattedString += "(Veri boyutu sınırlandırıldı - performans için)\n";
  }
  
  return formattedString;
};

const analysisSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            sheetName: { type: Type.STRING },
            column: { type: Type.STRING },
            description: { type: Type.STRING },
        },
        required: ['sheetName', 'column', 'description'],
    }
};


export const analyzeExcelData = async (workbookData: WorkbookData): Promise<ColumnAnalysis[]> => {
    const endTimer = PerformanceMonitor.startTimer('analyzeExcelData');
    
    // Check cache first
    const cachedResult = CacheService.getCachedAnalysis(workbookData);
    if (cachedResult) {
        console.log('Using cached analysis result');
        endTimer();
        return cachedResult;
    }
    
    try {
        const formattedExcelData = formatExcelDataForPrompt(workbookData);
        const userContent = `
--- ANALİZ EDİLECEK EXCEL VERİSİ ---
${formattedExcelData}
  `;

        const analysisOperation = async () => {
            return await RequestManager.withTimeout(async () => {
                const response: GenerateContentResponse = await ai.models.generateContent({
                    model: "gemini-2.5-pro",
                    contents: { parts: [{ text: userContent }] },
                    config: {
                        systemInstruction: ANALYSIS_SYSTEM_PROMPT,
                        responseMimeType: "application/json",
                        responseSchema: analysisSchema,
                        temperature: 0.1,
                    },
                });

                const jsonText = response.text?.trim();
                if (!jsonText) {
                    throw new AIServiceError('Empty response from AI service', 'EMPTY_RESPONSE', true);
                }

                return await ResponseProcessor.safeJsonParse(
                    jsonText,
                    ResponseValidator.validateColumnAnalysis,
                    'column analysis'
                );
            }, 60000); // 60 second timeout for analysis
        };

        const result = await RetryManager.withRetry(
            analysisOperation,
            2, // Max 2 retries for analysis
            3000, // 3 second base delay
            (error) => {
                // Only retry on rate limits, not timeouts for analysis
                return error instanceof RateLimitError ||
                       (error instanceof AIServiceError && error.retryable && error.code !== 'TIMEOUT_ERROR');
            }
        );

        // Cache the successful result
        CacheService.setCachedAnalysis(workbookData, result);
        
        const duration = endTimer();
        console.log(`Excel data analysis completed in ${duration.toFixed(2)}ms`);
        
        return result;
    } catch (error) {
        endTimer();
        console.error("Error in analyzeExcelData:", error);
        
        if (error instanceof ValidationError || error instanceof TimeoutError) {
            throw error;
        }
        
        throw new AIServiceError(
            "Excel verisi analiz edilirken bir hata oluştu. Lütfen tekrar deneyin.",
            'ANALYSIS_ERROR',
            true,
            error instanceof Error ? error : undefined
        );
    }
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    analysis: {
      type: Type.OBJECT,
      properties: {
        source: { type: Type.STRING },
        target: { type: Type.STRING },
        type: { type: Type.STRING },
        complexity: { type: Type.STRING },
      },
      required: ['source', 'target', 'type', 'complexity'],
    },
    formula: {
      type: Type.OBJECT,
      properties: {
        code: { type: Type.STRING },
        description: { type: Type.STRING },
      },
      required: ['code', 'description'],
    },
    guide: {
      type: Type.OBJECT,
      properties: {
        steps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        tip: { type: Type.STRING },
      },
      required: ['steps', 'tip'],
    },
    example: {
      type: Type.OBJECT,
      properties: {
        scenario: { type: Type.STRING },
        result: { type: Type.STRING },
      },
      required: ['scenario', 'result'],
    },
    warnings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          error: { type: Type.STRING },
          solution: { type: Type.STRING },
        },
        required: ['error', 'solution'],
      },
    },
  },
  required: ['analysis', 'formula', 'guide', 'example', 'warnings'],
};

// Enhanced data type detection
const detectDataTypes = (workbookData: WorkbookData): { [sheetColumn: string]: string } => {
    const typeMap: { [sheetColumn: string]: string } = {};
    
    for (const [sheetName, sheetData] of Object.entries(workbookData)) {
        if (sheetData.length === 0) continue;
        
        const colCount = sheetData.length > 0 ? Math.max(0, ...sheetData.map(row => row ? row.length : 0)) : 0;
        const headers = generateColumnHeaders(colCount);
        
        for (let colIdx = 0; colIdx < colCount; colIdx++) {
            const columnKey = `${sheetName}:${headers[colIdx]}`;
            const values = sheetData.slice(1, 3).map(row => row?.[colIdx]).filter(val => val != null && val !== '');
            
            if (values.length === 0) {
                typeMap[columnKey] = 'unknown';
                continue;
            }
            
            // Analyze first few non-empty values to determine type
            const types = new Set<string>();
            for (const val of values) {
                if (val instanceof Date) {
                    types.add('date');
                } else if (typeof val === 'number') {
                    types.add('number');
                } else if (typeof val === 'string') {
                    const str = val.trim();
                    if (/^\d{1,2}[.\/\-]\d{1,2}[.\/\-]\d{2,4}$/.test(str)) {
                        types.add('date');
                    } else if (/^[\d.,]+$/.test(str)) {
                        types.add('number');
                    } else if (/^(true|false|doğru|yanlış|evet|hayır)$/i.test(str)) {
                        types.add('boolean');
                    } else {
                        types.add('text');
                    }
                }
            }
            
            // Determine primary type
            if (types.has('date')) {
                typeMap[columnKey] = 'date';
            } else if (types.has('number')) {
                typeMap[columnKey] = 'number';
            } else if (types.has('boolean')) {
                typeMap[columnKey] = 'boolean';
            } else {
                typeMap[columnKey] = 'text';
            }
        }
    }
    
    return typeMap;
};

const formatAnalysisForPrompt = (analysis: ColumnAnalysis[], workbookData?: WorkbookData): string => {
    if (!analysis || analysis.length === 0) {
        return "Veri analizi mevcut değil.";
    }
    
    if (!workbookData) {
        // Simplified format when no workbook data available
        let formattedAnalysis = "--- KOLON ANALİZİ ---\n";
        analysis.forEach(item => {
            formattedAnalysis += `${item.sheetName}!${item.column}: ${item.description}\n`;
        });
        return formattedAnalysis;
    }
    
    // Enhanced format with data type detection when workbook data is available
    const typeMap = detectDataTypes(workbookData);
    
    return analysis.map(item => {
        const columnKey = `${item.sheetName}:${item.column}`;
        const dataType = typeMap[columnKey] || 'unknown';
        
        let typeContext = '';
        switch (dataType) {
            case 'date':
                typeContext = ' [TARİH VERİSİ - tarih işlemleri için DATE, DATEVALUE, TODAY gibi fonksiyonları tercih et]';
                break;
            case 'number':
                typeContext = ' [SAYISAL VERİ - matematiksel işlemler için SUM, AVERAGE, ROUND, ABS gibi fonksiyonları kullan]';
                break;
            case 'boolean':
                typeContext = ' [MANTIKSAL VERİ - koşullu işlemler için IF, AND, OR, NOT fonksiyonları uygun]';
                break;
            case 'text':
                typeContext = ' [METİN VERİSİ - metin işlemleri için CONCATENATE, LEFT, RIGHT, UPPER, LOWER, TRIM kullan]';
                break;
        }
        
        return `- Sayfa '${item.sheetName}', Sütun ${item.column}: ${item.description}${typeContext}`;
    }).join('\n');
}

const buildContentRequest = (text: string, image: string | null) => {
    if (!image) {
        return { parts: [{ text }] };
    }
    const mimeType = image.match(/^data:(image\/[a-zA-Z0-9-.+]+);base64,/)?.[1];
    if (!mimeType) {
        console.error("Could not determine mime type from image data URL.");
        return { parts: [{ text }] };
    }
    const base64Data = image.split(',')[1];
    const imagePart = {
        inlineData: {
            mimeType: mimeType,
            data: base64Data
        }
    };
    return { parts: [imagePart, { text }] };
};

const getVersionName = (v: string) => {
    switch(v) {
        case '365': return 'Excel 365 / 2021 (En Güncel)';
        case '2019': return 'Excel 2019';
        case '2016': return 'Excel 2016';
        case '2013': return 'Excel 2013 ve Daha Eski';
        default: return 'Bilinmiyor';
    }
};

const formatMacroLibraryForPrompt = (): string => {
    const macroGroups = helpContent.filter(group => group.isMacro);
    let libraryString = "--- DAHİLİ VBA MAKRO KÜTÜPHANESİ (Referans Alınacak Güvenilir Kaynak) ---\n";
    
    macroGroups.forEach(group => {
        group.examples.forEach(macro => {
            if(macro.code) {
                libraryString += `
# Makro Adı: ${macro.title}
# Açıklama: ${macro.helpDescription}
# Kullanım Senaryosu: ${macro.prompt}
# Güvenilir Kod Örneği:
${macro.code}
---
`;
            }
        });
    });
    return libraryString;
};

const buildUserContent = (
    mode: 'formula' | 'macro',
    formattedExcelData: string,
    formattedAnalysis: string,
    userPrompt: string,
    excelLanguage?: 'tr' | 'en',
    excelVersion?: string,
    macroLibrary?: string,
    formulaLibrary?: string
): string => {
    const analysisSection = `
--- SÜTUN ANALİZİ ---
${formattedAnalysis}

--- ANALİZ EDİLECEK EXCEL VERİSİ ---
${formattedExcelData}

--- KULLANICI TALEBİ ---
${userPrompt}
    `;

    if (mode === 'macro' && macroLibrary) {
        return `${macroLibrary}\n${analysisSection}`;
    }

    if (mode === 'formula' && excelLanguage && excelVersion) {
        const formulaLibrarySection = formulaLibrary ? `${formulaLibrary}\n` : '';
        const userInfoSection = `
--- KULLANICI EXCEL BİLGİLERİ ---
Excel Dili: ${excelLanguage === 'tr' ? 'Türkçe' : 'İngilizce'}
Excel Versiyonu: ${getVersionName(excelVersion)}
        `;
        return `${formulaLibrarySection}${userInfoSection}${analysisSection}`;
    }
    
    return analysisSection;
};


// Streaming formula generation for better UX
export async function* generateFormulaStream(
  workbookData: WorkbookData, 
  userPrompt: string, 
  analysis: ColumnAnalysis[],
  excelLanguage: 'tr' | 'en',
  excelVersion: string,
  image: string | null,
  trustedFormulas: TrustedFormula[]
): AsyncGenerator<{status: string, progress?: number, data?: Partial<FormulaResponse>}> {
    const endTimer = PerformanceMonitor.startTimer('generateFormulaStream');
    
    try {
        yield { status: 'Başlatılıyor...', progress: 0 };
        
        // Check cache first (only if no image)
        if (!image) {
            const cachedResult = CacheService.getCachedFormula(
                workbookData, 
                userPrompt, 
                analysis, 
                excelLanguage, 
                excelVersion
            );
            if (cachedResult) {
                yield { status: 'Önbellek bulundu', progress: 100, data: cachedResult.data as FormulaResponse };
                endTimer();
                return;
            }
        }
        
        yield { status: 'Veri hazırlanıyor...', progress: 10 };
        
        // Use aggressive formatting for better performance
        const formattedExcelData = formatExcelDataForPrompt(workbookData, true);
        const formattedAnalysis = formatAnalysisForPrompt(analysis);
        const formattedFormulaLibrary = formatFormulaLibraryForPrompt(trustedFormulas);
        
        yield { status: 'AI modeline gönderiliyor...', progress: 30 };
        
        const userContentText = buildUserContent(
            'formula', 
            formattedExcelData, 
            formattedAnalysis, 
            userPrompt, 
            excelLanguage, 
            excelVersion, 
            undefined, 
            formattedFormulaLibrary
        );
        const contents = buildContentRequest(userContentText, image);
        
        yield { status: 'AI yanıtı bekleniyor...', progress: 50 };
        
        // Use shorter timeout for streaming
        const response: GenerateContentResponse = await RequestManager.withTimeout(async () => {
            return await ai.models.generateContent({
                model: "gemini-2.5-pro",
                contents: contents,
                config: {
                    systemInstruction: FORMULA_SYSTEM_PROMPT_JSON,
                    responseMimeType: "application/json",
                    responseSchema: responseSchema,
                    temperature: 0.2,
                },
            });
        }, 35000); // 35 second timeout for streaming
        
        yield { status: 'Yanıt işleniyor...', progress: 80 };
        
        const jsonText = response.text?.trim();
        if (!jsonText) {
            throw new AIServiceError('Empty response from AI service', 'EMPTY_RESPONSE', true);
        }
        
        const formulaData = await ResponseProcessor.safeJsonParse(
            jsonText,
            ResponseValidator.validateFormulaResponse,
            'formula generation'
        );
        
        yield { status: 'Tamamlandı!', progress: 100, data: formulaData };
        
        // Cache the result
        if (!image) {
            const result = { type: 'formula' as const, data: formulaData };
            CacheService.setCachedFormula(
                workbookData, 
                userPrompt, 
                analysis, 
                excelLanguage, 
                excelVersion, 
                result
            );
        }
        
        const duration = endTimer();
        console.log(`Streaming formula generation completed in ${duration.toFixed(2)}ms`);
        
    } catch (error) {
        endTimer();
        console.error("Error in generateFormulaStream:", error);
        
        if (error instanceof ValidationError) {
            yield { status: 'Hata: Geçersiz yanıt formatı', progress: -1 };
            throw new AIServiceError(
                "Oluşturulan formül beklenmeyen bir formatta. Lütfen isteğinizi daha açık bir şekilde belirtin ve tekrar deneyin.",
                'VALIDATION_ERROR',
                false,
                error
            );
        }
        
        if (error instanceof TimeoutError) {
            yield { status: 'Hata: Zaman aşımı', progress: -1 };
            throw new AIServiceError(
                "Formül oluşturma işlemi zaman aşımına uğradı. Lütfen tekrar deneyin.",
                'TIMEOUT_ERROR',
                true,
                error
            );
        }
        
        yield { status: 'Hata oluştu', progress: -1 };
        throw error instanceof AIServiceError ? error : new AIServiceError(
            "Formül oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.",
            'GENERATION_ERROR',
            true,
            error instanceof Error ? error : undefined
        );
    }
}

export const generateFormula = async (
  workbookData: WorkbookData, 
  userPrompt: string, 
  analysis: ColumnAnalysis[],
  excelLanguage: 'tr' | 'en',
  excelVersion: string,
  image: string | null,
  trustedFormulas: TrustedFormula[],
  ): Promise<AppResult> => {
    const endTimer = PerformanceMonitor.startTimer('generateFormula');
    
    // Check cache first (only if no image is provided)
    if (!image) {
        const cachedResult = CacheService.getCachedFormula(
            workbookData, 
            userPrompt, 
            analysis, 
            excelLanguage, 
            excelVersion
        );
        if (cachedResult) {
            console.log('Using cached formula result');
            endTimer();
            return cachedResult;
        }
    }
    
    try {
        // Try aggressive formatting first if we have large data
        const sheetCount = Object.keys(workbookData).length;
        const totalRows = Object.values(workbookData).reduce((sum, sheet) => sum + sheet.length, 0);
        const useAggressive = sheetCount > 3 || totalRows > 15; // Heuristic for large datasets
        
        const formattedExcelData = formatExcelDataForPrompt(workbookData, useAggressive);
        const formattedAnalysis = formatAnalysisForPrompt(analysis, workbookData);
        const formattedFormulaLibrary = formatFormulaLibraryForPrompt(trustedFormulas);
        const userContentText = buildUserContent('formula', formattedExcelData, formattedAnalysis, userPrompt, excelLanguage, excelVersion, undefined, formattedFormulaLibrary);
        const contents = buildContentRequest(userContentText, image);

        const formulaOperation = async () => {
            return await RequestManager.withTimeout(async () => {
                const response: GenerateContentResponse = await ai.models.generateContent({
                    model: "gemini-2.5-pro",
                    contents: contents,
                    config: {
                        systemInstruction: FORMULA_SYSTEM_PROMPT_JSON,
                        responseMimeType: "application/json",
                        responseSchema: responseSchema,
                        temperature: 0.2,
                    },
                });
                
                const jsonText = response.text?.trim();
                if (!jsonText) {
                    throw new AIServiceError('Empty response from AI service', 'EMPTY_RESPONSE', true);
                }

                const formulaData = await ResponseProcessor.safeJsonParse(
                    jsonText,
                    ResponseValidator.validateFormulaResponse,
                    'formula generation'
                );
                
                return { type: 'formula' as const, data: formulaData };
            }, 45000); // 45 second timeout for formula generation
        };

        // Smart retry strategy: first attempt with normal settings
        let result: AppResult;
        try {
            result = await formulaOperation();
        } catch (firstError) {
            // If first attempt fails with timeout and we have large data, try once more with aggressive formatting
            if ((firstError instanceof TimeoutError || (firstError as any).message?.includes('timeout')) && 
                !useAggressive && (sheetCount > 1 || totalRows > 8)) {
                console.log('First attempt timed out with large data, retrying with aggressive formatting...');
                
                // Retry with aggressive formatting
                const aggressiveExcelData = formatExcelDataForPrompt(workbookData, true);
                const aggressiveAnalysis = formatAnalysisForPrompt(analysis, workbookData);
                const aggressiveUserContentText = buildUserContent('formula', aggressiveExcelData, aggressiveAnalysis, userPrompt, excelLanguage, excelVersion, undefined, formattedFormulaLibrary);
                const aggressiveContents = buildContentRequest(aggressiveUserContentText, image);
                
                const aggressiveOperation = async () => {
                    return await RequestManager.withTimeout(async () => {
                        const response: GenerateContentResponse = await ai.models.generateContent({
                            model: "gemini-2.5-pro",
                            contents: aggressiveContents,
                            config: {
                                systemInstruction: FORMULA_SYSTEM_PROMPT_JSON,
                                responseMimeType: "application/json",
                                responseSchema: responseSchema,
                                temperature: 0.3, // Slightly higher temperature for compressed data
                            },
                        });
                        
                        const jsonText = response.text?.trim();
                        if (!jsonText) {
                            throw new AIServiceError('Empty response from AI service', 'EMPTY_RESPONSE', true);
                        }

                        const formulaData = await ResponseProcessor.safeJsonParse(
                            jsonText,
                            ResponseValidator.validateFormulaResponse,
                            'formula generation'
                        );
                        
                        return { type: 'formula' as const, data: formulaData };
                    }, 40000); // Longer timeout for aggressive retry
                };
                
                result = await aggressiveOperation();
            } else {
                // For other errors or if we already used aggressive, just throw
                throw firstError;
            }
        }

        // Cache the successful result (only if no image was provided)
        if (!image) {
            CacheService.setCachedFormula(
                workbookData, 
                userPrompt, 
                analysis, 
                excelLanguage, 
                excelVersion, 
                result
            );
        }

        const duration = endTimer();
        console.log(`Formula generation completed in ${duration.toFixed(2)}ms`);
        
        return result;
    } catch (error) {
        endTimer();
        console.error("Error in generateFormula:", error);
        
        if (error instanceof ValidationError) {
            throw new AIServiceError(
                "Oluşturulan formül beklenmeyen bir formatta. Lütfen isteğinizi daha açık bir şekilde belirtin ve tekrar deneyin.",
                'VALIDATION_ERROR',
                false,
                error
            );
        }
        
        if (error instanceof TimeoutError) {
            throw new AIServiceError(
                "Formül oluşturma işlemi zaman aşımına uğradı. Lütfen tekrar deneyin.",
                'TIMEOUT_ERROR',
                true,
                error
            );
        }
        
        if (error instanceof AIServiceError) {
            throw error;
        }
        
        throw new AIServiceError(
            "Formül oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.",
            'GENERATION_ERROR',
            true,
            error instanceof Error ? error : undefined
        );
    }
};

const macroResponseSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    code: { type: Type.STRING },
    usage: {
      type: Type.OBJECT,
      properties: {
        steps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        tip: { type: Type.STRING },
        placement: { type: Type.STRING, enum: ['standard', 'worksheet', 'workbook'] },
        worksheet_name: { type: Type.STRING },
      },
      required: ['steps', 'tip', 'placement'],
    },
    warnings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          details: { type: Type.STRING },
        },
        required: ['title', 'details'],
      },
    },
  },
  required: ['title', 'description', 'code', 'usage', 'warnings'],
};

export const generateMacro = async (
  workbookData: WorkbookData, 
  userPrompt: string, 
  analysis: ColumnAnalysis[],
  image: string | null,
): Promise<AppResult> => {
    const endTimer = PerformanceMonitor.startTimer('generateMacro');
    
    // Check cache first (only if no image is provided)
    if (!image) {
        const cachedResult = CacheService.getCachedMacro(workbookData, userPrompt, analysis);
        if (cachedResult) {
            console.log('Using cached macro result');
            endTimer();
            return cachedResult;
        }
    }
    
    try {
        // Use intelligent data formatting for macros (they tend to need more context)
        const sheetCount = Object.keys(workbookData).length;
        const totalRows = Object.values(workbookData).reduce((sum, sheet) => sum + sheet.length, 0);
        const useAggressive = sheetCount > 5 || totalRows > 20; // More lenient for macros
        
        const formattedExcelData = formatExcelDataForPrompt(workbookData, useAggressive);
        const formattedAnalysis = formatAnalysisForPrompt(analysis, workbookData);
        const formattedMacroLibrary = formatMacroLibraryForPrompt();
        const userContentText = buildUserContent('macro', formattedExcelData, formattedAnalysis, userPrompt, undefined, undefined, formattedMacroLibrary);
        const contents = buildContentRequest(userContentText, image);

        const macroOperation = async () => {
            return await RequestManager.withTimeout(async () => {
                const response: GenerateContentResponse = await ai.models.generateContent({
                    model: "gemini-2.5-pro",
                    contents: contents,
                    config: {
                        systemInstruction: MACRO_SYSTEM_PROMPT_JSON,
                        responseMimeType: "application/json",
                        responseSchema: macroResponseSchema,
                        temperature: 0.3,
                    },
                });
                
                const jsonText = response.text?.trim();
                if (!jsonText) {
                    throw new AIServiceError('Empty response from AI service', 'EMPTY_RESPONSE', true);
                }

                const macroData = await ResponseProcessor.safeJsonParse(
                    jsonText,
                    ResponseValidator.validateMacroResponse,
                    'macro generation'
                );
                
                return { type: 'macro' as const, data: macroData };
            }, 40000); // 40 second timeout for macro generation (macros can be complex)
        };

        // Simplified retry for macros - just one attempt with better timeout
        const result = await macroOperation();

        // Cache the successful result (only if no image was provided)
        if (!image) {
            CacheService.setCachedMacro(workbookData, userPrompt, analysis, result);
        }

        const duration = endTimer();
        console.log(`Macro generation completed in ${duration.toFixed(2)}ms`);
        
        return result;
    } catch (error) {
        endTimer();
        console.error("Error in generateMacro:", error);
        
        if (error instanceof ValidationError) {
            throw new AIServiceError(
                "Oluşturulan makro kodu beklenmeyen bir formatta. Lütfen isteğinizi daha açık bir şekilde belirtin ve tekrar deneyin.",
                'VALIDATION_ERROR',
                false,
                error
            );
        }
        
        if (error instanceof TimeoutError) {
            throw new AIServiceError(
                "Makro kodu oluşturma işlemi zaman aşımına uğradı. Lütfen tekrar deneyin.",
                'TIMEOUT_ERROR',
                true,
                error
            );
        }
        
        if (error instanceof AIServiceError) {
            throw error;
        }
        
        throw new AIServiceError(
            "Makro kodu oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.",
            'GENERATION_ERROR',
            true,
            error instanceof Error ? error : undefined
        );
    }
};

const CALCULATION_SYSTEM_PROMPT = `
Sen, bir Excel formül hesaplama motorusun. Görevin, sağlanan veri bağlamına dayanarak verilen Excel formülünün sonucunu hesaplamaktır. SADECE hesaplanan değeri döndür. Açıklama, formülün kendisi veya başka bir metin EKLEME.

Örnek Çıktılar:
- 42
- İsim Soyisim
- 15.03.2024
- #YOK!
- DOĞRU
`;

const formatRowDataForPrompt = (rowData: (string | number | null | Date)[], headers: string[], rowIndex: number): string => {
    if (!rowData) return "Bu satır için veri yok.";
    return rowData.map((cell, index) => `${headers[index]}${rowIndex + 1}: [${formatCellValue(cell)}]`).join(' | ');
};


const buildUserContentForWebSearch = (
    mode: 'formula' | 'macro',
    formattedExcelData: string,
    formattedAnalysis: string,
    userPrompt: string,
    excelLanguage?: 'tr' | 'en',
    excelVersion?: string,
    macroLibrary?: string
): string => {
    let content = '';
    
    if (mode === 'formula' && excelLanguage) {
        content += `--- EXCEL DİLİ ---\n${excelLanguage === 'tr' ? 'Türkçe (argüman ayıracı olarak noktalı virgül ";" kullan)' : 'İngilizce (argüman ayıracı olarak virgül "," kullan)'}\n\n`;
    }
    
    if (mode === 'formula' && excelVersion) {
        content += `--- EXCEL VERSİYONU ---\n${excelVersion}\n\n`;
    }
    
    content += `--- EXCEL VERİSİ ---\n${formattedExcelData}\n\n`;
    content += `${formattedAnalysis}\n\n`;
    
    if (macroLibrary) {
        content += `${macroLibrary}\n\n`;
    }
    
    content += `--- KULLANICI TALEBİ ---\n${userPrompt}`;
    
    return content;
};



const buildContentRequestForWebSearch = (userContentText: string, image: string | null) => {
    const parts: any[] = [{ text: userContentText }];
    
    if (image) {
        const base64Data = image.split(',')[1] || image;
        parts.push({
            inlineData: {
                mimeType: "image/jpeg",
                data: base64Data
            }
        });
    }
    
    return { parts };
};





export const calculateFormula = async (
    formula: string,
    rowData: (string | number | null | Date)[],
    rowIndex: number,
    workbookData: WorkbookData,
    headers: string[],
    excelLanguage: 'tr' | 'en'
): Promise<string> => {
    const endTimer = PerformanceMonitor.startTimer('calculateFormula');
    
    // Check cache first
    const cachedResult = CacheService.getCachedCalculation(formula, rowData, excelLanguage);
    if (cachedResult) {
        console.log('Using cached calculation result');
        endTimer();
        return cachedResult;
    }
    
    try {
        const formattedRowData = formatRowDataForPrompt(rowData, headers, rowIndex);
        const formattedExcelData = formatExcelDataForPrompt(workbookData);

        const userContent = `
--- EXCEL DİLİ ---
${excelLanguage === 'tr' ? 'Türkçe (argüman ayıracı olarak noktalı virgül ";" kullan)' : 'İngilizce (argüman ayıracı olarak virgül "," kullan)'}

--- HESAPLANACAK FORMÜL ---
${formula}

--- AKTİF SATIR VERİSİ ---
Hesaplama bu satır için yapılıyor:
${formattedRowData}

--- TÜM VERİ BAĞLAMI (Gerekirse VLOOKUP, vb. için) ---
${formattedExcelData}
`;

        const calculationOperation = async () => {
            return await RequestManager.withTimeout(async () => {
                const response: GenerateContentResponse = await ai.models.generateContent({
                    model: "gemini-2.5-pro",
                    contents: { parts: [{ text: userContent }] },
                    config: {
                        systemInstruction: CALCULATION_SYSTEM_PROMPT,
                        temperature: 0,
                    },
                });
                
                const resultText = response.text?.trim();
                if (!resultText) {
                    throw new AIServiceError('Empty calculation result', 'EMPTY_RESPONSE', true);
                }
                
                // Clean up quoted results
                return resultText.replace(/^"(.*)"$/, '$1');
            }, 10000); // 10 second timeout for calculations
        };

        const result = await RetryManager.withRetry(
            calculationOperation,
            2, // Max 2 retries for calculations
            800, // 800ms base delay
            (error) => {
                return error instanceof TimeoutError ||
                       error instanceof RateLimitError ||
                       (error instanceof AIServiceError && error.retryable);
            }
        );

        // Cache the successful result
        CacheService.setCachedCalculation(formula, rowData, excelLanguage, result);

        const duration = endTimer();
        console.log(`Formula calculation completed in ${duration.toFixed(2)}ms`);
        
        return result;
    } catch (error) {
        endTimer();
        console.error("Error in calculateFormula:", error);
        
        if (error instanceof TimeoutError) {
            return '#ZAMAN_ASIMI!'; // Return Excel-like error for timeout
        }
        
        if (error instanceof AIServiceError && error.retryable) {
            return '#HATA!'; // Return Excel-like error for retryable errors
        }
        
        // For non-retryable errors, show a more specific error
        throw new AIServiceError(
            "Formül önizlemesi hesaplanırken bir hata oluştu.",
            'CALCULATION_ERROR',
            false,
            error instanceof Error ? error : undefined
        );
    }
}


export async function* generateWebSearchStream(
    mode: 'formula' | 'macro',
    workbookData: WorkbookData, 
    userPrompt: string, 
    analysis: ColumnAnalysis[],
    image: string | null,
    excelLanguage: 'tr' | 'en',
    excelVersion: string,
): AsyncGenerator<string, { uri: string; title: string; }[], unknown> {
    const formattedExcelData = formatExcelDataForPrompt(workbookData);
    const formattedAnalysis = formatAnalysisForPrompt(analysis);
    let macroLibrary: string | undefined = undefined;
    if (mode === 'macro') {
        macroLibrary = formatMacroLibraryForPrompt();
    }

    const userContentText = buildUserContentForWebSearch(mode, formattedExcelData, formattedAnalysis, userPrompt, excelLanguage, excelVersion, macroLibrary);
    const systemInstruction = mode === 'formula' ? FORMULA_SYSTEM_PROMPT_WEB_SEARCH : MACRO_SYSTEM_PROMPT_WEB_SEARCH;
    const contents = buildContentRequestForWebSearch(userContentText, image);

    const stream = await ai.models.generateContentStream({
        model: "gemini-2.5-pro",
        contents: contents,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.5,
            tools: [{googleSearch: {}}],
        },
    });

    const sourcesMap = new Map<string, { uri: string; title: string }>();
    for await (const chunk of stream) {
        if (chunk.text) {
            yield chunk.text;
        }

        const groundingChunks = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
        if (groundingChunks) {
            for (const grounding of groundingChunks) {
                if (grounding.web?.uri && !sourcesMap.has(grounding.web.uri)) {
                    sourcesMap.set(grounding.web.uri, {
                        uri: grounding.web.uri,
                        title: grounding.web.title || 'Bilinmeyen Kaynak'
                    });
                }
            }
        }
    }

    return Array.from(sourcesMap.values());
}