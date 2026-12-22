import React, { useMemo, useState } from 'react';
import { localDateKey } from '../../utils/dates';
import { Pressable, StyleSheet } from 'react-native';
import { openSheet } from '../../navigation/sheets';
import { goToTab } from '../../navigation/routes';
import { theme, useColors } from '../../theme';
import { batchStatusView } from '../../utils/batchStatus';
import { useMoney, useNumber } from '../../hooks/useMoney';
import { useDashboardMetrics, useFactorySettings } from '../../hooks/api/useDashboard';
import { GetStarted, GetStartedStep } from './GetStarted';
import { ProfitHero } from './ProfitHero';
import { useBackup } from '../../hooks/useBackup';
import { backupDue, daysSinceBackup } from '../../utils/backupReminder';
import { QuickActions } from './QuickActions';
import { router } from 'expo-router';
import { useProductionBatches, useProductionSetups } from '../../hooks/api/useProduction';
import { useIngredients, useInventoryItems } from '../../hooks/api/useInventory';
import { useCustomers } from '../../hooks/api/useCustomers';
import { useSalesInvoices } from '../../hooks/api/useSales';
import { useAppStore, FilterPeriod } from '../../stores/useAppStore';
import {
  ScreenContainer,
  Box,
  Stack,
  Row,
  Typography,
  Card,
  Badge,
  Button,
  LoadingState,
  ChipPicker,
  ProgressBar,
  Icon,
  IconTile,
} from '../../components';

const PERIOD_OPTIONS: { value: FilterPeriod; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'this_week', label: 'This Week' },
  { value: 'this_month', label: 'This Month' },
  { value: 'all_time', label: 'All Time' },
];

interface StatTileProps {
  label: string;
  value: string;
  caption: string;
  icon: React.ComponentProps<typeof IconTile>['icon'];
  tone: React.ComponentProps<typeof IconTile>['tone'];
  valueColor?: 'primary' | 'warning';
  onPress: () => void;
}

/** Equal-height overview tile: label and icon on top, value and caption at the bottom. */
const StatTile: React.FC<StatTileProps> = ({
  label,
  value,
  caption,
  icon,
  tone,
  valueColor = 'primary',
  onPress,
}) => (
  <Card variant="elevated" padding="compact" style={styles.smallCard} onPress={onPress}>
    <Row justify="space-between" align="center" gap="xs">
      <Typography variant="bodySmall" color="secondary" numberOfLines={1} style={{ flex: 1 }}>
        {label}
      </Typography>
      <IconTile icon={icon} tone={tone} size={28} />
    </Row>
    <Box>
      <Typography variant="dataLarge" color={valueColor} tabular numberOfLines={1}>
        {value}
      </Typography>
      <Typography variant="bodySmall" color="secondary" numberOfLines={1}>
        {caption}
      </Typography>
    </Box>
  </Card>
);

const PERIOD_TEXT: Record<FilterPeriod, string> = {
  today: 'today',
  this_week: 'this week',
  this_month: 'this month',
  all_time: 'so far',
};

const greeting = (hour: number) =>
  hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

/** Home: what needs attention today, one tap to start a batch, how the business is doing. */
export const DashboardScreen: React.FC = () => {
  const num = useNumber();
  const colors = useColors();
  const money = useMoney();
  const { selectedPeriod, setSelectedPeriod } = useAppStore();
  const { data: metrics, isLoading, refetch, isRefetching } = useDashboardMetrics(selectedPeriod);
  const { data: batches = [] } = useProductionBatches();
  const { data: stock = [] } = useInventoryItems();
  const { data: customers = [] } = useCustomers();
  const { data: settings } = useFactorySettings();
  const { data: ingredients = [] } = useIngredients();
  const { data: setups = [] } = useProductionSetups();
  const { data: invoices = [] } = useSalesInvoices();
  const [dismissed, setDismissed] = useState<string | null>(null);

  const now = new Date();
  const dateLine = now.toLocaleDateString('en', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const lowStock = useMemo(() => stock.filter((item) => item.isLowStock), [stock]);
  const alertItem = lowStock.find((item) => item.id !== dismissed) ?? null;
  // Sales of the last seven days, from real invoices, for the little bars on the hero card.
  const lastSevenDays = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d;
    });
    return days.map((d) => {
      const key = localDateKey(d);
      return {
        label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
        value: invoices
          .filter((inv) => inv.paymentStatus !== 'cancelled' && inv.date === key)
          .reduce((sum, inv) => sum + inv.totalAmount, 0),
      };
    });
  }, [invoices]);
  const saveBackup = useBackup();
  const hasProfile = !!settings?.factoryName?.trim();
  const isFirstRun =
    ingredients.length === 0 &&
    setups.length === 0 &&
    batches.length === 0 &&
    customers.length === 0 &&
    invoices.length === 0;
  const needsBackup = !isFirstRun && backupDue(true, settings?.lastBackupAt);
  const backupAge = daysSinceBackup(settings?.lastBackupAt);
  const steps: GetStartedStep[] = [
    {
      done: hasProfile,
      title: 'Name your business',
      description: 'Business name, currency and units.',
      action: 'Set up',
      onPress: () => openSheet('company_profile'),
    },
    {
      done: ingredients.length > 0,
      title: 'Add your raw materials',
      description: 'What you buy and use to make your product.',
      action: 'Add stock',
      onPress: () => openSheet('record_purchase'),
    },
    {
      done: setups.length > 0,
      title: 'Create a recipe',
      description: 'Which materials, and how much, make one batch.',
      action: 'New recipe',
      onPress: () => openSheet('create_setup'),
    },
    {
      done: batches.length > 0,
      title: 'Start your first batch',
      description: 'Record a production run and see its cost.',
      action: 'Start batch',
      onPress: () => openSheet('start_batch'),
    },
  ];
  const allStepsDone = steps.every((st) => st.done);
  const recentBatches = batches.slice(0, 4);
  const running = batches.filter((b) => b.status === 'in_progress');
  const owing = useMemo(
    () =>
      customers
        .filter((c) => c.outstandingBalance > 0)
        .sort((a, b) => b.outstandingBalance - a.outstandingBalance),
    [customers],
  );
  const overdue = useMemo(() => {
    const today = localDateKey(new Date());
    return invoices.filter((i) => i.balanceDue > 0 && i.dueDate && i.dueDate < today);
  }, [invoices]);

  if (isLoading && !metrics) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading..." />
      </ScreenContainer>
    );
  }

  const unitName = metrics?.production.defaultUnitName || 'units';
  const revenue = metrics?.sales.salesRevenue ?? 0;
  const collected = metrics?.sales.cashCollected ?? 0;
  const settledShare = revenue > 0 ? Math.min(1, collected / revenue) : 0;
  const finance = metrics?.financial;

  return (
    <ScreenContainer refreshing={isRefetching} onRefresh={refetch}>
      <Stack gap="xl">
        <Box>
          <Typography variant="h2" color="primary">
            {greeting(now.getHours())}
          </Typography>
          <Typography variant="bodyMedium" color="secondary">
            Today, {dateLine}
          </Typography>
        </Box>

        {/* First steps: until the business is named and has stock, a recipe and a first batch */}
        {isFirstRun && <GetStarted hero steps={steps} />}

        {!isFirstRun && (
          <>
            <ChipPicker
              options={PERIOD_OPTIONS}
              selected={selectedPeriod}
              onSelect={(value) => setSelectedPeriod(value as FilterPeriod)}
            />

            <ProfitHero
              periodLabel={PERIOD_TEXT[selectedPeriod]}
              profit={finance?.estimatedOperatingProfit ?? 0}
              sales={revenue}
              costs={(finance?.costOfGoodsSold ?? 0) + (finance?.operatingExpenses ?? 0)}
              pending={metrics?.sales.outstandingDues ?? 0}
              days={lastSevenDays}
              onPress={() => openSheet('profit_detail', { period: selectedPeriod })}
            />

            {needsBackup && (
              <Card tone="warning" padding="compact">
                <Row gap="sm" align="center">
                  <IconTile icon="cloud-upload" tone="warning" size={40} />
                  <Box flex={1}>
                    <Typography variant="title" color="primary">
                      Save a backup
                    </Typography>
                    <Typography variant="caption" color="secondary">
                      Your data is only on this phone.{' '}
                      {backupAge === null
                        ? 'You have not saved a backup yet.'
                        : `Last backup was ${backupAge} days ago.`}
                    </Typography>
                  </Box>
                  <Button label="Save" size="sm" onPress={saveBackup} />
                </Row>
              </Card>
            )}

            {!allStepsDone && <GetStarted compact steps={steps} />}

            <QuickActions
              actions={[
                {
                  label: 'New batch',
                  icon: 'play-circle-outline',
                  onPress: () => openSheet('start_batch'),
                },
                {
                  label: 'Add stock',
                  icon: 'download-outline',
                  onPress: () => openSheet('record_purchase'),
                },
                {
                  label: 'New bill',
                  icon: 'receipt-outline',
                  onPress: () => openSheet('create_sale'),
                },
                {
                  label: 'Calculator',
                  icon: 'calculator-outline',
                  onPress: () => router.push('/calculator'),
                },
              ]}
            />

            {/* Overview: four equal tiles, each opens the place it summarises */}
            <Stack gap="sm">
              <Typography variant="title" color="primary">
                Overview
              </Typography>
              <Row gap="sm" align="stretch">
                <StatTile
                  label={`${unitName.charAt(0).toUpperCase() + unitName.slice(1)} produced`}
                  icon="cube"
                  tone="success"
                  value={num(metrics?.production.totalUnitsProduced ?? 0)}
                  caption={`${num(metrics?.production.totalBaseQuantity ?? 0)} ${metrics?.production.baseUnit || 'kg'}`}
                  onPress={() => goToTab('batches')}
                />
                <StatTile
                  label="Batches done"
                  icon="checkmark-circle"
                  tone="success"
                  value={String(metrics?.production.totalBatches ?? 0)}
                  caption="Confirmed"
                  onPress={() => goToTab('batches')}
                />
              </Row>
              <Row gap="sm" align="stretch">
                <StatTile
                  label="Stock alerts"
                  icon={lowStock.length > 0 ? 'warning' : 'shield-checkmark'}
                  tone={lowStock.length > 0 ? 'warning' : 'success'}
                  value={String(lowStock.length)}
                  valueColor={lowStock.length > 0 ? 'warning' : 'primary'}
                  caption={lowStock.length > 0 ? lowStock[0].name : 'All healthy'}
                  onPress={() => goToTab('stock')}
                />
                <StatTile
                  label="Customers owe you"
                  icon="wallet"
                  tone={(metrics?.sales.outstandingDues ?? 0) > 0 ? 'warning' : 'success'}
                  value={money(metrics?.sales.outstandingDues ?? 0)}
                  valueColor={(metrics?.sales.outstandingDues ?? 0) > 0 ? 'warning' : 'primary'}
                  caption={`${owing.length} customer${owing.length === 1 ? '' : 's'} owing`}
                  onPress={() => goToTab('invoices')}
                />
              </Row>
            </Stack>

            {/* Running now */}
            {running.length > 0 && (
              <Card variant="elevated" padding="compact" onPress={() => goToTab('batches')}>
                <Row gap="sm" align="center">
                  <IconTile icon="sync" tone="info" size={32} />
                  <Box flex={1}>
                    <Typography variant="title" color="primary">
                      {running.length} batch{running.length === 1 ? '' : 'es'} running
                    </Typography>
                    <Typography variant="bodySmall" color="secondary" numberOfLines={1}>
                      {running.map((b) => b.productName).join(', ')}
                    </Typography>
                  </Box>
                  <Typography variant="bodySmall" weight="medium" color="brandPrimary">
                    Complete →
                  </Typography>
                </Row>
              </Card>
            )}

            {/* Low-stock alert */}
            {alertItem && (
              <Card tone="warning" padding="compact">
                <Row gap="sm" align="flex-start">
                  <IconTile icon="cube" tone="warning" size={32} />
                  <Box flex={1}>
                    <Row justify="space-between" align="center">
                      <Typography variant="title" color="warning">
                        Low {alertItem.type === 'raw_material' ? 'raw material' : 'stock'}
                      </Typography>
                      <Typography variant="label" color="warning">
                        Action suggested
                      </Typography>
                    </Row>
                    <Typography variant="bodySmall" color="secondary" style={{ marginTop: 2 }}>
                      {alertItem.name} is running low (
                      <Typography variant="dataMedium" color="primary">
                        {num(alertItem.currentStock)} {alertItem.unit} remaining
                      </Typography>
                      ).{lowStock.length > 1 ? ` ${lowStock.length - 1} more below minimum.` : ''}
                    </Typography>
                    <Row gap="md" align="center" style={{ marginTop: theme.spacing.xs }}>
                      <Pressable
                        onPress={() => openSheet('record_purchase', { itemId: alertItem.id })}
                        accessibilityRole="button"
                        accessibilityLabel={`Reorder ${alertItem.name}`}
                      >
                        <Typography variant="bodySmall" weight="semibold" color="warning">
                          Buy more →
                        </Typography>
                      </Pressable>
                      <Pressable
                        onPress={() => setDismissed(alertItem.id)}
                        accessibilityRole="button"
                        accessibilityLabel="Dismiss alert"
                      >
                        <Typography variant="bodySmall" color="secondary">
                          Dismiss
                        </Typography>
                      </Pressable>
                    </Row>
                  </Box>
                </Row>
              </Card>
            )}

            {/* Needs attention: only shown when something is actually overdue or owed */}
            {(overdue.length > 0 || owing.length > 0) && (
              <Stack gap="sm">
                <Typography variant="title" color="primary">
                  Needs attention
                </Typography>
                {overdue.length > 0 && (
                  <Card tone="danger" padding="compact" onPress={() => goToTab('invoices')}>
                    <Row justify="space-between" align="center">
                      <Box flex={1}>
                        <Typography variant="title" color="error">
                          {overdue.length} overdue invoice{overdue.length === 1 ? '' : 's'}
                        </Typography>
                        <Typography variant="bodySmall" color="secondary">
                          {money(overdue.reduce((sum, i) => sum + i.balanceDue, 0))} past the due
                          date
                        </Typography>
                      </Box>
                      <Icon name="chevron-forward" size={20} color="subtle" />
                    </Row>
                  </Card>
                )}
                {owing.slice(0, 3).map((c) => (
                  <Card
                    key={c.id}
                    variant="elevated"
                    padding="compact"
                    onPress={() => openSheet('customer_detail', { customerId: c.id })}
                  >
                    <Row justify="space-between" align="center">
                      <Box flex={1}>
                        <Typography variant="title" color="primary" numberOfLines={1}>
                          {c.name}
                        </Typography>
                        <Typography variant="bodySmall" color="secondary">
                          Owes you
                        </Typography>
                      </Box>
                      <Typography variant="dataLarge" color="warning" tabular>
                        {money(c.outstandingBalance)}
                      </Typography>
                    </Row>
                  </Card>
                ))}
              </Stack>
            )}

            {/* Batch runs */}
            <Stack gap="sm">
              <Row justify="space-between" align="center">
                <Row gap="xs" align="center">
                  <Typography variant="title" color="primary">
                    Recent batches
                  </Typography>
                  <Badge label={String(batches.length)} variant="neutral" size="sm" />
                </Row>
                <Pressable
                  onPress={() => goToTab('batches')}
                  accessibilityRole="button"
                  accessibilityLabel="View all batches"
                >
                  <Typography variant="bodySmall" weight="medium" color="brandPrimary">
                    View all
                  </Typography>
                </Pressable>
              </Row>
              {recentBatches.length === 0 ? (
                <Card variant="flat" padding="compact">
                  <Typography variant="bodySmall" color="secondary">
                    No batch yet. Tap &quot;New batch&quot; to make your first one.
                  </Typography>
                </Card>
              ) : (
                recentBatches.map((batch) => {
                  const view = batchStatusView(batch.status);
                  return (
                    <Card
                      key={batch.id}
                      variant="elevated"
                      padding="compact"
                      onPress={() => openSheet('batch_detail', { batchId: batch.id })}
                    >
                      <Row gap="sm" align="flex-start">
                        <IconTile icon={view.icon} tone={view.tone} size={32} />
                        <Box flex={1}>
                          <Row gap="xs" align="center">
                            <Typography variant="dataMedium" color="secondary">
                              {batch.batchNumber.replace(/^BAT-\d+-/, '#')}
                            </Typography>
                            <Typography
                              variant="title"
                              color="primary"
                              numberOfLines={1}
                              style={{ flexShrink: 1 }}
                            >
                              {batch.productName}
                            </Typography>
                          </Row>
                          <Typography variant="bodySmall" color="secondary">
                            {batch.status === 'in_progress'
                              ? 'Output not recorded yet'
                              : `${batch.unitsPacked} ${batch.outputUnit}`}{' '}
                            • {batch.date}
                          </Typography>
                        </Box>
                        <Badge label={view.label} variant={view.badge} size="sm" />
                      </Row>
                    </Card>
                  );
                })
              )}
            </Stack>

            {/* Money: two compact cards, details one tap away */}
            <Stack gap="sm">
              <Typography variant="title" color="primary">
                Money
              </Typography>
              <Card variant="elevated" padding="compact" onPress={() => goToTab('invoices')}>
                <Row justify="space-between" align="center">
                  <Typography variant="bodySmall" color="secondary">
                    Sales made
                  </Typography>
                  <Typography variant="dataLarge" color="primary" tabular>
                    {money(revenue)}
                  </Typography>
                </Row>
                <Box marginTop="xs">
                  <ProgressBar value={settledShare} color={colors.brand.medium} height={10} />
                </Box>
                <Row justify="space-between" style={{ marginTop: theme.spacing.xs }}>
                  <Typography variant="bodySmall" color="success">
                    Received {money(collected)}
                  </Typography>
                  <Typography variant="bodySmall" color="warning">
                    Pending {money(metrics?.sales.outstandingDues ?? 0)}
                  </Typography>
                </Row>
              </Card>

              <Card
                variant="elevated"
                padding="compact"
                onPress={() => openSheet('profit_detail', { period: selectedPeriod })}
              >
                <Row justify="space-between" align="center">
                  <Box>
                    <Typography variant="bodySmall" color="secondary">
                      Profit (estimate)
                    </Typography>
                    <Typography
                      variant="dataLarge"
                      color={(finance?.estimatedOperatingProfit ?? 0) >= 0 ? 'success' : 'error'}
                      tabular
                    >
                      {money(finance?.estimatedOperatingProfit ?? 0)}
                    </Typography>
                  </Box>
                  <Icon name="chevron-forward" size={20} color="subtle" />
                </Row>
              </Card>
            </Stack>
          </>
        )}
      </Stack>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  smallCard: { flex: 1, height: 112, justifyContent: 'space-between' },
});

export default DashboardScreen;
