// ==============================================================================
// SE358 - CỔNG THÔNG TIN CHIẾN DỊCH TÌNH NGUYỆN MÙA HÈ
// TypeScript Data Models & Contract
// ==============================================================================

export type CampaignStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED';

export interface Campaign {
  id: string;
  code: string;
  name: string;
  slogan?: string;
  description?: string;
  start_date: string;
  end_date: string;
  registration_deadline: string;
  volunteer_target: number;
  fund_target: number;
  current_fund_raised: number;
  status: CampaignStatus;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  campaign_id: string;
  name: string;
  location: string;
  description?: string;
  quota: number;
  leader_contact?: string;
  display_order: number;
  created_at: string;
}

export type VolunteerStatus = 'PENDING' | 'INTERVIEW' | 'APPROVED' | 'REJECTED' | 'WITHDRAWN';
export type Gender = 'NAM' | 'NU' | 'KHAC';

export interface Volunteer {
  id: string;
  campaign_id: string;
  team_id?: string;
  full_name: string;
  student_id: string; // MSSV
  citizen_id: string; // CCCD
  university: string;
  faculty?: string;
  email: string;
  phone: string;
  gender?: Gender;
  date_of_birth?: string;
  skills?: string;
  blood_type?: string;
  student_card_url?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  status: VolunteerStatus;
  rejection_reason?: string;
  notes?: string;
  is_synced_to_sheets: boolean;
  created_at: string;
  updated_at: string;

  // Joined fields
  team?: Team;
}

export type SponsorTier = 'DIAMOND' | 'GOLD' | 'SILVER' | 'BRONZE' | 'COMPANION';
export type ContributionType = 'MONEY' | 'ITEM' | 'SERVICE';

export interface Sponsor {
  id: string;
  campaign_id: string;
  name: string;
  tier: SponsorTier;
  contribution_type: ContributionType;
  amount: number;
  items_description?: string;
  logo_url: string;
  website_url?: string;
  display_order: number;
  created_at: string;
}

export type TransactionType = 'INCOME' | 'EXPENSE';

export interface FinancialRecord {
  id: string;
  campaign_id: string;
  transaction_type: TransactionType;
  amount: number;
  category: string;
  description: string;
  transaction_date: string;
  invoice_url?: string;
  created_at: string;
}

export interface NewsPost {
  id: string;
  campaign_id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  thumbnail_url?: string;
  author_name: string;
  is_published: boolean;
  published_at?: string;
  created_at: string;
}
