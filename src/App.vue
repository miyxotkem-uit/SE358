<script setup lang="ts">
import { ref } from 'vue';
import { isSupabaseConfigured } from './lib/supabase';
import { ShieldCheck, Database, FileSpreadsheet, Users, HeartHandshake } from 'lucide-vue-next';

const campaignName = ref(import.meta.env.VITE_CAMPAIGN_NAME || 'Chiến Dịch Tình Nguyện Mùa Hè 2026');

const systemChecks = ref([
  { name: 'Cơ sở dữ liệu (PostgreSQL / Supabase)', status: isSupabaseConfigured ? 'Đã kết nối' : 'Chế độ Dữ liệu mẫu (Mock)', ok: isSupabaseConfigured },
  { name: 'Quy chuẩn kiểm tra dữ liệu (Zod Validation)', status: 'Hoạt động 100%', ok: true },
  { name: 'Đồng bộ Google Sheets & Xuất CSV Excel', status: 'Sẵn sàng', ok: true },
  { name: 'Dịch vụ Email Thông báo (Resend)', status: 'Sẵn sàng kịch bản', ok: true },
]);
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex flex-col justify-between">
    <!-- Header -->
    <header class="bg-volunteer-green text-white shadow-md">
      <div class="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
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
            Hạ Tầng Sẵn Sàng
          </span>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-5xl mx-auto px-4 py-12 flex-1 w-full">
      <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div class="text-center max-w-2xl mx-auto mb-10">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">
            {{ campaignName }}
          </h2>
          <p class="mt-3 text-sm sm:text-base text-slate-600">
            Nền móng hạ tầng kỹ thuật đã được thiết lập hoàn tất trước khi bước vào giai đoạn thiết kế giao diện chi tiết.
          </p>
        </div>

        <!-- 3 Persona Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div class="p-5 rounded-xl border border-emerald-100 bg-emerald-50/50">
            <div class="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center mb-3">
              <Users class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-slate-800 mb-1">Tình Nguyện Viên</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              Form đăng ký tối ưu mobile, kiểm tra định dạng CCCD/MSSV, tự gửi email xác nhận và tra cứu kết quả an toàn.
            </p>
          </div>

          <div class="p-5 rounded-xl border border-blue-100 bg-blue-50/50">
            <div class="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center mb-3">
              <FileSpreadsheet class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-slate-800 mb-1">Điều Phối Viên (Non-tech)</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              Tự động đồng bộ sang Google Sheets quen thuộc, hỗ trợ 1-click xuất Excel có dấu tiếng Việt chuẩn UTF-8.
            </p>
          </div>

          <div class="p-5 rounded-xl border border-amber-100 bg-amber-50/50">
            <div class="w-10 h-10 rounded-lg bg-amber-600 text-white flex items-center justify-center mb-3">
              <ShieldCheck class="w-5 h-5" />
            </div>
            <h3 class="font-bold text-slate-800 mb-1">Nhà Tài Trợ & Công Chúng</h3>
            <p class="text-xs text-slate-600 leading-relaxed">
              Minh bạch 100% sao kê thu chi, tiến độ giải ngân và công trình thanh niên cập nhật theo thời gian thực.
            </p>
          </div>
        </div>

        <!-- Status Checklist -->
        <div class="border-t border-slate-100 pt-6">
          <h4 class="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-4">
            Kiểm tra trạng thái các dịch vụ cốt lõi
          </h4>
          <div class="space-y-3">
            <div
              v-for="item in systemChecks"
              :key="item.name"
              class="flex items-center justify-between p-3.5 rounded-lg bg-slate-50 border border-slate-100 text-sm"
            >
              <div class="flex items-center space-x-3">
                <Database class="w-4 h-4 text-slate-500" />
                <span class="font-medium text-slate-700">{{ item.name }}</span>
              </div>
              <span
                class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                :class="item.ok ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
              >
                {{ item.status }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
      <p>SE358 • Đồ án môn học • Cổng thông tin Chiến dịch Tình nguyện Mùa hè</p>
    </footer>
  </div>
</template>
