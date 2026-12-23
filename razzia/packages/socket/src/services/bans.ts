import fs from "fs"
import { getPath } from "@razzia/socket/services/config"

export interface BanEntry {
  clientId: string
  name: string
  avatar?: string
  at: string
}

type BanStore = Record<string, BanEntry[]>

const MAX_BANS_PER_HOST = 500

const filePath = () => getPath("bans.json")

const read = (): BanStore => {
  try {
    const data = JSON.parse(fs.readFileSync(filePath(), "utf-8")) as unknown

    return data && typeof data === "object" ? (data as BanStore) : {}
  } catch {
    return {}
  }
}

const write = (store: BanStore) => {
  fs.mkdirSync(getPath(), { recursive: true })
  fs.writeFileSync(filePath(), JSON.stringify(store, null, 2))
}

export const listBans = (owner: string): BanEntry[] => read()[owner] ?? []

export const isBanned = (owner: string, clientId: string): boolean =>
  listBans(owner).some((entry) => entry.clientId === clientId)

export const addBan = (
  owner: string,
  entry: Omit<BanEntry, "at">,
): boolean => {
  const store = read()
  const current = store[owner] ?? []

  if (current.some((existing) => existing.clientId === entry.clientId)) {
    return true
  }

  if (current.length >= MAX_BANS_PER_HOST) {
    return false
  }

  store[owner] = [...current, { ...entry, at: new Date().toISOString() }]
  write(store)

  return true
}

export const removeBan = (owner: string, clientId: string): boolean => {
  const store = read()
  const current = store[owner] ?? []
  const next = current.filter((entry) => entry.clientId !== clientId)

  if (next.length === current.length) {
    return false
  }

  if (next.length === 0) {
    delete store[owner]
  } else {
    store[owner] = next
  }

  write(store)

  return true
}

export const removeOwnerBans = (owner: string): void => {
  const store = read()

  if (store[owner]) {
    delete store[owner]
    write(store)
  }
}
