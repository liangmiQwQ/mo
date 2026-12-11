# RFC: Fork

Stage Four adds `mo fork` for forking GitHub repos

## Motivation

Open source contributors frequently need to:

- Fork an upstream repo and clone the fork to the local code root.
- Keep `upstream` and `origin` remotes in sync with the expected `mo` directory layout.
- Switch between different remote configurations without leaving the `mo` workflow.

## Proposed Commands

### `mo fork`

```bash
mo fork <owner>/<repo>
mo fork https://github.com/<owner>/<repo>
mo fork https://github.com/<owner>/<repo>.git
mo fork .
```

Alias: `mo f` or global default `fr`

Basically it is a wrapper around `mo clone` and `gh repo fork`. It should clone the repo to the local and create fork remotely with `gh` command. The repo argument accepts anything the [repository spec resolver](./repo-spec.md) accepts, such as `<owner>/<repo>` or a GitHub repository URL.

The cloning and forking should be done in parallel to save the time. After cloning, the original repo should be set as `upstream` remote and the fork should be set as `origin` remote. `git branch --set-upstream-to=upstream/${defaultBranch}` should be run as well.

If the `gh repo fork` failed to run while `clone` running or finished successfully, the `clone` should be interrupted and the cloned repo should be deleted. If the `clone` failed to run while `gh repo fork` running or finished successfully, the `gh repo fork` should be kept but showing user a warning that the fork is created.

The fork command can be called without any arguments. In that case, it transform the current repo in the current dir into a fork (skip cloning). `mo fork .` has the same in-place behavior, with `.` resolving the managed project containing the current directory. Exit with errors if the current dir is not a mo's managed repo or the user tries fork the repo to the same repo (allow the same owner even but add a prompt to confirm, just prevent the same name with the same owner). Also exit if there are already `upstream` remote.

For example, `mo f -o liangmiQwQ -n mo liangmiQwQ/mo` should be failed, but `mo f liangmiQwQ/mo -o liangmiQwQ -n wa` should be allowed but with a prmopt (before other prmopt).

### Fork destination

`--org <org>` (`-o`) sets the owner of the remote fork. Without it, mo asks whether to fork into an organization. Choosing yes prompts for the organization name. The default answer is no, which creates the fork under the authenticated GitHub account.

`--name <name>` (`-n`) sets the remote fork's name. Without it, mo prompts for a name and defaults to the source repository's name. Both options apply to the current invocation. There is no fork destination setting in `morc.json`.

For example, `mo fork vitejs/vite --org my-org --name vite-dev` creates `my-org/vite-dev` on GitHub and clones into `<root>/vitejs/vite`. The source repository is `upstream` and the fork is `origin`.
