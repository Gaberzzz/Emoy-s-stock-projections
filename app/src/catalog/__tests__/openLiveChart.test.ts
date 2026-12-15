import { openLiveChart } from '../openLiveChart';

const URL_ = 'https://www.tradingview.com/symbols/NYSE-KO/';

describe('openLiveChart', () => {
  it('does not open anything offline', async () => {
    const openURL = jest.fn();
    const r = await openLiveChart(URL_, {
      getNetworkState: async () => ({ isConnected: false, isInternetReachable: false }),
      openURL,
    });
    expect(r).toBe('OFFLINE');
    expect(openURL).not.toHaveBeenCalled();
  });

  it('treats unreachable internet as offline', async () => {
    const openURL = jest.fn();
    const r = await openLiveChart(URL_, {
      getNetworkState: async () => ({ isConnected: true, isInternetReachable: false }),
      openURL,
    });
    expect(r).toBe('OFFLINE');
  });

  it('opens the link online', async () => {
    const openURL = jest.fn().mockResolvedValue(true);
    const r = await openLiveChart(URL_, {
      getNetworkState: async () => ({ isConnected: true, isInternetReachable: true }),
      openURL,
    });
    expect(r).toBe('OPENED');
    expect(openURL).toHaveBeenCalledWith(URL_);
  });

  it('reports a failure to open', async () => {
    const r = await openLiveChart(URL_, {
      getNetworkState: async () => ({ isConnected: true, isInternetReachable: null }),
      openURL: jest.fn().mockRejectedValue(new Error('no handler')),
    });
    expect(r).toBe('FAILED');
  });
});
