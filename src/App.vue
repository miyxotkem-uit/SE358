<script setup lang="ts">
import { ref } from 'vue';
import { 
  mockCampaign, 
  mockTeams, 
  mockVolunteers, 
  mockSponsors, 
  mockFinancialRecords 
} from './lib/mockData';
import { exportVolunteersToCSV } from './lib/sheetsSync';
import { 
  Database, 
  HeartHandshake, 
  Download,
  Building,
  CheckCircle2,
  Clock,
  XCircle,
  Plus,
  Trash2
} from 'lucide-vue-next';

import { onMounted } from 'vue';
import { supabase, isSupabaseConfigured } from './lib/supabase';

const activeTab = ref<'volunteers' | 'teams' | 'sponsors' | 'finance'>('volunteers');
const isLiveDbConnected = ref(false);
const liveConnectionNote = ref('');
const liveVolunteers = ref<any[]>([]);
const isLoading = ref(false);

// Form thêm mới thử nghiệm
const showAddModal = ref(false);
const newVolunteer = ref({
  full_name: '',
  student_id: '',
  citizen_id: '079204009999',
  phone: '0909123456',
  email: 'test@gm.uit.edu.vn',
  university: 'ĐH Công nghệ Thông tin - ĐHQG-HCM',
  faculty: 'Kỹ thuật Phần mềm',
  skills: 'Lập trình web, hoạt náo viên',
  team_id: '',
  campaign_id: '',
});

const systemChecks = ref([
  { name: 'Cơ sở dữ liệu (PostgreSQL / Supabase)', status: isSupabaseConfigured ? 'Đang kiểm tra kết nối...' : 'Chế độ Dữ liệu mẫu (Local Mock)', ok: isSupabaseConfigured },
  { name: 'Quy chuẩn kiểm tra dữ liệu (Zod Validation)', status: 'Sẵn sàng kiểm tra CCCD/SĐT', ok: true },
  { name: 'Đồng bộ Google Sheets & Xuất CSV Excel', status: 'Sẵn sàng xuất file UTF-8', ok: true },
  { name: 'Dịch vụ Email Thông báo (Resend)', status: 'Sẵn sàng kịch bản', ok: true },
]);

async function fetchVolunteers() {
  if (!isSupabaseConfigured) {
    liveVolunteers.value = mockVolunteers;
    return;
  }
  isLoading.value = true;
  try {
    const { data, error } = await supabase
      .from('volunteers')
      .select('*, team:teams(*)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      liveVolunteers.value = data;
    } else if (error) {
      console.warn('Lưu ý Supabase:', error.message);
      // Chỉ nạp mock nếu bảng chưa tồn tại hoặc bị lỗi
      if (liveVolunteers.value.length === 0) {
        liveVolunteers.value = mockVolunteers;
      }
    }
  } catch (err) {
    console.warn('Lỗi fetchVolunteers:', err);
    if (liveVolunteers.value.length === 0) {
      liveVolunteers.value = mockVolunteers;
    }
  } finally {
    isLoading.value = false;
  }
}

onMounted(async () => {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('campaigns').select('id, name, code').limit(1);
      if (!error) {
        isLiveDbConnected.value = true;
        systemChecks.value[0].status = 'Đã kết nối Live Cloud (Supabase)';
        liveConnectionNote.value = `Đã tìm thấy bảng CSDL trực tuyến (${data && data.length ? data[0].code : 'Sẵn sàng nhận dữ liệu'})`;
        if (data && data.length > 0) {
          newVolunteer.value.campaign_id = data[0].id;
        }
      } else {
        systemChecks.value[0].status = 'Đã kết nối API (Chưa chạy SQL schema)';
        liveConnectionNote.value = error.message;
      }
    } catch (err: any) {
      systemChecks.value[0].status = 'Lỗi kết nối';
      liveConnectionNote.value = err?.message || 'Không thể kết nối';
    }
  }
  await fetchVolunteers();
});

// Thêm thử 1 tình nguyện viên lên Supabase
async function handleAddVolunteer() {
  if (!newVolunteer.value.full_name || !newVolunteer.value.student_id) {
    alert('Vui lòng nhập Họ tên và MSSV!');
    return;
  }

  if (isSupabaseConfigured && isLiveDbConnected.value) {
    // Lấy campaign id và team id nếu chưa có
    let campaignId = newVolunteer.value.campaign_id;
    if (!campaignId) {
      const { data: cData } = await supabase.from('campaigns').select('id').limit(1);
      if (cData && cData.length > 0) campaignId = cData[0].id;
    }

    const { data: tData } = await supabase.from('teams').select('id').limit(1);
    const teamId = tData && tData.length > 0 ? tData[0].id : null;

    const { error } = await supabase.from('volunteers').insert([
      {
        campaign_id: campaignId,
        team_id: teamId,
        full_name: newVolunteer.value.full_name,
        student_id: newVolunteer.value.student_id.toUpperCase(),
        citizen_id: newVolunteer.value.citizen_id,
        phone: newVolunteer.value.phone,
        email: newVolunteer.value.email,
        university: newVolunteer.value.university,
        faculty: newVolunteer.value.faculty,
        skills: newVolunteer.value.skills,
        status: 'PENDING',
      },
    ]);

    if (error) {
      alert(`Lỗi khi thêm vào Supabase: ${error.message}`);
      return;
    }
    alert('✅ Đã thêm hồ sơ TNV thành công lên Supabase Cloud!');
    showAddModal.value = false;
    newVolunteer.value.full_name = '';
    newVolunteer.value.student_id = '';
    await fetchVolunteers();
  } else {
    // Test thêm cục bộ nếu chưa có DB
    liveVolunteers.value.unshift({
      id: String(Date.now()),
      campaign_id: mockCampaign.id,
      full_name: newVolunteer.value.full_name,
      student_id: newVolunteer.value.student_id.toUpperCase(),
      citizen_id: newVolunteer.value.citizen_id,
      phone: newVolunteer.value.phone,
      email: newVolunteer.value.email,
      university: newVolunteer.value.university,
      faculty: newVolunteer.value.faculty,
      skills: newVolunteer.value.skills,
      status: 'PENDING',
      is_synced_to_sheets: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      team: mockTeams[0],
    });
    alert('✅ Đã thêm thành công (Local)!');
    showAddModal.value = false;
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Cập nhật trạng thái duyệt (APPROVE / REJECT)
async function handleUpdateStatus(id: string, newStatus: string) {
  // Cập nhật giao diện lập tức
  const v = liveVolunteers.value.find((item) => item.id === id);
  if (v) v.status = newStatus;

  // Nếu là UUID chuẩn và đang kết nối Supabase, đồng bộ lên đám mây
  if (isSupabaseConfigured && isLiveDbConnected.value && UUID_REGEX.test(id)) {
    try {
      const { error } = await supabase
        .from('volunteers')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) {
        console.warn('Lưu ý khi cập nhật trên Supabase:', error.message);
      }
    } catch (err: any) {
      console.warn('Lỗi đồng bộ cập nhật:', err?.message);
    }
  }
}

// Xóa thử 1 hồ sơ
async function handleDeleteVolunteer(id: string, name: string) {
  if (!confirm(`Bạn có chắc muốn xóa hồ sơ của "${name}"?`)) return;

  // Xóa ngay lập tức khỏi giao diện web
  liveVolunteers.value = liveVolunteers.value.filter((item) => item.id !== id);

  // Nếu là ID UUID chuẩn và đang kết nối Supabase, gửi lệnh xóa lên đám mây
  if (isSupabaseConfigured && isLiveDbConnected.value && UUID_REGEX.test(id)) {
    try {
      const { error } = await supabase.from('volunteers').delete().eq('id', id);
      if (error) {
        alert(`⚠️ Lỗi từ Supabase: ${error.message}\n(Vui lòng mở quyền RLS trên Supabase SQL Editor theo hướng dẫn)`);
      }
    } catch (err: any) {
      alert(`⚠️ Lỗi khi kết nối xóa: ${err?.message}`);
    }
  }
}

function handleExportCSV() {
  exportVolunteersToCSV(liveVolunteers.value, 'DanhSach_TNV_Mau_SE358.csv');
}
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex flex-col justify-between">
    <!-- Header -->
    <header class="bg-volunteer-green text-white shadow-md">
      <div class="max-w-6xl mx-auto px-4 py-5 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <HeartHandshake class="w-8 h-8 text-volunteer-accent" />
          <div>
            <h1 class="text-xl font-bold tracking-tight">SE358 • Cổng Thông Tin Chiến Dịch Hè</h1>
            <p class="text-xs text-green-100 font-medium">Trường ĐH Công nghệ Thông tin - ĐHQG-HCM</p>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-800 text-green-100">
            <span class="w-2 h-2 mr-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Database Mock Ready
          </span>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-6xl mx-auto px-4 py-8 flex-1 w-full space-y-8">
      <!-- Status Card -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-100">
          <div>
            <span class="inline-block px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 mb-2">
              {{ mockCampaign.code }}
            </span>
            <h2 class="text-2xl font-bold text-slate-800">
              {{ mockCampaign.name }}
            </h2>
            <p class="text-sm text-slate-600 mt-1 italic">
              "{{ mockCampaign.slogan }}"
            </p>
          </div>

          <!-- Quick Stats for Sponsor / Coordinator -->
          <div class="flex items-center gap-4 text-right">
            <div class="bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-xl">
              <p class="text-xs text-slate-500 uppercase font-medium">Quỹ đã vận động</p>
              <p class="text-lg font-bold text-emerald-600">
                {{ Number(mockCampaign.current_fund_raised).toLocaleString('vi-VN') }} đ
              </p>
            </div>
            <div class="bg-slate-50 border border-slate-100 px-4 py-2.5 rounded-xl">
              <p class="text-xs text-slate-500 uppercase font-medium">Chỉ tiêu quân số</p>
              <p class="text-lg font-bold text-blue-600">
                {{ mockCampaign.volunteer_target }} Chiến sĩ
              </p>
            </div>
          </div>
        </div>

        <!-- System Checks List -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div
            v-for="item in systemChecks"
            :key="item.name"
            class="p-3 rounded-lg bg-slate-50 border border-slate-100 text-xs flex flex-col justify-between"
          >
            <span class="font-medium text-slate-700 mb-1.5">{{ item.name }}</span>
            <span
              class="inline-block self-start px-2 py-0.5 rounded font-semibold text-[11px]"
              :class="item.ok ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
            >
              {{ item.status }}
            </span>
          </div>
        </div>
      </div>

      <!-- Database Inspector Card -->
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <!-- Tabs & Action Bar -->
        <div class="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
          <div class="flex items-center space-x-2">
            <Database class="w-5 h-5 text-slate-500" />
            <h3 class="font-bold text-slate-800">Kiểm Tra Dữ Liệu Bảng Mẫu</h3>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <div class="inline-flex rounded-lg bg-slate-200 p-1 text-xs font-medium">
              <button
                @click="activeTab = 'volunteers'"
                class="px-3 py-1.5 rounded-md transition-all"
                :class="activeTab === 'volunteers' ? 'bg-white shadow text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'"
              >
                Tình Nguyện Viên ({{ mockVolunteers.length }})
              </button>
              <button
                @click="activeTab = 'teams'"
                class="px-3 py-1.5 rounded-md transition-all"
                :class="activeTab === 'teams' ? 'bg-white shadow text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'"
              >
                Đội Hình ({{ mockTeams.length }})
              </button>
              <button
                @click="activeTab = 'sponsors'"
                class="px-3 py-1.5 rounded-md transition-all"
                :class="activeTab === 'sponsors' ? 'bg-white shadow text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'"
              >
                Nhà Tài Trợ ({{ mockSponsors.length }})
              </button>
              <button
                @click="activeTab = 'finance'"
                class="px-3 py-1.5 rounded-md transition-all"
                :class="activeTab === 'finance' ? 'bg-white shadow text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'"
              >
                Sao Kê Thu Chi ({{ mockFinancialRecords.length }})
              </button>
            </div>

            <!-- Actions for Volunteers -->
            <div v-if="activeTab === 'volunteers'" class="flex items-center gap-2">
              <button
                @click="showAddModal = true"
                class="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
              >
                <Plus class="w-3.5 h-3.5 mr-1" />
                + Thêm Thử 1 TNV
              </button>
              <button
                @click="handleExportCSV"
                class="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition"
              >
                <Download class="w-3.5 h-3.5 mr-1.5" />
                Xuất Thử Excel
              </button>
            </div>
          </div>
        </div>

        <!-- Table 1: Volunteers -->
        <div v-if="activeTab === 'volunteers'" class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="bg-slate-100 text-slate-600 border-b border-slate-200 uppercase font-semibold">
                <th class="px-4 py-3">MSSV</th>
                <th class="px-4 py-3">Họ và Tên</th>
                <th class="px-4 py-3">Trường / Khoa</th>
                <th class="px-4 py-3">Số Điện Thoại</th>
                <th class="px-4 py-3">Đội Hình</th>
                <th class="px-4 py-3 text-center">Trạng Thái</th>
                <th class="px-4 py-3 text-center">Thao Tác Test (Sửa / Xóa)</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="v in liveVolunteers" :key="v.id" class="hover:bg-slate-50 transition">
                <td class="px-4 py-3 font-mono font-semibold text-slate-800">{{ v.student_id }}</td>
                <td class="px-4 py-3 font-medium text-slate-900">{{ v.full_name }}</td>
                <td class="px-4 py-3 text-slate-600">{{ v.university }}</td>
                <td class="px-4 py-3 font-mono text-slate-700">{{ v.phone }}</td>
                <td class="px-4 py-3 text-emerald-700 font-medium">{{ v.team?.name || 'Mặt trận Chuyển đổi số' }}</td>
                <td class="px-4 py-3 text-center">
                  <span
                    v-if="v.status === 'APPROVED'"
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800"
                  >
                    <CheckCircle2 class="w-3 h-3 mr-1" /> Đã Duyệt
                  </span>
                  <span
                    v-else-if="v.status === 'INTERVIEW'"
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-100 text-blue-800"
                  >
                    <Clock class="w-3 h-3 mr-1" /> Phỏng Vấn
                  </span>
                  <span
                    v-else-if="v.status === 'REJECTED'"
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-800"
                  >
                    <XCircle class="w-3 h-3 mr-1" /> Từ Chối
                  </span>
                  <span
                    v-else
                    class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800"
                  >
                    <Clock class="w-3 h-3 mr-1" /> Chờ Duyệt
                  </span>
                </td>
                <td class="px-4 py-3 text-center">
                  <div class="inline-flex items-center space-x-1.5">
                    <button
                      v-if="v.status !== 'APPROVED'"
                      @click="handleUpdateStatus(v.id, 'APPROVED')"
                      title="Duyệt hồ sơ này"
                      class="px-2 py-1 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
                    >
                      Duyệt
                    </button>
                    <button
                      v-if="v.status !== 'REJECTED'"
                      @click="handleUpdateStatus(v.id, 'REJECTED')"
                      title="Từ chối hồ sơ này"
                      class="px-2 py-1 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 transition"
                    >
                      Từ chối
                    </button>
                    <button
                      @click="handleDeleteVolunteer(v.id, v.full_name)"
                      title="Xóa hồ sơ khỏi Database"
                      class="p-1 rounded text-rose-600 hover:bg-rose-50 transition"
                    >
                      <Trash2 class="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Table 2: Teams -->
        <div v-if="activeTab === 'teams'" class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="bg-slate-100 text-slate-600 border-b border-slate-200 uppercase font-semibold">
                <th class="px-4 py-3">Tên Mặt Trận / Đội Hình</th>
                <th class="px-4 py-3">Địa Bàn Hoạt Động</th>
                <th class="px-4 py-3 text-center">Chỉ Tiêu (Quân Số)</th>
                <th class="px-4 py-3">Đội Trưởng Liên Hệ</th>
                <th class="px-4 py-3">Nhiệm Vụ Trọng Tâm</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="t in mockTeams" :key="t.id" class="hover:bg-slate-50 transition">
                <td class="px-4 py-3 font-semibold text-slate-900">{{ t.name }}</td>
                <td class="px-4 py-3 text-slate-600">{{ t.location }}</td>
                <td class="px-4 py-3 text-center font-bold text-blue-700">{{ t.quota }} chiến sĩ</td>
                <td class="px-4 py-3 text-slate-700">{{ t.leader_contact }}</td>
                <td class="px-4 py-3 text-slate-500">{{ t.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Table 3: Sponsors -->
        <div v-if="activeTab === 'sponsors'" class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="bg-slate-100 text-slate-600 border-b border-slate-200 uppercase font-semibold">
                <th class="px-4 py-3">Đơn Vị Tài Trợ</th>
                <th class="px-4 py-3">Hạng Mục</th>
                <th class="px-4 py-3">Giá Trị Tài Trợ</th>
                <th class="px-4 py-3">Chi Tiết Hiện Vật / Cam Kết</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="s in mockSponsors" :key="s.id" class="hover:bg-slate-50 transition">
                <td class="px-4 py-3 font-semibold text-slate-900 flex items-center space-x-2">
                  <Building class="w-4 h-4 text-slate-400" />
                  <span>{{ s.name }}</span>
                </td>
                <td class="px-4 py-3">
                  <span
                    class="px-2 py-0.5 rounded font-bold text-[10px]"
                    :class="s.tier === 'DIAMOND' ? 'bg-cyan-100 text-cyan-800' : 'bg-amber-100 text-amber-800'"
                  >
                    {{ s.tier }}
                  </span>
                </td>
                <td class="px-4 py-3 font-bold text-emerald-700">
                  {{ Number(s.amount).toLocaleString('vi-VN') }} đ
                </td>
                <td class="px-4 py-3 text-slate-600">{{ s.items_description }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Table 4: Finance / Transparency -->
        <div v-if="activeTab === 'finance'" class="overflow-x-auto">
          <table class="w-full text-left text-xs border-collapse">
            <thead>
              <tr class="bg-slate-100 text-slate-600 border-b border-slate-200 uppercase font-semibold">
                <th class="px-4 py-3">Ngày Giao Dịch</th>
                <th class="px-4 py-3">Loại Giao Dịch</th>
                <th class="px-4 py-3">Danh Mục</th>
                <th class="px-4 py-3">Số Tiền</th>
                <th class="px-4 py-3">Nội Dung Chi Tiết</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="f in mockFinancialRecords" :key="f.id" class="hover:bg-slate-50 transition">
                <td class="px-4 py-3 font-mono text-slate-600">{{ f.transaction_date }}</td>
                <td class="px-4 py-3">
                  <span
                    class="px-2 py-0.5 rounded font-bold text-[10px]"
                    :class="f.transaction_type === 'INCOME' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'"
                  >
                    {{ f.transaction_type === 'INCOME' ? 'THU (+)' : 'CHI (-)' }}
                  </span>
                </td>
                <td class="px-4 py-3 font-medium text-slate-800">{{ f.category }}</td>
                <td
                  class="px-4 py-3 font-bold font-mono"
                  :class="f.transaction_type === 'INCOME' ? 'text-emerald-700' : 'text-rose-700'"
                >
                  {{ f.transaction_type === 'INCOME' ? '+' : '-' }}{{ Number(f.amount).toLocaleString('vi-VN') }} đ
                </td>
                <td class="px-4 py-3 text-slate-600">{{ f.description }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal Thêm Thử 1 TNV -->
      <div v-if="showAddModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
        <div class="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
          <div class="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <h3 class="text-base font-bold text-slate-800">Thêm Thử Hồ Sơ Tình Nguyện Viên</h3>
            <button @click="showAddModal = false" class="text-slate-400 hover:text-slate-600">✕</button>
          </div>

          <form @submit.prevent="handleAddVolunteer" class="space-y-3.5 text-xs">
            <div>
              <label class="block font-semibold text-slate-700 mb-1">Họ và Tên *</label>
              <input
                v-model="newVolunteer.full_name"
                type="text"
                required
                placeholder="Ví dụ: Hoàng Văn Nam"
                class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Mã Số Sinh Viên (MSSV) *</label>
                <input
                  v-model="newVolunteer.student_id"
                  type="text"
                  required
                  placeholder="22529999"
                  class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
              <div>
                <label class="block font-semibold text-slate-700 mb-1">Số Điện Thoại</label>
                <input
                  v-model="newVolunteer.phone"
                  type="text"
                  placeholder="0909123456"
                  class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label class="block font-semibold text-slate-700 mb-1">Trường ĐH</label>
              <input
                v-model="newVolunteer.university"
                type="text"
                class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label class="block font-semibold text-slate-700 mb-1">Kỹ Năng / Sở Trường</label>
              <input
                v-model="newVolunteer.skills"
                type="text"
                placeholder="Dạy học, chụp ảnh, truyền thông..."
                class="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div class="pt-3 flex items-center justify-end space-x-2 border-t border-slate-100">
              <button
                type="button"
                @click="showAddModal = false"
                class="px-4 py-2 rounded-lg font-medium text-slate-600 hover:bg-slate-100 transition"
              >
                Hủy
              </button>
              <button
                type="submit"
                class="px-4 py-2 rounded-lg font-semibold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition"
              >
                Lưu vào CSDL
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
      <p>SE358 • Đồ án môn học • Cổng thông tin Chiến dịch Tình nguyện Mùa hè</p>
    </footer>
  </div>
</template>
