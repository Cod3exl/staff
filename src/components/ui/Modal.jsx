import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({ isOpen, onClose, title, children }) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div className="relative w-full max-w-md bg-[#F5F0E8] h-full shadow-lg overflow-y-auto animate-slide-in">
        {/* Header */}
        <div className="sticky top-0 bg-[#F5F0E8] border-b border-[#E0D8C8] px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-xl font-heading font-semibold text-[#2C2C2C]">
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-[#EDE8DC] transition-colors duration-200 cursor-pointer"
            aria-label="Close"
          >
            <X size={20} className="text-[#7A6E5F]" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">{children}</div>
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in {
          animation: slideIn 300ms ease-out;
        }
      `}</style>
    </div>
  );
}
