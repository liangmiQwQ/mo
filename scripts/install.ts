import { access, chmod, mkdir, writeFile } from 'node:fs/promises'
import { basename, resolve } from 'node:path'

import pc from 'picocolors'

import { binDir, getWrappers, managedMarker, repoRoot } from './wrappers.ts'

const vpBin = resolve(repoRoot, 'node_modules/.bin/vp')
const entries = getWrappers('install')
const entryNames = entries.map(item => item.name)

function shellQuote(input: string): string {
  return `'${input.replaceAll("'", `'"'"'`)}'`
}

function isPathContains(pathname: string): boolean {
  const pathValue = process.env.PATH ?? ''
  return pathValue.split(':').includes(pathname)
}

function createWrapperContent(binPath: string): string {
  return [
    '#!/usr/bin/env sh',
    `# ${managedMarker}`,
    `case "$PWD" in ${shellQuote(repoRoot)}|${shellQuote(repoRoot)}/*) ;;`,
    `*) echo ${shellQuote(`mo dev wrapper can only run inside ${repoRoot}`)} >&2; exit 78 ;;`,
    'esac',
    `(cd ${shellQuote(repoRoot)} && ${shellQuote(vpBin)} pack --logLevel silent >/dev/null) || exit $?`,
    `exec node ${shellQuote(binPath)} "$@"`,
    ''
  ].join('\n')
}

async function installWrapper(name: string, binPath: string): Promise<void> {
  const target = resolve(binDir, name)
  await writeFile(target, createWrapperContent(binPath), 'utf8')
  await chmod(target, 0o755)
  console.log(pc.green(`Installed ${name} -> ${target}`))
}

async function main() {
  try {
    await access(vpBin)
  } catch {
    console.error(pc.red(`Missing ${basename(vpBin)} at ${vpBin}. Run "vp install" first.`))
    process.exit(1)
  }

  await mkdir(binDir, { recursive: true })
  for (const item of entries) {
    await installWrapper(item.name, item.bin)
  }

  if (!isPathContains(binDir)) {
    console.log(
      pc.yellow(`Add ${binDir} to PATH so ${entryNames.join(', ')} are available in new shells.`)
    )
  }
}

await main()
