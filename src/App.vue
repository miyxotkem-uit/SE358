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
  XCircle
} from 'lucide-vue-next';

import { onMounted } from 'vue';
import { supabase, isSupabaseConfigured } from './lib/supabase';

const activeTab = ref<'volunteers' | 'teams' | 'sponsors' | 'finance'>('volunteers');
const isLiveDbConnected = ref(false);
const liveConnectionNote = ref('');

const systemChecks = ref([
  { name: 'Cơ sở dữ liệu (PostgreSQL / Supabase)', status: isSupabaseConfigured ? 'Đang kiểm tra kết nối...' : 'Chế độ Dữ liệu mẫu (Local Mock)', ok: isSupabaseConfigured },
  { name: 'Quy chuẩn kiểm tra dữ liệu (Zod Validation)', status: 'Sẵn sàng kiểm tra CCCD/SĐT', ok: true },
  { name: 'Đồng bộ Google Sheets & Xuất CSV Excel', status: 'Sẵn sàng xuất file UTF-8', ok: true },
  { name: 'Dịch vụ Email Thông báo (Resend)', status: 'Sẵn sàng kịch bản', ok: true },
]);

onMounted(async () => {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('campaigns').select('id, name, code').limit(1);
      if (!error) {
        isLiveDbConnected.value = true;
        systemChecks.value[0].status = 'Đã kết nối Live Cloud (Supabase)';
        liveConnectionNote.value = `Đã tìm thấy bảng CSDL trực tuyến (${data && data.length ? data[0].code : 'Sẵn sàng nhận dữ liệu'})`;
      } else {
        systemChecks.value[0].status = 'Đã kết nối API (Chưa tạo bảng hoặc đang dùng mock)';
        liveConnectionNote.value = error.message;
      }
    } catch (err: any) {
      systemChecks.value[0].status = 'Lỗi kết nối';
      liveConnectionNote.value = err?.message || 'Không thể kết nối';
    }
  }
});

function handleExportCSV() {
  exportVolunteersToCSV(mockVolunteers, 'DanhSach_TNV_Mau_SE358.csv');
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

            <!-- Export Excel Button for Coordinator -->
            <button
              v-if="activeTab === 'volunteers'"
              @click="handleExportCSV"
              class="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition"
            >
              <Download class="w-3.5 h-3.5 mr-1.5" />
              Xuất Thử Excel (CSV)
            </button>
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
                <th class="px-4 py-3">Đội Hình Đăng Ký</th>
                <th class="px-4 py-3">Kỹ Năng</th>
                <th class="px-4 py-3 text-center">Trạng Thái</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="v in mockVolunteers" :key="v.id" class="hover:bg-slate-50 transition">
                <td class="px-4 py-3 font-mono font-semibold text-slate-800">{{ v.student_id }}</td>
                <td class="px-4 py-3 font-medium text-slate-900">{{ v.full_name }}</td>
                <td class="px-4 py-3 text-slate-600">{{ v.university }} ({{ v.faculty }})</td>
                <td class="px-4 py-3 font-mono text-slate-700">{{ v.phone }}</td>
                <td class="px-4 py-3 text-emerald-700 font-medium">{{ v.team?.name }}</td>
                <td class="px-4 py-3 text-slate-500 max-w-xs truncate">{{ v.skills }}</td>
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
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
      <p>SE358 • Đồ án môn học • Cổng thông tin Chiến dịch Tình nguyện Mùa hè</p>
    </footer>
  </div>
</template>
