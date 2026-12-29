# TypeScript code style

Use these Google-derived defaults for handwritten TypeScript. Follow local instructions, conventions, lint rules, and the formatter. Honor framework requirements and external contracts, including public names. Keep formatting edits in scope. Update generated files through their generator.

## Files and names

- Use UTF-8, spaces, single quotes, and semicolons. Separate the license header, file JSDoc, imports, and implementation with a blank line.
- Use `snake_case` filenames, `camelCase` functions, variables, and members, and `PascalCase` types and JSX components. Case acronyms like words, as in `openApiUrl`. Reserve `UPPER_SNAKE_CASE` for module constants, members of module-level enums, and `static readonly` fields on module-level classes. Omit `I` prefixes on interfaces and underscores on private members.

## Modules

- Follow each package's module format and resolver. Prefer relative imports within a project and keep required runtime extensions such as `./reader.js` in Node ESM. Use CommonJS syntax where required, including value exports in `.cts` files under `NodeNext` with `verbatimModuleSyntax`.
- Prefer named imports and exports in ES modules. Use namespace imports when the module name clarifies the symbols. Use default imports for interop and default exports where the framework requires them. Reserve side-effect imports for deliberate initialization.
- Use `import type` for type-only dependencies where helpful or required. Import runtime values normally. Use `export type` for type-only re-exports. Export types callers need to name. Group related declarations at module scope. Reserve `namespace` declarations for third-party interop. Expose changing state through accessors.

## Types and boundaries

- Infer obvious local types. Follow `isolatedDeclarations` annotation rules even when the option is off. Annotate most exported function returns, including `void`. Annotate non-private members of exported classes and declarations referenced by exported types. Allow inference for simple literal exports.
- Use interfaces for named object shapes and aliases for unions and tuples. Give variants a literal discriminant when different fields are valid for each variant. Use named fields where tuple positions are unclear. Use primitive types. Avoid boxed types and expressions such as `new Number(value)`. Write `T[]` or `readonly T[]` for simple element types and `Array<T>` or `ReadonlyArray<T>` for complex ones.
- Show possible absence at the use site with `| null` or `| undefined`. Match the surrounding API and handle absence near its source. Treat unchecked input as `unknown` and validate it at the boundary with an existing parser or a guard that checks the claimed shape.
- Check object shapes at declaration with an annotation or `satisfies` where supported. Use `as` for necessary assertions. Explain non-obvious invariants behind assertions, including `!`. Keep lint exceptions for `any` local and explain them.

## Functions and state

- Use `const` by default and `let` for reassignment. Use `for...of` for array values and `Object.entries` for an object's own enumerable string keys. Use `Map` for keyed lookups and `Set` for membership.
- Prefer function declarations at module scope and arrows for callbacks. Pass callback arguments explicitly when the caller supplies extras, as in `items.map((item) => formatItem(item))`. Keep the callback reference if you need to remove a listener.
- Use the narrowest member visibility and `readonly` for fields set only during initialization. Use TypeScript visibility modifiers for compile-time access checks and `#private` where runtime privacy is required. Avoid `const enum` unless an existing contract requires it. Keep getters free of side effects.

## Control flow and errors

- Brace control-flow bodies. Put `default` last in every `switch` and exit each nonempty case. Use a `never` check in exhaustive variant switches so new variants trigger a type error. Use `===` and `!==`. Use `== null` or `!= null` for a combined absence check if lint permits it. Compare enum values explicitly.
- Use `Number(value)` for numeric strings and check for invalid results such as `NaN`. For a nondecimal radix, validate all digits before calling `parseInt` and check the result.
- Keep `try` blocks focused. Use `Error` instances for thrown errors and explicit rejection or abort reasons. Narrow caught values before reading their properties. Document the source of known non-`Error` throws where you handle them. Keep the original `Error` as the `cause` when wrapping it. Explain intentionally empty `catch` blocks.

## Documentation and checks

- Use JSDoc for top-level exports except those exported only for tooling. Keep types in signatures and put JSDoc before decorators. Explain usage, side effects, and failures where needed. Give deprecated APIs a replacement or migration step.
- Run the project's existing type checks, lint, formatting checks, and relevant tests when available. Fix type errors at their source. Avoid `@ts-ignore` and `@ts-nocheck`. Reserve `@ts-expect-error` for exceptional unit tests and explain the expected error.
