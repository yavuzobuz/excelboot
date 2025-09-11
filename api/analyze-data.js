// Vercel API: /api/analyze-data
// VBA'dan veri analizi isteklerini karşılar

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
    const { selectedData } = req.body;
    
    if (!selectedData || !Array.isArray(selectedData)) {
      return res.status(400).json({ error: 'selectedData gerekli' });
    }

    console.log('📈 Analiz isteği:', selectedData.length, 'satır');

    // Veri analizi
    let stats = {
      rowCount: selectedData.length,
      colCount: selectedData[0]?.length || 0,
      totalCells: 0,
      emptyCells: 0,
      numericCells: 0,
      textCells: 0,
      numbers: [],
      icraDosyalar: []
    };

    selectedData.forEach(row => {
      row.forEach(cell => {
        stats.totalCells++;
        
        const cellStr = String(cell);
        
        if (cell === "" || cell === null || cell === undefined) {
          stats.emptyCells++;
        } else if (!isNaN(Number(cell)) && cellStr !== "") {
          stats.numericCells++;
          stats.numbers.push(parseFloat(cell));
        } else {
          stats.textCells++;
          
          // İcra dosya numarası kontrolü
          if (cellStr.includes('MSR') || cellStr.includes('THS')) {
            stats.icraDosyalar.push(cellStr);
          }
        }
      });
    });

    // İstatistikler
    const analysis = {
      ...stats,
      sum: stats.numbers.length > 0 ? stats.numbers.reduce((a, b) => a + b, 0) : 0,
      average: stats.numbers.length > 0 ? stats.numbers.reduce((a, b) => a + b, 0) / stats.numbers.length : 0,
      min: stats.numbers.length > 0 ? Math.min(...stats.numbers) : 0,
      max: stats.numbers.length > 0 ? Math.max(...stats.numbers) : 0
    };

    const summary = `📊 VERİ ANALİZİ SONUÇLARI:
• Toplam hücre: ${stats.totalCells}
• Boş hücre: ${stats.emptyCells}
• Sayısal hücre: ${stats.numericCells}
• Metin hücre: ${stats.textCells}
• İcra dosya sayısı: ${stats.icraDosyalar.length}
${stats.numbers.length > 0 ? `
📈 SAYISAL VERİLER:
• Toplam: ${analysis.sum}
• Ortalama: ${analysis.average.toFixed(2)}
• En küçük: ${analysis.min}
• En büyük: ${analysis.max}
` : ''}`;

    const recommendations = [];
    
    if (stats.numericCells > 0) {
      recommendations.push("📌 Sayısal verileriniz için SUM(), AVERAGE(), MAX(), MIN() formülleri kullanabilirsiniz.");
    }
    
    if (stats.icraDosyalar.length > 0) {
      recommendations.push(`⚖️ ${stats.icraDosyalar.length} icra dosya numarası bulundu. COUNTIF ile filtreleme yapabilirsiniz.`);
    }
    
    if (stats.emptyCells > stats.totalCells * 0.3) {
      recommendations.push("⚠️ Verilerinizin %30'undan fazlası boş. Temizleme gerekebilir.");
    }

    const response = {
      success: true,
      analysis,
      summary,
      recommendations,
      icraDosyalar: stats.icraDosyalar.slice(0, 10), // İlk 10 dosya numarası
      timestamp: new Date().toISOString()
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error('Analysis API Error:', error);
    return res.status(500).json({ 
      error: 'Analiz yapılamadı', 
      details: error.message 
    });
  }
}
