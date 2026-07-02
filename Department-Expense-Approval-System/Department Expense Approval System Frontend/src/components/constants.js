export const CLAIM_STATUSES = ['PENDING', 'APPROVED', 'REJECTED'];

export const EXPENSE_CATEGORIES = [
  'TRAVEL',
  'MEALS',
  'SUPPLIES',
  'SOFTWARE',
  'TRAINING',
  'EQUIPMENT',
  'OTHER',
];

export const DEPARTMENTS = [
  'Engineering',
  'HR',
  'Finance',
  'Marketing',
  'Sales',
  'Operations',
  'IT',
  'Legal'
];

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatCurrency(amount) {
  const num = Number(amount ?? 0);
  return num.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
