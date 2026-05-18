import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const pageTitles = {
  '/staff/dashboard': 'Staff Dashboard',
  '/staff/attendance': 'Mark Attendance',
  '/staff/directory': 'Staff Directory',
  '/staff/salary': 'Salary Management',
  '/staff/leave': 'Leave Management',
};

export default function Layout() {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'Staff';

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <Sidebar />

      {/* Main content area */}
      <div className="md:ml-[240px] pb-20 md:pb-0">
        <Header title={title} />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
