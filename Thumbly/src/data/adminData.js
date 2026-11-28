
export const ADMIN_CREDENTIALS = { email: 'admin@nishin.local', password: 'Admin@1234' }
export const ADMIN_STORAGE_KEY = 'thumbly.admin-user'
export const ADMIN_DATA_KEY = 'thumbly.admin-data'

export const initialAdminData = {
  services: [
    { id: 'S101', title: 'Electrical Work', description: 'Home wiring, fittings and electrical repairs.', locations: ['L101', 'L102'], status: 'Active', createdAt: '2026-11-10' },
    { id: 'S102', title: 'Plumbing', description: 'Pipe repairs, taps and household plumbing.', locations: ['L101', 'L103'], status: 'Active', createdAt: '2026-11-12' },
    { id: 'S103', title: 'Home Cleaning', description: 'Regular housekeeping and deep cleaning.', locations: ['L102', 'L103'], status: 'Active', createdAt: '2026-11-14' },
    { id: 'S104', title: 'Coconut Climbing', description: 'Harvesting and coconut tree maintenance.', locations: ['L101'], status: 'Inactive', createdAt: '2026-11-16' },
  ],
  users: [
    { id: 'U101', name: 'Suresh Kumar', email: 'suresh@example.test', phone: '+919876543212', status: 'Active', createdAt: '2026-11-12', eligibleServiceIds: ['S101'] },
    { id: 'U102', name: 'Arun Mathew', email: 'arun@example.test', phone: '+919876543214', status: 'Active', createdAt: '2026-11-13', eligibleServiceIds: ['S101'] },
    { id: 'U103', name: 'Niyas Basheer', email: 'niyas@example.test', phone: '+919876543215', status: 'Active', createdAt: '2026-11-14', eligibleServiceIds: ['S102'] },
    { id: 'U104', name: 'Anitha Thomas', email: 'anitha@example.test', phone: '+919876543211', status: 'Active', createdAt: '2026-11-15', eligibleServiceIds: ['S103'] },
    { id: 'U105', name: 'Abdul Rahman', email: 'abdul@example.test', phone: '+919876543210', status: 'Inactive', createdAt: '2026-11-16', eligibleServiceIds: ['S104'] },
  ],
  'service-providers': [
    { id: 'P101', userId: 'U101', name: 'Suresh Kumar', phone: '+919876543212', serviceIds: ['S101'], locationIds: ['L101'], status: 'Active', createdAt: '2026-11-15' },
    { id: 'P102', userId: 'U103', name: 'Niyas Basheer', phone: '+919876543215', serviceIds: ['S102'], locationIds: ['L101', 'L103'], status: 'Active', createdAt: '2026-11-16' },
    { id: 'P103', userId: 'U105', name: 'Abdul Rahman', phone: '+919876543210', serviceIds: ['S104'], locationIds: ['L102'], status: 'Inactive', createdAt: '2026-11-17' },
  ],
  locations: [
    { id: 'L101', name: 'Kottayam', district: 'Kottayam', state: 'Kerala', country: 'India', latitude: 9.5916, longitude: 76.5222, status: 'Active', createdAt: '2026-11-05' },
    { id: 'L102', name: 'Changanassery', district: 'Kottayam', state: 'Kerala', country: 'India', latitude: 9.4667, longitude: 76.55, status: 'Active', createdAt: '2026-11-06' },
    { id: 'L103', name: 'Kumarakom', district: 'Kottayam', state: 'Kerala', country: 'India', latitude: 9.6175, longitude: 76.43, status: 'Active', createdAt: '2026-11-07' },
  ],
}

export function readAdminData() {
  try {
    const saved = localStorage.getItem(ADMIN_DATA_KEY)
    return saved ? { ...initialAdminData } : initialAdminData
  } catch { return initialAdminData }
}

export function newRecordId(prefix) {
  return `${prefix}${Date.now().toString().slice(-6)}`
}
