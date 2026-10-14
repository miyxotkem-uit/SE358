import React, { useState, useEffect } from 'react';
import { RegistrationView } from '../types';
import { fetchMyRegistrations, cancelRegistration } from '../services/api';
import { MapPin, Clock, XCircle, CheckCircle2, AlertCircle } from 'lucide-react';

interface MyScheduleProps {
  userId: string;
}

export const MySchedule: React.FC<MyScheduleProps> = ({ userId }) => {
  const [registrations, setRegistrations] = useState<RegistrationView[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  useEffect(() => {
    loadSchedule();
  }, [userId]);

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const data = await fetchMyRegistrations(userId);
      setRegistrations(data);
    } catch (err: any) {
      setMessage({ type: 'danger', text: 'Không thể tải lịch cá nhân' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (regId: string) => {
    const reason = window.prompt('Nhập lý do hủy đăng ký:');
    if (!reason) return;

    try {
      await cancelRegistration(regId, userId, reason);
      setMessage({ type: 'success', text: 'Đã hủy ca thành công.' });
      loadSchedule();
    } catch (err: any) {
      setMessage({ type: 'danger', text: err.message || 'Không thể hủy ca' });
    }
  };

  return (
    <div className="container">
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Lịch Cá Nhân Của Tôi (F05)</h2>
        <p className="text-muted">Theo dõi lịch trình các ca đã đăng ký, tình trạng điểm danh và hủy ca đúng hạn</p>
      </div>

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible fade show d-flex align-items-center gap-2`} role="alert">
          {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <div>{message.text}</div>
          <button type="button" className="btn-close" onClick={() => setMessage(null)}></button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : registrations.length === 0 ? (
        <div className="card shadow-sm p-5 text-center text-muted">
          Bạn chưa đăng ký ca tình nguyện nào. Hãy sang mục <strong>Cơ hội tình nguyện (F03)</strong> để đăng ký.
        </div>
      ) : (
        <div className="table-responsive bg-white rounded-3 shadow-sm border p-3">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Chiến dịch / Ca hoạt động</th>
                <th>Địa điểm</th>
                <th>Thời gian</th>
                <th>Trạng thái đăng ký</th>
                <th>Điểm danh</th>
                <th className="text-end">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map((reg) => (
                <tr key={reg.id}>
                  <td>
                    <div className="fw-bold">{reg.shiftName}</div>
                    <div className="text-muted small">{reg.campaignTitle}</div>
                  </td>
                  <td>
                    <div className="small d-flex align-items-center gap-1">
                      <MapPin size={14} className="text-danger" /> {reg.location}
                    </div>
                  </td>
                  <td>
                    <div className="small d-flex align-items-center gap-1">
                      <Clock size={14} className="text-primary" /> 
                      {new Date(reg.startTime).toLocaleString('vi-VN')}
                    </div>
                    <div className="text-muted small">
                      Hạn hủy: {new Date(reg.transferCancelDeadline).toLocaleString('vi-VN')}
                    </div>
                  </td>
                  <td>
                    {reg.status === 'CONFIRMED' && <span className="badge bg-success">Đã xác nhận</span>}
                    {reg.status === 'CANCELLED' && <span className="badge bg-secondary">Đã hủy</span>}
                    {reg.status === 'TRANSFERRED' && <span className="badge bg-info">Đã đổi ca</span>}
                  </td>
                  <td>
                    {reg.attendanceStatus === 'UNMARKED' && <span className="badge bg-warning text-dark">Chưa điểm danh</span>}
                    {reg.attendanceStatus === 'PRESENT' && <span className="badge bg-success">Có mặt</span>}
                    {reg.attendanceStatus === 'ABSENT' && <span className="badge bg-danger">Vắng</span>}
                  </td>
                  <td className="text-end">
                    {reg.status === 'CONFIRMED' && (
                      <button 
                        className="btn btn-outline-danger btn-sm d-flex align-items-center gap-1 ms-auto"
                        onClick={() => handleCancel(reg.id)}
                      >
                        <XCircle size={14} /> Hủy đăng ký
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
