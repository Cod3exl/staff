import { useState, useMemo } from 'react';
import { Search, Plus, UserPlus } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import StatusBadge from '../components/ui/StatusBadge';
import { staffMembers as initialStaff, roles, salaryByRole } from '../data/staff';

function getInitials(name) {
  return name.split(' ').map((n) => n[0]).join('');
}

export default function Directory() {
  const [staff, setStaff] = useState(initialStaff);
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [newStaff, setNewStaff] = useState({
    name: '',
    phone: '',
    role: 'Salesperson',
    branch: 'Alkapuri',
    joiningDate: '',
    baseSalary: '',
  });

  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      const matchesBranch = branchFilter === 'All' || s.branch === branchFilter;
      const matchesRole = roleFilter === 'All' || s.role === roleFilter;
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      const matchesSearch =
        search === '' ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.role.toLowerCase().includes(search.toLowerCase());
      return matchesBranch && matchesRole && matchesStatus && matchesSearch;
    });
  }, [staff, search, branchFilter, roleFilter, statusFilter]);

  const handleAddStaff = () => {
    if (!newStaff.name || !newStaff.phone || !newStaff.joiningDate) return;

    const nextId = `S${String(staff.length + 1).padStart(2, '0')}`;
    const salary = newStaff.baseSalary
      ? parseInt(newStaff.baseSalary)
      : salaryByRole[newStaff.role] || 20000;

    const staffMember = {
      id: nextId,
      name: newStaff.name,
      role: newStaff.role,
      branch: newStaff.branch,
      phone: newStaff.phone,
      joiningDate: newStaff.joiningDate,
      baseSalary: salary,
      status: 'Active',
      birthday: null,
      anniversary: newStaff.joiningDate,
    };

    setStaff((prev) => [...prev, staffMember]);
    setNewStaff({ name: '', phone: '', role: 'Salesperson', branch: 'Alkapuri', joiningDate: '', baseSalary: '' });
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
        {/* Search */}
        <div className="relative flex-1 w-full md:max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7A6E5F]" />
          <input
            type="text"
            placeholder="Search by name or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] placeholder:text-[#7A6E5F]/60 focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20 outline-none transition-all duration-200"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="px-3 py-2 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] bg-white focus:border-[#C9A84C] outline-none cursor-pointer transition-all duration-200"
          >
            <option value="All">All Branches</option>
            <option value="Alkapuri">Alkapuri</option>
            <option value="Bhayli">Bhayli</option>
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] bg-white focus:border-[#C9A84C] outline-none cursor-pointer transition-all duration-200"
          >
            <option value="All">All Roles</option>
            {roles.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] bg-white focus:border-[#C9A84C] outline-none cursor-pointer transition-all duration-200"
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {/* Add Staff Button */}
        <Button onClick={() => setShowModal(true)} className="gap-2 whitespace-nowrap">
          <Plus size={16} />
          Add New Staff
        </Button>
      </div>

      {/* Staff Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredStaff.map((member) => (
          <Card key={member.id} className="flex items-start gap-4">
            {/* Avatar */}
            <div className="w-12 h-12 rounded-full bg-[#C9A84C] flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-[#2C2C2C]">
                {getInitials(member.name)}
              </span>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-[#2C2C2C]">{member.name}</h4>
                <span className="font-code text-xs text-[#7A6E5F]">{member.id}</span>
              </div>
              <p className="text-xs text-[#7A6E5F]">{member.role}</p>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium bg-[#EDE8DC] text-[#7A6E5F]">
                  {member.branch}
                </span>
                <StatusBadge status={member.status} />
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-[#7A6E5F]">
                <span>📞 {member.phone}</span>
                <span>Joined: {new Date(member.joiningDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredStaff.length === 0 && (
        <div className="text-center py-12 text-[#7A6E5F]">
          <p className="text-lg">No staff members found</p>
          <p className="text-sm mt-1">Try adjusting your filters</p>
        </div>
      )}

      {/* Add Staff Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Staff">
        <div className="space-y-4">
          <Input
            label="Full Name"
            value={newStaff.name}
            onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
            placeholder="Enter full name"
          />
          <Input
            label="Phone"
            value={newStaff.phone}
            onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
            placeholder="98XXX-XXXXX"
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[#7A6E5F]">Role</label>
            <select
              value={newStaff.role}
              onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
              className="px-4 py-3 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20 outline-none cursor-pointer transition-all duration-200"
            >
              {roles.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[#7A6E5F]">Branch</label>
            <select
              value={newStaff.branch}
              onChange={(e) => setNewStaff({ ...newStaff, branch: e.target.value })}
              className="px-4 py-3 border border-[#E0D8C8] rounded-md text-sm text-[#2C2C2C] focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20 outline-none cursor-pointer transition-all duration-200"
            >
              <option value="Alkapuri">Alkapuri</option>
              <option value="Bhayli">Bhayli</option>
            </select>
          </div>

          <Input
            label="Join Date"
            type="date"
            value={newStaff.joiningDate}
            onChange={(e) => setNewStaff({ ...newStaff, joiningDate: e.target.value })}
          />

          <Input
            label="Base Salary (₹)"
            type="number"
            value={newStaff.baseSalary}
            onChange={(e) => setNewStaff({ ...newStaff, baseSalary: e.target.value })}
            placeholder={`Default: ₹${(salaryByRole[newStaff.role] || 20000).toLocaleString('en-IN')}`}
          />

          <div className="pt-4">
            <Button onClick={handleAddStaff} className="w-full gap-2">
              <UserPlus size={16} />
              Save Staff
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
