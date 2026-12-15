import { act, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Text } from 'react-native';
import { motion, useReducedMotion } from '../motion';

function Probe() {
  const reduce = useReducedMotion();
  return <Text>{reduce ? 'reduced' : 'full'}</Text>;
}

describe('useReducedMotion / motion (002 research R5, FR-003)', () => {
  afterEach(() => jest.restoreAllMocks());

  it('motion() keeps the duration normally and returns 0 when motion is reduced', () => {
    expect(motion(250, false)).toBe(250);
    expect(motion(250, true)).toBe(0);
  });

  it('follows the phone setting and its changes', async () => {
    let listener: ((v: boolean) => void) | undefined;
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    jest.spyOn(AccessibilityInfo, 'addEventListener').mockImplementation(((
      _event: string,
      cb: (v: boolean) => void,
    ) => {
      listener = cb;
      return { remove: jest.fn() };
    }) as never);

    await render(<Probe />);
    expect(await screen.findByText('reduced')).toBeOnTheScreen();
    await act(async () => listener?.(false));
    expect(screen.getByText('full')).toBeOnTheScreen();
  });
});
