import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')

// Read only named regular files to stdout. No archive path is ever extracted to disk.
function archiveReader(bytes) {
  const tar = (...args) => execFileSync('tar', args, { input: bytes })
  const types = tar('-tvzf', '-').toString().trimEnd().split('\n')
  if (types.some(line => !/^[-d]/.test(line))) throw new Error('Unexpected link or special file in release')
  const entries = new Map()
  for (const raw of tar('-tzf', '-').toString().trimEnd().split('\n')) {
    if (raw === './') continue
    const name = raw.replace(/^\.\//, '')
    if (!/^[\w.-]+(?:\/[\w.-]+)*\/?$/.test(name) || name.split('/').includes('..') || entries.has(name)) {
      throw new Error('Invalid or duplicate release entry: ' + raw)
    }
    entries.set(name, raw)
  }
  return name => {
    if (!entries.has(name)) throw new Error('Missing release file: ' + name)
    return tar('-xOzf', '-', '--', entries.get(name))
  }
}

function verifyManifest(data, tag, sourceCommit) {
  const manifest = JSON.parse(data)
  const { name, version, schemaVersion, outputs } = manifest
  if (schemaVersion !== '1.0' || name !== '@glucontinuum/design-system' || !Array.isArray(outputs)) {
    throw new Error('Invalid Design System manifest')
  }
  if ('v' + version !== tag || manifest.sourceCommit !== sourceCommit) {
    throw new Error('Release does not match the pinned tag and commit')
  }
  return manifest
}

export function readRelease({ archive, tag, digest, 'source-commit': sourceCommit }) {
  if (!/^v\d+\.\d+\.\d+$/.test(tag)) throw new Error('Expected a vX.Y.Z release tag')
  if (!/^[0-9a-f]{40}$/.test(sourceCommit)) throw new Error('Expected the full tag commit')
  const bytes = readFileSync(archive)
  if (digest !== 'sha256:' + sha256(bytes)) throw new Error('Archive digest mismatch')
  const read = archiveReader(bytes)
  const { name, version, outputs } = verifyManifest(read('release-manifest.json'), tag, sourceCommit)
  return {
    metadata: { name, version, sourceCommit, artifact: `glucontinuum-design-system-${version}.tar.gz`, digest },
    read(file) {
      if (!outputs.includes(file)) throw new Error('Undeclared release file: ' + file)
      const bytes = read(file)
      if (bytes.length === 0) throw new Error('Empty release file: ' + file)
      return bytes
    }
  }
}

function checkDestination(file) {
  for (let parent = dirname(file); parent !== dirname(parent); parent = dirname(parent)) {
    const directory = lstatSync(parent, { throwIfNoEntry: false })
    if (directory && !directory.isDirectory()) throw new Error('Not a snapshot directory: ' + parent)
  }
  const current = lstatSync(file, { throwIfNoEntry: false })
  if (current && !current.isFile()) throw new Error('Not a regular snapshot file: ' + file)
}

function restore(staging, moved) {
  for (const file of moved.reverse()) {
    const backup = join(staging, 'old', file)
    if (existsSync(backup)) renameSync(backup, file)
    else rmSync(file, { force: true })
  }
}

class IncompleteRestore extends AggregateError {}

function promote(staging, files, verify) {
  files.forEach(checkDestination)
  const moved = []
  try {
    for (const file of files) {
      const backup = join(staging, 'old', file)
      mkdirSync(dirname(backup), { recursive: true })
      mkdirSync(dirname(file), { recursive: true })
      if (existsSync(file)) renameSync(file, backup)
      moved.push(file)
      renameSync(join(staging, file), file)
    }
    verify(staging)
  } catch (error) {
    try {
      restore(staging, moved)
    } catch (rollbackError) {
      throw new IncompleteRestore([error, rollbackError], 'Recovery files retained in ' + staging + '/old')
    }
    throw error
  }
}

export function installSnapshot(files, verify) {
  const staging = mkdtempSync('.design-system-')
  try {
    for (const [file, data] of Object.entries(files)) {
      const target = join(staging, file)
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, data)
    }
    const checker = fileURLToPath(new URL('./check-design-system.mjs', import.meta.url))
    execFileSync(process.execPath, [checker], { cwd: staging, stdio: 'inherit' })
    promote(staging, Object.keys(files), verify)
  } catch (error) {
    if (!(error instanceof IncompleteRestore)) rmSync(staging, { recursive: true, force: true })
    throw error
  }
  rmSync(staging, { recursive: true, force: true })
}
