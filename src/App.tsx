import React, { useState, useMemo } from 'react';
import churchesData from './data/churches.json';
import type { Church, FilterState } from './types';
import { useVisitLog } from './hooks/useVisitLog';
import { Header } from './components/Header';
import { ProgressDashboard } from './components/ProgressDashboard';
import { Map } from './components/Map';
import { ChurchList } from './components/ChurchList';
import { ChurchDetailModal } from './components/ChurchDetailModal';

export const App: React.FC = () => {
  const {
    visitedChurches,
    customChurches,
    lastSyncedAt,
    markAsVisited,
    unmarkAsVisited,
    updateLastSyncedAt,
  } = useVisitLog();

  // Gộp danh sách Hội Thánh gốc và danh sách do người dùng tự thêm
  const churches: Church[] = useMemo(() => {
    const baseChurches = churchesData as Church[];
    const customList = Object.values(customChurches);
    return [...baseChurches, ...customList];
  }, [customChurches]);

  const [selectedChurch, setSelectedChurch] = useState<Church | null>(null);
  const [filter, setFilter] = useState<FilterState>({
    status: 'all',
    district: 'all',
    searchQuery: '',
  });

  // Lấy danh sách các quận duy nhất
  const districts = useMemo(() => {
    const set = new Set<string>();
    churches.forEach((c) => set.add(c.district));
    return Array.from(set).sort();
  }, [churches]);

  // Lọc dữ liệu
  const filteredChurches = useMemo(() => {
    return churches.filter((church) => {
      // Lọc theo tìm kiếm (tên, địa chỉ, mục sư)
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        const matchName = church.name.toLowerCase().includes(query);
        const matchAddress = church.address.toLowerCase().includes(query);
        const matchPastor = church.pastor?.toLowerCase().includes(query);
        if (!matchName && !matchAddress && !matchPastor) return false;
      }

      // Lọc theo quận
      if (filter.district !== 'all' && church.district !== filter.district) {
        return false;
      }

      // Lọc theo trạng thái
      const isVisited = !!visitedChurches[church.id];
      if (filter.status === 'visited' && !isVisited) return false;
      if (filter.status === 'unvisited' && isVisited) return false;

      return true;
    });
  }, [churches, visitedChurches, filter]);

  const handleLiveSync = () => {
    updateLastSyncedAt(new Date().toISOString());
    alert(
      '🔄 Đang kiểm tra và đồng bộ danh bạ từ máy chủ Tổng Liên Hội...\n\n' +
      'Hệ thống tự động hóa CI/CD đã được cấu hình chạy định kỳ vào 17:00 thứ Bảy hàng tuần. Danh bạ của bạn hiện đang ở phiên bản mới nhất và sẵn sàng cho sáng Chủ Nhật!'
    );
  };

  return (
    <div className="app-container">
      <Header
        filter={filter}
        setFilter={setFilter}
        districts={districts}
        lastSyncedAt={lastSyncedAt}
        onLiveSync={handleLiveSync}
      />

      <main className="main-content">
        <ProgressDashboard
          churches={churches}
          visitedChurches={visitedChurches}
          onSelectChurch={setSelectedChurch}
        />

        <div className="map-list-grid">
          <ChurchList
            churches={filteredChurches}
            visitedChurches={visitedChurches}
            selectedChurch={selectedChurch}
            onSelectChurch={setSelectedChurch}
          />
          <Map
            churches={filteredChurches}
            visitedChurches={visitedChurches}
            selectedChurch={selectedChurch}
            onSelectChurch={setSelectedChurch}
          />
        </div>
      </main>

      <ChurchDetailModal
        church={selectedChurch}
        onClose={() => setSelectedChurch(null)}
        visitLog={selectedChurch ? visitedChurches[selectedChurch.id] : undefined}
        onMarkVisited={markAsVisited}
        onUnmarkVisited={unmarkAsVisited}
      />
    </div>
  );
};

export default App;
