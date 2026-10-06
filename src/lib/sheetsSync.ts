// ==============================================================================
// SE358 - CỔNG THÔNG TIN CHIẾN DỊCH TÌNH NGUYỆN MÙA HÈ
// Google Sheets Synchronization & Excel Export Service
// ==============================================================================

import type { Volunteer } from '../types/database';

export interface SheetRowPayload {
  timestamp: string;
  student_id: string;
  full_name: string;
  citizen_id: string;
  university: string;
  faculty: string;
  phone: string;
  email: string;
  team_name: string;
  skills: string;
  status: string;
}

/**
 * Chuyển đổi đối tượng Volunteer sang dòng dữ liệu tiêu chuẩn cho Google Sheet / Excel
 */
export function formatVolunteerToSheetRow(v: Volunteer): SheetRowPayload {
  return {
    timestamp: new Date(v.created_at).toLocaleString('vi-VN'),
    student_id: v.student_id,
    full_name: v.full_name,
    citizen_id: v.citizen_id,
    university: v.university,
    faculty: v.faculty || '',
    phone: v.phone,
    email: v.email,
    team_name: v.team?.name || 'Chưa phân bổ',
    skills: v.skills || '',
    status: v.status,
  };
}

/**
 * Xuất danh sách TNV thành định dạng CSV để mở ngay trên Excel (hỗ trợ tiếng Việt UTF-8 BOM)
 */
export function exportVolunteersToCSV(volunteers: Volunteer[], filename = 'Danh_Sach_TNV_MuaHeXanh.csv') {
  const headers = [
    'Thời gian đăng ký',
    'MSSV',
    'Họ và tên',
    'Số CCCD',
    'Trường ĐH',
    'Khoa/Ngành',
    'Số điện thoại',
    'Email',
    'Đội hình đăng ký',
    'Kỹ năng',
    'Trạng thái duyệt',
  ];

  const rows = volunteers.map((v) => {
    const data = formatVolunteerToSheetRow(v);
    return [
      `"${data.timestamp}"`,
      `"${data.student_id}"`,
      `"${data.full_name}"`,
      `'${data.citizen_id}`, // Thêm dấu ' để Excel không làm tròn số 0 đầu
      `"${data.university}"`,
      `"${data.faculty}"`,
      `'${data.phone}`,
      `"${data.email}"`,
      `"${data.team_name}"`,
      `"${data.skills.replace(/"/g, '""')}"`,
      `"${data.status}"`,
    ].join(',');
  });

  // \uFEFF là UTF-8 BOM giúp Excel mở tiếng Việt không bị lỗi font
  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
