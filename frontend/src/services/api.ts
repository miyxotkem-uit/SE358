import { 
  CampaignSummary, 
  ShiftDetail, 
  RegistrationView, 
  AttendanceItem, 
  CampaignReportMetrics 
} from '../types';

const API_BASE = '/api/v1';

export async function fetchPublicCampaigns(fromDate?: string, toDate?: string, hasSlots?: boolean): Promise<CampaignSummary[]> {
  try {
    const params = new URLSearchParams();
    if (fromDate) params.append('fromDate', fromDate);
    if (toDate) params.append('toDate', toDate);
    if (hasSlots) params.append('hasSlots', 'true');

    const res = await fetch(`${API_BASE}/public/campaigns?${params.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch public campaigns');
    return await res.json();
  } catch (err) {
    console.warn('API error, using mock fallback:', err);
    return [
      {
        id: 'c0000000-0000-0000-0000-000000000001',
        code: 'MHX-2026',
        title: 'Mùa Hè Xanh 2026 - Tỉnh Bến Tre',
        description: 'Chiến dịch tình nguyện Mùa Hè Xanh tại các xã nông thôn huyện Ba Tri.',
        location: 'Tỉnh Bến Tre',
        startDate: '2026-07-01',
        endDate: '2026-07-31',
        status: 'PUBLISHED',
        totalShifts: 3,
        totalCapacity: 30,
        confirmedRegistrations: 2,
        remainingSlots: 28
      },
      {
        id: 'c0000000-0000-0000-0000-000000000002',
        code: 'TSMT-2026',
        title: 'Tiếp Sức Mùa Thi 2026 - TP.HCM',
        description: 'Hỗ trợ thí sinh và phụ huynh trong kỳ thi Tốt nghiệp THPT 2026.',
        location: 'TP. Hồ Chí Minh',
        startDate: '2026-06-25',
        endDate: '2026-06-29',
        status: 'PUBLISHED',
        totalShifts: 2,
        totalCapacity: 40,
        confirmedRegistrations: 10,
        remainingSlots: 30
      }
    ];
  }
}

export async function fetchCampaignShifts(campaignId: string): Promise<ShiftDetail[]> {
  try {
    const res = await fetch(`${API_BASE}/public/campaigns/${campaignId}`);
    if (!res.ok) throw new Error('Failed to fetch shifts');
    return await res.json();
  } catch (err) {
    console.warn('API error, using mock shifts fallback:', err);
    return [
      {
        id: 's0000000-0000-0000-0000-000000000001',
        campaignId,
        name: 'Ca Sáng: Hướng dẫn VNeID xã Hòa Lộc',
        location: 'UBND Xã Hòa Lộc, Huyện Ba Tri',
        startTime: '2026-07-05T07:30:00+07:00',
        endTime: '2026-07-05T11:30:00+07:00',
        registrationOpenAt: '2026-06-01T08:00:00+07:00',
        registrationCloseAt: '2026-07-04T18:00:00+07:00',
        transferCancelDeadline: '2026-07-04T12:00:00+07:00',
        capacity: 10,
        confirmedCount: 2,
        remainingSlots: 8,
        status: 'SCHEDULED',
        version: 0
      },
      {
        id: 's0000000-0000-0000-0000-000000000002',
        campaignId,
        name: 'Ca Chiều: Tập huấn an toàn mạng cho học sinh',
        location: 'Trường THCS Hòa Lộc, Ba Tri',
        startTime: '2026-07-05T13:30:00+07:00',
        endTime: '2026-07-05T17:00:00+07:00',
        registrationOpenAt: '2026-06-01T08:00:00+07:00',
        registrationCloseAt: '2026-07-04T18:00:00+07:00',
        transferCancelDeadline: '2026-07-04T12:00:00+07:00',
        capacity: 15,
        confirmedCount: 0,
        remainingSlots: 15,
        status: 'SCHEDULED',
        version: 0
      }
    ];
  }
}

export async function registerShift(shiftId: string, userId: string): Promise<any> {
  const res = await fetch(`${API_BASE}/shifts/${shiftId}/registrations`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId,
      'Idempotency-Key': `reg-${userId}-${shiftId}-${Date.now()}`
    }
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Đăng ký không thành công');
  return data;
}

export async function fetchMyRegistrations(userId: string): Promise<RegistrationView[]> {
  try {
    const res = await fetch(`${API_BASE}/me/registrations`, {
      headers: { 'X-User-Id': userId }
    });
    if (!res.ok) throw new Error('Failed to fetch my registrations');
    return await res.json();
  } catch (err) {
    return [
      {
        id: 'r0000000-0000-0000-0000-000000000001',
        shiftId: 's0000000-0000-0000-0000-000000000001',
        campaignId: 'c0000000-0000-0000-0000-000000000001',
        campaignTitle: 'Mùa Hè Xanh 2026 - Tỉnh Bến Tre',
        shiftName: 'Ca Sáng: Hướng dẫn VNeID xã Hòa Lộc',
        location: 'UBND Xã Hòa Lộc, Huyện Ba Tri',
        startTime: '2026-07-05T07:30:00+07:00',
        endTime: '2026-07-05T11:30:00+07:00',
        transferCancelDeadline: '2026-07-04T12:00:00+07:00',
        status: 'CONFIRMED',
        attendanceStatus: 'UNMARKED',
        createdAt: '2026-06-15T09:00:00+07:00'
      }
    ];
  }
}

export async function cancelRegistration(registrationId: string, userId: string, reason: string): Promise<any> {
  const res = await fetch(`${API_BASE}/registrations/${registrationId}/cancel`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId
    },
    body: JSON.stringify({ reason })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Hủy không thành công');
  return data;
}

export async function fetchShiftAttendance(shiftId: string): Promise<AttendanceItem[]> {
  try {
    const res = await fetch(`${API_BASE}/shifts/${shiftId}/attendance`);
    if (!res.ok) throw new Error('Failed to fetch attendance');
    return await res.json();
  } catch (err) {
    return [
      {
        attendanceId: 'a1',
        registrationId: 'r0000000-0000-0000-0000-000000000001',
        userId: 'u1',
        fullName: 'Lê Hoàng Nam',
        email: 'tnv.nguyena@uit.edu.vn',
        phone: '0987654321',
        status: 'UNMARKED',
        version: 0
      },
      {
        attendanceId: 'a2',
        registrationId: 'r0000000-0000-0000-0000-000000000002',
        userId: 'u2',
        fullName: 'Phạm Minh Trang',
        email: 'tnv.tranb@uit.edu.vn',
        phone: '0978123456',
        status: 'PRESENT',
        version: 1
      }
    ];
  }
}

export async function updateAttendance(registrationId: string, status: string, reason?: string): Promise<any> {
  const res = await fetch(`${API_BASE}/registrations/${registrationId}/attendance`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, reason, expectedVersion: 0 })
  });
  return await res.json();
}

export async function fetchCampaignReport(campaignId: string): Promise<CampaignReportMetrics> {
  try {
    const res = await fetch(`${API_BASE}/campaigns/${campaignId}/report`);
    if (!res.ok) throw new Error('Failed to fetch report');
    return await res.json();
  } catch (err) {
    return {
      campaignId,
      uniqueVolunteers: 28,
      totalValidRegistrations: 34,
      presentCount: 30,
      absentCount: 4,
      attendanceRate: 88.2,
      completedShifts: 4,
      totalShifts: 6
    };
  }
}
