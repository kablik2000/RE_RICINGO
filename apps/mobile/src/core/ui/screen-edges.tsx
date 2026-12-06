import type { ReactNode } from 'react';

/**
 * iOS and Android get the screen's safe area (notch, home indicator) from Expo Router already; see
 * `screen-edges.web.tsx` for the web app.
 */
export function ScreenEdges({ children }: { children: ReactNode }) {
  return children;
}
