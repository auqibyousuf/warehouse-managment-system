import type { Ionicons } from '@expo/vector-icons';
import type { ExpenseCategory } from '../types';

export interface ExpenseCategoryOption {
  value: ExpenseCategory;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

/** Cost kinds offered when recording an expense or a batch cost. */
export const EXPENSE_CATEGORIES: ExpenseCategoryOption[] = [
  { value: 'labour', label: 'Labour', icon: 'people-outline' },
  { value: 'electricity', label: 'Power / fuel', icon: 'flash-outline' },
  { value: 'transport', label: 'Transport', icon: 'car-outline' },
  { value: 'maintenance', label: 'Repairs', icon: 'construct-outline' },
  { value: 'packaging', label: 'Packaging', icon: 'archive-outline' },
  { value: 'other', label: 'Other', icon: 'ellipsis-horizontal-circle-outline' },
];

export const expenseCategoryLabel = (value: ExpenseCategory): string =>
  EXPENSE_CATEGORIES.find((c) => c.value === value)?.label ?? value;
