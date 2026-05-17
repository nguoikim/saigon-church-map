# =====================================================================
# Hướng Dẫn & Hỗ Trợ Thiết Lập Máy Chủ Production 24/7 (Saigon Grace Map)
# =====================================================================

Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "   THIẾT LẬP MÁY CHỦ PRODUCTION 24/7 - SAIGON GRACE MAP" -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Script này sẽ hướng dẫn và hỗ trợ anh thiết lập hệ thống chạy ngầm 24/7."
Write-Host ""

Write-Host "--- BƯỚC 1: KIỂM TRA VÀ BUILD DỰ ÁN ---" -ForegroundColor Yellow
if (-not (Test-Path "$PSScriptRoot\dist")) {
    Write-Host "[i] Thư mục 'dist' chưa tồn tại. Đang tiến hành build dự án (npm run build)..." -ForegroundColor Cyan
    Set-Location $PSScriptRoot
    npm run build
    Write-Host "[+] Đã build thành công!" -ForegroundColor Green
} else {
    Write-Host "[+] Thư mục 'dist' đã sẵn sàng." -ForegroundColor Green
}

Write-Host ""
Write-   Host "--- BƯỚC 2: CÀI ĐẶT PM2 VÀ SERVE (NẾU CHƯA CÓ) ---" -ForegroundColor Yellow
if (-not (Get-Command "pm2" -ErrorAction SilentlyContinue)) {
    Write-Host "[i] Đang cài đặt PM2 và Serve (global)..." -ForegroundColor Cyan
    npm install -g pm2 serve
} else {
    Write-Host "[+] PM2 đã được cài đặt." -ForegroundColor Green
}

Write-Host ""
Write-Host "--- BƯỚC 3: KHỞI CHẠY WEB SERVER CHẠY NỀN VỚI PM2 ---" -ForegroundColor Yellow
Write-Host "[i] Lệnh khởi chạy PM2:" -ForegroundColor Cyan
Write-Host "pm2 start `"serve -s dist -l 4173`" --name saigon-grace-map"
Write-Host ""
Write-Host "Để lưu PM2 tự động chạy khi khởi động lại máy, hãy chạy lệnh sau trong Terminal Admin:" -ForegroundColor Yellow
Write-Host "npm install -g pm2-windows-startup"
Write-Host "pm2-startup"
Write-Host "pm2 save"

Write-Host ""
Write-Host "--- BƯỚC 4: CÀI ĐẶT CLOUDFLARE ZERO TRUST (PERMANENT TUNNEL) ---" -ForegroundColor Yellow
Write-Host "Để PC kết nối cố định với tên miền riêng (VD: map.yourdomain.com) kể cả khi khởi động lại máy:"
Write-Host "1. Truy cập https://one.dash.cloudflare.com/ -> Networks -> Tunnels -> Add a tunnel."
Write-Host "2. Đặt tên Tunnel (VD: SaigonMap-PC)."
Write-Host "3. Copy lệnh cài đặt cho Windows (chứa chuỗi token bảo mật)."
Write-Host "4. Mở PowerShell với quyền Administrator và dán lệnh đó vào để chạy."
Write-Host "5. Cấu hình Public Hostname trỏ về: localhost:4173."
Write-Host "=====================================================================" -ForegroundColor Cyan
