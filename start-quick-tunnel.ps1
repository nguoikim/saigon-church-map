# ==========================================
# Khởi chạy Cloudflare Quick Tunnel (Demo Nhanh)
# ==========================================

Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "   KHỞI CHẠY CLOUDFLARE QUICK TUNNEL - SAIGON GRACE MAP" -ForegroundColor Cyan
Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host ""

# Kiểm tra cloudflared đã được cài đặt chưa
if (-not (Get-Command "cloudflared" -ErrorAction SilentlyContinue)) {
    Write-Host "[!] Không tìm thấy công cụ 'cloudflared' trên hệ thống." -ForegroundColor Yellow
    Write-Host "Đang tiến hành tải cloudflared.exe (64-bit) từ trang chủ Cloudflare..." -ForegroundColor Cyan
    
    $url = "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe"
    $output = "$PSScriptRoot\cloudflared.exe"
    
    try {
        Invoke-WebRequest -Uri $url -OutFile $output
        Write-Host "[+] Đã tải thành công cloudflared.exe tại: $output" -ForegroundColor Green
        $cloudflaredCmd = $output
    } catch {
        Write-Host "[X] Lỗi khi tải cloudflared. Vui lòng truy cập https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/ để tải thủ công." -ForegroundColor Red
        exit
    }
} else {
    $cloudflaredCmd = "cloudflared"
    Write-Host "[+] Đã tìm thấy công cụ cloudflared trên hệ thống." -ForegroundColor Green
}

Write-Host ""
Write-Host "[i] Hướng dẫn sử dụng:" -ForegroundColor Yellow
Write-Host "1. Hãy chắc chắn rằng anh đang chạy Web Server (ví dụ: 'npm run preview' ở port 4173 hoặc 'npm run dev' ở port 5173)."
Write-Host "2. Đường hầm dưới đây sẽ trỏ vào port 4173 (chế độ Preview)."
Write-Host ""
Write-Host "Đang khởi tạo đường hầm kết nối ra Internet..." -ForegroundColor Cyan
Write-Host "Vui lòng chú ý dòng có chứa link dạng: https://<random-words>.trycloudflare.com" -ForegroundColor Green
Write-Host "=======================================================" -ForegroundColor Cyan

# Thực thi tạo tunnel
& $cloudflaredCmd tunnel --url http://localhost:4173
