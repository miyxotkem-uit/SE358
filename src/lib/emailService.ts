// ==============================================================================
// SE358 - CỔNG THÔNG TIN CHIẾN DỊCH TÌNH NGUYỆN MÙA HÈ
// Email Notification Service (Resend Template Builder)
// ==============================================================================

export interface RegistrationEmailParams {
  toEmail: string;
  fullName: string;
  studentId: string;
  teamName: string;
  campaignName: string;
}

export interface ApprovalEmailParams {
  toEmail: string;
  fullName: string;
  teamName: string;
  interviewDate?: string;
  location?: string;
}

/**
 * Tạo nội dung HTML Email xác nhận đã tiếp nhận hồ sơ đăng ký
 */
export function generateRegistrationReceivedEmail(params: RegistrationEmailParams): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #15803d; text-align: center;">XÁC NHẬN ĐĂNG KÝ THÀNH CÔNG</h2>
      <p>Chào bạn <strong>${params.fullName}</strong> (MSSV: ${params.studentId}),</p>
      <p>Ban Chỉ huy <strong>${params.campaignName}</strong> đã nhận được đơn đăng ký tham gia chiến dịch của bạn.</p>
      
      <div style="background-color: #f0fdf4; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Đội hình đăng ký:</strong> ${params.teamName}</p>
        <p style="margin: 5px 0;"><strong>Trạng thái hồ sơ:</strong> <span style="color: #d97706; font-weight: bold;">ĐANG XÉT DUYỆT (PENDING)</span></p>
      </div>

      <p>Bạn có thể tra cứu tiến độ xét duyệt bất cứ lúc nào tại Cổng thông tin chiến dịch bằng MSSV và Số điện thoại của mình.</p>
      <p style="color: #64748b; font-size: 13px; margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 15px;">
        Thư điện tử này được gửi tự động từ Cổng Thông Tin Chiến Dịch Tình Nguyện Mùa Hè.
      </p>
    </div>
  `;
}

/**
 * Tạo nội dung HTML Email chúc mừng trúng tuyển
 */
export function generateApprovalEmail(params: ApprovalEmailParams): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #1d4ed8; text-align: center;">CHÚC MỪNG BẠN ĐÃ TRÚNG TUYỂN CHIẾN SĨ</h2>
      <p>Thân gửi chiến sĩ <strong>${params.fullName}</strong>,</p>
      <p>Ban Chỉ huy chiến dịch nhiệt liệt chúc mừng bạn đã chính thức được chọn vào <strong>${params.teamName}</strong>!</p>
      
      <div style="background-color: #eff6ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
        <p style="margin: 5px 0;"><strong>Thời gian tập huấn / phỏng vấn:</strong> ${params.interviewDate || 'Theo thông báo của Đội trưởng'}</p>
        <p style="margin: 5px 0;"><strong>Địa điểm:</strong> ${params.location || 'Hội trường chính'}</p>
      </div>

      <p>Hãy theo dõi hòm thư và nhóm Zalo của đội hình để nhận các thông tin tập huấn quân số sắp tới.</p>
      <p>Chúc bạn có một mùa hè tình nguyện rực rỡ và nhiều kỷ niệm đẹp!</p>
    </div>
  `;
}
