#Requires -RunAsAdministrator
<#
.SYNOPSIS
    ExcelBot AI Professional - Commercial Installer for Office 2024 LTSC
    
.DESCRIPTION
    Professional installer for ExcelBot AI add-in that works with Office 2024 LTSC.
    Automatically detects Office version and installs the add-in properly.
    
.NOTES
    Version: 2.1.0
    Author: ExcelBot AI Solutions
    Requires: Office 2024 LTSC, Administrator privileges
#>

Param(
    [switch]$Uninstall,
    [switch]$Debug,
    [string]$LicenseKey
)

# Global Settings
$Global:AppName = "ExcelBot AI Professional"
$Global:ManifestUrl = "https://excelboot.vercel.app/manifest-commercial.xml"
$Global:AppId = "EXCELBOT-AI-COMMERCIAL-2024-LTSC-{12345678-1234-5678-9012-123456789012}"
$Global:Version = "2.1.0.0"

# Logging Function
function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logMessage = "[$timestamp] [$Level] $Message"
    Write-Host $logMessage
    if ($Debug) {
        $logPath = "$env:TEMP\ExcelBot_Install.log"
        Add-Content -Path $logPath -Value $logMessage
    }
}

# Office Detection
function Get-OfficeVersion {
    Write-Log "Detecting Office installation..."
    
    $officeKeys = @(
        "HKLM:\SOFTWARE\Microsoft\Office\16.0\Common\InstallRoot",
        "HKLM:\SOFTWARE\Microsoft\Office\15.0\Common\InstallRoot",
        "HKLM:\SOFTWARE\WOW6432Node\Microsoft\Office\16.0\Common\InstallRoot"
    )
    
    foreach ($key in $officeKeys) {
        if (Test-Path $key) {
            $installPath = Get-ItemProperty -Path $key -Name "Path" -ErrorAction SilentlyContinue
            if ($installPath -and (Test-Path "$($installPath.Path)EXCEL.EXE")) {
                $version = (Get-ItemProperty -Path $key -Name "Version" -ErrorAction SilentlyContinue).Version
                Write-Log "Found Office at: $($installPath.Path) - Version: $version"
                return @{
                    Path = $installPath.Path
                    Version = $version
                    IsOffice2024 = $version -like "16.0.*"
                }
            }
        }
    }
    
    Write-Log "Office installation not found!" "ERROR"
    return $null
}

# Registry Installation
function Install-AddInRegistry {
    param([string]$ManifestPath)
    
    Write-Log "Installing add-in to registry..."
    
    $registryPaths = @(
        "HKCU:\SOFTWARE\Microsoft\Office\16.0\WEF\TrustedCatalogs\{$((New-Guid).Guid)}",
        "HKCU:\SOFTWARE\Microsoft\Office\16.0\Excel\WebExtensions\{$((New-Guid).Guid)}"
    )
    
    foreach ($regPath in $registryPaths) {
        try {
            if (!(Test-Path $regPath)) {
                New-Item -Path $regPath -Force | Out-Null
            }
            
            Set-ItemProperty -Path $regPath -Name "Id" -Value $Global:AppId -Type String
            Set-ItemProperty -Path $regPath -Name "Url" -Value $ManifestPath -Type String
            Set-ItemProperty -Path $regPath -Name "Store" -Value "EXCatalog" -Type String
            
            Write-Log "Registry entry created: $regPath"
        }
        catch {
            Write-Log "Registry installation failed: $($_.Exception.Message)" "ERROR"
            return $false
        }
    }
    
    return $true
}

# File Installation
function Install-AddInFiles {
    $addInPath = "$env:LOCALAPPDATA\Microsoft\Office\AddIns\ExcelBotAI"
    
    Write-Log "Creating add-in directory: $addInPath"
    
    if (!(Test-Path $addInPath)) {
        New-Item -Path $addInPath -ItemType Directory -Force | Out-Null
    }
    
    # Download and save manifest
    $manifestPath = Join-Path $addInPath "manifest.xml"
    try {
        Write-Log "Downloading manifest from: $Global:ManifestUrl"
        $manifestContent = @"
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<OfficeApp xmlns="http://schemas.microsoft.com/office/appforoffice/1.1"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xmlns:bt="http://schemas.microsoft.com/office/officeappbasictypes/1.0"
  xmlns:ov="http://schemas.microsoft.com/office/taskpaneappversionoverrides"
  xsi:type="TaskPaneApp">

  <Id>$Global:AppId</Id>
  <Version>$Global:Version</Version>
  <ProviderName>ExcelBot AI Solutions</ProviderName>
  <DefaultLocale>en-US</DefaultLocale>

  <DisplayName DefaultValue="$Global:AppName" />
  <Description DefaultValue="Professional AI-powered Excel assistant" />

  <IconUrl DefaultValue="https://excelboot.vercel.app/icon-16.png" />
  <HighResolutionIconUrl DefaultValue="https://excelboot.vercel.app/icon-64.png" />
  <SupportUrl DefaultValue="https://excelboot.vercel.app/support" />

  <AppDomains>
    <AppDomain>https://excelboot.vercel.app</AppDomain>
  </AppDomains>

  <Hosts>
    <Host Name="Workbook" />
  </Hosts>

  <Requirements>
    <Sets DefaultMinVersion="1.14">
      <Set Name="ExcelApi" MinVersion="1.14" />
    </Sets>
  </Requirements>

  <DefaultSettings>
    <SourceLocation DefaultValue="https://excelboot.vercel.app/?excel=true&version=commercial&license=$LicenseKey" />
  </DefaultSettings>

  <Permissions>ReadWriteDocument</Permissions>

  <VersionOverrides xmlns="http://schemas.microsoft.com/office/taskpaneappversionoverrides" xsi:type="VersionOverridesV1_0">
    <Hosts>
      <Host xsi:type="Workbook">
        <DesktopFormFactor>
          <ExtensionPoint xsi:type="PrimaryCommandSurface">
            <OfficeTab id="TabHome">
              <Group id="ExcelBotCommercial.Group">
                <Label resid="GroupLabel" />
                <Icon>
                  <bt:Image size="16" resid="Icon.16x16" />
                  <bt:Image size="32" resid="Icon.32x32" />
                  <bt:Image size="80" resid="Icon.80x80" />
                </Icon>
                
                <Control xsi:type="Button" id="ExcelBotCommercial.MainButton">
                  <Label resid="MainButtonLabel" />
                  <Supertip>
                    <Title resid="MainButtonLabel" />
                    <Description resid="MainButtonTooltip" />
                  </Supertip>
                  <Icon>
                    <bt:Image size="16" resid="Icon.16x16" />
                    <bt:Image size="32" resid="Icon.32x32" />
                    <bt:Image size="80" resid="Icon.80x80" />
                  </Icon>
                  <Action xsi:type="ShowTaskpane">
                    <TaskpaneId>ExcelBotMainTaskpane</TaskpaneId>
                    <SourceLocation resid="MainTaskpaneUrl" />
                  </Action>
                </Control>
              </Group>
            </OfficeTab>
          </ExtensionPoint>
        </DesktopFormFactor>
      </Host>
    </Hosts>

    <Resources>
      <bt:Images>
        <bt:Image id="Icon.16x16" DefaultValue="https://excelboot.vercel.app/icon-16.png" />
        <bt:Image id="Icon.32x32" DefaultValue="https://excelboot.vercel.app/icon-64.png" />
        <bt:Image id="Icon.80x80" DefaultValue="https://excelboot.vercel.app/icon-64.png" />
      </bt:Images>
      <bt:Urls>
        <bt:Url id="MainTaskpaneUrl" DefaultValue="https://excelboot.vercel.app/?excel=true&version=commercial&license=$LicenseKey" />
      </bt:Urls>
      <bt:ShortStrings>
        <bt:String id="GroupLabel" DefaultValue="ExcelBot AI Pro" />
        <bt:String id="MainButtonLabel" DefaultValue="ExcelBot AI" />
      </bt:ShortStrings>
      <bt:LongStrings>
        <bt:String id="MainButtonTooltip" DefaultValue="Open ExcelBot AI Professional Assistant" />
      </bt:LongStrings>
    </Resources>
  </VersionOverrides>
</OfficeApp>
"@
        
        [System.IO.File]::WriteAllText($manifestPath, $manifestContent, [System.Text.Encoding]::UTF8)
        Write-Log "Manifest saved: $manifestPath"
        return $manifestPath
    }
    catch {
        Write-Log "Failed to save manifest: $($_.Exception.Message)" "ERROR"
        return $null
    }
}

# Trust Center Settings
function Set-OfficeTrustSettings {
    Write-Log "Configuring Office Trust Center settings..."
    
    try {
        # Enable web add-ins
        $trustPath = "HKCU:\SOFTWARE\Microsoft\Office\16.0\Excel\Security"
        if (!(Test-Path $trustPath)) {
            New-Item -Path $trustPath -Force | Out-Null
        }
        
        # Allow web add-ins
        Set-ItemProperty -Path $trustPath -Name "DisableAllAddIns" -Value 0 -Type DWord
        Set-ItemProperty -Path $trustPath -Name "ExtensibilityFlags" -Value 0 -Type DWord
        
        # Trust our domain
        $trustedPath = "HKCU:\SOFTWARE\Microsoft\Office\16.0\Excel\Security\Trusted Locations"
        $locationKey = "$trustedPath\Location99"
        if (!(Test-Path $locationKey)) {
            New-Item -Path $locationKey -Force | Out-Null
        }
        
        Set-ItemProperty -Path $locationKey -Name "Path" -Value "https://excelboot.vercel.app" -Type String
        Set-ItemProperty -Path $locationKey -Name "Description" -Value "ExcelBot AI Commercial" -Type String
        Set-ItemProperty -Path $locationKey -Name "AllowSubFolders" -Value 1 -Type DWord
        
        Write-Log "Trust settings configured successfully"
        return $true
    }
    catch {
        Write-Log "Failed to configure trust settings: $($_.Exception.Message)" "ERROR"
        return $false
    }
}

# Uninstall Function
function Uninstall-ExcelBotAI {
    Write-Log "Uninstalling ExcelBot AI..."
    
    # Remove registry entries
    $regPaths = @(
        "HKCU:\SOFTWARE\Microsoft\Office\16.0\WEF\TrustedCatalogs",
        "HKCU:\SOFTWARE\Microsoft\Office\16.0\Excel\WebExtensions"
    )
    
    foreach ($regPath in $regPaths) {
        if (Test-Path $regPath) {
            Get-ChildItem $regPath | Where-Object {
                (Get-ItemProperty -Path $_.PSPath -Name "Id" -ErrorAction SilentlyContinue).Id -eq $Global:AppId
            } | ForEach-Object {
                Remove-Item -Path $_.PSPath -Recurse -Force
                Write-Log "Removed registry entry: $($_.PSPath)"
            }
        }
    }
    
    # Remove files
    $addInPath = "$env:LOCALAPPDATA\Microsoft\Office\AddIns\ExcelBotAI"
    if (Test-Path $addInPath) {
        Remove-Item -Path $addInPath -Recurse -Force
        Write-Log "Removed add-in files: $addInPath"
    }
    
    Write-Log "Uninstallation completed"
}

# Main Installation Function
function Install-ExcelBotAI {
    Write-Log "Starting ExcelBot AI Professional installation..."
    
    if (-not $LicenseKey) {
        Write-Log "License key is required for commercial version!" "ERROR"
        return $false
    }
    
    # Check Office
    $office = Get-OfficeVersion
    if (-not $office) {
        Write-Log "Office 2024 LTSC is required!" "ERROR"
        return $false
    }
    
    if (-not $office.IsOffice2024) {
        Write-Log "This installer requires Office 2024 LTSC or later" "WARNING"
    }
    
    # Install files
    $manifestPath = Install-AddInFiles
    if (-not $manifestPath) {
        return $false
    }
    
    # Install to registry
    if (-not (Install-AddInRegistry $manifestPath)) {
        return $false
    }
    
    # Configure trust settings
    if (-not (Set-OfficeTrustSettings)) {
        Write-Log "Trust settings configuration failed - add-in may not load properly" "WARNING"
    }
    
    Write-Log "Installation completed successfully!"
    Write-Log "Please restart Excel to see the ExcelBot AI add-in"
    
    return $true
}

# Main Script Execution
try {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "  ExcelBot AI Professional Installer   " -ForegroundColor Cyan  
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    
    if ($Uninstall) {
        Uninstall-ExcelBotAI
    }
    else {
        $success = Install-ExcelBotAI
        
        if ($success) {
            Write-Host "✓ Installation successful!" -ForegroundColor Green
            Write-Host "✓ Restart Excel to see ExcelBot AI in the Home tab" -ForegroundColor Green
        }
        else {
            Write-Host "✗ Installation failed!" -ForegroundColor Red
            Write-Host "Check the log for details: $env:TEMP\ExcelBot_Install.log" -ForegroundColor Yellow
        }
    }
}
catch {
    Write-Host "Fatal error: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Press any key to exit..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
