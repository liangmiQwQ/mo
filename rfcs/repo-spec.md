# RFC: Repository Spec Resolver

The repository spec resolver extracts `<owner>/<repo>` from an argument. Commands that work with local directories also accept search queries.

## Motivation

The resolver lets users paste a pull request link, a file link, an SSH remote, a URL without `https://`, or a whole sentence from a chat message.

## Accepted Forms

All of the following resolve to `vuejs/core`.

Exact specs:

```bash
vuejs/core
vuejs/core#123                                  # issue or pull request suffix
```

GitHub URLs, with or without a scheme:

```bash
https://github.com/vuejs/core
https://github.com/vuejs/core.git
git+https://github.com/vuejs/core.git
github.com/vuejs/core
www.github.com/vuejs/core
```

Deep links. Any path after `<owner>/<repo>`, query string, or hash is ignored:

```bash
https://github.com/vuejs/core/pull/123
https://github.com/vuejs/core/issues/123#issuecomment-1
https://github.com/vuejs/core/tree/main/packages/runtime-core
https://github.com/vuejs/core/blob/main/README.md?plain=1
```

SSH remotes:

```bash
git@github.com:vuejs/core.git
ssh://git@github.com/vuejs/core.git
```

Text that contains one of the forms above:

```bash
"see https://github.com/vuejs/core/pull/123, it fixes the bug"
"[core](https://github.com/vuejs/core)"
"<https://github.com/vuejs/core>"
"try vuejs/core."
```

## Resolution Rules

1. Trim the input. An empty input has no spec.
2. If the whole input is an exact spec or a GitHub URL, use it.
3. Otherwise, scan the text for the first GitHub URL (any of the URL or SSH forms above) and use it.
4. Otherwise, scan the text for the first standalone `<owner>/<repo>` token and use it.
5. Otherwise, there is no spec.

A URL found in the text always wins over a bare `<owner>/<repo>` token, even when the token comes first, because a URL is much less likely to be a false match.

A standalone token is separated from the rest of the text by whitespace, quotes, brackets, or trailing punctuation (`.`, `,`, `:`, `;`, `!`, `?`). A token with more than two path segments, such as `src/utils/github.ts`, is not a spec.

URLs of other hosts are never resolved, and their path is never read as a bare token. For example, `https://gitlab.com/vuejs/core` has no spec.

Owner and repo names are validated with GitHub's rules: the owner is alphanumeric with single inner hyphens, and the repo name is made of alphanumerics, `.`, `_`, and `-`. A `.git` suffix is removed from the repo name.

`.` is not a spec. Commands that accept `.` handle it before calling the resolver.

## Command Behavior

### `clone`, `fork`, `composition`

`mo clone` accepts a bare name such as `vite` or `vite#123`. Only this form reads the owner from local configuration with `gh config get user --host github.com`. If the login is missing or invalid, run `gh auth login` or pass `<owner>/<repo>`.

`mo fork` requires an explicit owner for a remote source. With no argument or `.`, it [forks the current managed project in place](./fork.md).

`mo composition` resolves the source once using the main command's remote source rules. It rejects `.` and runs each subsequent command against the directory created by `clone` or `fork`.

Invalid remote references produce this error:

```
Invalid repository format. Use <owner>/<repo> or a GitHub repository URL.
```

### `cd`, `edit`, `open`

These commands accept search queries too, and `<owner>/<repo>` prefix search (`mo cd vue/co`) must keep working. So the resolver is only one of the steps:

1. `.` resolves the current managed project.
2. If the whole input is an exact spec or a GitHub URL, and `<root>/<owner>/<repo>` exists, use it.
3. Search local repositories and owners with the raw input, as before.
4. If the search has no match, resolve a spec from the text with the rules above. If `<root>/<owner>/<repo>` exists, use it.
5. If nothing matches, open the [prefilled selector](./cd.md#fallback-to-selector) when both stdin and stdout are terminals. Otherwise, report that no directory matched.

A bare name such as `vite` searches local repository names. When several repositories have that exact name, mo sorts them by owner and selects the first. If both `me/vite` and `vitejs/vite` are present, `mo cd vite` selects `me/vite`. Use `mo cd vitejs/vite` to select the other checkout explicitly.
