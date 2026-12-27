import { access, readFile, rm } from 'node:fs/promises'
import { resolve } from 'node:path'

import pc from 'picocolors'

import { binDir, getWrappers, managedMarker } from './wrappers.ts'

async function removeIfManaged(name: string): Promise<void> {
  const target = resolve(binDir, name)
  try {
    await access(target)
  } catch {
    console.log(pc.gray(`Skipped ${name}: not found at ${target}`))
    return
  }

  const content = await readFile(target, 'utf8')
  if (!content.includes(managedMarker)) {
    console.log(pc.yellow(`Skipped ${name}: ${target} is not a development wrapper`))
    return
  }

  await rm(target)
  console.log(pc.green(`Removed ${name} wrapper at ${target}`))
}

async function main() {
  for (const { name } of getWrappers('uninstall')) {
    await removeIfManaged(name)
  }
}

await main()
