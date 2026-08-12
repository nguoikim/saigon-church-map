# =====================================================================
# TỰ ĐỘNG PUSH SAIGON CHURCH MAP LÊN GITHUB
# =====================================================================
$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "   BƯỚC 1: ĐĂNG NHẬP GITHUB (NẾU CHƯA ĐĂNG NHẬP)" -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "Vui lòng làm theo hướng dẫn trên màn hình. Chọn: GitHub.com -> HTTPS -> Login with a web browser" -ForegroundColor Yellow
gh auth login

Write-Host ""
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "   BƯỚC 2: TẠO REPO VÀ PUSH CODE LÊN GITHUB" -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "Đang tạo repository public 'saigon-church-map' trên tài khoản của anh..." -ForegroundColor Yellow

gh repo create saigon-church-map --public --source=. --remote=origin --push

Write-Host ""
Write-Host "[+] HOÀN TẤT! DỰ ÁN ĐÃ ĐƯỢC PUSH LÊN GITHUB THÀNH CÔNG!" -ForegroundColor Green
Write-Host "Anh có thể tắt cửa sổ này." -ForegroundColor Green
Pause
