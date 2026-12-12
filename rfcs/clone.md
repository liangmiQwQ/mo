# RFC: `clone` command

`mo clone` clones a GitHub repository into the structured code root managed by `mo`.

## Usage

```bash
mo clone vitejs/vite
mo clone core  # Your own repository
mo clone https://github.com/vuejs/core.git
```

## Behavior

`mo clone` uses the [repository resolution rules](./repo-spec.md#command-behavior) to determine the owner and repository name. It rejects `.` and existing destinations.

It creates any missing owner directory and runs `git clone https://github.com/<owner>/<repo>.git <root>/<owner>/<repo>` without checking repository availability first. On success, it prints the destination. On failure, it reports the Git error and attempts to clean up the directories it created.

## Aliases

| Alias | Command    |
| ----- | ---------- |
| `c`   | `mo clone` |

Additional per-user aliases can be configured in `morc.json` `alias.clone` and are added to the shell rc block by `mo setup`.
