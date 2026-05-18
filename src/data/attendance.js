// Generate attendance records for the current month
function generateAttendanceData() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();

  const staffIds = ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08'];
  const statuses = ['Present', 'Absent', 'Half-Day', 'Leave'];

  const records = [];

  for (let day = 1; day <= today; day++) {
    const date = new Date(year, month, day);
    // Skip Sundays
    if (date.getDay() === 0) continue;

    staffIds.forEach((staffId) => {
      // Weighted random: 75% Present, 8% Absent, 10% Half-Day, 7% Leave
      const rand = Math.random();
      let status;
      if (rand < 0.75) status = 'Present';
      else if (rand < 0.83) status = 'Absent';
      else if (rand < 0.93) status = 'Half-Day';
      else status = 'Leave';

      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      const record = {
        id: `${staffId}-${dateStr}`,
        staffId,
        date: dateStr,
        status,
        clockIn: status === 'Present' || status === 'Half-Day' ? '09:15' : null,
        clockOut: status === 'Present' ? '18:30' : status === 'Half-Day' ? '13:00' : null,
        note: '',
      };

      records.push(record);
    });
  }

  return records;
}

export const attendanceRecords = generateAttendanceData();

// Today's attendance summary
export function getTodayAttendance() {
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const todayRecords = attendanceRecords.filter((r) => r.date === todayStr);

  return {
    present: todayRecords.filter((r) => r.status === 'Present').length,
    absent: todayRecords.filter((r) => r.status === 'Absent').length,
    halfDay: todayRecords.filter((r) => r.status === 'Half-Day').length,
    leave: todayRecords.filter((r) => r.status === 'Leave').length,
    total: 8,
  };
}

// Get attendance for a specific staff member in current month
export function getStaffMonthlyAttendance(staffId) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;

  return attendanceRecords.filter(
    (r) => r.staffId === staffId && r.date.startsWith(monthStr)
  );
}
