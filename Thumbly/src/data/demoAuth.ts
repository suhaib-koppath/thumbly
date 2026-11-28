export type DemoUser = {
  name: string
  email: string
  image: string
}

export const DEMO_CREDENTIALS = {
  email: 'demo@nishin.local',
  password: 'Demo@123',
}

const STORAGE_KEY = 'thumbly.demo-user'

export function readDemoUser(): DemoUser | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? (JSON.parse(saved) as DemoUser) : null
  } catch {
    return null
  }
}

export function saveDemoUser(user: DemoUser) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export function clearDemoUser() {
  localStorage.removeItem(STORAGE_KEY)
}

export function validateDemoLogin(email: string, password: string): DemoUser | null {
  if (
    email.trim().toLowerCase() !== DEMO_CREDENTIALS.email ||
    password !== DEMO_CREDENTIALS.password
  ) return null

  return {
    name: 'Demo User',
    email: DEMO_CREDENTIALS.email,
    image: 'https://i.pravatar.cc/120?img=12',
  }
}
