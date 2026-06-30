'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function login(formData: FormData) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string

  if (!email || !password) {
    return { error: 'Por favor, completa todos los campos' }
  }

  if (!email.endsWith('@unca.edu.ar')) {
    return { error: 'Acceso denegado. Solo se permiten correos institucionales (@unca.edu.ar)' }
  }

  const supabase = await createClient()

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: 'Credenciales incorrectas' }
  }

  redirect('/admin/dashboard')
}
