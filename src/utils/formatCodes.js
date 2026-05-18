/**
 * Format a staff ID: S01
 */
export function formatStaffId(num) {
  return `S${String(num).padStart(2, '0')}`;
}

/**
 * Format a bill number: VJ/24-25/0091
 */
export function formatBillNumber(seq, fiscalYear = '24-25') {
  return `VJ/${fiscalYear}/${String(seq).padStart(4, '0')}`;
}

/**
 * Format a SKU: VJ-22K-BAN-0047
 */
export function formatSKU(purity, category, seq) {
  return `VJ-${purity}-${category}-${String(seq).padStart(4, '0')}`;
}

/**
 * Format a Karigar code: KRG-007
 */
export function formatKarigarCode(num) {
  return `KRG-${String(num).padStart(3, '0')}`;
}

/**
 * Format a Repair code: REP-0041
 */
export function formatRepairCode(num) {
  return `REP-${String(num).padStart(4, '0')}`;
}
