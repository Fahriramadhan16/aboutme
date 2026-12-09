export type MessageStatus = 'all' | 'read' | 'unread'

export type WhisperMessage = {
  id: string
  message: string
  created_at: string
  is_read: boolean
  device_type: string
  browser: string
  operating_system: string
  user_agent: string | null
}
