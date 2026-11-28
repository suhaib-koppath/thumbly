
export const DEMO_CREDENTIALS = {
  email: 'demo@nishin.local',
  password: 'Demo@123',
}

const STORAGE_KEY = 'thumbly.demo-user'

export function readDemoUser(){
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? (JSON.parse(saved)) : null
  } catch {
    return null
  }
}

export function saveDemoUser(user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export function clearDemoUser() {
  localStorage.removeItem(STORAGE_KEY)
}

export function validateDemoLogin(emai, password) {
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
