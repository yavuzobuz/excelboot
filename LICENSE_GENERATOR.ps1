<#
.SYNOPSIS
    ExcelBot AI Professional - License Generator
    
.DESCRIPTION
    Generates unique license keys for ExcelBot AI commercial customers.
    
.NOTES
    Version: 1.0.0
    Author: ExcelBot AI Solutions
#>

Param(
    [Parameter(Mandatory=$true)]
    [string]$CustomerName,
    
    [Parameter(Mandatory=$true)]
    [string]$CustomerEmail,
    
    [int]$ValidDays = 365,
    
    [switch]$Demo
)

# License Configuration
$LicensePrefix = "EXLBT"
$LicenseVersion = "2024"

function Generate-LicenseKey {
    param(
        [string]$Name,
        [string]$Email,
        [int]$Days,
        [bool]$IsDemo = $false
    )
    
    # Create unique identifier from customer data
    $nameHash = ($Name + $Email + (Get-Date).Ticks).GetHashCode().ToString().Replace("-", "")
    $customerCode = $nameHash.Substring(0, 8).ToUpper()
    
    # Generate expiry date
    $expiryDate = (Get-Date).AddDays($Days)
    $expiryCode = $expiryDate.ToString("yyMMdd")
    
    # Create license segments
    if ($IsDemo) {
        $licenseType = "DEMO"
        $segment1 = "$LicensePrefix-DEMO"
    } else {
        $licenseType = "FULL"
        $segment1 = "$LicensePrefix-$LicenseVersion"
    }
    
    $segment2 = $customerCode
    $segment3 = $expiryCode
    
    # Generate validation checksum
    $checksumData = $segment1 + $segment2 + $segment3
    $checksum = [System.Security.Cryptography.MD5]::Create().ComputeHash([System.Text.Encoding]::UTF8.GetBytes($checksumData))
    $checksumHex = [System.BitConverter]::ToString($checksum).Replace("-", "").Substring(0, 4).ToUpper()
    
    # Final license key
    $licenseKey = "$segment1-$segment2-$segment3-$checksumHex"
    
    return @{
        LicenseKey = $licenseKey
        CustomerName = $Name
        CustomerEmail = $Email
        LicenseType = $licenseType
        ExpiryDate = $expiryDate
        ValidDays = $Days
        Generated = Get-Date
    }
}

function Save-LicenseRecord {
    param($LicenseInfo)
    
    $licenseFile = "./licenses.json"
    
    # Load existing licenses
    if (Test-Path $licenseFile) {
        $existingLicenses = Get-Content $licenseFile | ConvertFrom-Json
    } else {
        $existingLicenses = @()
    }
    
    # Add new license
    $updatedLicenses = $existingLicenses + $LicenseInfo
    
    # Save to file
    $updatedLicenses | ConvertTo-Json -Depth 3 | Set-Content $licenseFile
    
    Write-Host "License record saved to: $licenseFile" -ForegroundColor Green
}

function Generate-CustomerPackage {
    param($LicenseInfo)
    
    $customerFolder = "./customer-packages/$($LicenseInfo.CustomerName -replace '[^a-zA-Z0-9]', '_')"
    
    if (!(Test-Path $customerFolder)) {
        New-Item -Path $customerFolder -ItemType Directory -Force | Out-Null
    }
    
    # Create customer-specific installer
    $customerInstaller = @"
@echo off
chcp 65001 > nul
title ExcelBot AI Professional - Customer Installation
color 0B

echo.
echo ===============================================
echo    ExcelBot AI Professional Installation
echo    Customer: $($LicenseInfo.CustomerName)
echo    License: $($LicenseInfo.LicenseKey)
echo ===============================================
echo.
echo Bu kurulum sizin için özel olarak hazırlanmıştır.
echo License key otomatik olarak tanımlanacaktır.
echo.
pause
echo.
echo Kurulum başlıyor...
powershell.exe -ExecutionPolicy Bypass -File "COMMERCIAL_INSTALLER.ps1" -LicenseKey "$($LicenseInfo.LicenseKey)"
echo.
echo ===============================================
echo Kurulum tamamlandı! 
echo Excel'i yeniden başlatın.
echo Home sekmesinde "ExcelBot AI Pro" grubunu göreceksiniz.
echo ===============================================
echo.
echo License bilgileri:
echo - Lisans: $($LicenseInfo.LicenseKey)
echo - Geçerlilik: $($LicenseInfo.ExpiryDate.ToString("dd/MM/yyyy"))
echo - Müşteri: $($LicenseInfo.CustomerName)
echo.
echo Destek: https://excelboot.vercel.app/support
echo.
pause
"@
    
    $customerInstaller | Out-File -FilePath "$customerFolder/INSTALL_EXCELBOT.bat" -Encoding utf8
    
    # Copy necessary files
    Copy-Item -Path "./COMMERCIAL_INSTALLER.ps1" -Destination $customerFolder
    
    # Create customer README
    $customerReadme = @"
# ExcelBot AI Professional - Customer Package

## Customer Information

- **Customer:** $($LicenseInfo.CustomerName)
- **Email:** $($LicenseInfo.CustomerEmail)
- **License Key:** $($LicenseInfo.LicenseKey)
- **License Type:** $($LicenseInfo.LicenseType)
- **Expiry Date:** $($LicenseInfo.ExpiryDate.ToString("dd/MM/yyyy"))
- **Valid for:** $($LicenseInfo.ValidDays) days

## Installation Instructions

1. Right-click on **INSTALL_EXCELBOT.bat**
2. Select **"Run as administrator"
3. Follow the installation prompts
4. Restart Excel after installation
5. Look for **"ExcelBot AI Pro"** in the Home tab

## Support

For technical support:
- Website: https://excelboot.vercel.app/support
- Email: support@excelbot.ai

## License Information

This is a commercial license for ExcelBot AI Professional.
The license is valid until $($LicenseInfo.ExpiryDate.ToString("dd/MM/yyyy")).

Generated on: $($LicenseInfo.Generated.ToString("dd/MM/yyyy HH:mm"))
"@
    
    $customerReadme | Out-File -FilePath "$customerFolder/README.md" -Encoding utf8
    
    # Create ZIP package
    $zipFile = "./customer-packages/$($LicenseInfo.CustomerName -replace '[^a-zA-Z0-9]', '_')_ExcelBot_AI.zip"
    
    if (Test-Path $zipFile) {
        Remove-Item $zipFile -Force
    }
    
    Compress-Archive -Path "$customerFolder/*" -DestinationPath $zipFile -Force
    
    Write-Host "Customer package created: $zipFile" -ForegroundColor Green
    
    return $zipFile
}

# Main execution
try {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  ExcelBot AI - License Generator      " -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    
    # Generate license
    $licenseInfo = Generate-LicenseKey -Name $CustomerName -Email $CustomerEmail -Days $ValidDays -IsDemo $Demo
    
    Write-Host "License Generated Successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Customer: $($licenseInfo.CustomerName)" -ForegroundColor White
    Write-Host "Email: $($licenseInfo.CustomerEmail)" -ForegroundColor White
    Write-Host "License Key: $($licenseInfo.LicenseKey)" -ForegroundColor Yellow
    Write-Host "Type: $($licenseInfo.LicenseType)" -ForegroundColor White
    Write-Host "Expires: $($licenseInfo.ExpiryDate.ToString('dd/MM/yyyy'))" -ForegroundColor White
    Write-Host "Valid for: $($licenseInfo.ValidDays) days" -ForegroundColor White
    Write-Host ""
    
    # Save license record
    Save-LicenseRecord $licenseInfo
    
    # Generate customer package
    $packageFile = Generate-CustomerPackage $licenseInfo
    
    Write-Host "Customer Package: $packageFile" -ForegroundColor Green
    Write-Host ""
    Write-Host "Ready to send to customer!" -ForegroundColor Green
    
}
catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
