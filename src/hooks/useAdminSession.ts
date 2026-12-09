import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../services/supabase'

export type AdminSessionState =
  | { status: 'loading' }
  | { status: 'unauthorized' }
  | { status: 'forbidden'; userId: string }
  | { status: 'authorized'; userId: string }
  | { status: 'error' }
  | { status: 'unconfigured' }

export function useAdminSession() {
  const [state, setState] = useState<AdminSessionState>({ status: 'loading' })

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setState({ status: 'unconfigured' })
      return
    }
    const client = supabase

    let active = true
    let accessCheckId = 0

    const checkAccess = async (session: Session | null, checkId: number) => {
      const userId = session?.user.id
      if (!userId) {
        if (active && checkId === accessCheckId) setState({ status: 'unauthorized' })
        return
      }

      try {
        const { data: adminData, error } = await client
          .from('admins')
          .select('user_id')
          .eq('user_id', userId)
          .maybeSingle()

        if (!active || checkId !== accessCheckId) return
        if (error) setState({ status: 'error' })
        else if (!adminData) setState({ status: 'forbidden', userId })
        else setState({ status: 'authorized', userId })
      } catch {
        if (active && checkId === accessCheckId) setState({ status: 'error' })
      }
    }

    const initialCheckId = ++accessCheckId
    const loadSession = async () => {
      try {
        const { data, error } = await client.auth.getSession()
        if (error) throw error
        if (active && initialCheckId === accessCheckId) {
          await checkAccess(data.session, initialCheckId)
        }
      } catch {
        if (active && initialCheckId === accessCheckId) setState({ status: 'error' })
      }
    }

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      const checkId = ++accessCheckId
      setState({ status: 'loading' })
      window.setTimeout(() => void checkAccess(session, checkId), 0)
    })
    void loadSession()

    return () => {
      active = false
      accessCheckId += 1
      listener.subscription.unsubscribe()
    }
  }, [])

  return state
}
