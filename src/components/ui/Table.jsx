import { formatINR } from '../../utils/currency';

export default function Table({ columns, data, onRowClick }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#E0D8C8]">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[#2C2C2C] text-white">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 font-semibold text-left ${
                  col.align === 'right' ? 'text-right' : ''
                }`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={row.id || rowIndex}
              onClick={() => onRowClick?.(row)}
              className={`border-t border-[#E0D8C8] transition-colors duration-150 ${
                rowIndex % 2 === 0 ? 'bg-[#F5F0E8]' : 'bg-[#EDE8DC]'
              } ${onRowClick ? 'cursor-pointer hover:bg-[#C9A84C]/10' : ''}`}
            >
              {columns.map((col) => {
                const value = row[col.key];
                const isMoney = col.type === 'money';
                const isCode = col.type === 'code';

                return (
                  <td
                    key={col.key}
                    className={`px-4 py-3 ${
                      isMoney || col.align === 'right' ? 'text-right' : ''
                    } ${isCode ? 'font-code' : ''}`}
                  >
                    {isMoney ? formatINR(value) : col.render ? col.render(value, row) : value}
                  </td>
                );
              })}
            </tr>
          ))}
          {data.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-[#7A6E5F]"
              >
                No data available
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
