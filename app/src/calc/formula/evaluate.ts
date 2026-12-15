/**
 * Compile and evaluate formulas (002 contracts/formula-language.md). Evaluation walks the AST
 * over a fixed map of numbers; it cannot reach anything else.
 */
import type { FormulaKey } from '../../domain/types';
import { round2 } from '../../format/format';
import { DEFAULT_FORMULAS, type VarName } from './defaults';
import { namesUsed, parse, print, type Node, type ParseError } from './parse';

export type FailureReason = 'DIV_ZERO' | 'NOT_FINITE' | 'NEEDS_AP';

export const FAILURE_MESSAGES: Record<FailureReason, string> = {
  DIV_ZERO: 'This formula divides by zero here.',
  NOT_FINITE: 'This formula doesn’t give a usable number here.',
  NEEDS_AP: 'This needs the average price, which doesn’t exist once your cost is fully recovered.',
};

export interface Compiled {
  key: FormulaKey;
  source: string;
  ast: Node;
  uses: ReadonlySet<VarName>;
}

export type CompileResult = { ok: true; formula: Compiled } | { ok: false; error: ParseError };
export type EvalResult = { ok: true; value: number } | { ok: false; reason: FailureReason };

/** A value is a number, or null when it could not be worked out (with why, if known). */
export type Vars = Partial<Record<VarName, number | null>>;
export type VarFailures = Partial<Record<VarName, FailureReason>>;

const cache = new Map<string, CompileResult>();

export function compile(key: FormulaKey, source: string): CompileResult {
  const cacheKey = `${key}\u0000${source}`;
  const hit = cache.get(cacheKey);
  if (hit) return hit;
  const parsed = parse(key, source);
  const result: CompileResult = parsed.ok
    ? { ok: true, formula: { key, source, ast: parsed.ast, uses: namesUsed(parsed.ast) } }
    : parsed;
  if (cache.size > 500) cache.clear();
  cache.set(cacheKey, result);
  return result;
}

class Stop extends Error {
  constructor(readonly reason: FailureReason) {
    super(reason);
  }
}

function binary(op: '+' | '-' | '*' | '/', a: number, b: number): number {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '*') return a * b;
  if (b === 0) throw new Stop('DIV_ZERO');
  return a / b;
}

function call(fn: 'min' | 'max' | 'abs' | 'round2', args: number[]): number {
  if (fn === 'min') return Math.min(...args);
  if (fn === 'max') return Math.max(...args);
  if (fn === 'abs') return Math.abs(args[0]!);
  return round2(args[0]!);
}

function run(n: Node, vars: Vars, failures: VarFailures): number {
  switch (n.type) {
    case 'num':
      return n.value;
    case 'var': {
      const v = vars[n.name];
      if (v === null || v === undefined)
        throw new Stop(failures[n.name] ?? (n.name === 'AP' ? 'NEEDS_AP' : 'NOT_FINITE'));
      return v;
    }
    case 'neg':
      return -run(n.arg, vars, failures);
    case 'bin':
      return binary(n.op, run(n.left, vars, failures), run(n.right, vars, failures));
    case 'call':
      return call(
        n.fn,
        n.args.map((a) => run(a, vars, failures)),
      );
  }
}

/**
 * Evaluates a compiled formula. A name whose value is null fails with the reason in `failures`
 * (or NEEDS_AP for AP), so a failed GP makes NP fail for the same reason.
 */
export function evaluate(f: Compiled, vars: Vars, failures: VarFailures = {}): EvalResult {
  try {
    const value = run(f.ast, vars, failures);
    return Number.isFinite(value) ? { ok: true, value } : { ok: false, reason: 'NOT_FINITE' };
  } catch (e) {
    if (e instanceof Stop) return { ok: false, reason: e.reason };
    throw e;
  }
}

/** Normalised text of a formula, for display. */
export function describe(f: Compiled): string {
  return print(f.ast);
}

/** True when `source` means the same as the default formula for `key`. */
export function isDefaultFormula(key: FormulaKey, source: string): boolean {
  const a = compile(key, source);
  const b = compile(key, DEFAULT_FORMULAS[key]);
  return a.ok && b.ok && describe(a.formula) === describe(b.formula);
}

/**
 * Two sample inputs for the save check: the workbook example (1,000 @ 1.80, TSR 4.53, 30 % sold)
 * and a position with three lots and one sale (weighted AP ≈ 2.11, not 1.80).
 */
export const SAMPLES: readonly Vars[] = [
  { TS: 1000, NE: 1800, AP: 1.8, TSR: 4.53, p: 0.3, GP: 4530, REALIZED: 1359 },
  {
    TS: 1400,
    NE: 2950,
    AP: 2950 / 1400,
    TSR: 6.53,
    p: 0.5,
    GP: 1400 * 6.53,
    REALIZED: 1400 * 0.5 * 6.53,
  },
];

export const ALWAYS_FAILS =
  "This formula can't produce a number (for example it always divides by zero).";

export type SaveCheck = { ok: true; formula: Compiled } | { ok: false; error: ParseError };

/** Compile errors, or ALWAYS_FAILS when the formula fails on both sample inputs. */
export function checkForSave(key: FormulaKey, source: string): SaveCheck {
  const c = compile(key, source);
  if (!c.ok) return c;
  const works = SAMPLES.some((vars) => evaluate(c.formula, vars).ok);
  if (!works) return { ok: false, error: { message: ALWAYS_FAILS, position: 0 } };
  return c;
}
