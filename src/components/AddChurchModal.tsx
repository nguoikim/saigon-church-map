import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import type { Church } from '../types';

interface AddChurchModalProps {
  onClose: () => void;
  onAdd: (church: Church) => void;
  districts: string[];
}

export const AddChurchModal: React.FC<AddChurchModalProps> = ({ onClose, onAdd, districts }) => {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [district, setDistrict] = useState(districts[0] || 'Quận 1');
  const [pastor, setPastor] = useState('');
  const [contact, setContact] = useState('');
  const [serviceTimesStr, setServiceTimesStr] = useState('08:30, 19:00');
  const [latitude, setLatitude] = useState('10.7769');
  const [longitude, setLongitude] = useState('106.7009');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim()) {
      alert('Vui lòng nhập đầy đủ tên và địa chỉ Hội Thánh!');
      return;
    }

    const newChurch: Church = {
      id: `custom-${Date.now()}`,
      name: name.trim(),
      address: address.trim(),
      district,
      latitude: parseFloat(latitude) || 10.7769,
      longitude: parseFloat(longitude) || 106.7009,
      serviceTimes: serviceTimesStr.split(',').map((s) => s.trim()).filter(Boolean),
      pastor: pastor.trim() || 'Mục sư Quản nhiệm',
      contact: contact.trim() || 'Đang cập nhật',
      denomination: 'Hội Thánh / Điểm nhóm sở tại (Tự thêm)',
    };

    onAdd(newChurch);
    alert('🎉 Đã thêm Hội Thánh sở tại thành công!');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container glass-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title flex items-center gap-2">
            <Plus size={24} className="text-primary" />
            <span>Thêm Hội Thánh / Điểm Nhóm Sở Tại</span>
          </h2>
          <button className="btn-icon" onClick={onClose} title="Đóng">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body space-y-4">
          <div className="form-group">
            <label className="form-label font-semibold">Tên Hội Thánh / Điểm nhóm *</label>
            <input
              type="text"
              className="form-input w-full p-2 rounded bg-body border border-input"
              placeholder="VD: Điểm nhóm Hy Vọng"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label font-semibold">Địa chỉ chi tiết *</label>
            <input
              type="text"
              className="form-input w-full p-2 rounded bg-body border border-input"
              placeholder="VD: 123 Đường ABC, Phường XYZ..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label font-semibold">Quận / Huyện</label>
              <select
                className="form-select w-full p-2 rounded bg-body border border-input"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label font-semibold">Giờ thờ phượng (cách nhau dấu phẩy)</label>
              <input
                type="text"
                className="form-input w-full p-2 rounded bg-body border border-input"
                placeholder="08:30, 19:00"
                value={serviceTimesStr}
                onChange={(e) => setServiceTimesStr(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label font-semibold">Mục sư Quản nhiệm / Đặc trách</label>
              <input
                type="text"
                className="form-input w-full p-2 rounded bg-body border border-input"
                placeholder="VD: Ms Nguyễn Văn A"
                value={pastor}
                onChange={(e) => setPastor(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label font-semibold">Điện thoại liên hệ</label>
              <input
                type="text"
                className="form-input w-full p-2 rounded bg-body border border-input"
                placeholder="VD: 0901234567"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label font-semibold">Vĩ độ (Latitude approx)</label>
              <input
                type="text"
                className="form-input w-full p-2 rounded bg-body border border-input"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label font-semibold">Kinh độ (Longitude approx)</label>
              <input
                type="text"
                className="form-input w-full p-2 rounded bg-body border border-input"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer flex justify-end gap-3 pt-4 border-t border-input">
            <button type="button" className="btn btn-secondary px-4 py-2 rounded" onClick={onClose}>
              Hủy
            </button>
            <button type="submit" className="btn btn-primary px-4 py-2 rounded flex items-center gap-2">
              <Plus size={18} />
              <span>Lưu Hội Thánh</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
