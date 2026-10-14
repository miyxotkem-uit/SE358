import React from 'react';
import { UserRole } from '../types';
import { ShieldCheck, Users, FileSpreadsheet, Calendar, Search } from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  userRole: UserRole;
  onChangeRole: (role: UserRole) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, onSelectTab, userRole, onChangeRole }) => {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm mb-4">
      <div className="container">
        <a className="navbar-brand d-flex align-items-center gap-2 fw-bold" href="#">
          <span className="badge bg-warning text-dark fs-6">SE358</span>
          <span>Chiến Dịch Mùa Hè</span>
        </a>

        <div className="collapse navbar-collapse show" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <button 
                className={`nav-link btn btn-link text-decoration-none d-flex align-items-center gap-1 ${currentTab === 'campaigns' ? 'active fw-bold text-white border-bottom border-warning border-3' : 'text-white-50'}`}
                onClick={() => onSelectTab('campaigns')}
              >
                <Search size={16} /> F03 Tra cứu cơ hội
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link btn btn-link text-decoration-none d-flex align-items-center gap-1 ${currentTab === 'schedule' ? 'active fw-bold text-white border-bottom border-warning border-3' : 'text-white-50'}`}
                onClick={() => onSelectTab('schedule')}
              >
                <Calendar size={16} /> F05 Lịch cá nhân
              </button>
            </li>
            {(userRole === 'COORDINATOR' || userRole === 'PRIMARY_COORDINATOR') && (
              <li className="nav-item">
                <button 
                  className={`nav-link btn btn-link text-decoration-none d-flex align-items-center gap-1 ${currentTab === 'attendance' ? 'active fw-bold text-white border-bottom border-warning border-3' : 'text-white-50'}`}
                  onClick={() => onSelectTab('attendance')}
                >
                  <Users size={16} /> F06 Điểm danh ca
                </button>
              </li>
            )}
            <li className="nav-item">
              <button 
                className={`nav-link btn btn-link text-decoration-none d-flex align-items-center gap-1 ${currentTab === 'report' ? 'active fw-bold text-white border-bottom border-warning border-3' : 'text-white-50'}`}
                onClick={() => onSelectTab('report')}
              >
                <FileSpreadsheet size={16} /> F07 Số liệu báo cáo
              </button>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2">
            <span className="text-white small d-flex align-items-center gap-1">
              <ShieldCheck size={16} className="text-warning" /> Vai trò:
            </span>
            <select 
              className="form-select form-select-sm bg-dark text-white border-secondary"
              value={userRole}
              onChange={(e) => onChangeRole(e.target.value as UserRole)}
              style={{ width: 'auto' }}
            >
              <option value="VOLUNTEER">Tình nguyện viên</option>
              <option value="COORDINATOR">Điều phối viên</option>
              <option value="PRIMARY_COORDINATOR">Điều phối chính (Admin)</option>
            </select>
          </div>
        </div>
      </div>
    </nav>
  );
};
