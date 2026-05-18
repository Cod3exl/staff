export default function Input({
  label,
  error,
  id,
  className = '',
  ...inputProps
}) {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-[#7A6E5F] font-body"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`px-4 py-3 border rounded-md text-sm text-[#2C2C2C] font-body transition-all duration-200 outline-none ${
          error
            ? 'border-[#B94040] focus:border-[#B94040] focus:ring-2 focus:ring-[#B94040]/20'
            : 'border-[#E0D8C8] focus:border-[#C9A84C] focus:ring-2 focus:ring-[#C9A84C]/20'
        }`}
        {...inputProps}
      />
      {error && (
        <span className="text-xs text-[#B94040] font-medium">{error}</span>
      )}
    </div>
  );
}
