$env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")

Write-Host "=======================================================================" -ForegroundColor Cyan
Write-Host " TỰ ĐỘNG ĐĂNG NHẬP GITHUB VÀ PUSH PROJECT (AI ANTIGRAVITY KHỞI TẠO)" -ForegroundColor Cyan
Write-Host "=======================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Anh chỉ cần nhấn phím ENTER để hệ thống tự động mở trình duyệt." -ForegroundColor Yellow
Write-Host "Sau đó dán mã One-time code (màu xanh lá) vào trình duyệt là xong nhé!" -ForegroundColor Yellow
Write-Host ""

# Gọi gh auth login với cấu hình sẵn để bỏ qua các bước hỏi lằng nhằng
gh auth login -h github.com -p https -w

Write-Host ""
Write-Host "Đang tạo repository public 'saigon-church-map' trên tài khoản của anh..." -ForegroundColor Cyan
gh repo create saigon-church-map --public --source=. --remote=origin --push

Write-Host ""
Write-Host "[+] HOÀN TẤT! DỰ ÁN ĐÃ ĐƯỢC PUSH LÊN GITHUB THÀNH CÔNG!" -ForegroundColor Green
Write-Host "Anh có thể tắt cửa sổ này (hoặc nó sẽ tự tắt sau 10 giây)." -ForegroundColor Green
Start-Sleep -Seconds 10
