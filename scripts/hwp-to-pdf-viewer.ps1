# HWP to PDF Converter using HWP Viewer COM
# [Console]::OutputEncoding = [System.Text.Encoding]::UTF8

param(
    [Parameter(Mandatory=$true)]
    [string]$HwpPath,
    
    [Parameter(Mandatory=$false)]
    [string]$PdfPath
)

# Normalize paths
$HwpPath = (Resolve-Path $HwpPath).Path

if (-not (Test-Path $HwpPath)) {
    Write-Error "HWP file not found: $HwpPath"
    exit 1
}

# Generate PDF path if not specified
if ([string]::IsNullOrEmpty($PdfPath)) {
    $PdfPath = [System.IO.Path]::ChangeExtension($HwpPath, ".pdf")
} else {
    $PdfPath = (Resolve-Path $PdfPath -ErrorAction SilentlyContinue).Path
    if (-not $PdfPath) {
        $PdfPath = [System.IO.Path]::GetFullPath($PdfPath)
    }
}

# Try different COM object names
$comObjects = @(
    "HWPFrame.HwpObject",
    "HWPFrame.HwpObject.1",
    "HWPFrame.HwpObject.2",
    "HWPFrame.HwpObject.3"
)

$success = $false

foreach ($comObject in $comObjects) {
    try {
        Write-Host "Trying COM object: $comObject"
        $hwp = New-Object -ComObject $comObject
        
        # Security settings
        $hwp.XHwpWindows.Item(0).Visible = $false
        
        # Open HWP file
        Write-Host "Opening HWP file: $HwpPath"
        $hwp.Open($HwpPath)
        
        # Save as PDF
        Write-Host "Saving as PDF: $PdfPath"
        $hwp.SaveAs($PdfPath, "PDF")
        
        # Close file
        $hwp.Quit()
        
        # Release COM object
        [System.Runtime.Interopservices.Marshal]::ReleaseComObject($hwp) | Out-Null
        [System.GC]::Collect()
        [System.GC]::WaitForPendingFinalizers()
        
        Write-Host "Conversion completed: $PdfPath" -ForegroundColor Green
        $success = $true
        break
        
    } catch {
        Write-Host "Failed with $comObject : $_" -ForegroundColor Yellow
        continue
    }
}

if (-not $success) {
    Write-Host ""
    Write-Host "Unable to convert HWP to PDF. HWP application may not be installed." -ForegroundColor Red
    Write-Host ""
    Write-Host "Please try one of the following:" -ForegroundColor Yellow
    Write-Host "1. Install HWP (Hancom Office) application"
    Write-Host "2. Open the file in HWP and save as PDF manually (File > Save As > PDF)"
    Write-Host "3. Use an online HWP to PDF conversion service"
    exit 1
}

exit 0
