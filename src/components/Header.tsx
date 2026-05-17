import React from 'react';
import { Search, MapPin, Filter, Church as ChurchIcon, RefreshCw } from 'lucide-react';
import type { FilterState, FilterStatus } from '../types';

interface HeaderProps {
  filter: FilterState;
  setFilter: React.Dispatch<React.SetStateAction<FilterState>>;
  districts: string[];
  lastSyncedAt: string;
  onLiveSync: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  filter,
  setFilter,
  districts,
  lastSyncedAt,
  onLiveSync,
}) => {

  const formattedSyncDate = new Date(lastSyncedAt).toLocaleDateString('vi-VN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <header className="app-header glass-panel">
      <div className="header-top">
        <div className="header-title-container">
          <div className="logo-icon-wrapper">
            <ChurchIcon className="logo-icon" size={28} />
          </div>
          <div>
            <h1 className="app-title">Saigon Church Map</h1>
            <p className="app-subtitle">Khám phá & theo dõi hành trình thờ phượng Chủ Nhật tại TP.HCM</p>
            <div className="sync-status flex items-center gap-2 mt-1 text-xs text-muted">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Dữ liệu danh bạ TLH: {formattedSyncDate}</span>
            </div>
          </div>
        </div>

        <div className="header-actions">
          <button className="btn btn-secondary flex items-center gap-1" onClick={onLiveSync} title="Đồng bộ danh bạ mới nhất từ httlvn.org">
            <RefreshCw size={18} />
            <span>Đồng bộ</span>
          </button>
        </div>
      </div>

      <div className="header-filters">
        <div className="search-bar-wrapper">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="search-input"
            placeholder="Tìm theo tên Hội Thánh, mục sư hoặc địa chỉ..."
            value={filter.searchQuery}
            onChange={(e) => setFilter((prev) => ({ ...prev, searchQuery: e.target.value }))}
          />
        </div>

        <div className="filter-select-wrapper">
          <MapPin className="select-icon" size={18} />
          <select
            className="filter-select"
            value={filter.district}
            onChange={(e) => setFilter((prev) => ({ ...prev, district: e.target.value }))}
          >
            <option value="all">Tất cả Quận / Huyện</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-select-wrapper">
          <Filter className="select-icon" size={18} />
          <select
            className="filter-select"
            value={filter.status}
            onChange={(e) => setFilter((prev) => ({ ...prev, status: e.target.value as FilterStatus }))}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="unvisited">🔴 Chưa đi (Cần khám phá)</option>
            <option value="visited">🟢 Đã đi (Đã check-in)</option>
          </select>
        </div>
      </div>
    </header>
  );
};
