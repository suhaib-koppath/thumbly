import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { clearDemoUser, readDemoUser, saveDemoUser, validateDemoLogin, type DemoUser } from '../data/demoAuth'

type AuthContextValue = {
  user: DemoUser | null
  login: (email: string, password: string) => boolean
  logout: () => void
}

const DemoAuthContext = createContext<AuthContextValue | null>(null)

export function useDemoAuth() {
  const context = useContext(DemoAuthContext)
  if (!context) throw new Error('useDemoAuth must be used inside DemoAuthProvider')
  return context
}

export default function DemoAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(() => readDemoUser())
  const value = useMemo<AuthContextValue>(() => ({
    user,
    login: (email, password) => {
      const authenticatedUser = validateDemoLogin(email, password)
      if (!authenticatedUser) return false
      saveDemoUser(authenticatedUser)
      setUser(authenticatedUser)
      return true
    },
    logout: () => {
      clearDemoUser()
      setUser(null)
    },
  }), [user])

  return <DemoAuthContext.Provider value={value}>{children}</DemoAuthContext.Provider>
}
