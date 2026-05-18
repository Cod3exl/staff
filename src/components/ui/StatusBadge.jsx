const statusColorMap = {
  // Success group — #4A7C59
  'Paid': '#4A7C59',
  'Present': '#4A7C59',
  'Active': '#4A7C59',
  'In Stock': '#4A7C59',
  'Pass': '#4A7C59',
  'Ready': '#4A7C59',
  'Confirmed': '#4A7C59',
  'Approved': '#4A7C59',

  // Warning group — #C9893C
  'Pending': '#C9893C',
  'Warning': '#C9893C',
  'Half-Day': '#C9893C',
  'Low Stock': '#C9893C',
  'In Progress': '#C9893C',

  // Danger group — #B94040
  'Error': '#B94040',
  'Absent': '#B94040',
  'Cancelled': '#B94040',
  'Out of Stock': '#B94040',
  'Fail': '#B94040',
  'Overdue': '#B94040',
  'Rejected': '#B94040',

  // Leave group — #4A6B9C
  'Leave': '#4A6B9C',
  'On Leave': '#4A6B9C',
};

const defaultColor = '#7A6E5F';

export default function StatusBadge({ status }) {
  const bgColor = statusColorMap[status] || defaultColor;

  return (
    <span
      className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold text-white whitespace-nowrap"
      style={{ backgroundColor: bgColor }}
    >
      {status}
    </span>
  );
}
