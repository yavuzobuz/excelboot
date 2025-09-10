# Excel Add-in Başlatma Script'i
# Bu script Excel eklentisini başlatmak için gerekli tüm adımları yapar

Write-Host "🚀 Excel Add-in Başlatılıyor..." -ForegroundColor Green

# 1. Port kontrolü
Write-Host "📡 Port 5175 kontrol ediliyor..." -ForegroundColor Yellow
$portTest = Test-NetConnection -ComputerName localhost -Port 5175 -InformationLevel Quiet
if ($portTest) {
    Write-Host "⚠️ Port 5175 zaten kullanımda. Mevcut process sonlandırılıyor..." -ForegroundColor Yellow
    Get-Process -Name "*node*" -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -like "*node*" } | Stop-Process -Force
    Start-Sleep -Seconds 2
}

# 2. SSL Sertifikaları kontrol et
Write-Host "🔒 SSL Sertifikaları kontrol ediliyor..." -ForegroundColor Yellow
if (Test-Path "./certs/localhost-key.pem" -and Test-Path "./certs/localhost.pem") {
    Write-Host "✅ SSL Sertifikaları mevcut" -ForegroundColor Green
} else {
    Write-Host "❌ SSL Sertifikaları bulunamadı. Oluşturuluyor..." -ForegroundColor Red
    if (Get-Command mkcert -ErrorAction SilentlyContinue) {
        New-Item -ItemType Directory -Force -Path "./certs"
        & mkcert -install
        & mkcert -key-file "./certs/localhost-key.pem" -cert-file "./certs/localhost.pem" localhost 127.0.0.1
        Write-Host "✅ SSL Sertifikaları oluşturuldu" -ForegroundColor Green
    } else {
        Write-Host "⚠️ mkcert bulunamadı. Vite built-in HTTPS kullanılacak." -ForegroundColor Yellow
    }
}

# 3. Excel süreçleri kontrol et
Write-Host "📊 Excel süreçleri kontrol ediliyor..." -ForegroundColor Yellow
$excelProcess = Get-Process -Name "*excel*" -ErrorAction SilentlyContinue
if ($excelProcess) {
    Write-Host "✅ Excel çalışıyor (PID: $($excelProcess.Id))" -ForegroundColor Green
} else {
    Write-Host "⚠️ Excel çalışmıyor. Manuel olarak başlatın." -ForegroundColor Yellow
}

# 4. Node modülleri kontrol et
Write-Host "📦 Dependencies kontrol ediliyor..." -ForegroundColor Yellow
if (Test-Path "./node_modules") {
    Write-Host "✅ Node modules mevcut" -ForegroundColor Green
} else {
    Write-Host "❌ Node modules bulunamadı. npm install çalıştırılıyor..." -ForegroundColor Red
    npm install
}

# 5. Vite sunucuyu başlat
Write-Host "🌐 Vite sunucu başlatılıyor (HTTPS - Port 5175)..." -ForegroundColor Green
Write-Host "📍 Excel Add-in URL: https://localhost:5175/taskpane.html" -ForegroundColor Cyan
Write-Host "📍 Web URL: https://localhost:5175/" -ForegroundColor Cyan

# Sunucuyu başlat
npm run dev:https
