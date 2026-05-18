import { useState, useMemo } from 'react';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import Button from '../components/ui/Button';
import { staffMembers } from '../data/staff';
import { attendanceRecords } from '../data/attendance';
import { formatINR } from '../utils/currency';
import { calculateDeduction, calculateNetSalary } from '../utils/salaryCalculator';
import { useBranch } from '../context/BranchContext';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function Salary() {
  const { branch } = useBranch();
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [paidStatus, setPaidStatus] = useState({});

  const filteredStaff = useMemo(() => {
    return staffMembers.filter((s) => s.branch === branch);
  }, [branch]);

  const salaryData = useMemo(() => {
    const monthStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}`;

    return filteredStaff.map((staff) => {
      const monthRecords = attendanceRecords.filter(
        (r) => r.staffId === staff.id && r.date.startsWith(monthStr)
      );

      const presentDays = monthRecords.filter((r) => r.status === 'Present').length;
      const halfDays = monthRecords.filter((r) => r.status === 'Half-Day').length;
      const absentDays = monthRecords.filter((r) => r.status === 'Absent').length;
      const leaveDays = monthRecords.filter((r) => r.status === 'Leave').length;

      // Half-days count as 0.5 absent for deduction purposes
      const effectiveAbsent = absentDays + (halfDays * 0.5);
      const daysPresent = presentDays + (halfDays * 0.5);
      const deduction = calculateDeduction(staff.baseSalary, effectiveAbsent);
      const netPay = calculateNetSalary(staff.baseSalary, effectiveAbsent);
      const isPaid = paidStatus[`${staff.id}-${monthStr}`] || false;

      return {
        ...staff,
        daysPresent: Math.round(daysPresent * 10) / 10,
        absentDays: effectiveAbsent,
        deduction,
        netPay,
        isPaid,
        monthKey: `${staff.id}-${monthStr}`,
      };
    });
  }, [filteredStaff, selectedMonth, selectedYear, paidStatus]);

  const totals = useMemo(() => {
    return salaryData.reduce(
      (acc, row) => ({
        totalPayroll: acc.totalPayroll + row.baseSalary,
        totalDeductions: acc.totalDeductions + row.deduction,
        totalDisbursed: acc.totalDisbursed + row.netPay,
      }),
      { totalPayroll: 0, totalDeductions: 0, totalDisbursed: 0 }
    );
  }, [salaryData]);

  const handleMarkPaid = (monthKey) => {
    setPaidStatus((prev) => ({ ...prev, [monthKey]: true }));
  };

  return (
    <div className="space-y-6">
      {/* Month/Year Picker */}
      <Card className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-[#7A6E5F]">Month:</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
            className="px-3 py-2 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] bg-white focus:border-[#C9A84C] outline-none cursor-pointer transition-all duration-200"
          >
            {MONTHS.map((m, i) => (
              <option key={m} value={i}>{m}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-[#7A6E5F]">Year:</label>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="px-3 py-2 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] bg-white focus:border-[#C9A84C] outline-none cursor-pointer transition-all duration-200"
          >
            {[2024, 2025, 2026].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
        <div className="text-sm text-[#7A6E5F] ml-auto">
          Showing: <span className="font-semibold text-[#2C2C2C]">{MONTHS[selectedMonth]} {selectedYear}</span>
        </div>
      </Card>

      {/* Salary Table */}
      <div className="overflow-x-auto rounded-lg border border-[#E0D8C8]">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#2C2C2C] text-white">
              <th className="px-4 py-3 font-semibold text-left">Name</th>
              <th className="px-4 py-3 font-semibold text-left">Role</th>
              <th className="px-4 py-3 font-semibold text-left">Branch</th>
              <th className="px-4 py-3 font-semibold text-right">Days Present</th>
              <th className="px-4 py-3 font-semibold text-right">Base Salary</th>
              <th className="px-4 py-3 font-semibold text-right">Deductions</th>
              <th className="px-4 py-3 font-semibold text-right">Net Pay</th>
              <th className="px-4 py-3 font-semibold text-center">Status</th>
              <th className="px-4 py-3 font-semibold text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {salaryData.map((row, index) => (
              <tr
                key={row.id}
                className={`border-t border-[#E0D8C8] transition-colors duration-150 ${
                  index % 2 === 0 ? 'bg-[#F5F0E8]' : 'bg-[#EDE8DC]'
                }`}
              >
                <td className="px-4 py-3 font-medium text-[#2C2C2C]">{row.name}</td>
                <td className="px-4 py-3 text-[#7A6E5F]">{row.role}</td>
                <td className="px-4 py-3 text-[#7A6E5F]">{row.branch}</td>
                <td className="px-4 py-3 text-right">{row.daysPresent}</td>
                <td className="px-4 py-3 text-right font-code">{formatINR(row.baseSalary)}</td>
                <td className="px-4 py-3 text-right font-code text-[#B94040]">
                  {row.deduction > 0 ? `-${formatINR(row.deduction)}` : '₹0'}
                </td>
                <td className="px-4 py-3 text-right font-code font-semibold">{formatINR(row.netPay)}</td>
                <td className="px-4 py-3 text-center">
                  <StatusBadge status={row.isPaid ? 'Paid' : 'Pending'} />
                </td>
                <td className="px-4 py-3 text-center">
                  {!row.isPaid && (
                    <button
                      onClick={() => handleMarkPaid(row.monthKey)}
                      className="px-3 py-1 text-xs font-semibold rounded-md bg-[#4A7C59] text-white hover:opacity-90 transition-all duration-200 cursor-pointer"
                    >
                      Mark as Paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
          {/* Summary Footer */}
          <tfoot>
            <tr className="bg-[#2C2C2C] text-white font-semibold">
              <td className="px-4 py-3" colSpan={4}>Totals</td>
              <td className="px-4 py-3 text-right font-code">{formatINR(totals.totalPayroll)}</td>
              <td className="px-4 py-3 text-right font-code text-red-300">
                -{formatINR(totals.totalDeductions)}
              </td>
              <td className="px-4 py-3 text-right font-code">{formatINR(totals.totalDisbursed)}</td>
              <td className="px-4 py-3" colSpan={2}></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
