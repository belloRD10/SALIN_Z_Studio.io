# SALIN-Z Studio v0.2

A browser-based educational programming language IDE with a dedicated JavaScript lexer, parser, AST interpreter, diagnostics, and educational virtual instruction representation.

## Run locally
Serve the project folder through a local HTTP server because it uses ES modules.

```bash
python -m http.server 8000
```
Open `http://localhost:8000`.

You can also use VS Code Live Server.

## Run automated smoke tests

With Node.js 18 or newer installed, run:

```bash
npm test
```

The smoke suite exercises the built-in examples and several error/loop-safety cases.

## Implemented language features
- Required `Simulant_na() { ... tapos_na() }` structure
- `int`, `float`, `double`, `char`, and `palagian`
- `isulat()` output
- `kung` / `kung_hindi`
- `habang`, `para`, and `gawin` / `habang`
- `piliin` / `kaso`
- `putulin` and `ituloy`
- Arithmetic, relational, logical, and unary operators
- Variable declarations and assignments
- `///` and `/= ... =/` comments
- Lexer, parser, AST interpreter, runtime checks
- Educational assembly-like IR, binary, and hexadecimal views
- Save/load through browser LocalStorage
- Example programs for each major construct

## Important limitations
This is an MSCS project prototype, not a production compiler. The interpreter uses a shared program environment rather than fully lexical block scopes. Type checking is intentionally basic. The educational binary/hex output is a deterministic virtual encoding, not native machine code. The interpreter applies a 10,000-step limit, but this is not a security sandbox.

## Suggested future improvements
1. Add block-scoped symbol tables and formal static semantic analysis.
2. Add automated unit and integration tests.
3. Add syntax highlighting and inline diagnostics with CodeMirror or Monaco.
4. Define a formal EBNF grammar and expand the language specification.
5. Add source file import/export and multi-file project management.
6. Improve the virtual instruction set with explicit operand formats and jump targets.
