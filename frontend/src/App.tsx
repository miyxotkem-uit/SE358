import React, { useState } from 'react';
import { UserRole } from './types';
import { Navbar } from './components/Navbar';
import { PublicCampaigns } from './pages/PublicCampaigns';
import { MySchedule } from './pages/MySchedule';
import { AttendanceManagement } from './pages/AttendanceManagement';
import { ReportSnapshotView } from './pages/ReportSnapshotView';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('campaigns');
  const [userRole, setUserRole] = useState<UserRole>('VOLUNTEER');
  
  // Default mock user for testing
  const currentUserId = userRole === 'PRIMARY_COORDINATOR' 
    ? 'a0000000-0000-0000-0000-000000000001'
    : userRole === 'COORDINATOR'
    ? 'a0000000-0000-0000-0000-000000000002'
    : 'a0000000-0000-0000-0000-000000000003';

  return (
    <div className="min-vh-100 bg-light d-flex flex-column">
      <Navbar 
        currentTab={currentTab} 
        onSelectTab={setCurrentTab} 
        userRole={userRole} 
        onChangeRole={setUserRole} 
      />

      <main className="flex-grow-1 pb-5">
        {currentTab === 'campaigns' && <PublicCampaigns userId={currentUserId} />}
        {currentTab === 'schedule' && <MySchedule userId={currentUserId} />}
        {currentTab === 'attendance' && <AttendanceManagement />}
        {currentTab === 'report' && <ReportSnapshotView />}
      </main>

      <footer className="bg-white border-top py-3 text-center text-muted small mt-auto">
        <div className="container">
          SE358 - Cổng Thông Tin Chiến Dịch Tình Nguyện Mùa Hè | Kiến trúc E3 (Spring Boot 3 + PostgreSQL Supabase + React)
        </div>
      </footer>
    </div>
  );
};
