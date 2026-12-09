export type DeviceMetadata = {
  device_type: string
  browser: string
  operating_system: string
  user_agent: string
}

export function detectDevice(): DeviceMetadata {
  const ua = navigator.userAgent || ''
  const uaData = (navigator as Navigator & {
    userAgentData?: { mobile?: boolean; platform?: string }
  }).userAgentData

  let operatingSystem = 'Unknown'
  if (/Android/i.test(ua)) operatingSystem = 'Android'
  else if (/iPhone|iPad|iPod/i.test(ua)) operatingSystem = 'iOS'
  else if (/Windows/i.test(ua) || /Win/i.test(uaData?.platform ?? '')) operatingSystem = 'Windows'
  else if (/Macintosh|Mac OS/i.test(ua)) operatingSystem = 'macOS'
  else if (/Linux/i.test(ua)) operatingSystem = 'Linux'

  let browser = 'Other'
  if (/Edg\//i.test(ua)) browser = 'Edge'
  else if (/Chrome|Chromium/i.test(ua)) browser = 'Chrome'
  else if (/Firefox/i.test(ua)) browser = 'Firefox'
  else if (/Safari/i.test(ua) && /Apple/i.test(ua)) browser = 'Safari'

  let deviceType = 'Desktop'
  if (uaData?.mobile) deviceType = 'Mobile'
  else if (/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)) deviceType = 'Tablet'
  else if (/Mobile|Android|iPhone|iPod/i.test(ua)) deviceType = 'Mobile'

  return {
    device_type: deviceType,
    browser,
    operating_system: operatingSystem,
    user_agent: ua.slice(0, 500),
  }
}
