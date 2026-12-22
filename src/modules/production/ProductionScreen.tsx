import React, { useState } from 'react';
import { openSheet } from '../../navigation/sheets';
import { theme } from '../../theme';
import { batchStatusView } from '../../utils/batchStatus';
import { useMoney } from '../../hooks/useMoney';
import { useProductionSetups, useProductionBatches } from '../../hooks/api/useProduction';
import { useIngredients } from '../../hooks/api/useInventory';
import {
  ActionCard,
  HeroSummary,
  Badge,
  Box,
  Button,
  Card,
  ChipPicker,
  EmptyState,
  IconTile,
  LoadingState,
  Row,
  ScreenList,
  Stack,
  Typography,
} from '../../components';

type ProductionTab = 'setups' | 'batches';

/** Recipes and batch history. Rows stay short; tap one for its full details. */
export const ProductionScreen: React.FC<{ only?: ProductionTab }> = ({ only }) => {
  const money = useMoney();
  const [chosenTab, setActiveTab] = useState<ProductionTab>('setups');
  const activeTab = only ?? chosenTab;
  const { data: setups = [], isLoading: loadingSetups } = useProductionSetups();
  const { data: batches = [], isLoading: loadingBatches } = useProductionBatches();
  const { data: ingredients = [] } = useIngredients();

  const noRecipesYet = only === 'setups' && !loadingSetups && setups.length === 0;

  const activeSetups = setups.filter((x) => x.status === 'active');
  // A recipe is ready when every material is in stock for one round.
  const readyCount = activeSetups.filter((x) =>
    x.recipeItems.every(
      (item) =>
        (ingredients.find((i) => i.id === item.ingredientId)?.currentStock ?? 0) >=
        item.targetQuantity,
    ),
  ).length;

  const header = noRecipesYet ? (
    <></>
  ) : only === 'setups' ? (
    <Stack gap="md" style={{ marginBottom: theme.spacing.md }}>
      <HeroSummary
        label="Your recipes"
        value={String(setups.length)}
        unit={setups.length === 1 ? 'recipe' : 'recipes'}
        stats={[
          { label: 'Active', value: String(activeSetups.length) },
          { label: 'Ready to make', value: `${readyCount} of ${activeSetups.length}` },
        ]}
        actions={[
          {
            label: 'New recipe',
            icon: 'add-circle-outline',
            onPress: () => openSheet('create_setup'),
          },
          {
            label: 'New batch',
            icon: 'play-circle-outline',
            onPress: () => openSheet('start_batch'),
          },
        ]}
      />
    </Stack>
  ) : (
    <Stack gap="md" style={{ marginBottom: theme.spacing.md }}>
      <Row gap="sm" wrap>
        <Button
          label="Start Batch"
          variant="primary"
          leftIcon="play-circle-outline"
          onPress={() => openSheet('start_batch')}
        />
        <Button
          label="New Recipe"
          variant="secondary"
          leftIcon="add-circle-outline"
          onPress={() => openSheet('create_setup')}
        />
      </Row>
      {!only && (
        <ChipPicker
          variant="segmented"
          options={[
            { value: 'setups', label: 'Recipes', count: setups.length },
            { value: 'batches', label: 'Batches', count: batches.length },
          ]}
          selected={activeTab}
          onSelect={(tab) => setActiveTab(tab as ProductionTab)}
        />
      )}
    </Stack>
  );

  if (activeTab === 'setups') {
    return (
      <ScreenList
        header={header}
        data={setups}
        keyExtractor={(row) => row.id}
        placeholder={
          loadingSetups ? (
            <LoadingState message="Loading recipes..." />
          ) : setups.length === 0 ? (
            <EmptyState
              icon="book-outline"
              title="No recipes yet"
              description="A recipe lists the materials and quantities for one batch, so you can start a run in a few taps."
              actionLabel="+ New Recipe"
              onAction={() => openSheet('create_setup')}
            />
          ) : null
        }
        renderItem={({ item: setup }) => {
          const active = setup.status === 'active';
          const units = setup.targetUnits || setup.targetBags || 0;
          const batchCost = setup.recipeItems.reduce(
            (sum, item) =>
              sum +
              item.targetQuantity *
                (ingredients.find((i) => i.id === item.ingredientId)?.unitCost ?? 0),
            0,
          );
          return (
            <ActionCard
              accessibilityLabel={`${setup.name} details`}
              onPress={() => openSheet('recipe_detail', { setupId: setup.id })}
              header={
                <Stack gap="sm">
                  <Row gap="sm" align="center">
                    <IconTile
                      icon="flask-outline"
                      tone={active ? 'primary' : 'neutral'}
                      size={40}
                    />
                    <Box flex={1}>
                      <Typography variant="title" color="primary" numberOfLines={1}>
                        {setup.name}
                      </Typography>
                      <Typography variant="caption" color="muted" numberOfLines={1}>
                        Makes {setup.productName}
                      </Typography>
                    </Box>
                    <Badge
                      label={active ? 'Active' : 'Paused'}
                      variant={active ? 'success' : 'neutral'}
                      size="sm"
                    />
                  </Row>
                  <Row gap="xs" wrap>
                    {setup.recipeItems.slice(0, 3).map((item) => (
                      <Badge
                        key={item.ingredientId}
                        label={item.ingredientName}
                        variant="neutral"
                        size="sm"
                        soft
                      />
                    ))}
                    {setup.recipeItems.length > 3 ? (
                      <Badge
                        label={`+${setup.recipeItems.length - 3} more`}
                        variant="neutral"
                        size="sm"
                        soft
                      />
                    ) : null}
                  </Row>
                  <Row justify="space-between" align="center">
                    <Typography variant="caption" color="muted">
                      Cost of one round
                    </Typography>
                    <Typography variant="dataMedium" color="primary" tabular>
                      {money(batchCost)}
                      {units > 0 && batchCost > 0 ? ` · ${money(batchCost / units)} each` : ''}
                    </Typography>
                  </Row>
                </Stack>
              }
              actions={[
                {
                  label: 'Edit',
                  icon: 'create-outline',
                  onPress: () => openSheet('edit_setup', { setupId: setup.id }),
                },
                ...(active
                  ? [
                      {
                        label: 'Start batch',
                        icon: 'play-circle-outline' as const,
                        onPress: () => openSheet('start_batch', { setupId: setup.id }),
                      },
                    ]
                  : []),
              ]}
            />
          );
        }}
      />
    );
  }

  return (
    <ScreenList
      header={header}
      data={batches}
      keyExtractor={(row) => row.id}
      placeholder={
        loadingBatches ? (
          <LoadingState message="Loading batches..." />
        ) : batches.length === 0 ? (
          <EmptyState
            title="No batches yet"
            description="Start your first batch using an active recipe."
            actionLabel="+ Start Batch"
            onAction={() => openSheet('start_batch')}
          />
        ) : null
      }
      renderItem={({ item: batch }) => {
        const view = batchStatusView(batch.status);
        return (
          <Card
            variant="elevated"
            padding="compact"
            onPress={() => openSheet('batch_detail', { batchId: batch.id })}
          >
            <Row gap="sm" align="center">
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
                    ? `Output not recorded yet`
                    : `${batch.unitsPacked} ${batch.outputUnit}`}{' '}
                  • {batch.date}
                </Typography>
              </Box>
              <Badge label={view.label} variant={view.badge} size="sm" />
            </Row>
          </Card>
        );
      }}
    />
  );
};

export default ProductionScreen;
