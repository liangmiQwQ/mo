# RFC: `clone` command

`mo clone` clones a GitHub repository into the structured code root managed by `mo`.

## Usage

```bash
mo clone <owner>/<repo>
mo clone <repo>          # a repository of your own
mo clone https://github.com/<owner>/<repo>
mo clone https://github.com/<owner>/<repo>.git
mo c <owner>/<repo>      # alias
```

Example: `mo clone vitejs/vite` clones to `<root>/vitejs/vite`.
Example: `mo clone https://github.com/vuejs/core.git` clones to `<root>/vuejs/core`.

The argument is resolved with the [repository spec resolver](./repo-spec.md), so issue links, pull request links, SSH remotes, and text containing a repository are accepted too.

A bare repository name belongs to your own account. The owner is the login saved by `gh auth login`, read from disk with no network request, so `mo clone core` clones to `<root>/<me>/core`. Inputs that already carry an owner or a URL never read it.

`.` is not accepted because `mo clone` requires an explicit remote repository.

## Behavior

1. Resolve `<owner>/<repo>` from the argument with the [repository spec resolver](./repo-spec.md), filling an omitted owner from the saved `gh` login.
2. Resolve destination: `<root>/<owner>/<repo>`.
3. Create intermediate directories if they do not exist.
4. Run `git clone https://github.com/<owner>/<repo>.git <destination>`.
5. Print the cloned path on success.

The clone is attempted without asking GitHub whether the repository exists. A pre-check would add a second network request, and GitHub answers `404` for a private repository the user cannot see, so the answer cannot separate "missing" from "no access". `git` reports the failure in both cases, and a failed clone removes the directories it created.

## Aliases

| Alias | Command    |
| ----- | ---------- |
| `c`   | `mo clone` |

Additional per-user aliases can be configured in `morc.json` `alias.clone` and are added to the shell rc block by `mo setup`.
