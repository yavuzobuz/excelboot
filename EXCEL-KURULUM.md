# 📋 Excel Add-in Manuel Kurulum

## 🎯 Adım Adım Kurulum

### 1. ✅ Sunucu Durumu Kontrolü
```
✅ Sunucu çalışıyor: https://localhost:5175/
✅ Taskpane URL: https://localhost:5175/taskpane.html
```

### 2. 📊 Excel'de Add-in Yükleme

**Excel'i açın ve şu adımları takip edin:**

1. **Ekle (Insert)** sekmesine tıklayın
2. **Eklenti Al (Get Add-ins)** butonuna tıklayın
3. **Manifest Yükle (Upload My Add-in)** seçeneğini seçin
4. **Dosya Seç** butonuna tıklayın
5. Bu dosyayı seçin: `manifest.xml` 
   - Konum: `C:\Users\yavuz\Desktop\excelpilotson\assitexcel\manifest.xml`
6. **Yükle (Upload)** butonuna tıklayın

### 3. 🎉 Başarı Kontrolü

Kurulum başarılı olursa:
- Excel'in **Ana (Home)** sekmesinde **"AI Yardımcı"** grubu görünür
- Bu grupta **"ExcelBot AI"** butonu olur
- Butona tıklayınca eklenti panel'i açılır

### 4. 🐞 Sorun Giderme

**Eklenti görünmüyor ise:**

1. **Excel'i kapatıp yeniden açın**
2. **Sunucu çalışıyor mu kontrol edin:** https://localhost:5175/taskpane.html
3. **SSL sertifika hatası varsa:**
   - Browser'da https://localhost:5175/taskpane.html adresine gidin
   - "Güvenli değil" uyarısını "Devam et" ile geçin
4. **Manifest dosyası tekrar yükleyin**

### 5. ⚡ Hızlı Test

Eklenti yüklendikten sonra:
1. Excel'de **AI Yardımcı > ExcelBot AI** butonuna tıklayın
2. Eklenti panel'inde **🧪 Test Formül** butonuna tıklayın
3. Excel'de bir hücre seçin
4. Test formülünün yazıldığını kontrol edin

---

## 🆘 Yardım Gerekirse

**Tam dosya yolu:**
```
C:\Users\yavuz\Desktop\excelpilotson\assitexcel\manifest.xml
```

**Sunucu URL'leri:**
- Web: https://localhost:5175/
- Excel: https://localhost:5175/taskpane.html

**Console Debug:** F12 tuşuna basın ve console sekmesinde hataları kontrol edin.
