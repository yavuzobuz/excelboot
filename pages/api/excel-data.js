// Next.js API Route: /api/excel-data
// Excel VBA'dan gelen verileri karşılar

export default function handler(req, res) {
  // CORS headers ekle
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // OPTIONS preflight request için
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Sadece POST kabul et
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { workbookName, sheets } = req.body;
    
    console.log('📊 Excel verisi alındı:', {
      workbookName,
      sheetCount: sheets?.length || 0,
      sheets: sheets?.map(s => ({ name: s.name, rows: s.rows, cols: s.cols })) || []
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
          summary: `${sheet.rows} satır, ${sheet.cols} sütun`,
          dataPreview: sheet.data?.[0] || [] // İlk satır
        });
      });
    }

    const response = {
      success: true,
      message: 'Excel verileri başarıyla alındı',
      workbookName,
      totalSheets: sheets?.length || 0,
      totalRows,
      totalCells,
      sheets: sheetSummaries,
      timestamp: new Date().toISOString(),
      recommendations: generateRecommendations(sheets)
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error('Excel API Error:', error);
    return res.status(500).json({ 
      error: 'Sunucu hatası', 
      details: error.message,
      timestamp: new Date().toISOString()
    });
  }
}

function generateRecommendations(sheets) {
  const recommendations = [];
  
  if (!sheets || sheets.length === 0) {
    recommendations.push("⚠️ Veri bulunamadı.");
    return recommendations;
  }

  const totalSheets = sheets.length;
  const hasData = sheets.some(s => s.rows > 0);
  
  if (totalSheets > 1) {
    recommendations.push("📋 Birden fazla sayfa tespit edildi. Sayfalar arası karşılaştırma yapabilirsiniz.");
  }
  
  if (hasData) {
    recommendations.push("📊 Verileriniz için SUM(), AVERAGE(), COUNT() gibi formüller kullanabilirsiniz.");
  }
  
  // İcra dosya numaraları için özel öneriler
  const hasLegalData = sheets.some(s => 
    s.data && s.data.some(row => 
      row.some(cell => String(cell).includes('MSR') || String(cell).includes('THS'))
    )
  );
  
  if (hasLegalData) {
    recommendations.push("⚖️ İcra dosya numaraları tespit edildi. COUNTIF ile dosya sayısı, SUMIF ile toplamlar yapabilirsiniz.");
  }
  
  return recommendations;
}
