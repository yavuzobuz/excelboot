# Excel Mode Hızlı Komutları

## 1. Temel Komutlar

### Excel Mode Test (Tarayıcı)
```powershell
# Tarayıcıda Excel mode açar
Start-Process "https://localhost:5176/?excel=true"
```

### Excel App Route
```powershell
# Excel app route açar
Start-Process "https://localhost:5176/excel-app"
```

### Sunucu Kontrolü
```powershell
# Port 5176'nın çalışıp çalışmadığını kontrol eder
netstat -an | findstr :5176
```

## 2. Otomatik Scriptler

### Excel Mode Başlat (Otomatik)
```powershell
# Excel mode script'ini çalıştır
powershell -ExecutionPolicy Bypass -File "start-excel-mode.ps1"
```

### Excel Eklenti Test
```powershell
# Excel eklenti test scripti
powershell -ExecutionPolicy Bypass -File "test-excel-addon.ps1"
```

## 3. Debug Komutları

### Dev Server Yeniden Başlat
```powershell
# Tüm node süreçlerini durdur
taskkill /F /IM node.exe

# Dev server'ı başlat
npm run dev
```

### SSL Sertifika Kurulum
```powershell
# Office add-in sertifikalarını kur
npx office-addin-dev-certs install --machine
```

## 4. URL'ler

- **Excel Mode (Tarayıcı)**: https://localhost:5176/?excel=true
- **Excel App Route**: https://localhost:5176/excel-app
- **Normal Web Mode**: https://localhost:5176/
- **Icons Test**: 
  - https://localhost:5176/icon-16.png
  - https://localhost:5176/icon-64.png

## 5. Excel'de Gerçek Eklenti Test

1. Excel'i açın
2. **Geliştirici** sekmesi > **Add-ins** > **My Add-ins**
3. **Upload My Add-in** tıklayın
4. Bu dosyayı seçin: `C:\Users\yavuz\Desktop\excelpilotson\assitexcel\manifest.xml`
5. Ana sekmede **"AI Yardımcı"** butonuna bakın

## 6. Sorun Giderme

### HTTPS Sertifika Hatası
```powershell
# Tarayıcıda sertifikayı kabul et
Start-Process "https://localhost:5176/"
# Advanced > Proceed to localhost seçin
```

### Port Değişimi Sorunu
```powershell
# 5175 portundaki süreçleri kapat
$process = Get-NetTCPConnection -LocalPort 5175 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($process) { Stop-Process -Id $process -Force }
```

## 7. Hızlı Test Dizisi

```powershell
# 1. Port kontrol
netstat -an | findstr :5176

# 2. Excel mode aç
Start-Process "https://localhost:5176/?excel=true"

# 3. Manifest test
powershell -ExecutionPolicy Bypass -File "test-excel-addon.ps1"
```
