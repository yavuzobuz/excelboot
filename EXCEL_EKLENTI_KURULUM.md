# Excel Eklentisi Kurulum ve Sorun Giderme Rehberi

## 1. Kurulum Adımları

### Adım 1: Sunucuyu Başlatın
```bash
npm run dev
```
Sunucu https://localhost:5176/ adresinde çalışmalı.

### Adım 2: Excel'i Açın
- Excel uygulamasını açın
- Yeni bir çalışma kitabı oluşturun

### Adım 3: Geliştirici Sekmesini Aktif Edin
Excel'de Dosya > Seçenekler > Şeridi Özelleştir > Geliştirici sekmesini işaretleyin

### Adım 4: Manifest Yükleyin
1. Geliştirici sekmesi > Add-ins > My Add-ins
2. "Upload My Add-in" seçeneğini tıklayın
3. Bu dosyayı seçin: `C:\Users\yavuz\Desktop\excelpilotson\assitexcel\manifest.xml`
4. "Upload" butonuna tıklayın

### Adım 5: Eklentiyi Kullanın
- Ana sekmede "AI Yardımcı" grubu görünmelidir
- "ExcelBot AI" butonuna tıklayarak eklentiyi açın

## 2. Yaygın Sorunlar ve Çözümler

### Sorun 1: "Manifest dosyası yüklenemiyor"
**Çözüm:**
- Manifest.xml dosyasının doğru yolda olduğunu kontrol edin
- Dosyanın UTF-8 kodlamasında olduğunu kontrol edin
- XML söz diziminin doğru olduğunu kontrol edin

### Sorun 2: "HTTPS sertifika hatası"
**Çözüm:**
1. Tarayıcınızda https://localhost:5176/ adresine gidin
2. Sertifika uyarısını kabul edin ("Advanced" > "Proceed to localhost")
3. Excel'i yeniden başlatın
4. Eklentiyi tekrar yükleyin

### Sorun 3: "Eklenti yüklendi ama buton görünmüyor"
**Çözüm:**
- Excel'i tamamen kapatıp yeniden açın
- Ribbon'ı sağ tıklayıp "Customize the Ribbon" seçin
- "Main Tabs" altında "Home" sekmesinin açık olduğunu kontrol edin

### Sorun 4: "Port 5176 yerine farklı port kullanılıyor"
**Çözüm:**
1. Dev sunucusunu durdurun (Ctrl+C)
2. 5175 portunu kullanan işlemi kapatın:
   ```bash
   netstat -ano | findstr :5175
   taskkill /f /pid [PID_NUMARASI]
   ```
3. Sunucuyu yeniden başlatın

### Sorun 5: "Office.js yüklenmiyor"
**Çözüm:**
- İnternet bağlantınızı kontrol edin
- Excel'in güncel versiyonda olduğunu kontrol edin (Office 365/2019+)
- https://appsforoffice.microsoft.com/lib/1/hosted/office.js adresine erişilebildiğini kontrol edin

## 3. Manuel Test

### URL Test:
1. Tarayıcıda şu adresleri test edin:
   - https://localhost:5176/
   - https://localhost:5176/?excel=true
   - https://localhost:5176/icon-16.png
   - https://localhost:5176/icon-64.png

### Excel İçinde Test:
1. Eklenti açıldığında sağ üst köşede Excel mode göstergesi görünmelidir
2. "Excel'den Veri Al" butonu aktif olmalıdır
3. Console'da (F12) Excel API bağlantı mesajları görünmelidir

## 4. Debug Mode

Geliştirici modunda debug için:
1. Excel'de F12 tuşuna basın (Developer Tools)
2. Console sekmesinde hataları kontrol edin
3. Network sekmesinde Office.js yüklenip yüklenmediğini kontrol edin

## 5. Alternatif Test Yöntemi

Eğer manifest yükleme işlemi çalışmıyorsa:
1. Tarayıcıda https://localhost:5176/?excel=true adresini açın
2. Bu size Excel benzeri deneyim verecektir
3. Excel API fonksiyonları çalışmayacak ama arayüz test edilebilir

## 6. Üretim Ortamı İçin

Üretim ortamında:
1. HTTPS sertifikası gereklidir
2. Manifest dosyasındaki tüm URL'ler gerçek domain ile değiştirilmelidir
3. Office Store'a yükleme için ek gereksinimler vardır

## Destek

Sorun yaşıyorsanız:
1. Browser console loglarını kontrol edin
2. Excel'in Developer Tools'unda Network sekmesini kontrol edin
3. Manifest dosyasının XML validation'ından geçtiğini kontrol edin
