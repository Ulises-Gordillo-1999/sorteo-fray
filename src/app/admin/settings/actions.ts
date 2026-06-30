'use server'

import { createClient } from '@supabase/supabase-js'
import { revalidatePath } from 'next/cache'

const getAdminSupabase = () => {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('No se ha configurado SUPABASE_SERVICE_ROLE_KEY en .env.local')
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )
}

export async function createUserAccount(formData: FormData) {
  try {
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    if (!email || !email.endsWith('@unca.edu.ar')) {
      return { error: 'El correo debe pertenecer al dominio @unca.edu.ar' }
    }
    if (!password || password.length < 6) {
      return { error: 'La contraseña debe tener al menos 6 caracteres' }
    }

    const adminAuthClient = getAdminSupabase().auth.admin

    const { data, error } = await adminAuthClient.createUser({
      email,
      password,
      email_confirm: true // Confirmamos el email para que pueda entrar directamente
    })

    if (error) {
      return { error: error.message }
    }

    revalidatePath('/admin/settings')
    return { success: true }
  } catch (err: any) {
    return { error: err.message || 'Error desconocido' }
  }
}

export async function listUsers() {
  try {
    const adminAuthClient = getAdminSupabase().auth.admin
    
    // Obtenemos hasta 50 usuarios (suficiente para operadores)
    const { data, error } = await adminAuthClient.listUsers({ page: 1, perPage: 50 })
    
    if (error) {
      return { error: error.message, users: [] }
    }
    
    // Filtramos para solo mostrar usuarios del dominio por seguridad
    const filteredUsers = data.users.filter(u => u.email?.endsWith('@unca.edu.ar'))
    return { users: filteredUsers }
  } catch (err: any) {
    return { error: err.message, users: [] }
  }
}

export async function deleteUserAccount(userId: string) {
  try {
    const adminAuthClient = getAdminSupabase().auth.admin

    // Proteger al superadmin
    const { data: user } = await adminAuthClient.getUserById(userId)
    if (user.user?.email === 'ugordillo@unca.edu.ar') {
      return { error: 'No puedes eliminar la cuenta del Super Administrador principal.' }
    }

    const { error } = await adminAuthClient.deleteUser(userId)
    if (error) {
      return { error: error.message }
    }

    revalidatePath('/admin/settings')
    return { success: true }
  } catch (err: any) {
    return { error: err.message }
  }
}
