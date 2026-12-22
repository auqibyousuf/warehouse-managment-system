import React, { useState } from 'react';
import { monthKey } from '../../utils/dates';
import { Pressable } from 'react-native';
import { openSheet } from '../../navigation/sheets';
import { goToTab } from '../../navigation/routes';
import { theme, useColors } from '../../theme';
import { useMoney, useNumber } from '../../hooks/useMoney';
import { formatDuration } from '../../utils/batchEstimates';
import {
  useDeleteBatch,
  useProductionBatches,
  useReverseProductionBatch,
} from '../../hooks/api/useProduction';
import { ProductionBatch } from '../../types';
import { useAppStore } from '../../stores/useAppStore';
import {
  Badge,
  Box,
  Button,
  ActionCard,
  Card,
  ConfirmDialog,
  EmptyState,
  HeroSummary,
  IconTile,
  LoadingState,
  ProgressBar,
  Row,
  ScreenContainer,
  Stack,
  Typography,
} from '../../components';

/** Batches: what is running right now, then what finished recently. */
export const BatchesScreen: React.FC = () => {
  const money = useMoney();
  const num = useNumber();
  const colors = useColors();
  const { data: batches = [], isLoading, refetch, isRefetching } = useProductionBatches();
  const cancelRun = useReverseProductionBatch();
  const deleteBatchMutation = useDeleteBatch();
  const setBannerAlert = useAppStore((s) => s.setBannerAlert);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [deletingBatch, setDeletingBatch] = useState<ProductionBatch | null>(null);

  const running = batches.filter((b) => b.status === 'in_progress');
  const monthPrefix = monthKey();
  const monthDone = batches.filter(
    (b) => b.status === 'confirmed' && b.date.startsWith(monthPrefix),
  );
  const doneThisMonth = monthDone.length;
  const madeThisMonth = monthDone.reduce((sum, b) => sum + b.unitsPacked, 0);
  const unitName = monthDone[0]?.outputUnit || 'packs';
  // "Now" once, when the screen opens: enough to show how long a batch has been running.
  const [openedAt] = useState(() => Date.now());
  const finished = batches.filter((b) => b.status !== 'in_progress').slice(0, 8);

  const cancel = async (id: string, label: string) => {
    try {
      await cancelRun.mutateAsync({ batchId: id, reason: 'Run cancelled' });
      setBannerAlert({
        title: 'Run cancelled',
        message: `${label} cancelled. The materials went back to stock.`,
        variant: 'info',
      });
      setConfirming(null);
    } catch (err: any) {
      setBannerAlert({ title: 'Could not cancel', message: err.message, variant: 'danger' });
    }
  };

  const handleDelete = async () => {
    if (!deletingBatch) return;
    try {
      await deleteBatchMutation.mutateAsync(deletingBatch.id);
      setBannerAlert({
        title: 'Batch deleted',
        message: `${deletingBatch.batchNumber} was removed and stock restored.`,
        variant: 'info',
      });
      setDeletingBatch(null);
    } catch (err: any) {
      setBannerAlert({ title: 'Could not delete', message: err.message, variant: 'danger' });
      setDeletingBatch(null);
    }
  };

  if (isLoading && batches.length === 0) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading batches..." />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer refreshing={isRefetching} onRefresh={refetch}>
      <Stack gap="lg">
        <HeroSummary
          label="Running now"
          value={String(running.length)}
          unit={running.length === 1 ? 'batch' : 'batches'}
          stats={[
            { label: 'Made this month', value: `${num(madeThisMonth)} ${unitName}` },
            { label: 'Batches done', value: String(doneThisMonth) },
          ]}
          actions={[
            {
              label: 'New batch',
              icon: 'play-circle-outline',
              onPress: () => openSheet('start_batch'),
            },
            { label: 'Recipes', icon: 'book-outline', onPress: () => goToTab('recipes') },
          ]}
        />

        <Stack gap="sm">
          <Row gap="xs" align="center">
            <Typography variant="title" color="primary">
              Running now
            </Typography>
            <Badge label={String(running.length)} variant="neutral" size="sm" />
          </Row>
          {running.length === 0 ? (
            <EmptyState
              icon="flask-outline"
              title="Nothing running"
              description="Start a batch and it will appear here until you complete it."
            />
          ) : (
            running.map((b) => (
              <Card key={b.id} variant="elevated" padding="compact">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${b.batchNumber} details`}
                  onPress={() => openSheet('batch_detail', { batchId: b.id })}
                >
                  <Stack gap="sm">
                    <Row gap="sm" align="center">
                      <IconTile icon="sync" tone="info" size={40} />
                      <Box flex={1}>
                        <Typography variant="title" color="primary" numberOfLines={1}>
                          {b.productName}
                        </Typography>
                        <Typography variant="caption" color="muted">
                          {b.batchNumber} · {b.itemsConsumed.length} items used
                        </Typography>
                      </Box>
                      <Badge label="Running" variant="info" size="sm" />
                    </Row>
                    {(() => {
                      const minutes = b.startedAt
                        ? Math.max(1, Math.round((openedAt - Date.parse(b.startedAt)) / 60000))
                        : 0;
                      const planned = (b.plannedHours ?? 0) * 60;
                      return (
                        <Box>
                          {planned > 0 ? (
                            <ProgressBar
                              value={Math.min(1, minutes / planned)}
                              color={colors.brand.primary}
                              height={8}
                              accessibilityLabel="Time used of the planned time"
                            />
                          ) : null}
                          <Row justify="space-between" style={{ marginTop: theme.spacing.xs }}>
                            <Typography variant="caption" color="muted">
                              {minutes
                                ? `Running for ${formatDuration(minutes)}`
                                : `Started ${b.date}`}
                            </Typography>
                            <Typography variant="caption" color="muted">
                              {planned > 0
                                ? `Planned ${formatDuration(planned)}`
                                : `Materials ${money(b.ingredientCost)}`}
                            </Typography>
                          </Row>
                        </Box>
                      );
                    })()}
                  </Stack>
                </Pressable>
                <Row gap="sm" style={{ marginTop: theme.spacing.sm }}>
                  {confirming === b.id ? (
                    <>
                      <Button
                        label="Yes, cancel run"
                        variant="danger"
                        size="sm"
                        style={{ flex: 1 }}
                        loading={cancelRun.isPending}
                        onPress={() => cancel(b.id, b.batchNumber)}
                      />
                      <Button
                        label="Keep"
                        variant="subtle"
                        size="sm"
                        style={{ flex: 1 }}
                        onPress={() => setConfirming(null)}
                      />
                    </>
                  ) : (
                    <>
                      <Button
                        label="Edit"
                        variant="subtle"
                        size="sm"
                        style={{ flex: 1 }}
                        onPress={() => openSheet('edit_batch', { batchId: b.id })}
                      />
                      <Button
                        label="Cancel"
                        variant="subtle"
                        size="sm"
                        style={{ flex: 1 }}
                        onPress={() => setConfirming(b.id)}
                      />
                      <Button
                        label="Complete"
                        variant="success"
                        size="sm"
                        leftIcon="checkmark-circle-outline"
                        style={{ flex: 1 }}
                        onPress={() => openSheet('complete_batch', { batchId: b.id })}
                      />
                    </>
                  )}
                </Row>
              </Card>
            ))
          )}
        </Stack>

        <Stack gap="sm">
          <Row justify="space-between" align="center">
            <Typography variant="title" color="primary">
              Finished
            </Typography>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open recipes"
              onPress={() => goToTab('recipes')}
            >
              <Typography variant="bodySmall" weight="medium" color="brandPrimary">
                Recipes
              </Typography>
            </Pressable>
          </Row>
          {finished.length === 0 ? (
            <Card variant="flat" padding="compact">
              <Typography variant="bodySmall" color="secondary">
                Completed batches will show here.
              </Typography>
            </Card>
          ) : (
            finished.map((b) => {
              const reversed = b.status === 'reversed';
              return (
                <ActionCard
                  key={b.id}
                  accessibilityLabel={`${b.batchNumber} details`}
                  onPress={() => openSheet('batch_detail', { batchId: b.id })}
                  header={
                    <Row gap="sm" align="center">
                      <IconTile
                        icon={reversed ? 'refresh' : 'checkmark'}
                        tone={reversed ? 'danger' : 'success'}
                        size={40}
                      />
                      <Box flex={1}>
                        <Typography variant="title" color="primary" numberOfLines={1}>
                          {b.productName}
                        </Typography>
                        <Typography variant="caption" color="muted">
                          {b.batchNumber} · {b.date}
                        </Typography>
                      </Box>
                      <Box align="flex-end">
                        <Typography
                          variant="dataMedium"
                          color={reversed ? 'muted' : 'primary'}
                          tabular
                        >
                          {reversed ? 'Undone' : `${num(b.unitsPacked)} ${b.outputUnit}`}
                        </Typography>
                        {!reversed && b.directCostPerUnit ? (
                          <Typography variant="caption" color="muted">
                            {money(b.directCostPerUnit)} each
                          </Typography>
                        ) : null}
                      </Box>
                    </Row>
                  }
                  actions={[
                    ...(reversed
                      ? []
                      : [
                          {
                            label: 'Edit',
                            icon: 'create-outline' as const,
                            onPress: () => openSheet('edit_batch', { batchId: b.id }),
                          },
                        ]),
                    {
                      label: 'Repeat batch',
                      icon: 'repeat-outline' as const,
                      onPress: () => openSheet('start_batch', { rerunBatchId: b.id }),
                    },
                  ]}
                />
              );
            })
          )}
        </Stack>
      </Stack>

      <ConfirmDialog
        visible={!!deletingBatch}
        onClose={() => setDeletingBatch(null)}
        onConfirm={handleDelete}
        title="Delete this batch?"
        message={
          deletingBatch?.status === 'reversed'
            ? 'The record and its ledger entries are removed. Stock is already back.'
            : `The record is removed and stock goes back as if it never ran${deletingBatch?.status === 'in_progress' ? '' : `: materials return and ${deletingBatch?.unitsPacked ?? 0} ${deletingBatch?.outputUnit ?? 'units'} of finished goods are taken out`}. This cannot be done if they were already sold.`
        }
        confirmLabel="Delete batch"
        cancelLabel="Keep"
        isDestructive
        loading={deleteBatchMutation.isPending}
      />
    </ScreenContainer>
  );
};

export default BatchesScreen;
