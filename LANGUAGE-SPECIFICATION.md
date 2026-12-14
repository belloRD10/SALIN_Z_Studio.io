# SALIN-Z Language Specification — Prototype v0.2

## 1. Program structure
```salinz
Simulant_na() {
    // statements
    tapos_na()
}
```
`Simulant_na()` and `tapos_na()` are mandatory. The final `}` closes the program body. Semicolons are used only as separators inside a `para` loop header; ordinary SALIN-Z statements do not require terminators.

## 2. Comments
- Single line: `/// comment`
- Multi-line: `/= comment =/`

## 3. Data types and constants
- `int`, `float`, `double`, `char`
- `palagian int MAX = 10` declares a constant.
- Variables must be declared before use. Redeclaration and constant reassignment are runtime errors in this prototype.

## 4. Statements
- Output: `isulat(expression, expression, ...)`
- Conditional: `kung (condition) { ... } kung_hindi { ... }`
- While: `habang (condition) { ... }`
- For: `para (int i = 1; i <= 5; i += 1) { ... }`
- Do-while: `gawin { ... } habang (condition)`
- Selection: `piliin(expression) { kaso value: ... }`
- Loop/switch exit: `putulin`
- Loop continuation: `ituloy`

`piliin` executes the first matching `kaso`. If a case does not execute `putulin`, execution falls through to subsequent cases, matching C-style switch behavior. A `putulin` inside a switch exits that switch. `ituloy` is valid only inside a loop.

## 5. Expressions and precedence
From low to high:
1. `||`
2. `&&`
3. `==`, `!=`
4. `>`, `<`, `>=`, `<=`
5. `+`, `-`
6. `*`, `/`, `%`
7. Unary `!`, `-`, `+`
8. Literals, identifiers, parenthesized expressions

## 6. Runtime safety
The browser interpreter enforces a 10,000-step execution limit to reduce the risk of runaway loops. This is an educational prototype, not a hardened sandbox.

## 7. Virtual instruction display
Assembly, binary, and hexadecimal tabs display a deterministic educational virtual instruction encoding generated from interpreter operations. These are not native CPU instructions or machine code.

## 8. Prototype scope
Implemented in v0.2: lexer, parser, AST interpreter, declarations, assignments, output, expressions, conditionals, while/for/do-while loops, switch/case, break/continue, diagnostics, and educational instruction display.
