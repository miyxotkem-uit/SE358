import React, { useState, useEffect } from 'react';
import { CampaignSummary, ShiftDetail } from '../types';
import { fetchPublicCampaigns, fetchCampaignShifts, registerShift } from '../services/api';
import { Calendar, MapPin, Users, CheckCircle, AlertCircle, Clock, ChevronDown, ChevronUp } from 'lucide-react';

interface PublicCampaignsProps {
  userId: string;
}

export const PublicCampaigns: React.FC<PublicCampaignsProps> = ({ userId }) => {
  const [campaigns, setCampaigns] = useState<CampaignSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [shifts, setShifts] = useState<ShiftDetail[]>([]);
  const [loadingShifts, setLoadingShifts] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  // Filters
  const [hasSlotsOnly, setHasSlotsOnly] = useState(false);

  useEffect(() => {
    loadCampaigns();
  }, [hasSlotsOnly]);

  const loadCampaigns = async () => {
    setLoading(true);
    try {
      const data = await fetchPublicCampaigns(undefined, undefined, hasSlotsOnly);
      setCampaigns(data);
    } catch (err: any) {
      setMessage({ type: 'danger', text: err.message || 'Không thể tải danh sách chiến dịch' });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleShifts = async (campaignId: string) => {
    if (selectedCampaignId === campaignId) {
      setSelectedCampaignId(null);
      setShifts([]);
      return;
    }

    setSelectedCampaignId(campaignId);
    setLoadingShifts(true);
    try {
      const data = await fetchCampaignShifts(campaignId);
      setShifts(data);
    } catch (err: any) {
      setMessage({ type: 'danger', text: 'Không thể tải danh sách ca tình nguyện' });
    } finally {
      setLoadingShifts(false);
    }
  };

  const handleRegister = async (shiftId: string) => {
    setMessage(null);
    try {
      const res = await registerShift(shiftId, userId);
      setMessage({ type: 'success', text: res.message || 'Đăng ký thành công!' });
      // Reload shifts to reflect new remaining slots
      if (selectedCampaignId) {
        const updated = await fetchCampaignShifts(selectedCampaignId);
        setShifts(updated);
      }
    } catch (err: any) {
      setMessage({ type: 'danger', text: err.message || 'Đăng ký thất bại' });
    }
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Cơ Hội Tình Nguyện (F03)</h2>
          <p className="text-muted">Khám phá và đăng ký trực tiếp các ca hoạt động còn chỗ trống</p>
        </div>
        <div className="form-check form-switch">
          <input 
            className="form-check-input" 
            type="checkbox" 
            id="filterSlots" 
            checked={hasSlotsOnly} 
            onChange={(e) => setHasSlotsOnly(e.target.checked)} 
          />
          <label className="form-check-label fw-semibold" htmlFor="filterSlots">Chỉ hiện chiến dịch còn chỗ</label>
        </div>
      </div>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible fade show d-flex align-items-center gap-2`} role="alert">
          {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <div>{message.text}</div>
          <button type="button" className="btn-close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-2 text-muted">Đang tải danh sách chiến dịch...</p>
        </div>
      ) : campaigns.length === 0 ? (
        <div className="card shadow-sm p-5 text-center text-muted">
          Không có chiến dịch nào phù hợp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="row g-4">
          {campaigns.map((camp) => (
            <div key={camp.id} className="col-12">
              <div className="card shadow-sm border-0 rounded-3 overflow-hidden">
                <div className="card-body p-4">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <span className="badge bg-primary-subtle text-primary border border-primary-subtle me-2">{camp.code}</span>
                      <span className={`badge ${camp.status === 'PUBLISHED' ? 'bg-success' : 'bg-secondary'}`}>
                        {camp.status === 'PUBLISHED' ? 'Đang mở đăng ký' : 'Đã đóng'}
                      </span>
                      <h4 className="card-title fw-bold mt-2 mb-1">{camp.title}</h4>
                    </div>
                    <div className="text-end">
                      <span className="fs-5 fw-bold text-success">{camp.remainingSlots}</span>
                      <span className="text-muted small"> / {camp.totalCapacity} chỗ còn lại</span>
                    </div>
                  </div>

                  <p className="card-text text-muted mb-3">{camp.description}</p>

                  <div className="d-flex flex-wrap gap-4 text-muted small mb-3">
                    <span className="d-flex align-items-center gap-1">
                      <MapPin size={16} className="text-danger" /> {camp.location}
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <Calendar size={16} className="text-primary" /> {camp.startDate} đến {camp.endDate}
                    </span>
                    <span className="d-flex align-items-center gap-1">
                      <Clock size={16} className="text-warning" /> {camp.totalShifts} ca hoạt động
                    </span>
                  </div>

                  <button 
                    className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1"
                    onClick={() => handleToggleShifts(camp.id)}
                  >
                    {selectedCampaignId === camp.id ? (
                      <>Ẩn danh sách ca <ChevronUp size={16} /></>
                    ) : (
                      <>Xem {camp.totalShifts} ca tình nguyện <ChevronDown size={16} /></>
                    )}
                  </button>

                  {/* Danh sách ca tình nguyện (F04) */}
                  {selectedCampaignId === camp.id && (
                    <div className="mt-4 pt-3 border-top">
                      <h6 className="fw-bold mb-3 d-flex align-items-center gap-1">
                        <Users size={16} className="text-primary" /> Danh sách ca tình nguyện trực thuộc:
                      </h6>

                      {loadingShifts ? (
                        <div className="text-center py-3">
                          <div className="spinner-border spinner-border-sm text-primary"></div>
                        </div>
                      ) : shifts.length === 0 ? (
                        <p className="text-muted small">Chưa có ca nào được mở cho chiến dịch này.</p>
                      ) : (
                        <div className="row g-3">
                          {shifts.map((shift) => (
                            <div key={shift.id} className="col-md-6">
                              <div className="p-3 border rounded-3 bg-light d-flex flex-column justify-content-between h-100">
                                <div>
                                  <div className="d-flex justify-content-between align-items-start">
                                    <h6 className="fw-bold mb-1">{shift.name}</h6>
                                    <span className={`badge ${shift.remainingSlots > 0 ? 'bg-success-subtle text-success' : 'bg-danger-subtle text-danger'}`}>
                                      {shift.remainingSlots > 0 ? `Còn ${shift.remainingSlots} chỗ` : 'Hết chỗ'}
                                    </span>
                                  </div>
                                  <div className="text-muted small mb-2 d-flex align-items-center gap-1">
                                    <MapPin size={14} /> {shift.location}
                                  </div>
                                  <div className="text-muted small mb-2 d-flex align-items-center gap-1">
                                    <Clock size={14} /> {new Date(shift.startTime).toLocaleString('vi-VN')} - {new Date(shift.endTime).toLocaleTimeString('vi-VN')}
                                  </div>
                                </div>

                                <div className="mt-3 pt-2 border-top d-flex justify-content-between align-items-center">
                                  <span className="text-muted small">Đã đăng ký: {shift.confirmedCount}/{shift.capacity}</span>
                                  <button 
                                    className="btn btn-primary btn-sm px-3"
                                    disabled={shift.remainingSlots <= 0 || shift.status !== 'SCHEDULED'}
                                    onClick={() => handleRegister(shift.id)}
                                  >
                                    Đăng ký giữ chỗ (F04)
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
