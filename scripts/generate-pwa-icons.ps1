Add-Type -AssemblyName System.Drawing

$srcPath = Join-Path $PSScriptRoot "..\public\logo.jpg"
if (-not (Test-Path $srcPath)) {
    Write-Host "[WARN] public\logo.jpg not found, skipping PNG icon generation."
    exit 0
}

$srcImg = [System.Drawing.Image]::FromFile((Resolve-Path $srcPath).Path)

function Save-SquareIcon {
    param(
        [string]$OutFile,
        [int]$Size
    )
    $bmp = New-Object System.Drawing.Bitmap($Size, $Size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    $g.Clear([System.Drawing.Color]::White)

    # Fit image cleanly inside 86% safe zone so Android maskable circular/squircle icons never clip edges
    $maxDim = [int]($Size * 0.86)
    $ratio = [Math]::Min($maxDim / $srcImg.Width, $maxDim / $srcImg.Height)
    $drawW = [int]($srcImg.Width * $ratio)
    $drawH = [int]($srcImg.Height * $ratio)
    $offsetX = [int](($Size - $drawW) / 2)
    $offsetY = [int](($Size - $drawH) / 2)

    $g.DrawImage($srcImg, $offsetX, $offsetY, $drawW, $drawH)
    $g.Dispose()

    $outPath = Join-Path $PSScriptRoot "..\public\$OutFile"
    $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "[OK] Generated public\$OutFile ($Size x $Size PNG)"
}

Save-SquareIcon -OutFile "apple-touch-icon.png" -Size 180
Save-SquareIcon -OutFile "icon-192.png" -Size 192
Save-SquareIcon -OutFile "icon-512.png" -Size 512

$srcImg.Dispose()
