import React, { useState, useEffect } from 'react';
import type { Church, VisitLog } from '../types';
import { X, MapPin, Clock, Phone, User, Calendar, Star, CheckCircle2, Trash2, Map as MapIcon } from 'lucide-react';

interface ChurchDetailModalProps {
  church: Church | null;
  onClose: () => void;
  visitLog?: VisitLog;
  onMarkVisited: (churchId: string, visitedAt: string, notes: string, rating?: number) => void;
  onUnmarkVisited: (churchId: string) => void;
}

export const ChurchDetailModal: React.FC<ChurchDetailModalProps> = ({
  church,
  onClose,
  visitLog,
  onMarkVisited,
  onUnmarkVisited,
}) => {
  const [visitedAt, setVisitedAt] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [rating, setRating] = useState<number>(5);

  useEffect(() => {
    if (visitLog) {
      setVisitedAt(visitLog.visitedAt);
      setNotes(visitLog.notes);
      setRating(visitLog.rating || 5);
    } else {
      const today = new Date().toISOString().split('T')[0];
      setVisitedAt(today);
      setNotes('');
      setRating(5);
    }
  }, [visitLog, church]);

  if (!church) return null;

  const isVisited = !!visitLog;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onMarkVisited(church.id, visitedAt, notes, rating);
    alert('Đã lưu thông tin tham dự thành công!');
  };

  const handleUnmark = () => {
    if (confirm('Anh có chắc muốn xóa lịch sử tham dự Hội Thánh này?')) {
      onUnmarkVisited(church.id);
      alert('Đã xóa lịch sử tham dự.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container glass-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className="church-denomination">{church.denomination || 'Hội Thánh Tin Lành'}</span>
            <h2 className="modal-title">{church.name}</h2>
          </div>
          <button className="btn-close" onClick={onClose} title="Đóng">
            <X size={24} />
          </button>
        </div>

        <div className="modal-body scroll-container">
          <div className="route-info-box glass-panel p-4 mb-4 bg-primary/5 rounded-lg border border-primary/20 flex items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="route-icon bg-primary text-white p-2.5 rounded-full shadow-md">
                <MapPin size={22} />
              </div>
              <div>
                <p className="text-xs text-muted font-medium uppercase tracking-wider">📍 Xem trên bản đồ</p>
                <p className="text-sm font-bold text-primary mt-0.5">
                  Kết nối trực tiếp với Google Maps
                </p>
              </div>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(church.name + ' ' + church.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary flex items-center gap-1.5 shadow-md hover:scale-105 transition-transform"
            >
              <MapIcon size={18} />
              <span>Google Maps</span>
            </a>
          </div>

          <div className="detail-section">
            <h3 className="section-title">Thông tin Hội Thánh</h3>
            <div className="detail-list">
              <div className="detail-item">
                <MapPin className="detail-icon" size={18} />
                <span>{church.address}</span>
              </div>
              <div className="detail-item">
                <Clock className="detail-icon" size={18} />
                <span>Giờ nhóm: {church.serviceTimes.join(' • ')}</span>
              </div>
              {church.pastor && (
                <div className="detail-item">
                  <User className="detail-icon" size={18} />
                  <span>Quản nhiệm: {church.pastor}</span>
                </div>
              )}
              {church.contact && (
                <div className="detail-item">
                  <Phone className="detail-icon" size={18} />
                  <span>Liên hệ: {church.contact}</span>
                </div>
              )}
            </div>
          </div>

          <div className="detail-section">
            <div className="section-header-flex">
              <h3 className="section-title">{isVisited ? '🟢 Nhật ký Thờ phượng (Đã đi)' : '🔴 Đăng ký Check-in Chủ Nhật'}</h3>
              {isVisited && (
                <button className="btn-mini btn-danger" onClick={handleUnmark} title="Xóa lịch sử check-in">
                  <Trash2 size={14} /> Xóa Check-in
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className="checkin-form">
              <div className="form-group">
                <label className="form-label">
                  <Calendar size={16} /> Ngày tham dự (Chủ Nhật):
                </label>
                <input
                  type="date"
                  className="form-input"
                  value={visitedAt}
                  onChange={(e) => setVisitedAt(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">
                  <Star size={16} /> Đánh giá trải nghiệm:
                </label>
                <div className="rating-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      className={`star-btn ${star <= rating ? 'star-active' : ''}`}
                      onClick={() => setRating(star)}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Ghi chú cá nhân (Bài giảng, câu Kinh Thánh, cảm nhận):</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  placeholder="Ví dụ: Mục sư giảng về ân điển, Thi-thiên 23. Ban hát dẫn thờ phượng rất phước hạnh..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full mt-4">
                <CheckCircle2 size={18} />
                <span>{isVisited ? 'Cập nhật Nhật ký' : 'Xác nhận Đã tham dự'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
