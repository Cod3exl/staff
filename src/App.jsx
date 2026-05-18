import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import MarkAttendance from './pages/MarkAttendance';
import Directory from './pages/Directory';
import Salary from './pages/Salary';
import Leave from './pages/Leave';

function App() {
  return (
    <Routes>
      <Route path="/staff" element={<Layout />}>
        <Route index element={<Navigate to="/staff/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="attendance" element={<MarkAttendance />} />
        <Route path="directory" element={<Directory />} />
        <Route path="salary" element={<Salary />} />
        <Route path="leave" element={<Leave />} />
      </Route>
      <Route path="*" element={<Navigate to="/staff/dashboard" replace />} />
    </Routes>
  );
}

export default App;
