import React, { useState, useEffect } from 'react';
import { CampaignReportMetrics } from '../types';
import { fetchCampaignReport } from '../services/api';
import * as XLSX from 'xlsx';
import { Download, FileSpreadsheet, CheckCircle, Users, BarChart3, TrendingUp } from 'lucide-react';

export const ReportSnapshotView: React.FC = () => {
  const [campaignId] = useState('c0000000-0000-0000-0000-000000000001');
  const [metrics, setMetrics] = useState<CampaignReportMetrics | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadReport();
  }, [campaignId]);

  const loadReport = async () => {
    setLoading(true);
    try {
      const data = await fetchCampaignReport(campaignId);
      setMetrics(data);
    } finally {
      setLoading(false);
    }
  };

  // F07: SheetJS xuất XLSX trực tiếp trên trình duyệt
  const exportToExcel = () => {
    if (!metrics) return;

    const reportData = [
      { 'Chỉ số báo cáo': 'Mã chiến dịch', 'Giá trị': metrics.campaignId },
      { 'Chỉ số báo cáo': 'Số TNV đăng ký duy nhất (Unique)', 'Giá trị': metrics.uniqueVolunteers },
      { 'Chỉ số báo cáo': 'Tổng lượt đăng ký hiệu lực', 'Giá trị': metrics.totalValidRegistrations },
      { 'Chỉ số báo cáo': 'Lượt có mặt (PRESENT)', 'Giá trị': metrics.presentCount },
      { 'Chỉ số báo cáo': 'Lượt vắng (ABSENT)', 'Giá trị': metrics.absentCount },
      { 'Chỉ số báo cáo': 'Tỷ lệ tham gia thực tế', 'Giá trị': `${metrics.attendanceRate}%` },
      { 'Chỉ số báo cáo': 'Tiến độ hoàn tất điểm danh ca', 'Giá trị': `${metrics.completedShifts}/${metrics.totalShifts} ca` },
      { 'Chỉ số báo cáo': 'Thời điểm xuất báo cáo', 'Giá trị': new Date().toLocaleString('vi-VN') }
    ];

    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'TongKetChienDich');
    XLSX.writeFile(workbook, `BaoCao_ChienDich_${metrics.campaignId.substring(0, 8)}.xlsx`);
  };

  return (
    <div className="container">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold mb-1">Báo Cáo Số Liệu Chiến Dịch (F07)</h2>
          <p className="text-muted">Xem chỉ số tổng hợp chuẩn hóa và xuất báo cáo Excel (SheetJS XLSX)</p>
        </div>
        <div className="d-flex gap-2">
          <button 
            className="btn btn-success d-flex align-items-center gap-2"
            onClick={exportToExcel}
            disabled={!metrics}
          >
            <Download size={16} /> Xuất file XLSX (SheetJS)
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : metrics && (
        <div className="row g-4">
          <div className="col-md-3">
            <div className="card shadow-sm border-0 rounded-3 p-3 text-center bg-white">
              <div className="text-primary mb-2"><Users size={28} className="mx-auto" /></div>
              <div className="fs-2 fw-bold text-dark">{metrics.uniqueVolunteers}</div>
              <div className="text-muted small">TNV đăng ký duy nhất</div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card shadow-sm border-0 rounded-3 p-3 text-center bg-white">
              <div className="text-info mb-2"><BarChart3 size={28} className="mx-auto" /></div>
              <div className="fs-2 fw-bold text-dark">{metrics.totalValidRegistrations}</div>
              <div className="text-muted small">Lượt đăng ký hiệu lực</div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card shadow-sm border-0 rounded-3 p-3 text-center bg-white">
              <div className="text-success mb-2"><CheckCircle size={28} className="mx-auto" /></div>
              <div className="fs-2 fw-bold text-success">{metrics.presentCount}</div>
              <div className="text-muted small">Lượt có mặt (PRESENT)</div>
            </div>
          </div>

          <div className="col-md-3">
            <div className="card shadow-sm border-0 rounded-3 p-3 text-center bg-white">
              <div className="text-warning mb-2"><TrendingUp size={28} className="mx-auto" /></div>
              <div className="fs-2 fw-bold text-warning">{metrics.attendanceRate}%</div>
              <div className="text-muted small">Tỷ lệ tham gia thực tế</div>
            </div>
          </div>

          <div className="col-12">
            <div className="card shadow-sm border-0 rounded-3 p-4 bg-white">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <FileSpreadsheet className="text-success" /> Tóm tắt thông tin Snapshot công bố
              </h5>
              <div className="table-responsive">
                <table className="table table-bordered mb-0">
                  <tbody>
                    <tr>
                      <th className="w-25 bg-light">Tiến độ chốt ca điểm danh</th>
                      <td><strong>{metrics.completedShifts}</strong> / {metrics.totalShifts} ca đã hoàn thành và chốt danh sách</td>
                    </tr>
                    <tr>
                      <th className="bg-light">Bảo mật dữ liệu cá nhân</th>
                      <td><span className="badge bg-success">Đạt chuẩn F07</span> Snapshot công khai không chứa CCCD, SĐT hoặc email cá nhân</td>
                    </tr>
                    <tr>
                      <th className="bg-light">Trạng thái công bố</th>
                      <td><span className="badge bg-primary">PUBLISHED</span> Báo cáo chính thức có hiệu lực đối chiếu</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
