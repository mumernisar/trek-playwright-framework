/**
 * Which TREK release the tests run against, and the throwaway accounts they use.
 * The accounts only exist inside the Docker containers, whose data is in memory.
 */
export type Target = 'old' | 'new'

export const TARGET: Target = process.env.TREK === 'new' ? 'new' : 'old'
export const VERSION = { old: '4.3.2', new: '4.3.3' }[TARGET]
export const BASE_URL = process.env.BASE_URL ?? { old: 'http://localhost:3002', new: 'http://localhost:3003' }[TARGET]

/** SHOW_BUGS=1 lets the known-bug tests fail visibly. Used in the demo. */
export const SHOW_BUGS = process.env.SHOW_BUGS === '1'

export const ADMIN = {
  username: 'admin',
  email: process.env.TREK_ADMIN_EMAIL ?? 'admin@trek.test',
  bootPassword: process.env.TREK_ADMIN_BOOT_PASSWORD ?? 'Boot-Pass-2026!',
  password: process.env.TREK_ADMIN_PASSWORD ?? 'Admin-Pass-2026!',
}
export const USER = {
  username: 'traveller',
  email: 'traveller@trek.test',
  password: process.env.TREK_USER_PASSWORD ?? 'User-Pass-2026!',
}

export const ADMIN_STATE = `.auth/${TARGET}-admin.json`
export const USER_STATE = `.auth/${TARGET}-user.json`
