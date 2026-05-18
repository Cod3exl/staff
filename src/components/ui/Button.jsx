export default function Button({
  children,
  variant = 'primary',
  onClick,
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  const baseStyles =
    'inline-flex items-center justify-center font-semibold rounded-md px-6 py-3 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'bg-[#C9A84C] text-[#2C2C2C] hover:opacity-90 hover:-translate-y-[1px]',
    secondary:
      'bg-transparent border-2 border-[#C9A84C] text-[#C9A84C] hover:bg-[#C9A84C]/10',
    danger:
      'bg-[#B94040] text-white hover:opacity-90 hover:-translate-y-[1px]',
    success:
      'bg-[#4A7C59] text-white hover:opacity-90 hover:-translate-y-[1px]',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
