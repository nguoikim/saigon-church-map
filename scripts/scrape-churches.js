import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import * as cheerio from 'cheerio';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FILE = path.resolve(__dirname, '../src/data/churches.json');
const BASE_URL = 'https://danhba.httlvn.org';

// Danh sách từ khóa thuộc các tỉnh thành khác (Bình Dương, Vũng Tàu, Bình Phước, Côn Đảo...)
// do trang danhba.httlvn.org có lỗi phân trang/tỉnh thành trả về gộp dữ liệu
const EXCLUDED_KEYWORDS = [
  'bình dương', 'hòa phú', 'bến cát', 'bạch đằng', 'thái hòa', 'lái thiêu', 'bình chuẩn', 
  'hưng định', 'dĩ an', 'tân thành', 'cây trường', 'lai uyên', 'tân hưng', 'dầu tiếng', 
  'thanh tuyền', 'phước hòa', 'vũng tàu', 'bình giã', 'phước thắng', 'bình an', 'long sơn', 
  'phường 6', 'phường 10', 'phước cơ', 'thắng nhất', 'bà rịa', 'ngãi giao', 'suối nghệ', 
  'bàu chinh', 'bình ba', 'chòi đồng', 'dương phong', 'đá bạc', 'kim long', 'tân giao', 
  'phước an', 'đồng xoài', 'bình long', 'phước long', 'bù đăng', 'đông hà', 'khe sanh', 'đakrông',
  'phước hưng', 'phước tỉnh', 'côn đảo', 'hắc dịch', 'xuyên mộc', 'bàu lâm', 'bình châu (xuyên mộc)', 
  'hòa hiệp', 'hòa hội', 'bàu hàm', 'bàu bàng', 'long hải', 'hồ tràm', 'tân vĩnh hiệp'
];

// Tọa độ trung tâm chuẩn xác của từng Quận/Huyện tại TP.HCM dùng làm mặc định cho Điểm nhóm mới
const DISTRICT_CENTERS = {
  'Quận 1': { latitude: 10.7756, longitude: 106.7004 },
  'Quận 3': { latitude: 10.7845, longitude: 106.6848 },
  'Quận 4': { latitude: 10.7580, longitude: 106.7061 },
  'Quận 5': { latitude: 10.7540, longitude: 106.6635 },
  'Quận 6': { latitude: 10.7480, longitude: 106.6350 },
  'Quận 7': { latitude: 10.7340, longitude: 106.7210 },
  'Quận 8': { latitude: 10.7345, longitude: 106.6490 },
  'Quận 10': { latitude: 10.7745, longitude: 106.6675 },
  'Quận 11': { latitude: 10.7670, longitude: 106.6450 },
  'Quận 12': { latitude: 10.8670, longitude: 106.6500 },
  'Quận Bình Thạnh': { latitude: 10.8105, longitude: 106.7095 },
  'Quận Gò Vấp': { latitude: 10.8385, longitude: 106.6660 },
  'Quận Phú Nhuận': { latitude: 10.7990, longitude: 106.6790 },
  'Quận Tân Bình': { latitude: 10.8015, longitude: 106.6525 },
  'Quận Tân Phú': { latitude: 10.7900, longitude: 106.6250 },
  'Quận Bình Tân': { latitude: 10.7745, longitude: 106.6025 },
  'TP. Thủ Đức': { latitude: 10.8495, longitude: 106.7550 },
  'Huyện Bình Chánh': { latitude: 10.7040, longitude: 106.5815 },
  'Huyện Nhà Bè': { latitude: 10.6950, longitude: 106.7050 },
  'Huyện Hóc Môn': { latitude: 10.8850, longitude: 106.6050 },
  'Huyện Củ Chi': { latitude: 10.9650, longitude: 106.5150 },
  'Huyện Cần Giờ': { latitude: 10.5080, longitude: 106.8520 },
  'TP.HCM': { latitude: 10.7769, longitude: 106.7009 }
};

// Helper Geocoding Engine thông minh xác định chính xác Quận/Huyện từ địa chỉ và tên
function getDistrictFromAddress(address, name) {
  const match = address.match(/(Quận \d+|Quận [A-Z\s]+|Huyện [A-Z\s]+|TP\. Thủ Đức|Thủ Đức)/i);
  if (match) {
    let d = match[0].trim();
    if (d.toLowerCase() === 'thủ đức') return 'TP. Thủ Đức';
    return d;
  }
  if (address.includes('Q.') || address.includes('Quận')) {
    const qMatch = address.match(/Q\.\s*(\d+|[A-Z\s]+)/i);
    if (qMatch) return `Quận ${qMatch[1].trim()}`;
  }
  if (address.includes('H.') || address.includes('Huyện')) {
    const hMatch = address.match(/H\.\s*([A-Z\s]+)/i);
    if (hMatch) return `Huyện ${hMatch[1].trim()}`;
  }

  // Bảng tra cứu thông minh dựa trên Phường/Xã/Tên đường/Tên Điểm nhóm
  const lower = (address + ' ' + name).toLowerCase();

  // TP. Thủ Đức (Quận 2, 9, Thủ Đức cũ)
  if (lower.includes('tam bình') || lower.includes('tam phú') || lower.includes('linh xuân') || 
      lower.includes('tăng nhơn phú') || lower.includes('long phước') || lower.includes('suối tiên') ||
      lower.includes('trường phước') || lower.includes('thủ thiêm') || lower.includes('phước bình') ||
      lower.includes('long trường') || lower.includes('bình chiểu') || lower.includes('hiệp bình') ||
      lower.includes('thạnh mỹ lợi') || lower.includes('phú hữu')) {
    return 'TP. Thủ Đức';
  }

  // Quận 7
  if (lower.includes('tân thuận') || lower.includes('tân hưng') || lower.includes('phú mỹ hưng') ||
      lower.includes('tân quy') || lower.includes('nam thiên') || lower.includes('ánh sao') ||
      lower.includes('tân phong')) {
    return 'Quận 7';
  }

  // Quận 8
  if (lower.includes('bình đông') || lower.includes('hưng phú') || lower.includes('chánh hưng') ||
      lower.includes('tuy lý vương') || lower.includes('phạm thế hiển') || lower.includes('phú lợi') ||
      lower.includes('sanh mạng đường') || lower.includes('phú định')) {
    return 'Quận 8';
  }

  // Quận 12
  if (lower.includes('tân thới hiệp') || lower.includes('thới an') || lower.includes('thạnh xuân') ||
      lower.includes('thạnh lộc') || lower.includes('an phú đông') || lower.includes('hà huy giáp')) {
    return 'Quận 12';
  }

  // Quận Bình Tân
  if (lower.includes('bình tân') || lower.includes('bình hưng hòa') || lower.includes('bình trị đông') ||
      lower.includes('hương lộ 2') || lower.includes('tân tạo') || lower.includes('gò mây') ||
      lower.includes('tân tây lân')) {
    return 'Quận Bình Tân';
  }

  // Quận Tân Phú
  if (lower.includes('phú thọ hòa') || lower.includes('phú thạnh') || lower.includes('tân thới hòa') ||
      lower.includes('tây thạnh') || lower.includes('lương thế vinh') || lower.includes('phú bình') ||
      lower.includes('tân phú')) {
    return 'Quận Tân Phú';
  }

  // Quận Gò Vấp
  if (lower.includes('gò vấp') || lower.includes('hạnh thông') || lower.includes('an hội') ||
      lower.includes('thông tây hội') || lower.includes('lê quang định') || lower.includes('quang trung') ||
      lower.includes('đồng tâm')) {
    return 'Quận Gò Vấp';
  }

  // Huyện Bình Chánh
  if (lower.includes('bình chánh') || lower.includes('bình hưng') || lower.includes('hưng long') ||
      lower.includes('tân nhựt') || lower.includes('phong phú') || lower.includes('đa phước') ||
      lower.includes('vĩnh lộc') || lower.includes('lê minh xuân') || lower.includes('tân túc') ||
      lower.includes('cầu ván') || lower.includes('đăng hưng') || lower.includes('đoàn nguyễn tuấn') ||
      lower.includes('an hạ')) {
    return 'Huyện Bình Chánh';
  }

  // Huyện Hóc Môn
  if (lower.includes('hóc môn') || lower.includes('bà điểm') || lower.includes('đông thạnh') ||
      lower.includes('xuân thới') || lower.includes('tân hiệp') || lower.includes('trung chánh') ||
      lower.includes('thới tam thôn') || lower.includes('đặng công bỉnh')) {
    return 'Huyện Hóc Môn';
  }

  // Huyện Nhà Bè
  if (lower.includes('nhà bè') || lower.includes('phước kiển') || lower.includes('phú xuân') ||
      lower.includes('bình khánh') || lower.includes('phước lộc') || lower.includes('huỳnh tấn phát') ||
      lower.includes('đào sư tích') || lower.includes('lê văn lương')) {
    return 'Huyện Nhà Bè';
  }

  // Huyện Củ Chi
  if (lower.includes('củ chi') || lower.includes('nhuận đức') || lower.includes('an phú') ||
      lower.includes('tân an hội') || lower.includes('tân thạnh đông') || lower.includes('bình mỹ') ||
      lower.includes('tân phú trung') || lower.includes('phạm văn cội') || lower.includes('bến dược') ||
      lower.includes('phan văn khải')) {
    return 'Huyện Củ Chi';
  }

  // Quận Bình Thạnh
  if (lower.includes('bình thạnh') || lower.includes('thanh đa') || lower.includes('thị nghè') ||
      lower.includes('bình quới') || lower.includes('phan văn hân')) {
    return 'Quận Bình Thạnh';
  }

  // Quận Phú Nhuận
  if (lower.includes('phú nhuận') || lower.includes('gia định') || lower.includes('phan đăng lưu')) {
    return 'Quận Phú Nhuận';
  }

  // Quận 1, 3, 4, 5, 6, 10, 11
  if (lower.includes('quận 1') || lower.includes('nguyễn thái bình') || lower.includes('cầu ông lãnh')) return 'Quận 1';
  if (lower.includes('quận 3') || lower.includes('trương minh giảng') || lower.includes('bàn cờ')) return 'Quận 3';
  if (lower.includes('quận 4') || lower.includes('khánh hội') || lower.includes('tôn đản') || lower.includes('tôn thất thuyết')) return 'Quận 4';
  if (lower.includes('quận 5') || lower.includes('lương nhữ học') || lower.includes('nguyễn trãi') || lower.includes('an đông')) return 'Quận 5';
  if (lower.includes('quận 6') || lower.includes('bình tây') || lower.includes('phú lâm') || lower.includes('tân hòa đông')) return 'Quận 6';
  if (lower.includes('quận 10') || lower.includes('tô hiến thành') || lower.includes('hòa hưng') || lower.includes('ngô gia tự') || lower.includes('nguyễn tri phương')) return 'Quận 10';
  if (lower.includes('quận 11') || lower.includes('bình thới') || lower.includes('lạc long quân') || lower.includes('lữ gia') || lower.includes('nguyễn chí thanh')) return 'Quận 11';

  return 'TP.HCM';
}

// Generate deterministic ID
function generateId(name) {
  const clean = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  
  if (name.toLowerCase().includes('điểm nhóm')) {
    return `dn-${clean.replace('diem-nhom-', '')}`;
  }
  if (name.toLowerCase().includes('hội nhánh')) {
    return `hn-${clean.replace('hoi-nhanh-', '')}`;
  }
  return `ht-${clean.replace('chi-hoi-', '')}`;
}

async function scrapeChurches() {
  console.log('🔄 Bắt đầu tiến trình đồng bộ danh bạ từ danhba.httlvn.org (TP.HCM)...');
  
  let existingChurches = [];
  try {
    const rawData = await fs.readFile(DATA_FILE, 'utf-8');
    existingChurches = JSON.parse(rawData);
    console.log(`📁 Đã nạp ${existingChurches.length} Hội Thánh hiện hữu từ dữ liệu gốc.`);
  } catch (e) {
    console.warn('⚠️ Không tìm thấy file dữ liệu cũ hoặc lỗi parse, tạo mới hoàn toàn.');
  }

  const existingMap = new Map();
  existingChurches.forEach(c => {
    existingMap.set(c.name.toLowerCase().trim(), c);
    const cleanKey = c.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    existingMap.set(cleanKey, c);
  });

  const scrapedChurches = [];
  const totalPages = 5;

  for (let page = 1; page <= totalPages; page++) {
    const url = `${BASE_URL}/hoi-thanh?p=79&page=${page}`;
    console.log(`📡 Đang cào trang ${page}/${totalPages}: ${url}`);

    try {
      const res = await fetch(url);
      const html = await res.text();
      const $ = cheerio.load(html);

      $('.card').each((i, el) => {
        const titleEl = $(el).find('.card-title a');
        if (!titleEl.length) return;

        const rawName = titleEl.text().trim();
        const lowerName = rawName.toLowerCase();

        // Kiểm tra loại bỏ các Hội Thánh thuộc tỉnh thành khác
        const isExcluded = EXCLUDED_KEYWORDS.some(kw => lowerName.includes(kw));
        if (isExcluded) return;

        let address = $(el).find('.bi-pin-map').parent().text().trim();
        address = address.replace(/^[^a-zA-Z0-9]+/, '').trim();
        if (!address) address = 'TP.HCM';

        // Bỏ qua nếu địa chỉ chứa từ khóa tỉnh khác
        if (address.includes('Bình Dương') || address.includes('Vũng Tàu') || address.includes('Bình Phước') || address.includes('Bà Rịa') || address.includes('Côn Đảo')) {
          return;
        }

        let contact = $(el).find('.bi-telephone').parent().text().trim();
        contact = contact.replace(/^[^0-9]+/, '').trim();
        if (!contact) contact = 'Đang cập nhật';

        let pastor = 'Mục sư Quản nhiệm';
        const pastorEl = $(el).find('b:contains("Quản nhiệm"), b:contains("Đặc trách"), b:contains("Kiêm nhiệm")').parent();
        if (pastorEl.length) {
          const pText = pastorEl.find('a').text().trim() || pastorEl.text().replace(/Quản nhiệm|Đặc trách|Kiêm nhiệm/g, '').trim();
          if (pText) pastor = pText.replace(/^[-: ]+/, '').trim();
        }

        const district = getDistrictFromAddress(address, rawName);
        const id = generateId(rawName);

        // So khớp thông minh với dữ liệu gốc hiện hữu (tách phần tên trước dấu ngoặc đơn)
        const cleanRawName = lowerName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
        const cleanMatchName = lowerName.split('(')[0].trim();
        const cleanMatchKey = cleanMatchName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

        const existing = existingMap.get(lowerName) || 
                         existingMap.get(cleanRawName) || 
                         existingMap.get(cleanMatchName) || 
                         existingMap.get(cleanMatchKey);
        
        // Nếu đã có trong danh sách gốc, giữ nguyên tọa độ chính xác của người dùng
        // Nếu là điểm nhóm mới tinh, gán tọa độ trung tâm Quận/Huyện tương ứng
        const defaultCoords = DISTRICT_CENTERS[district] || DISTRICT_CENTERS['TP.HCM'];
        let latitude = existing ? existing.latitude : defaultCoords.latitude;
        let longitude = existing ? existing.longitude : defaultCoords.longitude;
        let serviceTimes = existing ? existing.serviceTimes : ['08:30', '19:00'];
        let denomination = existing ? existing.denomination : 'HTTL Việt Nam (MN)';

        scrapedChurches.push({
          id: existing ? existing.id : id,
          name: rawName,
          address,
          district: existing ? existing.district : district,
          latitude,
          longitude,
          serviceTimes,
          pastor,
          contact,
          denomination
        });
      });

    } catch (err) {
      console.error(`❌ Lỗi khi cào trang ${page}:`, err.message);
    }
  }

  console.log(`✅ Đã cào và lọc thành công ${scrapedChurches.length} Hội Thánh/Điểm nhóm tại TP.HCM.`);
  
  // Gộp với existingChurches để đảm bảo không mất bất kỳ chi hội nào trong danh sách 96 gốc
  const uniqueMap = new Map();
  existingChurches.forEach(c => uniqueMap.set(c.name.toLowerCase().trim(), c));
  scrapedChurches.forEach(c => {
    // Ưu tiên giữ lại bản ghi gốc nếu trùng tên chính
    const cleanMatchName = c.name.toLowerCase().split('(')[0].trim();
    if (!uniqueMap.has(cleanMatchName) && !uniqueMap.has(c.name.toLowerCase().trim())) {
      uniqueMap.set(c.name.toLowerCase().trim(), c);
    }
  });

  const finalChurches = Array.from(uniqueMap.values());

  console.log(`💾 Đang ghi ${finalChurches.length} bản ghi chuẩn xác vào ${DATA_FILE}...`);
  await fs.writeFile(DATA_FILE, JSON.stringify(finalChurches, null, 2), 'utf-8');
  console.log('🎉 Quá trình đồng bộ và làm sạch dữ liệu hoàn tất thành công!');
}

scrapeChurches();
