const DEFAULT_SERVER = import.meta.env.VITE_LICENSE_SERVER_URL || 'https://ny2237xr1297.vicp.fun'

export function getServerUrl() {
  try {
    const raw = localStorage.getItem('pixauto-settings')
    if (raw) {
      const s = JSON.parse(raw)
      if (s.licenseServerUrl) return s.licenseServerUrl
    }
  } catch {}
  return DEFAULT_SERVER
}

export async function apiActivate(licenseKey, fingerprint) {
  const base = getServerUrl()
  const res = await fetch(`${base}/api/activate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      license_key: licenseKey.replace(/-/g, ''),
      fingerprint,
      machine_name: navigator.platform || '',
      os_info: (navigator.userAgent || '').slice(0, 200),
    }),
  })
  return res.json()
}

export async function apiVerify(licenseKey, fingerprint) {
  const base = getServerUrl()
  const res = await fetch(`${base}/api/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      license_key: licenseKey.replace(/-/g, ''),
      fingerprint,
    }),
  })
  return res.json()
}

export async function apiTrial(fingerprint) {
  const base = getServerUrl()
  try {
    const res = await fetch(`${base}/api/trial`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fingerprint,
        machine_name: navigator.platform || '',
        os_info: (navigator.userAgent || '').slice(0, 200),
      }),
    })
    return res.json()
  } catch {
    return { ok: false }
  }
}
