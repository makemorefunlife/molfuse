# HWP to PDF Converter PowerShell Script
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

try {
    # Create HWP COM object
    Write-Host "Starting HWP application..."
    $hwp = New-Object -ComObject "HWPFrame.HwpObject"
    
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
    exit 0
    
} catch {
    Write-Error "Error during conversion: $_"
    
    # HWP not installed
    if ($_.Exception.Message -like "*HWPFrame*" -or $_.Exception.Message -like "*COM*") {
        Write-Host ""
        Write-Host "HWP application is not installed or COM interface is not available." -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Alternatives:" -ForegroundColor Yellow
        Write-Host "1. Install HWP application"
        Write-Host "2. Open the file in HWP and save as PDF manually"
        Write-Host "3. Use online HWP to PDF conversion service"
    }
    
    exit 1
}
