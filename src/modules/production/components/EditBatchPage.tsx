import React, { useState } from 'react';
import {
  useDeleteBatch,
  useProductionBatches,
  useUpdateBatch,
} from '../../../hooks/api/useProduction';
import { useIngredients, useProducts } from '../../../hooks/api/useInventory';
import { useAppStore } from '../../../stores/useAppStore';
import { useMoney } from '../../../hooks/useMoney';
import { theme } from '../../../theme';
import { openSheet } from '../../../navigation/sheets';
import { batchBreakdown, ratesFor } from '../../../utils/batchEstimates';
import { BatchBreakdownView } from './BatchBreakdownView';
import {
  Badge,
  Box,
  Button,
  Card,
  ConfirmDialog,
  FlowHeaderCard,
  FlowPage,
  FlowSection,
  QuantityStepper,
  Row,
  Stack,
  StepIndicator,
  TextInput,
  Typography,
} from '../../../components';

export interface EditBatchPageProps {
  onClose: () => void;
  batchId?: string | null;
}

interface MaterialEditItem {
  ingredientId: string;
  ingredientName: string;
  quantity: string;
  unit: string;
  unitCostSnapshot: number;
}

/** Edit a batch starting from the beginning of the batch flow (materials & recipe) to output and review. */
export const EditBatchPage: React.FC<EditBatchPageProps> = ({ onClose, batchId }) => {
  const money = useMoney();
  const { data: batches = [] } = useProductionBatches();
  const { data: ingredients = [] } = useIngredients();
  const { data: products = [] } = useProducts();
  const update = useUpdateBatch();
  const deleteBatchMutation = useDeleteBatch();
  const setBannerAlert = useAppStore((s) => s.setBannerAlert);

  const batch = batches.find((b) => b.id === batchId);

  const [step, setStep] = useState(0);
  const [materialItems, setMaterialItems] = useState<MaterialEditItem[]>([]);
  const [units, setUnits] = useState(0);
  const [size, setSize] = useState('');
  const [hours, setHours] = useState('');
  const [wastage, setWastage] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState('');
  const [planned, setPlanned] = useState('');
  const [expected, setExpected] = useState('');
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [seededFor, setSeededFor] = useState<string | null>(null);

  // Seed once per batch
  if (batch && seededFor !== batch.id) {
    setSeededFor(batch.id);
    setMaterialItems(
      batch.itemsConsumed.map((item) => ({
        ingredientId: item.ingredientId,
        ingredientName: item.ingredientName,
        quantity: String(item.actualQuantity),
        unit: item.unit,
        unitCostSnapshot: item.unitCostSnapshot,
      })),
    );
    setUnits(batch.unitsPacked);
    setSize(
      batch.unitsPacked > 0 ? String(batch.actualFinishedQuantity / batch.unitsPacked || '') : '',
    );
    setHours(
      batch.durationMinutes ? String(Math.round((batch.durationMinutes / 60) * 100) / 100) : '',
    );
    setWastage(batch.measurableWastage ? String(batch.measurableWastage) : '');
    setNotes(batch.notes ?? '');
    setDate(batch.date);
    setPlanned(batch.plannedHours ? String(batch.plannedHours) : '');
    setExpected(batch.expectedUnits ? String(batch.expectedUnits) : '');
  }

  if (!batch) return null;
  const running = batch.status === 'in_progress';
  const finished = batch.status === 'confirmed';

  if (batch.status === 'reversed') {
    return (
      <FlowPage title="Edit Batch" onClose={onClose}>
        <Card padding="normal">
          <Typography variant="bodySmall" color="secondary">
            {batch.batchNumber} was cancelled, so it cannot be edited. Use Run again to start a new
            one from it.
          </Typography>
          <Button label="Close" variant="ghost" onPress={onClose} />
        </Card>
      </FlowPage>
    );
  }

  const STEPS = finished ? ['Materials', 'Output', 'Review'] : ['Materials', 'Review'];
  const isReviewStep = step === STEPS.length - 1;

  const product =
    products.find((p) => p.id === batch.productId) ??
    products.find((p) => p.name.toLowerCase() === batch.productName?.toLowerCase());
  const price = product?.sellingPricePerUnit ?? product?.sellingPricePerBag ?? 0;

  const outputUnits = finished ? units : Number(expected) || 0;
  const packSizeNum =
    Number(size) ||
    (batch.unitsPacked > 0
      ? batch.actualFinishedQuantity / batch.unitsPacked
      : product?.unitSize || 0);

  const packagingItem = ingredients.find((i) => i.category === 'packaging');
  const packagingCostEstimate =
    finished
      ? (units || batch.unitsPacked) * (batch.packagingUnitCostSnapshot || packagingItem?.unitCost || 0)
      : outputUnits * (packagingItem?.unitCost || 0);

  const breakdown = batchBreakdown({
    lines: materialItems.map((m) => {
      const q = Number(m.quantity) || 0;
      return {
        name: m.ingredientName,
        quantity: q,
        unit: m.unit,
        rate: m.unitCostSnapshot,
      };
    }),
    packagingCost: packagingCostEstimate,
    units: outputUnits,
    packSize: packSizeNum,
    price,
  });

  const minutes = hours ? Math.round(Number(hours) * 60) : batch.durationMinutes ?? 0;
  const rates = ratesFor(units, minutes);

  const validateStep = (currentStep: number): string => {
    if (currentStep === 0) {
      for (const item of materialItems) {
        const val = Number(item.quantity);
        if (isNaN(val) || val < 0) {
          return `Please enter a valid quantity for ${item.ingredientName}`;
        }
      }
    } else if (currentStep === 1 && finished) {
      if (!(units > 0)) {
        return 'Output must be above 0';
      }
    }
    return '';
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) return setError(err);
    setError('');
    setStep((s) => s + 1);
  };

  const save = async () => {
    const err = validateStep(step);
    if (err) return setError(err);
    if (finished && !(units > 0)) return setError('Output must be above 0');

    try {
      const parsedItems = materialItems.map((m) => ({
        ingredientId: m.ingredientId,
        actualQuantity: Number(m.quantity) || 0,
      }));

      await update.mutateAsync({
        id: batch.id,
        input: {
          itemsConsumed: parsedItems,
          ...(finished
            ? {
                unitsPacked: units,
                unitSize: Number(size) || undefined,
                durationMinutes: hours ? Math.round(Number(hours) * 60) : undefined,
                measurableWastage: Number(wastage) || 0,
              }
            : {
                plannedHours: Number(planned) || undefined,
                expectedUnits: Number(expected) || undefined,
              }),
          notes: notes.trim(),
          date: date.trim() || undefined,
        },
      });
      setBannerAlert({
        title: 'Batch updated',
        message: `${batch.batchNumber} saved${finished ? '. Stock and cost were recalculated.' : '.'}`,
        variant: 'success',
      });
      onClose();
    } catch (err: any) {
      setError(err.message || 'Could not save this batch');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteBatchMutation.mutateAsync(batch.id);
      setBannerAlert({
        title: 'Batch deleted',
        message: `${batch.batchNumber} was removed and stock restored.`,
        variant: 'info',
      });
      setDeleting(false);
      onClose();
    } catch (err: any) {
      setDeleting(false);
      setError(err.message || 'Could not delete this batch');
    }
  };

  return (
    <FlowPage title="Edit Batch" onClose={onClose}>
      <FlowHeaderCard
        icon="create-outline"
        title={`${batch.batchNumber} · ${batch.productName}`}
        description={
          step === 0
            ? 'Step 1: Check or adjust materials loaded into the mixer.'
            : step === 1 && finished
              ? 'Step 2: Output, pack size and production run time.'
              : 'Review batch details, gain and notes.'
        }
        chip={`Step ${step + 1} of ${STEPS.length}`}
      />

      <StepIndicator steps={STEPS} current={step} />

      {step === 0 && (
        <>
          <FlowSection
            label="Mixer recipe & setup"
            hint={batch.setupVersion ? `Recipe v${batch.setupVersion}` : undefined}
          >
            <Card variant="flat" padding="compact">
              <Stack gap="xs">
                <Row justify="space-between" align="center">
                  <Typography variant="bodyMedium" weight="semibold">
                    {batch.productName}
                  </Typography>
                  <Badge
                    label={running ? 'Running' : 'Done'}
                    variant={running ? 'neutral' : 'success'}
                    size="sm"
                  />
                </Row>
                <Typography variant="caption" color="secondary">
                  Batch: {batch.batchNumber} · Started on {batch.date}
                </Typography>
              </Stack>
            </Card>
          </FlowSection>

          <FlowSection
            label="Materials loaded into mixer"
            hint="Adjust raw materials used if different"
          >
            <Stack gap="sm">
              {materialItems.map((item) => {
                const ing = ingredients.find((i) => i.id === item.ingredientId);
                const onHand = ing?.currentStock ?? 0;
                return (
                  <Card key={item.ingredientId} variant="flat" padding="compact">
                    <Row justify="space-between" align="center" gap="sm">
                      <Box flex={1}>
                        <Typography variant="bodyMedium" weight="medium" numberOfLines={1}>
                          {item.ingredientName}
                        </Typography>
                        <Typography variant="caption" color="secondary">
                          Stock on hand: {onHand} {item.unit} · Rate: {money(item.unitCostSnapshot)}
                        </Typography>
                      </Box>
                      <Box style={{ width: 120 }}>
                        <TextInput
                          label="Loaded"
                          value={item.quantity}
                          onChangeText={(val) => {
                            setMaterialItems((prev) =>
                              prev.map((m) =>
                                m.ingredientId === item.ingredientId ? { ...m, quantity: val } : m,
                              ),
                            );
                            setError('');
                          }}
                          keyboardType="numeric"
                          suffix={item.unit}
                        />
                      </Box>
                    </Row>
                  </Card>
                );
              })}
            </Stack>
          </FlowSection>

          {running && (
            <FlowSection label="Planned targets" hint="Optional">
              <Row gap="sm">
                <Box flex={1}>
                  <TextInput
                    label="Planned hours"
                    value={planned}
                    onChangeText={setPlanned}
                    keyboardType="numeric"
                    suffix="h"
                  />
                </Box>
                <Box flex={1}>
                  <TextInput
                    label={`Expected ${batch.outputUnit}`}
                    value={expected}
                    onChangeText={setExpected}
                    keyboardType="numeric"
                  />
                </Box>
              </Row>
            </FlowSection>
          )}
        </>
      )}

      {step === 1 && finished && (
        <>
          <FlowSection label="Output" hint={`Was ${batch.unitsPacked} ${batch.outputUnit}`}>
            <QuantityStepper
              value={units}
              onChange={(v) => {
                setUnits(v);
                setError('');
              }}
              unit={batch.outputUnit}
              step={units >= 100 ? 10 : 1}
              min={1}
            />
            <Row gap="sm">
              <Box flex={1}>
                <TextInput
                  label="Pack size"
                  value={size}
                  onChangeText={setSize}
                  keyboardType="numeric"
                  suffix={batch.baseUnit}
                />
              </Box>
              <Box flex={1}>
                <TextInput
                  label="Hours it ran"
                  value={hours}
                  onChangeText={setHours}
                  keyboardType="numeric"
                  suffix="h"
                />
              </Box>
            </Row>
            {rates ? (
              <Card variant="flat" padding="compact">
                <Row justify="space-between">
                  <Typography variant="bodySmall" color="secondary">
                    Rate: {rates.perHour} {batch.outputUnit}/h · {rates.minutesPerUnit} min/
                    {batch.outputUnit}
                  </Typography>
                </Row>
              </Card>
            ) : null}
            <Typography variant="bodySmall" color="secondary">
              Changing output updates finished goods stock and packaging used, and recalculates
              cost per unit.
            </Typography>
          </FlowSection>

          <FlowSection label="Loss" hint="Optional">
            <TextInput
              label={`Wastage (${batch.baseUnit})`}
              value={wastage}
              onChangeText={setWastage}
              keyboardType="numeric"
              suffix={batch.baseUnit}
            />
          </FlowSection>
        </>
      )}

      {isReviewStep && (
        <>
          <FlowSection label="Batch details">
            <TextInput
              label="Date"
              value={date}
              onChangeText={setDate}
              leftIcon="calendar-outline"
            />
            <TextInput
              label="Notes"
              value={notes}
              onChangeText={setNotes}
              multiline
              placeholder="e.g. shift, operator, quality observations"
            />
          </FlowSection>

          <FlowSection label="Batch summary & profit">
            <BatchBreakdownView
              breakdown={breakdown}
              outputUnit={batch.outputUnit}
              baseUnit={batch.baseUnit || 'kg'}
              price={price}
              estimate={running}
              onAddPrice={() =>
                openSheet('set_price', { productId: product?.id ?? batch.productId })
              }
            />
          </FlowSection>

          {running && (
            <Button
              label="Complete Batch Now"
              variant="success"
              size="md"
              leftIcon="checkmark-circle-outline"
              fullWidth
              onPress={() => {
                onClose();
                openSheet('complete_batch', { batchId: batch.id });
              }}
            />
          )}
        </>
      )}

      {error ? (
        <Typography variant="bodySmall" color="error">
          {error}
        </Typography>
      ) : null}

      <Stack gap="sm" style={{ marginTop: theme.spacing.md }}>
        <Row gap="sm">
          <Button
            label={step === 0 ? 'Cancel' : 'Back'}
            variant="subtle"
            style={{ flex: 1 }}
            onPress={step === 0 ? onClose : () => setStep((s) => s - 1)}
          />
          {step < STEPS.length - 1 ? (
            <Button label="Next" variant="primary" style={{ flex: 1 }} onPress={handleNext} />
          ) : (
            <Button
              label="Save Changes"
              variant="primary"
              leftIcon="checkmark-circle-outline"
              loading={update.isPending}
              style={{ flex: 1 }}
              onPress={save}
            />
          )}
        </Row>

        <Button
          label="Delete Batch"
          variant="ghost"
          size="sm"
          leftIcon="trash-outline"
          onPress={() => setDeleting(true)}
        />
      </Stack>

      <ConfirmDialog
        visible={deleting}
        onClose={() => setDeleting(false)}
        onConfirm={handleDelete}
        title="Delete this batch?"
        message={`The record is removed and stock goes back as if it never ran${running ? '' : `: materials return and ${batch.unitsPacked} ${batch.outputUnit} of finished goods are taken out`}. This cannot be done if they were already sold.`}
        confirmLabel="Delete batch"
        cancelLabel="Keep"
        isDestructive
        loading={deleteBatchMutation.isPending}
      />
    </FlowPage>
  );
};

export default EditBatchPage;
