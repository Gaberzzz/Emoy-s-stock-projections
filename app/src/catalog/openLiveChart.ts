import * as Network from 'expo-network';
import { Linking } from 'react-native';

export type OpenResult = 'OPENED' | 'OFFLINE' | 'FAILED';

export const OFFLINE_MESSAGE = 'You’re offline — the live chart needs an internet connection.';
export const FAILED_MESSAGE = 'Couldn’t open the link.';
export const THIRD_PARTY_NOTE = 'Opens TradingView, a third-party site.';

export interface OpenDeps {
  getNetworkState: () => Promise<{ isConnected?: boolean; isInternetReachable?: boolean | null }>;
  openURL: (url: string) => Promise<unknown>;
}

const defaultDeps: OpenDeps = {
  getNetworkState: () => Network.getNetworkStateAsync(),
  openURL: (url) => Linking.openURL(url),
};

/**
 * Hands a live-chart link to the phone (browser or TradingView app). Nothing about the
 * position is sent; only the link itself is opened, and only on tap (002 FR-024, FR-025).
 */
export async function openLiveChart(
  url: string,
  deps: OpenDeps = defaultDeps,
): Promise<OpenResult> {
  try {
    const net = await deps.getNetworkState();
    if (net.isConnected === false || net.isInternetReachable === false) return 'OFFLINE';
  } catch {
    // Unknown network state: try to open anyway.
  }
  try {
    await deps.openURL(url);
    return 'OPENED';
  } catch {
    return 'FAILED';
  }
}
