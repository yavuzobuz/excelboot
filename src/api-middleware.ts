// Vite dev server için API middleware
// Excel'den gelen API isteklerini karşılar

export function setupApiMiddleware(app: any) {
  // Excel verisi alma endpoint'i
  app.use('/api/excel-data', (req: any, res: any, next: any) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
      const { data, rows, cols, sheetName } = req.body || {};
      
      console.log('📊 Excel verisi geldi:', {
        sheetName,
        rows,
        cols,
        dataPreview: data?.slice(0, 2)
      });

      const processedData = {
        receivedRows: rows,
        receivedCols: cols,
        sheetName: sheetName,
        summary: `${rows} satır, ${cols} sütun veri alındı`,
        firstRow: data?.[0] || [],
        timestamp: new Date().toISOString()
      };

      res.json({
        success: true,
        message: 'Excel verileri başarıyla alındı',
        data: processedData
      });

    } catch (error) {
      console.error('API Hatası:', error);
      res.status(500).json({ 
        error: 'Sunucu hatası', 
        details: (error as Error).message 
      });
    }
  });

  // Formül üretme endpoint'i
  app.use('/api/generate-formula', (req: any, res: any, next: any) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
      const { prompt } = req.body || {};
      console.log('🔢 Formül isteği:', prompt);

      let formula = "";
      const lowerPrompt = (prompt || "").toLowerCase();
      
      if (lowerPrompt.includes('topla') || lowerPrompt.includes('sum')) {
        formula = "=SUM(A1:A10)";
      } else if (lowerPrompt.includes('ortalama') || lowerPrompt.includes('average')) {
        formula = "=AVERAGE(A1:A10)";
      } else if (lowerPrompt.includes('say') || lowerPrompt.includes('count')) {
        formula = "=COUNT(A1:A10)";
      } else if (lowerPrompt.includes('max') || lowerPrompt.includes('en büyük')) {
        formula = "=MAX(A1:A10)";
      } else if (lowerPrompt.includes('min') || lowerPrompt.includes('en küçük')) {
        formula = "=MIN(A1:A10)";
      } else if (lowerPrompt.includes('bugün') || lowerPrompt.includes('today')) {
        formula = "=TODAY()";
      } else if (lowerPrompt.includes('şimdi') || lowerPrompt.includes('now')) {
        formula = "=NOW()";
      } else {
        formula = "=SUM(A1:A10)";
      }

      res.json({
        success: true,
        result: formula,
        prompt: prompt,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('Formül API Hatası:', error);
      res.status(500).json({ 
        error: 'Formül üretilemedi', 
        details: (error as Error).message 
      });
    }
  });

  // Veri analizi endpoint'i
  app.use('/api/analyze-data', (req: any, res: any, next: any) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
      const { selectedData } = req.body || {};
      console.log('📈 Veri analizi isteği:', selectedData);

      const analysis = analyzeData(selectedData || []);
      
      res.json({
        success: true,
        analysis: analysis.stats,
        summary: analysis.summary,
        recommendations: analysis.recommendations,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error('Analiz API Hatası:', error);
      res.status(500).json({ 
        error: 'Veri analizi yapılamadı', 
        details: (error as Error).message 
      });
    }
  });
}

function analyzeData(selectedData: string[][]) {
  let stats = {
    rowCount: selectedData.length,
    colCount: selectedData[0]?.length || 0,
    totalCells: 0,
    emptyCells: 0,
    numericCells: 0,
    textCells: 0,
    numbers: [] as number[]
  };

  selectedData.forEach(row => {
    row.forEach(cell => {
      stats.totalCells++;
      
      if (cell === "" || cell === null || cell === undefined) {
        stats.emptyCells++;
      } else if (!isNaN(Number(cell)) && cell !== "") {
        stats.numericCells++;
        stats.numbers.push(parseFloat(cell));
      } else {
        stats.textCells++;
      }
    });
  });

  const summary = `📊 VERİ ANALİZİ SONUÇLARI:
• Toplam hücre: ${stats.totalCells}
• Boş hücre: ${stats.emptyCells}
• Sayısal hücre: ${stats.numericCells}
• Metin hücre: ${stats.textCells}
${stats.numbers.length > 0 ? `
📈 SAYISAL VERİLER:
• Toplam: ${stats.numbers.reduce((a, b) => a + b, 0)}
• Ortalama: ${(stats.numbers.reduce((a, b) => a + b, 0) / stats.numbers.length).toFixed(2)}
• En küçük: ${Math.min(...stats.numbers)}
• En büyük: ${Math.max(...stats.numbers)}
` : ''}`;

  const recommendations = [];
  if (stats.numericCells > 0) {
    recommendations.push("📌 Sayısal verileriniz için SUM(), AVERAGE(), MAX(), MIN() formülleri kullanabilirsiniz.");
  }
  if (stats.emptyCells > stats.totalCells * 0.3) {
    recommendations.push("⚠️ Verilerinizin %30'undan fazlası boş. Veri temizleme yapmanız önerilir.");
  }

  return { stats, summary, recommendations };
}
