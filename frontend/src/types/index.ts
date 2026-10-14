export interface CampaignSummary {
  id: string;
  code: string;
  title: string;
  description: string;
  location: string;
  startDate: string;
  endDate: string;
  status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
  totalShifts: number;
  totalCapacity: number;
  confirmedRegistrations: number;
  remainingSlots: number;
}

export interface ShiftDetail {
  id: string;
  campaignId: string;
  activityId?: string;
  name: string;
  location: string;
  startTime: string;
  endTime: string;
  registrationOpenAt: string;
  registrationCloseAt: string;
  transferCancelDeadline: string;
  capacity: number;
  confirmedCount: number;
  remainingSlots: number;
  status: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
  version: number;
}

export interface RegistrationView {
  id: string;
  shiftId: string;
  campaignId: string;
  campaignTitle: string;
  shiftName: string;
  location: string;
  startTime: string;
  endTime: string;
  transferCancelDeadline: string;
  status: 'CONFIRMED' | 'CANCELLED' | 'TRANSFERRED';
  attendanceStatus: 'UNMARKED' | 'PRESENT' | 'ABSENT';
  createdAt: string;
}

export interface AttendanceItem {
  attendanceId: string;
  registrationId: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  status: 'UNMARKED' | 'PRESENT' | 'ABSENT';
  reason?: string;
  version: number;
}

export interface CampaignReportMetrics {
  campaignId: string;
  uniqueVolunteers: number;
  totalValidRegistrations: number;
  presentCount: number;
  absentCount: number;
  attendanceRate: number;
  completedShifts: number;
  totalShifts: number;
}

export type UserRole = 'GUEST' | 'VOLUNTEER' | 'COORDINATOR' | 'PRIMARY_COORDINATOR';
