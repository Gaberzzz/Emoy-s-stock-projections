import { parse, print, type Node } from '../parse';

const ok = (key: Parameters<typeof parse>[0], src: string): Node => {
  const r = parse(key, src);
  if (!r.ok) throw new Error(r.error.message);
  return r.ast;
};
const err = (key: Parameters<typeof parse>[0], src: string) => {
  const r = parse(key, src);
  if (r.ok) throw new Error(`expected an error for ${src}`);
  return r.error;
};

describe('formula parser (contracts/formula-language.md)', () => {
  it('parses the six defaults', () => {
    expect(print(ok('GP', 'TS * TSR'))).toBe('TS * TSR');
    expect(print(ok('NP', 'GP - NE'))).toBe('GP - NE');
    expect(print(ok('RD', 'TSR - AP'))).toBe('TSR - AP');
    expect(print(ok('REALIZED', 'TS * p * TSR'))).toBe('TS * p * TSR');
    expect(print(ok('M', 'p * TSR / AP'))).toBe('p * TSR / AP');
    expect(print(ok('X', 'REALIZED - NE'))).toBe('REALIZED - NE');
  });

  it('gives * and / precedence over + and -, left to right', () => {
    expect(ok('GP', '1 + 2 * 3')).toEqual({
      type: 'bin',
      op: '+',
      left: { type: 'num', value: 1 },
      right: {
        type: 'bin',
        op: '*',
        left: { type: 'num', value: 2 },
        right: { type: 'num', value: 3 },
      },
    });
    expect(print(ok('GP', '8 - 4 - 2'))).toBe('8 - 4 - 2');
    expect(print(ok('GP', '8 - (4 - 2)'))).toBe('8 - (4 - 2)');
    expect(print(ok('GP', '(1 + 2) * 3'))).toBe('(1 + 2) * 3');
  });

  it('handles unary minus and nested parentheses', () => {
    expect(ok('GP', '--TS')).toEqual({
      type: 'neg',
      arg: { type: 'neg', arg: { type: 'var', name: 'TS' } },
    });
    expect(print(ok('GP', '-(TS + 1)'))).toBe('-(TS + 1)');
    expect(print(ok('GP', '((TS))*TSR'))).toBe('TS * TSR');
  });

  it('accepts min/max with 2–5 values and abs/round2 with one', () => {
    expect(print(ok('GP', 'min(TS, TSR)'))).toBe('min(TS, TSR)');
    expect(print(ok('GP', 'MAX(1,2,3,4,5)'))).toBe('max(1, 2, 3, 4, 5)');
    expect(print(ok('GP', 'Round2(abs(TS))'))).toBe('round2(abs(TS))');
    expect(err('GP', 'min(TS)').message).toBe('min takes 2 to 5 values, separated by commas.');
    expect(err('GP', 'max(1,2,3,4,5,6)').message).toMatch(/^max takes 2 to 5/);
    expect(err('GP', 'abs(1, 2)').message).toBe('abs takes exactly 1 value.');
    expect(err('GP', 'sqrt(4)').message).toMatch(/isn't a function/);
  });

  it('matches names case-insensitively', () => {
    expect(print(ok('REALIZED', 'ts * P * tsr'))).toBe('TS * p * TSR');
    expect(print(ok('M', 'realized / ne'))).toBe('REALIZED / NE');
  });

  it('rejects unknown names and names a formula cannot use', () => {
    expect(err('GP', 'TS * XYZ')).toEqual({
      message: "`XYZ` isn't a value you can use here. Allowed: TS, NE, AP, TSR.",
      position: 5,
    });
    expect(err('GP', 'TS * p * TSR').message).toBe(
      "`p` can't be used in Gross Profit — it has no % sold.",
    );
    expect(err('RD', 'GP - AP').message).toBe(
      "`GP` can't be used in Rate Difference. Allowed: TSR, AP.",
    );
  });

  it('cannot reach JavaScript objects', () => {
    for (const src of ['constructor', '__proto__', 'toString', 'globalThis', 'TS.constructor'])
      expect(parse('GP', src).ok).toBe(false);
    expect(err('GP', 'TS["a"]').message).toMatch(/can't be used in a formula/);
  });

  it('reports where something is missing', () => {
    expect(err('GP', 'TS * ')).toEqual({
      message: "Something's missing near position 6.",
      position: 5,
    });
    expect(err('GP', '(TS * TSR').position).toBe(9);
    expect(err('GP', 'TS TSR').message).toBe("Something's missing near position 4.");
    expect(err('GP', '1.').position).toBe(1);
    expect(err('GP', '1e5').position).toBe(1);
    expect(err('GP', '  ').message).toBe('Enter a formula.');
  });

  it('limits length to 200 characters and 50 parts', () => {
    expect(err('GP', `TS${' '.repeat(199)}`).message).toBe('Formulas can be up to 200 characters.');
    expect(parse('GP', `TS${' '.repeat(198)}`).ok).toBe(true);
    const many = Array.from({ length: 26 }, () => '1').join('+'); // 26 numbers + 25 ops = 51 nodes
    expect(err('GP', many).message).toBe('Formulas can have up to 50 parts.');
    expect(parse('GP', Array.from({ length: 25 }, () => '1').join('+')).ok).toBe(true);
  });
});
