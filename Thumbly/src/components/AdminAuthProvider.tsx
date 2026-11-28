import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { ADMIN_CREDENTIALS, ADMIN_STORAGE_KEY } from '../data/adminData'
export type AdminUser = { name: string; email: string; image: string }
type AuthContextValue = { admin: AdminUser | null; login: (email: string, password: string) => boolean; logout: () => void }
const AdminAuthContext = createContext<AuthContextValue | null>(null)
function readAdmin(): AdminUser | null { try { const value = localStorage.getItem(ADMIN_STORAGE_KEY); return value ? JSON.parse(value) as AdminUser : null } catch { return null } }
export function useAdminAuth() { const context = useContext(AdminAuthContext); if (!context) throw new Error('useAdminAuth must be used inside AdminAuthProvider'); return context }
export default function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminUser | null>(() => readAdmin())
  const value = useMemo<AuthContextValue>(() => ({ admin, login: (email, password) => {
    if (email.trim().toLowerCase() !== ADMIN_CREDENTIALS.email || password !== ADMIN_CREDENTIALS.password) return false
    const user = { name: 'Demo Admin', email: ADMIN_CREDENTIALS.email, image: 'https://i.pravatar.cc/120?img=68' }
    localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(user)); setAdmin(user); return true
  }, logout: () => { localStorage.removeItem(ADMIN_STORAGE_KEY); setAdmin(null) } }), [admin])
  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}
