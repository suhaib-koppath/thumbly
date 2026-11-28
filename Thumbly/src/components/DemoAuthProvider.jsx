import { createContext, useContext, useMemo, useState} from 'react'
import { clearDemoUser, readDemoUser, saveDemoUser, validateDemoLogin } from '../data/demoAuth'


const DemoAuthContext = createContext(null)

export function useDemoAuth() {
  const context = useContext(DemoAuthContext)
  if (!context) throw new Error('useDemoAuth must be used inside DemoAuthProvider')
  return context
}

export default function DemoAuthProvider({ children }) {
  const [user, setUser] = useState(() => readDemoUser())
  const value = useMemo(() => ({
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
