# Excel Eklenti Test Scripti
# Bu script Excel eklentisinin çalışıp çalışmadığını test eder

Write-Host "=== Excel Eklenti Test Scripti ===" -ForegroundColor Green
Write-Host ""

# 1. Port kontrolü
Write-Host "1. Port 5176 kontrol ediliyor..." -ForegroundColor Yellow
$portCheck = netstat -an | Select-String ":5176"
if ($portCheck) {
    Write-Host "✅ Port 5176 aktif" -ForegroundColor Green
    Write-Host $portCheck
} else {
    Write-Host "❌ Port 5176 aktif değil. 'npm run dev' komutu çalışıyor mu?" -ForegroundColor Red
}

Write-Host ""

# 2. Dosya varlığı kontrolü
Write-Host "2. Gerekli dosyalar kontrol ediliyor..." -ForegroundColor Yellow

$files = @(
    "manifest.xml",
    "public\icon-16.png",
    "public\icon-64.png",
    "src\services\excelAddin.ts",
    "src\hooks\useExcelMode.js",
    "styles\excel-addin.css"
)

foreach ($file in $files) {
    if (Test-Path $file) {
        Write-Host "✅ $file mevcut" -ForegroundColor Green
    } else {
        Write-Host "❌ $file bulunamadı" -ForegroundColor Red
    }
}

Write-Host ""

# 3. Manifest doğrulama
Write-Host "3. Manifest dosyası kontrol ediliyor..." -ForegroundColor Yellow
if (Test-Path "manifest.xml") {
    $manifest = Get-Content "manifest.xml" -Raw
    if ($manifest -match "localhost:5176") {
        Write-Host "✅ Manifest port 5176 kullanıyor" -ForegroundColor Green
    } else {
        Write-Host "❌ Manifest yanlış port kullanıyor" -ForegroundColor Red
    }
    
    if ($manifest -match "ExcelBot AI") {
        Write-Host "✅ Manifest doğru uygulama adını içeriyor" -ForegroundColor Green
    } else {
        Write-Host "❌ Manifest uygulama adı yanlış" -ForegroundColor Red
    }
} else {
    Write-Host "❌ Manifest dosyası bulunamadı" -ForegroundColor Red
}

Write-Host ""

# 4. URL testi (kısmi)
Write-Host "4. Manifest yolu yazdırılıyor..." -ForegroundColor Yellow
$manifestPath = (Get-Location).Path + "\manifest.xml"
Write-Host "Manifest dosyası yolu: $manifestPath" -ForegroundColor Cyan

Write-Host ""

# Sonuç ve talimatlar
Write-Host "=== Test Tamamlandı ===" -ForegroundColor Green
Write-Host ""
Write-Host "Excel'de eklentiyi test etmek için:" -ForegroundColor Yellow
Write-Host "1. Excel'i açın" -ForegroundColor White
Write-Host "2. Geliştirici > Add-ins > My Add-ins > Upload My Add-in" -ForegroundColor White
Write-Host "3. Yukarıdaki manifest yolunu seçin" -ForegroundColor White
Write-Host "4. Ana sekmede 'AI Yardımcı' butonuna bakın" -ForegroundColor White
Write-Host ""
Write-Host "Sorun yaşıyorsanız EXCEL_EKLENTI_KURULUM.md dosyasını okuyun" -ForegroundColor Cyan
