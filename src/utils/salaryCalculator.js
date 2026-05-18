export function calculateDeduction(baseSalary, absentDays) {
  return Math.round(absentDays * (baseSalary / 26));
}

export function calculateNetSalary(baseSalary, absentDays) {
  return baseSalary - calculateDeduction(baseSalary, absentDays);
}
