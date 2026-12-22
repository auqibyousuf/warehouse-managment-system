import React from 'react';
import { StackScreen } from '../components';
import { CalculatorScreen } from '../modules/calculator/CalculatorScreen';

export default function Route() {
  return (
    <StackScreen
      title="Profit calculator"
      subtitle="Check cost and profit before you price or make"
    >
      <CalculatorScreen />
    </StackScreen>
  );
}
