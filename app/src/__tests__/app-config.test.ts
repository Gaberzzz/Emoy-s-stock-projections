import appJson from '../../app.json';

// The app's tsconfig has no Node types, so the few Node helpers this test needs are typed here.
const { existsSync } = jest.requireActual<{ existsSync: (p: string) => boolean }>('fs');
const { join } = jest.requireActual<{ join: (...parts: string[]) => string }>('path');
const ROOT = jest.requireActual<{ cwd: () => string }>('process').cwd();

/** Every string value in the config that looks like a local image path. */
function imagePaths(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string' && /\.(png|jpe?g)$/i.test(v)) out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => imagePaths(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => imagePaths(x, out));
  return out;
}

describe('app.json (002 US6, FR-015)', () => {
  it('keeps the app name', () => {
    expect(appJson.expo.name).toBe('Stock Projections');
  });

  it('points at the icon set and the light and dark splash', () => {
    const paths = imagePaths(appJson.expo);
    expect(paths).toEqual(
      expect.arrayContaining([
        './assets/icon.png',
        './assets/android-icon-foreground.png',
        './assets/android-icon-background.png',
        './assets/android-icon-monochrome.png',
        './assets/splash-icon.png',
        './assets/splash-icon-dark.png',
      ]),
    );
  });

  it('every image path exists', () => {
    for (const p of imagePaths(appJson.expo)) expect(existsSync(join(ROOT, p))).toBe(true);
  });

  it('keeps the icon sources next to the rendered icons', () => {
    for (const f of [
      'icon.svg',
      'adaptive-foreground.svg',
      'adaptive-background.svg',
      'monochrome.svg',
      'splash.svg',
      'splash-dark.svg',
    ])
      expect(existsSync(join(ROOT, 'assets', 'icon-source', f))).toBe(true);
  });
});
