// Seçili veri analizi API endpoint  
// VBA'dan gelen seçili hücre verilerini analiz eder

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { selectedData } = req.body;
    
    console.log('Veri analizi isteği:', selectedData);

    // Basit veri analizi
    let analysis = {
      rowCount: selectedData.length,
      colCount: selectedData[0] ? selectedData[0].length : 0,
      totalCells: 0,
      emptyCells: 0,
      numericCells: 0,
      textCells: 0,
      numbers: []
    };

    // Her hücreyi analiz et
    selectedData.forEach(row => {
      row.forEach(cell => {
        analysis.totalCells++;
        
        if (cell === "" || cell === null || cell === undefined) {
          analysis.emptyCells++;
        } else if (!isNaN(cell) && cell !== "") {
          analysis.numericCells++;
          analysis.numbers.push(parseFloat(cell));
        } else {
          analysis.textCells++;
        }
      });
    });

    // Sayısal veriler için istatistikler
    if (analysis.numbers.length > 0) {
      analysis.sum = analysis.numbers.reduce((a, b) => a + b, 0);
      analysis.average = analysis.sum / analysis.numbers.length;
      analysis.min = Math.min(...analysis.numbers);
      analysis.max = Math.max(...analysis.numbers);
    }

    // Analiz sonuçları
    const summary = `
    📊 VERİ ANALİZİ SONUÇLARI:
    • Toplam hücre: ${analysis.totalCells}
    • Boş hücre: ${analysis.emptyCells}
    • Sayısal hücre: ${analysis.numericCells}
    • Metin hücre: ${analysis.textCells}
    ${analysis.numbers.length > 0 ? `
    📈 SAYISAL VERİLER:
    • Toplam: ${analysis.sum}
    • Ortalama: ${analysis.average.toFixed(2)}
    • En küçük: ${analysis.min}
    • En büyük: ${analysis.max}
    ` : ''}
    `;

    res.status(200).json({
      success: true,
      analysis: analysis,
      summary: summary,
      recommendations: generateRecommendations(analysis),
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Analiz API Hatası:', error);
    res.status(500).json({ 
      error: 'Veri analizi yapılamadı', 
      details: error.message 
    });
  }
}

function generateRecommendations(analysis) {
  const recommendations = [];
  
  if (analysis.numericCells > 0) {
    recommendations.push("📌 Sayısal verileriniz için SUM(), AVERAGE(), MAX(), MIN() formülleri kullanabilirsiniz.");
  }
  
  if (analysis.emptyCells > analysis.totalCells * 0.3) {
    recommendations.push("⚠️ Verilerinizin %30'undan fazlası boş. Veri temizleme yapmanız önerilir.");
  }
  
  if (analysis.textCells > 0 && analysis.numericCells > 0) {
    recommendations.push("📝 Karma veri tipiniz var. Filtreleme ve gruplamalar yapabilirsiniz.");
  }
  
  return recommendations;
}
