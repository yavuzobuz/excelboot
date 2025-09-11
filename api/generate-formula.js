// Vercel API: /api/generate-formula
// VBA'dan formül isteklerini karşılar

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
    const { prompt } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt gerekli' });
    }

    console.log('🔢 Formül isteği:', prompt);

    const lowerPrompt = prompt.toLowerCase();
    let formula = "";
    let explanation = "";

    // Türkçe formül mantığı
    if (lowerPrompt.includes('topla') || lowerPrompt.includes('sum') || lowerPrompt.includes('toplam')) {
      formula = "=SUM(A1:A10)";
      explanation = "Belirtilen aralıktaki sayıları toplar";
    } 
    else if (lowerPrompt.includes('ortalama') || lowerPrompt.includes('average')) {
      formula = "=AVERAGE(A1:A10)";
      explanation = "Belirtilen aralıktaki sayıların ortalamasını alır";
    }
    else if (lowerPrompt.includes('say') || lowerPrompt.includes('count') || lowerPrompt.includes('adet')) {
      formula = "=COUNT(A1:A10)";
      explanation = "Belirtilen aralıktaki sayı değerlerinin adedini sayar";
    }
    else if (lowerPrompt.includes('max') || lowerPrompt.includes('en büyük') || lowerPrompt.includes('büyük')) {
      formula = "=MAX(A1:A10)";
      explanation = "Belirtilen aralıktaki en büyük sayıyı bulur";
    }
    else if (lowerPrompt.includes('min') || lowerPrompt.includes('en küçük') || lowerPrompt.includes('küçük')) {
      formula = "=MIN(A1:A10)";
      explanation = "Belirtilen aralıktaki en küçük sayıyı bulur";
    }
    else if (lowerPrompt.includes('bugün') || lowerPrompt.includes('today') || lowerPrompt.includes('tarih')) {
      formula = "=TODAY()";
      explanation = "Bugünün tarihini getirir";
    }
    else if (lowerPrompt.includes('şimdi') || lowerPrompt.includes('now')) {
      formula = "=NOW()";
      explanation = "Şu anki tarih ve saati getirir";
    }
    else if (lowerPrompt.includes('msr') || lowerPrompt.includes('icra') || lowerPrompt.includes('dosya')) {
      formula = "=COUNTIF(A:A,\"MSR*\")";
      explanation = "MSR ile başlayan icra dosya numaralarını sayar";
    }
    else if (lowerPrompt.includes('eğer') || lowerPrompt.includes('if') || lowerPrompt.includes('koşul')) {
      formula = "=IF(A1>0,\"Pozitif\",\"Negatif\")";
      explanation = "Koşula göre farklı değerler döndürür";
    }
    else {
      // Varsayılan
      formula = "=SUM(A1:A10)";
      explanation = "Genel amaçlı toplama formülü (aralığı ihtiyacınıza göre değiştirin)";
    }

    const response = {
      success: true,
      result: formula,
      explanation: explanation,
      prompt: prompt,
      timestamp: new Date().toISOString()
    };

    return res.status(200).json(response);

  } catch (error) {
    console.error('Formula API Error:', error);
    return res.status(500).json({ 
      error: 'Formül üretilemedi', 
      details: error.message 
    });
  }
}
