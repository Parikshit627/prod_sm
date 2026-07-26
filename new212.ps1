# ============================================
# Configuration
# ============================================
$sourceRepo = "D:\DevIT\ACT\SurveyMaster-prod\surveymaster-prod"
$destinationRepo = "D:\opt\filesystem\surveyMaster\ATLS\2026-27\SM0012-ATLS-2026-27-210"

$branch = "main"
$commitMessage = "Auto deployment - $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"

# ============================================
# Validate
# ============================================
if (!(Test-Path "$sourceRepo\.git")) {
    Write-Host "Source is not a Git repository." -ForegroundColor Red
    exit
}

if (!(Test-Path "$destinationRepo\.git")) {
    Write-Host "Destination is not a Git repository." -ForegroundColor Red
    exit
}

# ============================================
# Get list of files NOT ignored by Git
# ============================================
Set-Location $sourceRepo

Write-Host "Reading Git tracked/unignored files..."

$files = git ls-files --cached --others --exclude-standard

# ============================================
# Copy Files
# ============================================
foreach ($file in $files) {

    $src = Join-Path $sourceRepo $file
    $dst = Join-Path $destinationRepo $file

    $folder = Split-Path $dst

    if (!(Test-Path $folder)) {
        New-Item -ItemType Directory -Force -Path $folder | Out-Null
    }

    Copy-Item $src $dst -Force
}

Write-Host "Files copied successfully." -ForegroundColor Green

# ============================================
# Remove files that no longer exist in source
# (Optional)
# ============================================

Get-ChildItem $destinationRepo -Recurse -File |
Where-Object {

    $_.FullName -notmatch "\\.git\\" -and
    !(Test-Path (Join-Path $sourceRepo $_.FullName.Substring($destinationRepo.Length + 1)))

} | Remove-Item -Force

# ============================================
# Commit & Push
# ============================================
Set-Location $destinationRepo

git add .

$status = git status --porcelain

if ($status) {

    git commit -m $commitMessage
    git push origin $branch

    Write-Host "Changes pushed successfully." -ForegroundColor Green
}
else {

    Write-Host "No changes to commit." -ForegroundColor Yellow
}