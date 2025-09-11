// Formül isteği alan API endpoint
// VBA'dan gelen prompt'a göre Excel formülü üretir

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt } = req.body;
    
    console.log('Formül isteği:', prompt);

    // Basit formül örnekleri (AI entegrasyonu için burası genişletilebilir)
    let formula = "";
    
    const lowerPrompt = prompt.toLowerCase();
    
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
      // Varsayılan formül
      formula = "=SUM(A1:A10)";
    }

    res.status(200).json({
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
}
