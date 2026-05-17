import React from 'react';
import type { Church, VisitLog } from '../types';
import { MapPin, Clock, CheckCircle2, Flame } from 'lucide-react';

interface ChurchListProps {
  churches: Church[];
  visitedChurches: Record<string, VisitLog>;
  selectedChurch: Church | null;
  onSelectChurch: (church: Church) => void;
}

export const ChurchList: React.FC<ChurchListProps> = ({
  churches,
  visitedChurches,
  selectedChurch,
  onSelectChurch,
}) => {
  return (
    <div className="church-list-container glass-panel">
      <div className="list-header">
        <h3 className="list-title">Danh sách Hội Thánh ({churches.length})</h3>
        <p className="list-subtitle">Chọn để xem chi tiết hoặc định vị trên bản đồ</p>
      </div>

      <div className="church-cards-scroll">
        {churches.length === 0 ? (
          <div className="empty-state">Không tìm thấy Hội Thánh nào phù hợp với bộ lọc hiện tại.</div>
        ) : (
          churches.map((church) => {
            const isVisited = !!visitedChurches[church.id];
            const isSelected = selectedChurch?.id === church.id;

            return (
              <div
                key={church.id}
                className={`church-card ${isVisited ? 'card-visited' : 'card-unvisited'} ${
                  isSelected ? 'card-selected' : ''
                }`}
                onClick={() => onSelectChurch(church)}
              >
                <div className="card-top-row">
                  <span className="church-denomination">{church.denomination || 'Hội Thánh Tin Lành'}</span>
                  <span className={`status-pill ${isVisited ? 'pill-visited' : 'pill-unvisited'}`}>
                    {isVisited ? (
                      <>
                        <CheckCircle2 size={12} /> Đã đi
                      </>
                    ) : (
                      <>
                        <Flame size={12} /> Chưa đi
                      </>
                    )}
                  </span>
                </div>

                <h4 className="church-card-title">{church.name}</h4>

                <p className="church-card-address">
                  <MapPin size={14} className="meta-icon" /> {church.address}
                </p>

                <div className="church-card-footer">
                  <div className="service-time-badge">
                    <Clock size={12} />
                    <span>{church.serviceTimes.join(' • ')}</span>
                  </div>
                  <button className="btn-mini btn-secondary">Chi tiết</button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
