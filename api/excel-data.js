// Vercel API: /api/excel-data
// Excel VBA'dan gelen verileri karşılar

export default function handler(req, res) {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Only POST allowed' });
  }

  try {
    const { workbookName, sheets } = req.body;
    
    console.log('📊 Excel verisi alındı:', {
      workbookName,
      sheetCount: sheets?.length || 0
    });

    // Basit analiz
    let totalRows = 0;
    let totalCells = 0;
    const sheetSummaries = [];

    if (sheets && Array.isArray(sheets)) {
      sheets.forEach(sheet => {
        totalRows += sheet.rows || 0;
        totalCells += (sheet.rows || 0) * (sheet.cols || 0);
        
        sheetSummaries.push({
          name: sheet.name,
          rows: sheet.rows,
          cols: sheet.cols,
          preview: sheet.data?.[0] || []
        });
      });
    }

    // İcra dosya analizi
    let icraDosyaCount = 0;
    if (sheets) {
      sheets.forEach(sheet => {
        if (sheet.data) {
          sheet.data.forEach(row => {
            row.forEach(cell => {
              const cellStr = String(cell).toUpperCase();
              if (cellStr.includes('MSR') || cellStr.includes('THS')) {
                icraDosyaCount++;
              }
            });
          });
        }
      });
    }

    const response = {
      success: true,
      message: 'Excel verileri başarıyla alındı',
      workbookName,
      totalSheets: sheets?.length || 0,
      totalRows,
      totalCells,
      icraDosyaCount,
      sheets: sheetSummaries,
      timestamp: new Date().toISOString(),
      recommendations: [
        `📋 ${sheets?.length || 0} sayfa, ${totalRows} satır, ${totalCells} hücre işlendi`,
        icraDosyaCount > 0 ? `⚖️ ${icraDosyaCount} icra dosya numarası tespit edildi` : '📊 Verileriniz hazır',
        '🔢 Formül yardımcısını kullanarak Excel formülleri oluşturabilirsiniz'
      ]
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({ 
      error: 'Sunucu hatası', 
      details: error.message 
    });
  }
}
