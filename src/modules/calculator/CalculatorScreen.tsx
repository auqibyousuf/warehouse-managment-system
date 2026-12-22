import React, { useState } from 'react';
import { useColors } from '../../theme';
import { useCurrencySymbol, useMoney, useNumber } from '../../hooks/useMoney';
import { useProductionSetups } from '../../hooks/api/useProduction';
import { useIngredients, useProducts } from '../../hooks/api/useInventory';
import { useDashboardMetrics } from '../../hooks/api/useDashboard';
import { calculateProfit } from '../../utils/profitCalculator';
import {
  Badge,
  Box,
  Button,
  ChipPicker,
  FlowSection,
  HeroCard,
  QuantityStepper,
  Row,
  ScreenContainer,
  Stack,
  TextInput,
  Typography,
} from '../../components';

interface MaterialRow {
  id: number;
  name: string;
  quantity: string;
  unit: string;
  rate: string;
}
interface CostRow {
  id: number;
  label: string;
  amount: string;
}

let nextId = 1;
const newId = () => nextId++;

/** What-if calculator: cost, profit and the price to charge, before or after making a batch. */
export const CalculatorScreen: React.FC = () => {
  const colors = useColors();
  const money = useMoney();
  const num = useNumber();
  const symbol = useCurrencySymbol();
  const { data: setups = [] } = useProductionSetups();
  const { data: ingredients = [] } = useIngredients();
  const { data: products = [] } = useProducts();
  const { data: month } = useDashboardMetrics('this_month');

  const [recipeId, setRecipeId] = useState('');
  const [materials, setMaterials] = useState<MaterialRow[]>([]);
  const [others, setOthers] = useState<CostRow[]>([]);
  const [units, setUnits] = useState(0);
  const [packSize, setPackSize] = useState('');
  const [price, setPrice] = useState('');
  const [packaging, setPackaging] = useState('');
  const [target, setTarget] = useState('20');

  const pickRecipe = (id: string) => {
    setRecipeId(id);
    const setup = setups.find((s) => s.id === id);
    if (!setup) return;
    const product = products.find((p) => p.id === setup.productId);
    const pack = ingredients.find((i) => i.category === 'packaging');
    setMaterials(
      setup.recipeItems.map((item) => ({
        id: newId(),
        name: item.ingredientName,
        quantity: String(item.targetQuantity),
        unit: item.unit,
        rate: String(ingredients.find((i) => i.id === item.ingredientId)?.unitCost ?? 0),
      })),
    );
    setUnits(setup.targetUnits || setup.targetBags || 0);
    setPackSize(String(setup.unitSize || setup.bagWeightKg || ''));
    const sell = product?.sellingPricePerUnit ?? product?.sellingPricePerBag ?? 0;
    setPrice(sell ? String(sell) : '');
    setPackaging(pack ? String(pack.unitCost) : '');
  };

  const result = calculateProfit({
    materials: materials.map((m) => ({
      name: m.name || 'Material',
      quantity: Number(m.quantity) || 0,
      unit: m.unit,
      rate: Number(m.rate) || 0,
    })),
    packagingPerUnit: Number(packaging) || 0,
    otherCosts: others.map((o) => ({
      label: o.label || 'Other cost',
      amount: Number(o.amount) || 0,
    })),
    units,
    packSize: Number(packSize) || 0,
    price: Number(price) || 0,
    targetProfitPct: Number(target) || 0,
  });
  const b = result.breakdown;
  const profit = b.sales?.gain ?? 0;

  // This month's running expenses spread over the packs made this month.
  const monthPacks = month?.production.totalUnitsProduced ?? 0;
  const monthExpenses = month?.financial.operatingExpenses ?? 0;
  const overheadPerPack = monthPacks > 0 ? monthExpenses / monthPacks : 0;

  const updateMaterial = (id: number, patch: Partial<MaterialRow>) =>
    setMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const updateOther = (id: number, patch: Partial<CostRow>) =>
    setOthers((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));

  return (
    <ScreenContainer>
      <Stack gap="md">
        <HeroCard>
          <Stack gap="sm">
            <Typography variant="label" style={{ color: colors.hero.textMuted }}>
              Your profit for this batch
            </Typography>
            <Typography variant="display" tabular style={{ color: colors.hero.text }}>
              {b.sales ? money(profit) : '—'}
            </Typography>
            {b.sales ? (
              <Row gap="xs" wrap>
                <Badge label={`${b.sales.marginPct}% profit`} variant="neutral" size="sm" />
                <Badge
                  label={`${money(b.costPerUnit)} cost per pack`}
                  variant="neutral"
                  size="sm"
                />
              </Row>
            ) : (
              <Typography variant="bodySmall" style={{ color: colors.hero.textMuted }}>
                Fill in the output and the selling price to see your profit.
              </Typography>
            )}
          </Stack>
        </HeroCard>

        <FlowSection label="Start from a recipe" hint="Optional">
          {setups.length > 0 ? (
            <ChipPicker
              options={setups.map((s) => ({ value: s.id, label: s.name }))}
              selected={recipeId}
              onSelect={(v) => pickRecipe(String(v))}
            />
          ) : (
            <Typography variant="bodySmall" color="secondary">
              Make a recipe to start from it. Or just fill in the boxes below.
            </Typography>
          )}
        </FlowSection>

        <FlowSection label="Materials">
          {materials.map((m) => (
            <Stack key={m.id} gap="xs">
              <TextInput
                label="Name"
                value={m.name}
                onChangeText={(t) => updateMaterial(m.id, { name: t })}
              />
              <Row gap="sm">
                <Box flex={1}>
                  <TextInput
                    label={`Quantity${m.unit ? ` (${m.unit})` : ''}`}
                    value={m.quantity}
                    onChangeText={(t) => updateMaterial(m.id, { quantity: t })}
                    keyboardType="numeric"
                  />
                </Box>
                <Box flex={1}>
                  <TextInput
                    label="Rate"
                    value={m.rate}
                    onChangeText={(t) => updateMaterial(m.id, { rate: t })}
                    keyboardType="numeric"
                    prefix={symbol}
                  />
                </Box>
              </Row>
              <Button
                label="Remove"
                variant="ghost"
                size="sm"
                leftIcon="close"
                onPress={() => setMaterials((prev) => prev.filter((x) => x.id !== m.id))}
              />
            </Stack>
          ))}
          <Button
            label="Add material"
            variant="subtle"
            size="sm"
            leftIcon="add"
            onPress={() =>
              setMaterials((prev) => [
                ...prev,
                { id: newId(), name: '', quantity: '', unit: '', rate: '' },
              ])
            }
          />
        </FlowSection>

        <FlowSection label="Other costs" hint="Labour, power, transport">
          {others.map((o) => (
            <Row key={o.id} gap="sm" align="flex-end">
              <Box flex={1}>
                <TextInput
                  label="What for"
                  value={o.label}
                  onChangeText={(t) => updateOther(o.id, { label: t })}
                />
              </Box>
              <Box style={{ width: 110 }}>
                <TextInput
                  label="Amount"
                  value={o.amount}
                  onChangeText={(t) => updateOther(o.id, { amount: t })}
                  keyboardType="numeric"
                  prefix={symbol}
                />
              </Box>
              <Button
                label="Remove"
                variant="ghost"
                size="sm"
                leftIcon="close"
                onPress={() => setOthers((prev) => prev.filter((x) => x.id !== o.id))}
              />
            </Row>
          ))}
          <Row gap="sm" wrap>
            <Button
              label="Add a cost"
              variant="subtle"
              size="sm"
              leftIcon="add"
              onPress={() => setOthers((prev) => [...prev, { id: newId(), label: '', amount: '' }])}
            />
            {overheadPerPack > 0 && units > 0 && (
              <Button
                label={`Add this month's expenses (${money(overheadPerPack)} per pack)`}
                variant="ghost"
                size="sm"
                onPress={() =>
                  setOthers((prev) => [
                    ...prev,
                    {
                      id: newId(),
                      label: 'Share of monthly expenses',
                      amount: String(Math.round(overheadPerPack * units * 100) / 100),
                    },
                  ])
                }
              />
            )}
          </Row>
        </FlowSection>

        <FlowSection label="Output and price">
          <QuantityStepper
            value={units}
            onChange={setUnits}
            unit="packs"
            step={units >= 100 ? 10 : 1}
          />
          <Row gap="sm">
            <Box flex={1}>
              <TextInput
                label="Selling price per pack"
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
                prefix={symbol}
              />
            </Box>
            <Box flex={1}>
              <TextInput
                label="Packing cost per pack"
                value={packaging}
                onChangeText={setPackaging}
                keyboardType="numeric"
                prefix={symbol}
              />
            </Box>
          </Row>
          <TextInput
            label="Pack size"
            hint="Optional"
            value={packSize}
            onChangeText={setPackSize}
            keyboardType="numeric"
          />
        </FlowSection>

        <FlowSection label="The numbers">
          {[
            ['Materials', money(b.materialsCost)],
            ['Packing', money(b.packagingCost)],
            ['Other costs', money(b.otherCost)],
          ].map(([label, value]) => (
            <Row key={label} justify="space-between">
              <Typography variant="bodySmall" color="secondary">
                {label}
              </Typography>
              <Typography variant="dataMedium" tabular>
                {value}
              </Typography>
            </Row>
          ))}
          <Row justify="space-between" align="center">
            <Typography variant="title">Total cost</Typography>
            <Typography variant="dataLarge" tabular>
              {money(b.totalCost)}
            </Typography>
          </Row>
          {b.sales && (
            <Row justify="space-between">
              <Typography variant="bodySmall" color="secondary">
                You sell for
              </Typography>
              <Typography variant="dataMedium" tabular>
                {money(b.sales.salesValue)}
              </Typography>
            </Row>
          )}
        </FlowSection>

        <FlowSection label="Fix your price" hint="What should I charge?">
          <Row gap="sm" align="flex-end">
            <Box flex={1}>
              <TextInput
                label="Profit you want"
                value={target}
                onChangeText={setTarget}
                keyboardType="numeric"
                suffix="%"
              />
            </Box>
          </Row>
          <Row justify="space-between">
            <Typography variant="bodySmall" color="secondary">
              No profit, no loss at
            </Typography>
            <Typography variant="dataMedium" tabular>
              {units > 0 ? `${money(result.breakEvenPrice)} per pack` : '—'}
            </Typography>
          </Row>
          <Row justify="space-between" align="center">
            <Typography variant="title">Charge at least</Typography>
            <Typography variant="dataLarge" color="success" tabular>
              {units > 0 ? `${money(result.suggestedPrice)} per pack` : '—'}
            </Typography>
          </Row>
          {units > 0 && (
            <Typography variant="caption" color="muted">
              That gives you {money(result.profitPerUnitAtSuggested)} profit on each pack and{' '}
              {money(result.profitPerUnitAtSuggested * units)} on {num(units)} packs.
            </Typography>
          )}
        </FlowSection>
      </Stack>
    </ScreenContainer>
  );
};

export default CalculatorScreen;
