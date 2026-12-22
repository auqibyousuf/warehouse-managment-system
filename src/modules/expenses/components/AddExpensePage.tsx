import React, { useState } from 'react';
import { todayKey } from '../../../utils/dates';
import { EXPENSE_CATEGORIES } from '../../../constants/expenseCategories';
import { useProductionBatches } from '../../../hooks/api/useProduction';
import { useMoney, useCurrencySymbol } from '../../../hooks/useMoney';
import { useCreateExpense } from '../../../hooks/api/useExpenses';
import { useAppStore } from '../../../stores/useAppStore';
import { ExpenseCategory } from '../../../types';
import {
  Button,
  ChipPicker,
  FlowHeaderCard,
  FlowPage,
  FlowSection,
  OptionGrid,
  Stack,
  TextInput,
  Typography,
} from '../../../components';

export interface AddExpensePageProps {
  onClose: () => void;
  /** Pre-attach the cost to this batch. */
  batchId?: string | null;
}

/** Add Expense: log an operating cost so it counts in profit. */
export const AddExpensePage: React.FC<AddExpensePageProps> = ({ onClose, batchId }) => {
  const { data: batches = [] } = useProductionBatches();
  const [attachedTo, setAttachedTo] = useState<string>(batchId ?? '');
  const attachable = batches.filter((b) => b.status !== 'reversed').slice(0, 8);
  const money = useMoney();
  const symbol = useCurrencySymbol();
  const create = useCreateExpense();
  const setBannerAlert = useAppStore((s) => s.setBannerAlert);

  const [category, setCategory] = useState<ExpenseCategory | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'paid' | 'unpaid'>('paid');
  const [error, setError] = useState('');

  const value = Number(amount) || 0;

  const submit = async () => {
    if (!category) return setError('Choose a category');
    if (!(value > 0)) return setError('Enter an amount above 0');
    if (description.trim().length < 3) return setError('Add a short description');
    try {
      await create.mutateAsync({
        category,
        amount: value,
        description: description.trim(),
        date: todayKey(),
        paymentStatus: status,
        batchId: attachedTo || undefined,
      });
      setBannerAlert({
        title: 'Expense recorded',
        message: `${money(value)} logged. It now counts in profit.`,
        variant: 'success',
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Could not record this expense');
    }
  };

  return (
    <FlowPage title="Add Expense" onClose={onClose}>
      <FlowHeaderCard
        icon="card-outline"
        tone="warning"
        title="Record Expense"
        description="Electricity, wages, repairs, transport"
        chip="Expense"
      />

      <FlowSection label="Category" hint="Required">
        <OptionGrid
          tone="warning"
          options={EXPENSE_CATEGORIES}
          selected={category}
          onSelect={(v) => {
            setCategory(v);
            setError('');
          }}
        />
      </FlowSection>

      <FlowSection label="Amount">
        <TextInput
          label="Amount"
          value={amount}
          onChangeText={(t) => {
            setAmount(t);
            setError('');
          }}
          keyboardType="numeric"
          prefix={symbol}
        />
        <ChipPicker
          options={[
            { value: 'paid', label: 'Paid' },
            { value: 'unpaid', label: 'Pay later' },
          ]}
          selected={status}
          onSelect={(v) => setStatus(v as 'paid' | 'unpaid')}
          variant="segmented"
        />
      </FlowSection>

      {attachable.length > 0 && (
        <FlowSection label="Cost of a batch?" hint="Optional">
          <ChipPicker
            options={[
              { value: '', label: 'No, general expense' },
              ...attachable.map((b) => ({
                value: b.id,
                label: `${b.batchNumber} · ${b.productName}`,
              })),
            ]}
            selected={attachedTo}
            onSelect={(v) => setAttachedTo(String(v))}
          />
          <Typography variant="bodySmall" color="secondary">
            {attachedTo
              ? "This cost becomes part of that batch's cost, so the batch's profit and the cost per pack include it. It is not counted again as an operating expense."
              : 'A general expense counts against overall profit. Attach it to a batch when it was spent on that run.'}
          </Typography>
        </FlowSection>
      )}

      <FlowSection label="Details">
        <TextInput
          label="Description"
          value={description}
          onChangeText={(t) => {
            setDescription(t);
            setError('');
          }}
          placeholder="e.g. October electricity bill"
          multiline
        />
      </FlowSection>

      {error ? (
        <Typography variant="bodySmall" color="error">
          {error}
        </Typography>
      ) : null}

      <Stack gap="xs">
        <Button
          label={value > 0 ? `Save ${money(value)} expense` : 'Save expense'}
          variant="warning"
          size="lg"
          leftIcon="checkmark-circle-outline"
          fullWidth
          loading={create.isPending}
          onPress={submit}
        />
        <Button label="Cancel" variant="ghost" fullWidth onPress={onClose} />
      </Stack>
    </FlowPage>
  );
};

export default AddExpensePage;
