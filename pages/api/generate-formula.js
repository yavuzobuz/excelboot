// Next.js API Route: /api/generate-formula
// VBA'dan formül isteklerini karşılar

export default function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { prompt } = req.body;
    
    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ error: 'Prompt gerekli' });
    }

    console.log('🔢 Formül isteği:', prompt);

    // Türkçe ve İngilizce anahtar kelimeler
    const lowerPrompt = prompt.toLowerCase();
    let formula = "";
    let explanation = "";

    // Matematiksel işlemler
    if (lowerPrompt.includes('topla') || lowerPrompt.includes('sum') || lowerPrompt.includes('toplam')) {
      formula = "=SUM(A1:A10)";
      explanation = "Belirtilen aralıktaki sayıları toplar";
    } 
    else if (lowerPrompt.includes('ortalama') || lowerPrompt.includes('average') || lowerPrompt.includes('ort')) {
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
    
    // Tarih işlemleri
    else if (lowerPrompt.includes('bugün') || lowerPrompt.includes('today') || lowerPrompt.includes('tarih')) {
      formula = "=TODAY()";
      explanation = "Bugünün tarihini getirir";
    }
    else if (lowerPrompt.includes('şimdi') || lowerPrompt.includes('now') || lowerPrompt.includes('saat')) {
      formula = "=NOW()";
      explanation = "Şu anki tarih ve saati getirir";
    }
    
    // Metin işlemleri
    else if (lowerPrompt.includes('birleştir') || lowerPrompt.includes('concat') || lowerPrompt.includes('birleş')) {
      formula = "=CONCATENATE(A1,\" \",B1)";
      explanation = "Farklı hücrelerdeki metinleri birleştirir";
    }
    else if (lowerPrompt.includes('uzunluk') || lowerPrompt.includes('length') || lowerPrompt.includes('len')) {
      formula = "=LEN(A1)";
      explanation = "Hücredeki metnin karakter sayısını verir";
    }
    
    // Koşullu işlemler
    else if (lowerPrompt.includes('eğer') || lowerPrompt.includes('if') || lowerPrompt.includes('koşul')) {
      formula = "=IF(A1>10,\"Büyük\",\"Küçük\")";
      explanation = "Koşula göre farklı değerler döndürür";
    }
    else if (lowerPrompt.includes('countif') || lowerPrompt.includes('koşullu say')) {
      formula = "=COUNTIF(A1:A10,\">5\")";
      explanation = "Belirli koşulu sağlayan hücre sayısını verir";
    }
    
    // İcra dosya numaralarına özel
    else if (lowerPrompt.includes('msr') || lowerPrompt.includes('ths') || lowerPrompt.includes('icra')) {
      formula = "=COUNTIF(A:A,\"MSR*\")";
      explanation = "MSR ile başlayan icra dosya numaralarını sayar";
    }
    
    // Varsayılan
    else {
      formula = "=SUM(A1:A10)";
      explanation = "Genel amaçlı toplama formülü (A1:A10 aralığını ihtiyacınıza göre değiştirin)";
    }

    const response = {
      success: true,
      result: formula,
      explanation: explanation,
      prompt: prompt,
      suggestions: [
        "Formüldeki A1:A10 aralığını verilerinize göre değiştirin",
        "Koşullu formüller için kriterleri ihtiyacınıza göre düzenleyin",
        "Tarih formülleri için FORMAT(TODAY(),\"DD/MM/YYYY\") kullanabilirsiniz"
      ],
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
