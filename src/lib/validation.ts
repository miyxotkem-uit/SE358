// ==============================================================================
// SE358 - CỔNG THÔNG TIN CHIẾN DỊCH TÌNH NGUYỆN MÙA HÈ
// Bộ quy chuẩn kiểm tra tính hợp lệ dữ liệu (Zod Validation Schemas)
// ==============================================================================

import { z } from 'zod';

// Regex kiểm tra số điện thoại di động Việt Nam (10 số, đầu 03, 05, 07, 08, 09)
export const VIETNAMESE_PHONE_REGEX = /^(03|05|07|08|09)\d{8}$/;

// Regex kiểm tra Căn cước công dân (12 chữ số)
export const CCCD_REGEX = /^\d{12}$/;

// ------------------------------------------------------------------------------
// 1. SCHEMA FORM ĐĂNG KÝ TÌNH NGUYỆN VIÊN
// ------------------------------------------------------------------------------
export const volunteerRegistrationSchema = z.object({
  campaign_id: z.string().uuid({ message: 'Chiến dịch không hợp lệ.' }),
  team_id: z.string().uuid({ message: 'Vui lòng chọn đội hình / mặt trận tham gia.' }),
  
  full_name: z
    .string()
    .min(3, { message: 'Họ và tên phải có ít nhất 3 ký tự.' })
    .max(100, { message: 'Họ và tên không vượt quá 100 ký tự.' })
    .regex(/^[\p{L}\s]+$/u, { message: 'Họ và tên chỉ được chứa chữ cái và khoảng trắng.' }),

  student_id: z
    .string()
    .trim()
    .min(5, { message: 'Mã số sinh viên (MSSV) không hợp lệ.' })
    .max(20, { message: 'Mã số sinh viên quá dài.' })
    .transform((val) => val.toUpperCase()),

  citizen_id: z
    .string()
    .trim()
    .regex(CCCD_REGEX, { message: 'Số CCCD phải bao gồm đúng 12 chữ số.' }),

  university: z
    .string()
    .min(2, { message: 'Vui lòng nhập trường Đại học / Cao đẳng đang theo học.' }),

  faculty: z.string().optional(),

  email: z
    .string()
    .trim()
    .email({ message: 'Địa chỉ email không đúng định dạng.' }),

  phone: z
    .string()
    .trim()
    .regex(VIETNAMESE_PHONE_REGEX, { message: 'Số điện thoại không đúng định dạng di động Việt Nam (10 số).' }),

  gender: z.enum(['NAM', 'NU', 'KHAC'], {
    errorMap: () => ({ message: 'Vui lòng chọn giới tính.' }),
  }),

  date_of_birth: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Ngày sinh không hợp lệ.',
  }),

  skills: z.string().max(500, { message: 'Kỹ năng ghi chú tối đa 500 ký tự.' }).optional(),
  blood_type: z.enum(['A', 'B', 'AB', 'O', 'CHUA_RO']).optional(),

  student_card_url: z.string().url({ message: 'Link ảnh thẻ sinh viên không hợp lệ.' }).optional(),

  emergency_contact_name: z.string().min(2, { message: 'Vui lòng nhập tên người liên hệ khẩn cấp.' }),
  emergency_contact_phone: z
    .string()
    .regex(VIETNAMESE_PHONE_REGEX, { message: 'Số điện thoại liên hệ khẩn cấp không hợp lệ.' }),
});

export type VolunteerRegistrationInput = z.infer<typeof volunteerRegistrationSchema>;

// ------------------------------------------------------------------------------
// 2. SCHEMA FORM TRA CỨU HỒ SƠ
// ------------------------------------------------------------------------------
export const volunteerLookupSchema = z.object({
  student_id: z
    .string()
    .trim()
    .min(5, { message: 'Vui lòng nhập mã số sinh viên hợp lệ.' })
    .transform((val) => val.toUpperCase()),
  phone: z
    .string()
    .trim()
    .regex(VIETNAMESE_PHONE_REGEX, { message: 'Vui lòng nhập đúng số điện thoại đã đăng ký.' }),
});

export type VolunteerLookupInput = z.infer<typeof volunteerLookupSchema>;
