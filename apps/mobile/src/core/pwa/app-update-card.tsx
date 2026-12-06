import { Button, Card, Icon, Text, type Theme, useThemedStyles } from '@ricingo/design-system';
import { StyleSheet, View } from 'react-native';

import { t } from '@/core/i18n';

import { useAppUpdate } from './app-update';

/**
 * "Je tu nová verze" with a button that switches to it at once (web app, ADR-0019). Without the
 * tap the new version starts the next time the app is opened after being closed.
 */
export function AppUpdateCard() {
  const styles = useThemedStyles(createStyles);
  const update = useAppUpdate();
  if (!update.ready) return null;

  return (
    <Card variant="outlined" radius="lg" padding="lg" testID="app-update-card">
      <View style={styles.row}>
        <View style={styles.icon}>
          <Icon name="sync" color="onPrimaryContainer" />
        </View>
        <View style={styles.text}>
          <Text variant="titleSmall" accessibilityRole="header">
            {t('pwa.update.title')}
          </Text>
          <Text variant="body" color="onSurfaceVariant">
            {t('pwa.update.message')}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Button variant="text" label={t('pwa.update.later')} onPress={update.dismiss} />
        <Button icon="sync" label={t('pwa.update.action')} onPress={update.apply} />
      </View>
    </Card>
  );
}

const ICON_SIZE = 40;

const createStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: theme.spacing.md,
    },
    icon: {
      width: ICON_SIZE,
      height: ICON_SIZE,
      borderRadius: theme.radius.full,
      backgroundColor: theme.colors.primaryContainer,
      alignItems: 'center',
      justifyContent: 'center',
    },
    text: {
      flex: 1,
      gap: theme.spacing.xxs,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: theme.spacing.sm,
      marginTop: theme.spacing.sm,
    },
  });
