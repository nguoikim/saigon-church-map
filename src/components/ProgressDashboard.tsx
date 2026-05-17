import React from 'react';
import type { Church, VisitLog } from '../types';
import { CheckCircle2, Flame, MapPin, Calendar } from 'lucide-react';

interface ProgressDashboardProps {
  churches: Church[];
  visitedChurches: Record<string, VisitLog>;
  onSelectChurch: (church: Church) => void;
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  churches,
  visitedChurches,
  onSelectChurch,
}) => {
  const total = churches.length;
  const visitedCount = Object.keys(visitedChurches).length;
  const unvisitedCount = total - visitedCount;
  const percentage = total > 0 ? Math.round((visitedCount / total) * 100) : 0;

  // Lấy danh sách chưa đi nổi bật (lấy 4 nơi)
  const unvisitedList = churches.filter((c) => !visitedChurches[c.id]).slice(0, 4);

  // Lấy danh sách đã đi gần đây
  const visitedList = churches
    .filter((c) => visitedChurches[c.id])
    .sort((a, b) => {
      const dateA = visitedChurches[a.id]?.visitedAt || '';
      const dateB = visitedChurches[b.id]?.visitedAt || '';
      return dateB.localeCompare(dateA);
    })
    .slice(0, 4);

  return (
    <div className="dashboard-grid">
      <div className="stat-card glass-panel premium-gradient">
        <div className="stat-header">
          <h3 className="stat-title">Tiến độ thăm viếng</h3>
          <span className="stat-badge">{percentage}%</span>
        </div>
        <div className="progress-bar-container">
          <div className="progress-bar-fill" style={{ width: `${percentage}%` }}></div>
        </div>
        <div className="stat-counters">
          <div className="counter-item">
            <span className="counter-label">Tổng số Hội Thánh</span>
            <span className="counter-value">{total}</span>
          </div>
          <div className="counter-item">
            <span className="counter-label">🟢 Đã tham dự</span>
            <span className="counter-value visited-text">{visitedCount}</span>
          </div>
          <div className="counter-item">
            <span className="counter-label">🔴 Chưa đến</span>
            <span className="counter-value unvisited-text">{unvisitedCount}</span>
          </div>
        </div>
      </div>

      <div className="stat-card glass-panel">
        <div className="card-header-flex">
          <Flame className="unvisited-icon" size={20} />
          <h3 className="card-title">Gợi ý Chủ Nhật này (Chưa đi)</h3>
        </div>
        {unvisitedList.length === 0 ? (
          <p className="empty-state">Tuyệt vời! Anh đã thăm viếng toàn bộ danh sách Hội Thánh.</p>
        ) : (
          <div className="quick-list">
            {unvisitedList.map((c) => (
              <div key={c.id} className="quick-list-item unvisited-item" onClick={() => onSelectChurch(c)}>
                <div className="item-info">
                  <h4 className="item-name">{c.name}</h4>
                  <p className="item-desc">
                    <MapPin size={12} /> {c.district} • Giờ nhóm: {c.serviceTimes[0]}
                  </p>
                </div>
                <button className="btn-mini btn-pulse">Khám phá</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="stat-card glass-panel">
        <div className="card-header-flex">
          <CheckCircle2 className="visited-icon" size={20} />
          <h3 className="card-title">Nhật ký gần đây</h3>
        </div>
        {visitedList.length === 0 ? (
          <p className="empty-state">Anh chưa đánh dấu tham dự Hội Thánh nào. Hãy chọn trên bản đồ để check-in nhé!</p>
        ) : (
          <div className="quick-list">
            {visitedList.map((c) => {
              const log = visitedChurches[c.id];
              return (
                <div key={c.id} className="quick-list-item visited-item" onClick={() => onSelectChurch(c)}>
                  <div className="item-info">
                    <h4 className="item-name">{c.name}</h4>
                    <p className="item-desc">
                      <Calendar size={12} /> {log.visitedAt} {log.rating ? `• ${'★'.repeat(log.rating)}` : ''}
                    </p>
                  </div>
                  <span className="visited-badge">Đã đi</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
