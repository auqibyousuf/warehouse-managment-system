import React from 'react';
import { View } from 'react-native';
import { theme } from '../../theme';
import { ThemeProvider, useColors } from '../../theme/ThemeContext';
import { Button } from '../primitives/Button';
import { Icon } from '../primitives/Icon';
import { Typography } from '../primitives/Typography';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

const ErrorBody: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'An unexpected error occurred.',
  onRetry,
}) => {
  const colors = useColors();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: theme.spacing.md,
        padding: theme.spacing.xl,
        backgroundColor: colors.background.canvas,
      }}
    >
      <Icon name="alert-circle-outline" size={40} color="error" />
      <Typography variant="h3" color="primary" align="center">
        {title}
      </Typography>
      <Typography variant="bodyMedium" color="secondary" align="center">
        {message}
      </Typography>
      {onRetry ? <Button label="Try again" leftIcon="refresh-outline" onPress={onRetry} /> : null}
    </View>
  );
};

/**
 * Full-screen error with a retry, themed like the rest of the app. It brings its own
 * ThemeProvider because a crash can happen above the app's providers.
 */
export const ErrorState: React.FC<ErrorStateProps> = (props) => (
  <ThemeProvider>
    <ErrorBody {...props} />
  </ThemeProvider>
);

export default ErrorState;
