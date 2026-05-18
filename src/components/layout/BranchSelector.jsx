import { useBranch } from '../../context/BranchContext';

const branches = ['Alkapuri', 'Bhayli'];

export default function BranchSelector() {
  const { branch, setBranch } = useBranch();

  return (
    <div className="flex items-center bg-[#EDE8DC] rounded-full p-1">
      {branches.map((b) => (
        <button
          key={b}
          onClick={() => setBranch(b)}
          className={`px-4 py-1.5 text-sm font-medium rounded-full transition-all duration-200 cursor-pointer ${
            branch === b
              ? 'bg-[#C9A84C] text-[#2C2C2C] shadow-sm'
              : 'text-[#7A6E5F] hover:text-[#2C2C2C]'
          }`}
        >
          {b}
        </button>
      ))}
    </div>
  );
}
