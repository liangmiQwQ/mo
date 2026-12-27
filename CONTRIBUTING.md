# Contributing to `mo`

Thanks for contributing to `mo`.

## Prerequisites

- macOS or Linux
- [`vp`](https://github.com/voidzero-dev/vite-plus) installed
- `git` and `gh` available in your shell

## Build the workspace

Run these commands from the repository root.

```bash
vp install
vp run build
```

The root package is private. Edit the CLI in `packages/mo/src`. Vite+ builds it once and copies the bundle to `packages/moi/dist`. Each package owns its own `package.json` and `bin/` wrappers.

Edit the shared schema, skills, and main README at the repository root. The build copies them into the packages that ship them.

## Development wrappers

Choose a command name that is free in `~/.local/bin`. Each installer writes three wrappers there.

| Package        | Install          | Uninstall           |
| -------------- | ---------------- | ------------------- |
| `@liangmi/mo`  | `vp run dev:mo`  | `vp run dev:mouni`  |
| `@liangmi/moi` | `vp run dev:moi` | `vp run dev:moiuni` |

The wrappers rebuild the CLI before each invocation and work only inside this repository. To check the `mo` wrappers, run the following commands. Substitute `moi` for `mo` if you installed the alias.

```bash
mo --help
mo-inner shell bash
mo-get-root
```

The uninstall commands remove only wrappers marked as managed by this repository.

## Quality Check

Run the following check before opening a PR.

```bash
vp check
```

## Project Rules

- Use Vite+ commands (`vp ...`) for project tasks.
- Do not use `npm` or `pnpm` directly for this repo workflow.
- Tests are currently disabled.
