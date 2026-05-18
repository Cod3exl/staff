import BranchSelector from './BranchSelector';

export default function Header({ title }) {
  return (
    <header className="sticky top-0 z-30 bg-[#F5F0E8]/95 backdrop-blur-sm border-b border-[#E0D8C8] px-6 py-4 flex items-center justify-between">
      <h1 className="text-2xl font-heading font-semibold text-[#2C2C2C]">
        {title}
      </h1>

      <div className="flex items-center gap-4">
        <BranchSelector />
      </div>
    </header>
  );
}
