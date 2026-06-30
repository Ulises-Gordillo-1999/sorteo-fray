'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createCycle(formData: FormData) {
  const year = parseInt(formData.get('year') as string)
  const max_quota = parseInt(formData.get('max_quota') as string)
  const start_date = formData.get('start_date') as string
  const end_date = formData.get('end_date') as string
  const lottery_date = formData.get('lottery_date') as string

  if (!year || !max_quota) {
    return { error: 'Faltan campos obligatorios' }
  }

  const supabase = await createClient()

  // Comprobar si ya existe un ciclo para ese año
  const { data: existing } = await supabase
    .from('cycles')
    .select('id')
    .eq('year', year)
    .single()

  if (existing) {
    return { error: `Ya existe un ciclo para el año ${year}.` }
  }

  const { error } = await supabase
    .from('cycles')
    .insert({
      year,
      max_quota,
      start_date: start_date || null,
      end_date: end_date || null,
      lottery_date: lottery_date || null,
      status: 'draft' // siempre inicia en draft
    })

  if (error) {
    console.error('Error creando ciclo:', error)
    return { error: 'Error al crear el ciclo' }
  }

  revalidatePath('/admin/dashboard')
  revalidatePath('/')
  return { success: true }
}

export async function updateCycleStatus(cycleId: string, newStatus: string) {
  const supabase = await createClient()

  // Si abrimos un ciclo, tal vez queramos asegurarnos de que no haya otro abierto.
  if (newStatus === 'open') {
    const { data: opened } = await supabase
      .from('cycles')
      .select('id')
      .eq('status', 'open')
      .single()
      
    if (opened && opened.id !== cycleId) {
      return { error: 'Ya hay un ciclo abierto actualmente. Ciérralo primero.' }
    }
  }

  const { error } = await supabase
    .from('cycles')
    .update({ status: newStatus })
    .eq('id', cycleId)

  if (error) {
    console.error('Error actualizando estado:', error)
    return { error: 'Error al actualizar el estado' }
  }

  revalidatePath('/admin/dashboard')
  revalidatePath('/')
  return { success: true }
}

export async function overrideQuota(cycleId: string, newQuota: number) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('cycles')
    .update({ max_quota: newQuota })
    .eq('id', cycleId)

  if (error) {
    return { error: 'Error al actualizar el cupo' }
  }

  revalidatePath('/admin/dashboard')
  return { success: true }
}

export async function editCycle(cycleId: string, formData: FormData) {
  const max_quota = parseInt(formData.get('max_quota') as string)
  const start_date = formData.get('start_date') as string
  const end_date = formData.get('end_date') as string
  const lottery_date = formData.get('lottery_date') as string

  if (!max_quota) {
    return { error: 'El cupo es obligatorio' }
  }

  const supabase = await createClient()

  const { error } = await supabase
    .from('cycles')
    .update({
      max_quota,
      start_date: start_date || null,
      end_date: end_date || null,
      lottery_date: lottery_date || null,
    })
    .eq('id', cycleId)

  if (error) {
    return { error: 'Error al actualizar el ciclo' }
  }

  revalidatePath('/admin/dashboard')
  revalidatePath('/')
  return { success: true }
}
