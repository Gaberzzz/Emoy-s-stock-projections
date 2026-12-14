# Contract: Formula Language

Used for the default workbook formulas and for user-written custom formulas
([research R10–R12](../research.md#r10-custom-formula-language-fr-030--fr-035)). Module: `src/calc/formula/`.
Pure TypeScript, no I/O, no `eval` / `Function`.

## Grammar

```text
expr    := term (("+" | "-") term)*
term    := unary (("*" | "/") unary)*
unary   := "-" unary | primary
primary := number | name | call | "(" expr ")"
call    := fn "(" expr ("," expr)* ")"
number  := digits ["." digits]          (no exponent, no thousands separators)
name    := one of the names allowed for the formula (table below), case-insensitive
fn      := min | max | abs | round2
```

Whitespace is ignored. Limits: ≤ 200 characters, ≤ 50 AST nodes. `min`/`max` take 2–5 arguments;
`abs`/`round2` take 1.

## Names allowed per formula

| Key | Result | Default expression | Allowed names |
|-----|--------|--------------------|---------------|
| GP | Gross profit per TSR | `TS * TSR` | TS, NE, AP, TSR |
| NP | Net profit per TSR | `GP - NE` | TS, NE, AP, TSR, GP |
| RD | Rate difference | `TSR - AP` | TSR, AP (AP = the lot's price for per-lot rows, weighted AP for the position row) |
| REALIZED | Cash realized at % sold | `TS * p * TSR` | TS, NE, AP, TSR, p |
| M | Classification multiple | `p * TSR / AP` | TS, NE, AP, TSR, p, REALIZED |
| X | To Play amount | `REALIZED - NE` | TS, NE, AP, TSR, p, REALIZED |

`p` is the % sold step as a fraction (0.3 = 30 %). `AP` = weighted average price (NE / TS). Evaluation
order: GP → NP; RD; REALIZED → M, X.

## API

| Function | Returns |
|----------|---------|
| `compile(key, source)` | `{ ok: true, formula: Compiled }` or `{ ok: false, error: { message, position } }` — position = character index for the editor to highlight |
| `evaluate(compiled, vars)` | `{ ok: true, value }` or `{ ok: false, reason: 'DIV_ZERO' \| 'NOT_FINITE' \| 'NEEDS_AP' }` |
| `checkForSave(key, source)` | Compile errors, or `ALWAYS_FAILS` if it fails on both sample inputs (workbook example; second sample with 3 lots + 1 sale, weighted AP ≠ 1.80) |
| `DEFAULT_FORMULAS` | The six defaults above |
| `describe(compiled)` | Normalised text for display on the Formulas screen |

## Error messages (shown inline in the editor)

| Case | Message |
|------|---------|
| Unknown name | "`XYZ` isn't a value you can use here. Allowed: TS, NE, AP, TSR, p." |
| Name not allowed in this formula | "`p` can't be used in Gross Profit — it has no % sold." |
| Syntax | "Something's missing near position 7." |
| Too long | "Formulas can be up to 200 characters." |
| Always fails | "This formula can't produce a number (for example it always divides by zero)." |

## Guarantees

1. Default expressions reproduce the 001 engine exactly: the workbook reference fixture passes
   unchanged (SC-001).
2. Evaluation of a compiled expression is deterministic and side-effect-free.
3. `round2` is the same 2-dp rounding used by band decisions in 001.
