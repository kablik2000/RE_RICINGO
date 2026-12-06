import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

/**
 * The web app's safe area (ADR-0019). Expo Router reports zero insets on the web, so on an iPhone
 * the tab bar ran under the home indicator. This provider measures the browser's
 * `env(safe-area-inset-*)` instead (`viewport-fit=cover` in `public/index.html`): 34 points at
 * the bottom of an installed app on a Face ID iPhone, the notch sides in landscape, 0 on a computer.
 */
export function ScreenEdges({ children }: { children: ReactNode }) {
  return <SafeAreaProvider style={styles.fill}>{children}</SafeAreaProvider>;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
