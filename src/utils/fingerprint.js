export async function generateFingerprint() {
  const items = []
  items.push(`cpu:${navigator.hardwareConcurrency || '?'}`)
  items.push(`gpu:${getGPU()}`)
  items.push(`screen:${screen.width}x${screen.height}x${screen.colorDepth}`)
  items.push(`tz:${Intl.DateTimeFormat().resolvedOptions().timeZone}`)
  items.push(`lang:${navigator.language}`)
  items.push(`platform:${navigator.platform || '?'}`)
  items.push(`canvas:${getCanvasHash()}`)
  items.push(`ua:${navigator.userAgent.slice(0, 120)}`)
  const raw = items.join('||')
  const buf = new TextEncoder().encode(raw)
  const hash = await crypto.subtle.digest('SHA-256', buf)
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase()
}

function getGPU() {
  try {
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl') || c.getContext('experimental-webgl')
    if (!gl) return 'na'
    return gl.getParameter(gl.RENDERER) + '|' + gl.getParameter(gl.VENDOR)
  } catch { return 'na' }
}

function getCanvasHash() {
  try {
    const c = document.createElement('canvas')
    c.width = 200; c.height = 100
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 200, 100)
    ctx.fillStyle = '#000'; ctx.font = '14px Arial'
    ctx.fillText('PixAUTO' + navigator.userAgent.slice(0, 20), 2, 20)
    ctx.fillStyle = '#3b82f6'; ctx.fillRect(50, 40, 40, 40)
    ctx.beginPath(); ctx.arc(140, 60, 20, 0, Math.PI * 2); ctx.fillStyle = '#e17055'; ctx.fill()
    const data = c.toDataURL()
    let hash = 0
    for (let i = 0; i < data.length; i++) { hash = ((hash << 5) - hash) + data.charCodeAt(i); hash |= 0 }
    return Math.abs(hash).toString(16)
  } catch { return 'na' }
}
