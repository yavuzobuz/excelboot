// Basit Express API server - Excel VBA isteklerini karşılar
const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Excel verisi alma endpoint'i
app.post('/api/excel-data', (req, res) => {
  try {
    const { data, rows, cols, sheetName } = req.body;
    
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
      details: error.message 
    });
  }
});

// Formül üretme endpoint'i
app.post('/api/generate-formula', (req, res) => {
  try {
    const { prompt } = req.body;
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
      details: error.message 
    });
  }
});

// Veri analizi endpoint'i
app.post('/api/analyze-data', (req, res) => {
  try {
    const { selectedData } = req.body;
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
      details: error.message 
    });
  }
});

function analyzeData(selectedData) {
  let stats = {
    rowCount: selectedData.length,
    colCount: selectedData[0]?.length || 0,
    totalCells: 0,
    emptyCells: 0,
    numericCells: 0,
    textCells: 0,
    numbers: []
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

// Test endpoint'i
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'API server çalışıyor!', 
    timestamp: new Date().toISOString() 
  });
});

app.listen(PORT, () => {
  console.log(`🚀 API Server çalışıyor: http://localhost:${PORT}`);
  console.log(`📊 Excel API: http://localhost:${PORT}/api/excel-data`);
  console.log(`🔢 Formül API: http://localhost:${PORT}/api/generate-formula`);
  console.log(`📈 Analiz API: http://localhost:${PORT}/api/analyze-data`);
});
