# RFC: `@liangmi/moi` package

Tools such as [Mole](https://github.com/tw93/Mole) already use the `mo` command. To avoid a name conflict, install `@liangmi/moi` for the same CLI under the names `moi`, `moi-inner`, and `moi-get-root`.

Both packages are workspace members. `packages/mo` contains the CLI source. `packages/moi` has its own README, package manifest, and executable wrappers. The CLI derives the command name from the wrapper that launched it.

The root build bundles the CLI once and copies the output into both packages. Each installation has its own package identity for shell integration. The release command updates both versions together, and CI publishes both packages from the same tag. The workspace root stays private.
