import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserCheck, UserX, CalendarOff, ArrowRight, Gift, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import { staffMembers } from '../data/staff';
import { attendanceRecords, getTodayAttendance } from '../data/attendance';
import { useBranch } from '../context/BranchContext';

const COLORS = {
  Present: '#4A7C59',
  Absent: '#B94040',
  'Half-Day': '#C9893C',
  Leave: '#4A6B9C',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { branch } = useBranch();

  const todaySummary = useMemo(() => {
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const branchStaff = staffMembers.filter((s) => branch === 'Alkapuri' ? s.branch === 'Alkapuri' : s.branch === 'Bhayli');
    const branchIds = branchStaff.map((s) => s.id);
    const todayRecords = attendanceRecords.filter((r) => r.date === todayStr && branchIds.includes(r.staffId));

    if (todayRecords.length === 0) {
      // Default display when no records for today yet
      return {
        present: branch === 'Alkapuri' ? 4 : 2,
        absent: branch === 'Alkapuri' ? 1 : 0,
        halfDay: 0,
        leave: branch === 'Alkapuri' ? 0 : 1,
        total: branchStaff.length,
      };
    }

    return {
      present: todayRecords.filter((r) => r.status === 'Present').length,
      absent: todayRecords.filter((r) => r.status === 'Absent').length,
      halfDay: todayRecords.filter((r) => r.status === 'Half-Day').length,
      leave: todayRecords.filter((r) => r.status === 'Leave').length,
      total: branchStaff.length,
    };
  }, [branch]);

  const donutData = [
    { name: 'Present', value: todaySummary.present },
    { name: 'Absent', value: todaySummary.absent },
    { name: 'Half-Day', value: todaySummary.halfDay },
    { name: 'Leave', value: todaySummary.leave },
  ].filter((d) => d.value > 0);

  // Activity feed — last 5 clock-in events
  const activityFeed = useMemo(() => {
    const branchStaff = staffMembers.filter((s) => branch === 'Alkapuri' ? s.branch === 'Alkapuri' : s.branch === 'Bhayli');
    const times = ['09:05 AM', '09:12 AM', '09:15 AM', '09:22 AM', '09:30 AM'];
    return branchStaff.slice(0, 5).map((s, i) => ({
      id: s.id,
      name: s.name,
      role: s.role,
      time: times[i],
      branch: s.branch,
    }));
  }, [branch]);

  // Upcoming occasions (birthdays + anniversaries in next 30 days)
  const upcomingOccasions = useMemo(() => {
    const now = new Date();
    const occasions = [];

    staffMembers.forEach((s) => {
      if (s.birthday) {
        const bday = new Date(s.birthday);
        const thisYearBday = new Date(now.getFullYear(), bday.getMonth(), bday.getDate());
        const diff = (thisYearBday - now) / (1000 * 60 * 60 * 24);
        if (diff >= 0 && diff <= 30) {
          occasions.push({
            name: s.name,
            type: 'Birthday',
            date: thisYearBday.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
            daysAway: Math.ceil(diff),
          });
        }
      }
      if (s.anniversary) {
        const anniv = new Date(s.anniversary);
        const thisYearAnniv = new Date(now.getFullYear(), anniv.getMonth(), anniv.getDate());
        const diff = (thisYearAnniv - now) / (1000 * 60 * 60 * 24);
        if (diff >= 0 && diff <= 30) {
          occasions.push({
            name: s.name,
            type: 'Work Anniversary',
            date: thisYearAnniv.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
            daysAway: Math.ceil(diff),
          });
        }
      }
    });

    return occasions.sort((a, b) => a.daysAway - b.daysAway).slice(0, 3);
  }, []);

  // Monthly attendance heatmap
  const heatmapData = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const branchStaff = staffMembers.filter((s) => branch === 'Alkapuri' ? s.branch === 'Alkapuri' : s.branch === 'Bhayli');
    const branchIds = branchStaff.map((s) => s.id);
    const totalStaff = branchStaff.length;

    const days = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayRecords = attendanceRecords.filter((r) => r.date === dateStr && branchIds.includes(r.staffId));
      const presentCount = dayRecords.filter((r) => r.status === 'Present' || r.status === 'Half-Day').length;
      const percentage = totalStaff > 0 ? (presentCount / totalStaff) * 100 : 0;
      const isSunday = date.getDay() === 0;
      const isFuture = day > now.getDate();

      days.push({
        day,
        dateStr,
        percentage,
        isSunday,
        isFuture,
        dayOfWeek: date.getDay(),
      });
    }
    return days;
  }, [branch]);

  const getHeatmapColor = (percentage, isSunday, isFuture) => {
    if (isFuture) return '#EDE8DC';
    if (isSunday) return '#E0D8C8';
    if (percentage >= 75) return '#4A7C59';
    if (percentage >= 50) return '#C9A84C';
    return '#B94040';
  };

  const statCards = [
    { label: 'Total Staff', value: todaySummary.total, icon: Users, color: '#2C2C2C' },
    { label: 'Present Today', value: todaySummary.present, icon: UserCheck, color: '#4A7C59' },
    { label: 'Absent Today', value: todaySummary.absent, icon: UserX, color: '#B94040' },
    { label: 'On Leave', value: todaySummary.leave, icon: CalendarOff, color: '#4A6B9C' },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${stat.color}15` }}
            >
              <stat.icon size={24} style={{ color: stat.color }} />
            </div>
            <div>
              <p className="text-sm text-[#7A6E5F]">{stat.label}</p>
              <p className="text-2xl font-semibold text-[#2C2C2C]">{stat.value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Charts + Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart */}
        <Card>
          <h3 className="text-lg font-heading font-semibold text-[#2C2C2C] mb-4">
            Today's Attendance
          </h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={donutData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {donutData.map((entry) => (
                    <Cell key={entry.name} fill={COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#F5F0E8',
                    border: '1px solid #E0D8C8',
                    borderRadius: '8px',
                    fontSize: '13px',
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => (
                    <span className="text-sm text-[#2C2C2C]">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Activity Feed */}
        <Card>
          <h3 className="text-lg font-heading font-semibold text-[#2C2C2C] mb-4">
            Recent Clock-Ins
          </h3>
          <div className="space-y-3">
            {activityFeed.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-[#EDE8DC]/50"
              >
                <div className="w-9 h-9 rounded-full bg-[#C9A84C] flex items-center justify-center">
                  <span className="text-xs font-bold text-[#2C2C2C]">
                    {entry.name.split(' ').map((n) => n[0]).join('')}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#2C2C2C] truncate">{entry.name}</p>
                  <p className="text-xs text-[#7A6E5F]">{entry.role} · {entry.branch}</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-[#7A6E5F]">
                  <Clock size={12} />
                  <span>{entry.time}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Occasions + Heatmap Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Occasions */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Gift size={20} className="text-[#C9A84C]" />
            <h3 className="text-lg font-heading font-semibold text-[#2C2C2C]">
              Upcoming Occasions
            </h3>
          </div>
          {upcomingOccasions.length > 0 ? (
            <div className="space-y-3">
              {upcomingOccasions.map((occ, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-[#EDE8DC]/50">
                  <div>
                    <p className="text-sm font-medium text-[#2C2C2C]">{occ.name}</p>
                    <p className="text-xs text-[#7A6E5F]">{occ.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-[#C9A84C]">{occ.date}</p>
                    <p className="text-xs text-[#7A6E5F]">
                      {occ.daysAway === 0 ? 'Today!' : `in ${occ.daysAway} days`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#7A6E5F]">No upcoming occasions in the next 30 days</p>
          )}
        </Card>

        {/* Monthly Attendance Heatmap */}
        <Card>
          <h3 className="text-lg font-heading font-semibold text-[#2C2C2C] mb-4">
            Monthly Attendance Heatmap
          </h3>
          <div className="grid grid-cols-7 gap-1">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="text-center text-xs text-[#7A6E5F] font-medium py-1">
                {d}
              </div>
            ))}
            {/* Empty cells for offset */}
            {Array.from({ length: heatmapData[0]?.dayOfWeek || 0 }).map((_, i) => (
              <div key={`empty-${i}`} className="aspect-square" />
            ))}
            {heatmapData.map((day) => (
              <div
                key={day.day}
                className="aspect-square rounded-sm flex items-center justify-center text-[10px] font-medium text-white transition-all duration-200"
                style={{
                  backgroundColor: getHeatmapColor(day.percentage, day.isSunday, day.isFuture),
                  opacity: day.isFuture ? 0.4 : 1,
                }}
                title={`Day ${day.day}: ${Math.round(day.percentage)}% present`}
              >
                {day.day}
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4 mt-3 text-xs text-[#7A6E5F]">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#4A7C59' }} />
              <span>≥75%</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#C9A84C' }} />
              <span>50-74%</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#B94040' }} />
              <span>&lt;50%</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Action */}
      <div className="flex justify-center">
        <Button onClick={() => navigate('/staff/attendance')} className="gap-2">
          <UserCheck size={18} />
          Mark Today's Attendance
          <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}
