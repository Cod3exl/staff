import { useState, useMemo } from 'react';
import { Check, Save } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { staffMembers } from '../data/staff';

const STATUS_OPTIONS = ['Present', 'Absent', 'Half-Day', 'Leave'];

const STATUS_COLORS = {
  Present: '#4A7C59',
  Absent: '#B94040',
  'Half-Day': '#C9893C',
  Leave: '#4A6B9C',
};

function getInitials(name) {
  return name.split(' ').map((n) => n[0]).join('');
}

function formatDateDisplay(date) {
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function MarkAttendance() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [branchFilter, setBranchFilter] = useState('All');
  const [attendance, setAttendance] = useState(() => {
    const initial = {};
    staffMembers.forEach((s) => {
      initial[s.id] = {
        status: 'Present',
        clockIn: '09:15',
        clockOut: '18:30',
        note: '',
      };
    });
    return initial;
  });
  const [showToast, setShowToast] = useState(false);

  const filteredStaff = useMemo(() => {
    if (branchFilter === 'All') return staffMembers;
    return staffMembers.filter((s) => s.branch === branchFilter);
  }, [branchFilter]);

  const summary = useMemo(() => {
    const counts = { Present: 0, Absent: 0, 'Half-Day': 0, Leave: 0 };
    filteredStaff.forEach((s) => {
      const status = attendance[s.id]?.status || 'Present';
      counts[status]++;
    });
    return counts;
  }, [attendance, filteredStaff]);

  const handleStatusChange = (staffId, status) => {
    setAttendance((prev) => ({
      ...prev,
      [staffId]: { ...prev[staffId], status },
    }));
  };

  const handleTimeChange = (staffId, field, value) => {
    setAttendance((prev) => ({
      ...prev,
      [staffId]: { ...prev[staffId], [field]: value },
    }));
  };

  const handleNoteChange = (staffId, value) => {
    setAttendance((prev) => ({
      ...prev,
      [staffId]: { ...prev[staffId], note: value },
    }));
  };

  const handleSave = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const displayDate = formatDateDisplay(new Date(selectedDate));

  return (
    <div className="space-y-6 pb-24">
      {/* Date Selector + Branch Filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-[#7A6E5F]">Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-4 py-2 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20 outline-none transition-all duration-200"
          />
          <span className="text-sm font-medium text-[#2C2C2C]">{displayDate}</span>
        </div>

        <div className="flex items-center bg-[#EDE8DC] rounded-full p-1">
          {['All', 'Alkapuri', 'Bhayli'].map((b) => (
            <button
              key={b}
              onClick={() => setBranchFilter(b)}
              className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 cursor-pointer ${
                branchFilter === b
                  ? 'bg-[#C9A84C] text-[#2C2C2C] shadow-sm'
                  : 'text-[#7A6E5F] hover:text-[#2C2C2C]'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Staff Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredStaff.map((staff) => {
          const record = attendance[staff.id];
          const showTime = record.status === 'Present' || record.status === 'Half-Day';

          return (
            <Card key={staff.id} className="space-y-4">
              {/* Staff Info */}
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#C9A84C] flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-[#2C2C2C]">
                    {getInitials(staff.name)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#2C2C2C]">{staff.name}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#7A6E5F]">{staff.role}</span>
                    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium bg-[#EDE8DC] text-[#7A6E5F]">
                      {staff.branch}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Toggle Row */}
              <div className="flex flex-wrap gap-2">
                {STATUS_OPTIONS.map((status) => {
                  const isActive = record.status === status;
                  return (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(staff.id, status)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-md transition-all duration-200 cursor-pointer"
                      style={{
                        backgroundColor: isActive ? STATUS_COLORS[status] : '#EDE8DC',
                        color: isActive ? '#FFFFFF' : '#7A6E5F',
                      }}
                    >
                      {status}
                    </button>
                  );
                })}
              </div>

              {/* Clock-In / Clock-Out (only for Present or Half-Day) */}
              {showTime && (
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#7A6E5F]">In:</label>
                    <input
                      type="time"
                      value={record.clockIn || ''}
                      onChange={(e) => handleTimeChange(staff.id, 'clockIn', e.target.value)}
                      className="px-2 py-1 border border-[#E0D8C8] rounded text-xs text-[#2C2C2C] focus:border-[#C9A84C] outline-none transition-all duration-200"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#7A6E5F]">Out:</label>
                    <input
                      type="time"
                      value={record.clockOut || ''}
                      onChange={(e) => handleTimeChange(staff.id, 'clockOut', e.target.value)}
                      className="px-2 py-1 border border-[#E0D8C8] rounded text-xs text-[#2C2C2C] focus:border-[#C9A84C] outline-none transition-all duration-200"
                    />
                  </div>
                </div>
              )}

              {/* Note */}
              <input
                type="text"
                placeholder="Add note (optional)"
                value={record.note}
                onChange={(e) => handleNoteChange(staff.id, e.target.value)}
                className="w-full px-3 py-2 border border-[#E0D8C8] rounded-md text-xs text-[#2C2C2C] placeholder:text-[#7A6E5F]/60 focus:border-[#C9A84C] outline-none transition-all duration-200"
              />
            </Card>
          );
        })}
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 md:left-[240px] bg-[#2C2C2C] border-t border-white/10 px-6 py-4 flex items-center justify-between z-30">
        <div className="flex items-center gap-4 text-sm text-white">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#4A7C59' }} />
            {summary.Present} Present
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#B94040' }} />
            {summary.Absent} Absent
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#C9893C' }} />
            {summary['Half-Day']} Half-Day
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: '#4A6B9C' }} />
            {summary.Leave} Leave
          </span>
        </div>
        <Button onClick={handleSave} className="gap-2">
          <Save size={16} />
          Save Attendance
        </Button>
      </div>

      {/* Success Toast */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 bg-[#4A7C59] text-white px-5 py-3 rounded-lg shadow-lg animate-fade-in">
          <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
            <Check size={14} />
          </div>
          <span className="text-sm font-medium">Attendance saved for {displayDate}</span>
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 300ms ease-out;
        }
      `}</style>
    </div>
  );
}
