import { useState, useMemo } from 'react';
import { Send, CheckCircle, XCircle } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import StatusBadge from '../components/ui/StatusBadge';
import { staffMembers } from '../data/staff';
import { leaveRequests as initialRequests } from '../data/leaveRequests';
import { leaveBalances as initialBalances, leaveEntitlement } from '../data/leaveBalances';

export default function Leave() {
  const [requests, setRequests] = useState(initialRequests);
  const [balances, setBalances] = useState(initialBalances);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    staffId: staffMembers[0].id,
    type: 'Casual',
    from: '',
    to: '',
    reason: '',
  });

  const selectedStaff = staffMembers.find((s) => s.id === form.staffId);
  const selectedBalance = balances.find((b) => b.staffId === form.staffId);

  const calculateDays = (from, to) => {
    if (!from || !to) return 0;
    const start = new Date(from);
    const end = new Date(to);
    const diff = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    return diff > 0 ? diff : 0;
  };

  const handleSubmit = () => {
    setFormError('');

    if (!form.from || !form.to || !form.reason.trim()) {
      setFormError('Please fill all required fields');
      return;
    }

    const startDate = new Date(form.from);
    const endDate = new Date(form.to);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate > endDate) {
      setFormError('Start date must be before or equal to end date');
      return;
    }

    if (startDate < today) {
      setFormError('Cannot apply leave for past dates');
      return;
    }

    const days = calculateDays(form.from, form.to);
    const typeKey = form.type === 'Casual' ? 'casual' : form.type === 'Sick' ? 'sick' : 'earned';
    const balance = selectedBalance?.[typeKey] || 0;

    if (days > balance) {
      setFormError(`Insufficient ${form.type} leave balance. Available: ${balance} days`);
      return;
    }

    const newRequest = {
      id: `LR${String(requests.length + 1).padStart(3, '0')}`,
      staffId: form.staffId,
      staffName: selectedStaff?.name || '',
      type: form.type,
      from: form.from,
      to: form.to,
      days,
      reason: form.reason,
      status: 'Pending',
      appliedOn: new Date().toISOString().split('T')[0],
    };

    setRequests((prev) => [newRequest, ...prev]);
    setForm({ staffId: staffMembers[0].id, type: 'Casual', from: '', to: '', reason: '' });
  };

  const handleApprove = (id) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'Approved' } : r))
    );
  };

  const handleReject = (id) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'Rejected' } : r))
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Apply Leave + Requests Table */}
        <div className="lg:col-span-2 space-y-6">
          {/* Apply Leave Form */}
          <Card>
            <h3 className="text-lg font-heading font-semibold text-[#2C2C2C] mb-4">
              Apply Leave
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[#7A6E5F]">Staff Member</label>
                <select
                  value={form.staffId}
                  onChange={(e) => setForm({ ...form, staffId: e.target.value })}
                  className="px-4 py-3 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] bg-white focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20 outline-none cursor-pointer transition-all duration-200"
                >
                  {staffMembers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[#7A6E5F]">Leave Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="px-4 py-3 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] bg-white focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20 outline-none cursor-pointer transition-all duration-200"
                >
                  <option value="Casual">Casual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Earned">Earned Leave</option>
                </select>
              </div>

              <Input
                label="From Date"
                type="date"
                value={form.from}
                onChange={(e) => setForm({ ...form, from: e.target.value })}
              />

              <Input
                label="To Date"
                type="date"
                value={form.to}
                onChange={(e) => setForm({ ...form, to: e.target.value })}
              />

              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[#7A6E5F]">Reason</label>
                <textarea
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="Enter reason for leave..."
                  rows={3}
                  className="px-4 py-3 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] placeholder:text-[#7A6E5F]/60 focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20 outline-none resize-none transition-all duration-200"
                />
              </div>
            </div>

            {formError && (
              <p className="mt-3 text-sm text-[#B94040] font-medium">{formError}</p>
            )}

            {form.from && form.to && calculateDays(form.from, form.to) > 0 && (
              <p className="mt-3 text-sm text-[#7A6E5F]">
                Duration: <span className="font-semibold text-[#2C2C2C]">{calculateDays(form.from, form.to)} day(s)</span>
              </p>
            )}

            <div className="mt-4">
              <Button onClick={handleSubmit} className="gap-2">
                <Send size={16} />
                Submit Request
              </Button>
            </div>
          </Card>

          {/* Leave Requests Table */}
          <Card className="p-0 overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E0D8C8]">
              <h3 className="text-lg font-heading font-semibold text-[#2C2C2C]">
                Leave Requests
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-[#2C2C2C] text-white">
                    <th className="px-4 py-3 font-semibold text-left">Staff</th>
                    <th className="px-4 py-3 font-semibold text-left">Type</th>
                    <th className="px-4 py-3 font-semibold text-left">From</th>
                    <th className="px-4 py-3 font-semibold text-left">To</th>
                    <th className="px-4 py-3 font-semibold text-center">Days</th>
                    <th className="px-4 py-3 font-semibold text-left">Reason</th>
                    <th className="px-4 py-3 font-semibold text-center">Status</th>
                    <th className="px-4 py-3 font-semibold text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((req, index) => (
                    <tr
                      key={req.id}
                      className={`border-t border-[#E0D8C8] transition-colors duration-150 ${
                        index % 2 === 0 ? 'bg-[#F5F0E8]' : 'bg-[#EDE8DC]'
                      }`}
                    >
                      <td className="px-4 py-3 font-medium text-[#2C2C2C]">{req.staffName}</td>
                      <td className="px-4 py-3 text-[#7A6E5F]">{req.type}</td>
                      <td className="px-4 py-3 text-[#7A6E5F]">
                        {new Date(req.from).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </td>
                      <td className="px-4 py-3 text-[#7A6E5F]">
                        {new Date(req.to).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </td>
                      <td className="px-4 py-3 text-center">{req.days}</td>
                      <td className="px-4 py-3 text-[#7A6E5F] max-w-[200px] truncate">{req.reason}</td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        {req.status === 'Pending' && (
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleApprove(req.id)}
                              className="p-1.5 rounded-md bg-[#4A7C59]/10 text-[#4A7C59] hover:bg-[#4A7C59]/20 transition-all duration-200 cursor-pointer"
                              title="Approve"
                            >
                              <CheckCircle size={16} />
                            </button>
                            <button
                              onClick={() => handleReject(req.id)}
                              className="p-1.5 rounded-md bg-[#B94040]/10 text-[#B94040] hover:bg-[#B94040]/20 transition-all duration-200 cursor-pointer"
                              title="Reject"
                            >
                              <XCircle size={16} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {requests.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-[#7A6E5F]">
                        No leave requests
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Right: Leave Balance Panel */}
        <div className="space-y-4">
          <Card>
            <h3 className="text-lg font-heading font-semibold text-[#2C2C2C] mb-1">
              Leave Balances
            </h3>
            <p className="text-xs text-[#7A6E5F] mb-4">
              Annual: CL {leaveEntitlement.casual} | SL {leaveEntitlement.sick} | EL {leaveEntitlement.earned}
            </p>
            <div className="space-y-3">
              {balances.map((bal) => (
                <div key={bal.staffId} className="p-3 rounded-lg bg-[#EDE8DC]/50">
                  <p className="text-sm font-medium text-[#2C2C2C] mb-1">{bal.staffName}</p>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#4A7C59]" />
                      CL: {bal.casual}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#C9893C]" />
                      SL: {bal.sick}
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#4A6B9C]" />
                      EL: {bal.earned}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
