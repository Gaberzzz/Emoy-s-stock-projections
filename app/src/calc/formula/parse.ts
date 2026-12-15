/**
 * Tokenizer and recursive-descent parser for the formula language
 * (002 contracts/formula-language.md). No eval / Function: the output is a plain AST that only
 * the evaluator in evaluate.ts can run, over a fixed set of numeric names.
 */
import type { FormulaKey } from '../../domain/types';
import {
  ALLOWED_NAMES,
  FORMULA_TITLES,
  FUNCTIONS,
  VAR_NAMES,
  type FnName,
  type VarName,
} from './defaults';

export const MAX_LENGTH = 200;
export const MAX_NODES = 50;

export type Node =
  | { type: 'num'; value: number }
  | { type: 'var'; name: VarName }
  | { type: 'neg'; arg: Node }
  | { type: 'bin'; op: '+' | '-' | '*' | '/'; left: Node; right: Node }
  | { type: 'call'; fn: FnName; args: Node[] };

export interface ParseError {
  message: string;
  /** 0-based character index the editor can highlight. */
  position: number;
}

export type ParseResult = { ok: true; ast: Node } | { ok: false; error: ParseError };

type Token =
  | { kind: 'num'; value: number; pos: number }
  | { kind: 'name'; text: string; pos: number }
  | { kind: 'op'; text: '+' | '-' | '*' | '/'; pos: number }
  | { kind: '(' | ')' | ','; pos: number }
  | { kind: 'end'; pos: number };

class Fail extends Error {
  constructor(readonly error: ParseError) {
    super(error.message);
  }
}

const missing = (pos: number) =>
  new Fail({ message: `Something's missing near position ${pos + 1}.`, position: pos });

function tokenize(src: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i]!;
    if (/\s/.test(c)) {
      i++;
    } else if (/[0-9]/.test(c)) {
      const m = /^[0-9]+(\.[0-9]+)?/.exec(src.slice(i))!;
      const next = src[i + m[0].length];
      if (next === '.' || (next !== undefined && /[0-9A-Za-z_]/.test(next)))
        throw missing(i + m[0].length);
      out.push({ kind: 'num', value: Number(m[0]), pos: i });
      i += m[0].length;
    } else if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i))!;
      out.push({ kind: 'name', text: m[0], pos: i });
      i += m[0].length;
    } else if (c === '+' || c === '-' || c === '*' || c === '/') {
      out.push({ kind: 'op', text: c, pos: i });
      i++;
    } else if (c === '(' || c === ')' || c === ',') {
      out.push({ kind: c, pos: i });
      i++;
    } else {
      throw new Fail({
        message: `“${c}” can't be used in a formula (position ${i + 1}).`,
        position: i,
      });
    }
  }
  out.push({ kind: 'end', pos: src.length });
  return out;
}

const VAR_BY_LOWER = new Map(VAR_NAMES.map((n) => [n.toLowerCase(), n]));
const FN_BY_LOWER = new Map(FUNCTIONS.map((n) => [n.toLowerCase(), n]));
const ARITY: Record<FnName, [number, number]> = {
  min: [2, 5],
  max: [2, 5],
  abs: [1, 1],
  round2: [1, 1],
};

function nameError(key: FormulaKey, text: string, pos: number): Fail {
  const allowed = ALLOWED_NAMES[key];
  const known = VAR_BY_LOWER.get(text.toLowerCase());
  if (known) {
    const why = known === 'p' ? ' — it has no % sold.' : `. Allowed: ${allowed.join(', ')}.`;
    return new Fail({
      message: `\`${known}\` can't be used in ${FORMULA_TITLES[key]}${why}`,
      position: pos,
    });
  }
  return new Fail({
    message: `\`${text}\` isn't a value you can use here. Allowed: ${allowed.join(', ')}.`,
    position: pos,
  });
}

/** Parses `source` as formula `key`; names outside that formula's list are errors. */
export function parse(key: FormulaKey, source: string): ParseResult {
  if (source.length > MAX_LENGTH)
    return {
      ok: false,
      error: { message: `Formulas can be up to ${MAX_LENGTH} characters.`, position: MAX_LENGTH },
    };
  if (source.trim() === '')
    return { ok: false, error: { message: 'Enter a formula.', position: 0 } };
  try {
    const tokens = tokenize(source);
    const allowed = new Set<string>(ALLOWED_NAMES[key]);
    let i = 0;
    let nodes = 0;
    const peek = () => tokens[i]!;
    const node = <N extends Node>(n: N): N => {
      nodes++;
      if (nodes > MAX_NODES)
        throw new Fail({
          message: `Formulas can have up to ${MAX_NODES} parts.`,
          position: peek().pos,
        });
      return n;
    };
    const expect = (kind: ')' | '(') => {
      const t = peek();
      if (t.kind !== kind) throw missing(t.pos);
      i++;
    };

    const expr = (): Node => {
      let left = term();
      for (let t = peek(); t.kind === 'op' && (t.text === '+' || t.text === '-'); t = peek()) {
        i++;
        left = node({ type: 'bin', op: t.text, left, right: term() });
      }
      return left;
    };
    const term = (): Node => {
      let left = unary();
      for (let t = peek(); t.kind === 'op' && (t.text === '*' || t.text === '/'); t = peek()) {
        i++;
        left = node({ type: 'bin', op: t.text, left, right: unary() });
      }
      return left;
    };
    const unary = (): Node => {
      const t = peek();
      if (t.kind === 'op' && t.text === '-') {
        i++;
        return node({ type: 'neg', arg: unary() });
      }
      return primary();
    };
    const primary = (): Node => {
      const t = peek();
      if (t.kind === 'num') {
        i++;
        return node({ type: 'num', value: t.value });
      }
      if (t.kind === '(') {
        i++;
        const inner = expr();
        expect(')');
        return inner;
      }
      if (t.kind === 'name') {
        i++;
        if (peek().kind === '(') {
          const fn = FN_BY_LOWER.get(t.text.toLowerCase());
          if (!fn)
            throw new Fail({
              message: `\`${t.text}\` isn't a function you can use. Use min, max, abs or round2.`,
              position: t.pos,
            });
          i++;
          const args = [expr()];
          while (peek().kind === ',') {
            i++;
            args.push(expr());
          }
          expect(')');
          const [lo, hi] = ARITY[fn];
          if (args.length < lo || args.length > hi)
            throw new Fail({
              message:
                lo === hi
                  ? `${fn} takes exactly ${lo} value.`
                  : `${fn} takes ${lo} to ${hi} values, separated by commas.`,
              position: t.pos,
            });
          return node({ type: 'call', fn, args });
        }
        const name = VAR_BY_LOWER.get(t.text.toLowerCase());
        if (!name || !allowed.has(name)) throw nameError(key, t.text, t.pos);
        return node({ type: 'var', name });
      }
      throw missing(t.pos);
    };

    const ast = expr();
    if (peek().kind !== 'end') throw missing(peek().pos);
    return { ok: true, ast };
  } catch (e) {
    if (e instanceof Fail) return { ok: false, error: e.error };
    throw e;
  }
}

/** The names a parsed formula reads. */
export function namesUsed(ast: Node, out = new Set<VarName>()): Set<VarName> {
  switch (ast.type) {
    case 'var':
      out.add(ast.name);
      break;
    case 'neg':
      namesUsed(ast.arg, out);
      break;
    case 'bin':
      namesUsed(ast.left, out);
      namesUsed(ast.right, out);
      break;
    case 'call':
      ast.args.forEach((a) => namesUsed(a, out));
      break;
  }
  return out;
}

const PREC = { '+': 1, '-': 1, '*': 2, '/': 2 } as const;

/** Normalised text: canonical names, single spaces, only the parentheses needed. */
export function print(ast: Node): string {
  switch (ast.type) {
    case 'num':
      return String(ast.value);
    case 'var':
      return ast.name;
    case 'neg': {
      const inner = print(ast.arg);
      return ast.arg.type === 'bin' ? `-(${inner})` : `-${inner}`;
    }
    case 'call':
      return `${ast.fn}(${ast.args.map(print).join(', ')})`;
    case 'bin': {
      const p = PREC[ast.op];
      const l =
        ast.left.type === 'bin' && PREC[ast.left.op] < p ? `(${print(ast.left)})` : print(ast.left);
      const r =
        ast.right.type === 'bin' && PREC[ast.right.op] <= p
          ? `(${print(ast.right)})`
          : print(ast.right);
      return `${l} ${ast.op} ${r}`;
    }
  }
}
