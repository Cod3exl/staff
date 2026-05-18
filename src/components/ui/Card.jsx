export default function Card({ children, className = '' }) {
  return (
    <div
      className={`bg-[#F5F0E8] border border-[#E0D8C8] rounded-lg p-6 transition-all duration-200 ${className}`}
      style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
    >
      {children}
    </div>
  );
}
