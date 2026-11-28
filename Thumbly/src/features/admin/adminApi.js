import api from '../../lib/axios.js'

const resourcePaths = {
  services: '/marketplace/services/manage',
  employees: '/employees',
  providers: '/providers',
  customers: '/customers',
  reviews: '/reviews',
  locations: '/locations',
  content: '/content',
  settings: '/settings',
  activityLogs: '/activityLogs',
}

function resourcePath(key, id) {
  if (key === 'services') return `/marketplace/services/manage${id ? `/${encodeURIComponent(id)}` : ''}`
  const base = resourcePaths[key]
  if (!base) throw new Error(`No API resource is configured for "${key}".`)
  return `${base}${id ? `/${encodeURIComponent(id)}` : ''}`
}

export async function listAdminRecords(key) {
  if (key === 'admins') return (await api.get('/admin/management')).data.records
  return (await api.get(resourcePath(key))).data.records
}

export async function createAdminRecord(key, values) {
  if (key === 'admins') return (await api.post('/admin/register', values)).data.admin
  const path = key === 'services' ? '/marketplace/services' : resourcePath(key)
  return (await api.post(path, values)).data.record
}

export async function updateAdminRecord(key, id, values) {
  return (await api.patch(resourcePath(key, id), values)).data.record
}

export async function deleteAdminRecord(key, id) {
  return (await api.delete(resourcePath(key, id))).data.record
}

export async function getRelatedAdminRecords(key) {
  return listAdminRecords(key)
}

export async function uploadAdminImage(file) {
  const formData = new FormData()
  formData.append('image', file)
  return (await api.post('/uploads/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })).data
}
