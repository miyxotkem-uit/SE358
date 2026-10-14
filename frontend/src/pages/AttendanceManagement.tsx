import React, { useState, useEffect } from 'react';
import { AttendanceItem } from '../types';
import { fetchShiftAttendance, updateAttendance } from '../services/api';
import { Check, X, AlertCircle, CheckCircle2 } from 'lucide-react';

export const AttendanceManagement: React.FC = () => {
  const [shiftId, setShiftId] = useState('s0000000-0000-0000-0000-000000000001');
  const [attendances, setAttendances] = useState<AttendanceItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);

  useEffect(() => {
    loadAttendance();
  }, [shiftId]);

  const loadAttendance = async () => {
    setLoading(true);
    try {
      const data = await fetchShiftAttendance(shiftId);
      setAttendances(data);
    } catch (err: any) {
      setMessage({ type: 'danger', text: 'Không thể tải danh sách điểm danh' });
    } finally {
      setLoading(false);
    }
  };

  const handleMark = async (regId: string, status: 'PRESENT' | 'ABSENT') => {
    try {
      await updateAttendance(regId, status);
      setMessage({ type: 'success', text: `Đã ghi nhận: ${status === 'PRESENT' ? 'CÓ MẶT' : 'VẮNG'}` });
      loadAttendance();
    } catch (err: any) {
      setMessage({ type: 'danger', text: err.message || 'Lỗi cập nhật điểm danh' });
    }
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Quản Lý Điểm Danh Ca (F06)</h2>
          <p className="text-muted">Dành cho Điều phối viên ghi nhận điểm danh, chốt hoặc mở lại ca</p>
        </div>
        <div className="d-flex gap-2">
          <select 
            className="form-select form-select-sm"
            value={shiftId}
            onChange={(e) => setShiftId(e.target.value)}
          >
            <option value="s0000000-0000-0000-0000-000000000001">Ca Sáng: Hướng dẫn VNeID xã Hòa Lộc</option>
            <option value="s0000000-0000-0000-0000-000000000002">Ca Chiều: Tập huấn an toàn mạng</option>
          </select>
        </div>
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
      ) : attendances.length === 0 ? (
        <div className="card shadow-sm p-5 text-center text-muted">
          Chưa có tình nguyện viên nào đăng ký ca này.
        </div>
      ) : (
        <div className="card shadow-sm border-0 rounded-3 overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Họ và tên TNV</th>
                  <th>Email</th>
                  <th>Số điện thoại</th>
                  <th>Trạng thái điểm danh</th>
                  <th className="text-end">Ghi nhận</th>
                </tr>
              </thead>
              <tbody>
                {attendances.map((item) => (
                  <tr key={item.registrationId}>
                    <td className="fw-bold">{item.fullName}</td>
                    <td className="text-muted">{item.email}</td>
                    <td className="text-muted">{item.phone}</td>
                    <td>
                      {item.status === 'UNMARKED' && (
                        <span className="badge bg-warning text-dark">Chưa điểm danh (UNMARKED)</span>
                      )}
                      {item.status === 'PRESENT' && (
                        <span className="badge bg-success">Có mặt (PRESENT)</span>
                      )}
                      {item.status === 'ABSENT' && (
                        <span className="badge bg-danger">Vắng (ABSENT)</span>
                      )}
                    </td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button 
                          className={`btn ${item.status === 'PRESENT' ? 'btn-success' : 'btn-outline-success'}`}
                          onClick={() => handleMark(item.registrationId, 'PRESENT')}
                        >
                          <Check size={14} /> Có mặt
                        </button>
                        <button 
                          className={`btn ${item.status === 'ABSENT' ? 'btn-danger' : 'btn-outline-danger'}`}
                          onClick={() => handleMark(item.registrationId, 'ABSENT')}
                        >
                          <X size={14} /> Vắng
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
