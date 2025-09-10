# Excel Eklenti Sorun Giderme Scripti
Write-Host "=== Excel Eklenti Sorun Giderme ===" -ForegroundColor Green
Write-Host ""

# 1. Sunucu Durumu
Write-Host "1. Sunucu Durumu Kontrol Ediliyor..." -ForegroundColor Yellow
$serverCheck = netstat -an | Select-String ":5175.*LISTEN"
if ($serverCheck) {
    Write-Host "✅ Sunucu ÇALIŞIYOR (Port 5175)" -ForegroundColor Green
    Write-Host "   URL: https://localhost:5175/" -ForegroundColor Cyan
} else {
    Write-Host "❌ Sunucu ÇALIŞMIYOR!" -ForegroundColor Red
    Write-Host "   'npm run dev' komutunu çalıştırın" -ForegroundColor Yellow
    Write-Host ""
}

# 2. HTTPS Sertifika Kontrolü
Write-Host "2. HTTPS Sertifika Kontrolü..." -ForegroundColor Yellow
$certPath = "$env:USERPROFILE\.office-addin-dev-certs\localhost.crt"
if (Test-Path $certPath) {
    Write-Host "✅ SSL Sertifikası MEVCUT" -ForegroundColor Green
    $cert = Get-Item $certPath
    Write-Host "   Oluşturulma: $($cert.CreationTime)" -ForegroundColor Cyan
} else {
    Write-Host "❌ SSL Sertifikası BULUNAMADI!" -ForegroundColor Red
    Write-Host "   Çözüm: npx office-addin-dev-certs install --machine" -ForegroundColor Yellow
}

# 3. Manifest Dosyası Kontrolü
Write-Host "3. Manifest Dosyası Kontrolü..." -ForegroundColor Yellow
$manifestPath = "C:\Users\yavuz\Desktop\excelpilotson\assitexcel\manifest.xml"
if (Test-Path $manifestPath) {
    Write-Host "✅ Manifest MEVCUT" -ForegroundColor Green
    Write-Host "   Yol: $manifestPath" -ForegroundColor Cyan
    
    # Manifest içeriğini kontrol et
    $manifest = Get-Content $manifestPath -Raw
    if ($manifest -match "localhost:5175") {
        Write-Host "✅ Port 5175 DOĞRU" -ForegroundColor Green
    } else {
        Write-Host "❌ Port YANLIŞ! (5175 olmalı)" -ForegroundColor Red
    }
} else {
    Write-Host "❌ Manifest BULUNAMADI!" -ForegroundColor Red
}

# 4. Excel Sürüm Kontrolü
Write-Host "4. Excel Kontrolü..." -ForegroundColor Yellow
try {
    $excel = New-Object -ComObject Excel.Application
    $version = $excel.Version
    $excel.Quit()
    
    Write-Host "✅ Excel BULUNDU (Sürüm: $version)" -ForegroundColor Green
    
    if ([double]$version -ge 16.0) {
        Write-Host "✅ Excel Sürümü UYUMLU (Office 365/2019+)" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Excel Sürümü ESKİ (Office 365/2019+ gerekli)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Excel BULUNAMADI!" -ForegroundColor Red
}

# 5. URL Test
Write-Host "5. URL Erişilebilirlik Testi..." -ForegroundColor Yellow
Write-Host "   Test edilecek URL'ler:" -ForegroundColor Cyan
$urls = @(
    "https://localhost:5175/",
    "https://localhost:5175/?excel=true",
    "https://localhost:5175/icon-16.png"
)

foreach ($url in $urls) {
    try {
        $response = Invoke-WebRequest -Uri $url -Method Head -SkipCertificateCheck -TimeoutSec 5 -ErrorAction Stop 2>$null
        Write-Host "   ✅ $url - OK ($($response.StatusCode))" -ForegroundColor Green
    } catch {
        Write-Host "   ❌ $url - HATALI" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "=== ÇÖZÜM ÖNERİLERİ ===" -ForegroundColor Yellow
Write-Host ""

Write-Host "📋 Excel'de Eklenti Yükleme Adımları:" -ForegroundColor Cyan
Write-Host "1. Excel'i açın" -ForegroundColor White
Write-Host "2. Geliştirici sekmesi yoksa: Dosya > Seçenekler > Şeridi Özelleştir > Geliştirici ✓" -ForegroundColor White
Write-Host "3. Geliştirici > Add-ins > My Add-ins" -ForegroundColor White
Write-Host "4. 'Upload My Add-in' tıklayın" -ForegroundColor White
Write-Host "5. Bu dosyayı seçin: $manifestPath" -ForegroundColor White
Write-Host "6. Ana sekmede 'AI Yardımcı' grubu altında 'ExcelBot AI' butonunu arayın" -ForegroundColor White

Write-Host ""
Write-Host "🔧 Yaygın Sorunlar ve Çözümleri:" -ForegroundColor Cyan
Write-Host ""
Write-Host "❌ 'Eklenti yüklenemiyor' hatası:" -ForegroundColor Red
Write-Host "   → Tarayıcıda https://localhost:5175/ açın" -ForegroundColor Yellow
Write-Host "   → 'Advanced' > 'Proceed to localhost' tıklayın" -ForegroundColor Yellow
Write-Host "   → Excel'i kapatıp yeniden açın" -ForegroundColor Yellow
Write-Host ""
Write-Host "❌ Buton görünmüyor:" -ForegroundColor Red
Write-Host "   → Excel'i tamamen kapatın (Görev Yöneticisi'nden de kontrol edin)" -ForegroundColor Yellow
Write-Host "   → Excel'i yeniden açın" -ForegroundColor Yellow
Write-Host "   → Ana sekmedeki 'AI Yardımcı' grubunu arayın" -ForegroundColor Yellow
Write-Host ""
Write-Host "❌ Sertifika hatası:" -ForegroundColor Red
Write-Host "   → PowerShell'i YÖNETİCİ olarak açın" -ForegroundColor Yellow
Write-Host "   → 'npx office-addin-dev-certs install --machine' çalıştırın" -ForegroundColor Yellow

Write-Host ""
Write-Host "🚀 Hızlı Test:" -ForegroundColor Green
$choice = Read-Host "Tarayıcıda Excel mode'u test etmek istiyor musunuz? (y/n)"
if ($choice -eq "y" -or $choice -eq "Y") {
    Write-Host "Excel mode açılıyor..." -ForegroundColor Green
    Start-Process "https://localhost:5175/?excel=true"
}

pause
