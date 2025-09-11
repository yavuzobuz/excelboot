// Excel'den gelen verileri alan API endpoint
// VBA kodundan POST ile gelen JSON verilerini işler

export default async function handler(req, res) {
  // Sadece POST isteklerini kabul et
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { data, rows, cols, sheetName } = req.body;
    
    console.log('Excel verisi geldi:', {
      sheetName,
      rows,
      cols,
      dataPreview: data.slice(0, 2) // İlk 2 satırı logla
    });

    // Veriyi işle (burada AI analizi vs yapabilirsiniz)
    const processedData = {
      receivedRows: rows,
      receivedCols: cols,
      sheetName: sheetName,
      summary: `${rows} satır, ${cols} sütun veri alındı`,
      firstRow: data[0] || [],
      timestamp: new Date().toISOString()
    };

    // Başarılı cevap dön
    res.status(200).json({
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
}
