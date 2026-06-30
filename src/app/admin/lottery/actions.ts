'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function executeLottery(cycleId: string, titularesCount: number, suplentesCount: number) {
  const supabase = await createClient()

  // 1. Obtener todos los aspirantes registrados (que no hayan sido sorteados ya)
  const { data: applicants, error: fetchError } = await supabase
    .from('applicants')
    .select('id, first_name, last_name, dni, lottery_number')
    .eq('cycle_id', cycleId)
    .eq('status', 'registered')
    .eq('validation_status', 'approved')

  if (fetchError || !applicants) {
    return { error: 'Error al obtener aspirantes para el sorteo.' }
  }

  if (applicants.length === 0) {
    return { error: 'No hay aspirantes registrados disponibles para sortear.' }
  }

  if (applicants.length < (titularesCount + suplentesCount)) {
    return { error: `No hay suficientes aspirantes (${applicants.length}) para cubrir ${titularesCount} titulares y ${suplentesCount} suplentes.` }
  }

  // 2. Mezclar (Shuffle) usando el algoritmo de Fisher-Yates
  const shuffled = [...applicants]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  const titulares = shuffled.slice(0, titularesCount)
  const suplentes = shuffled.slice(titularesCount, titularesCount + suplentesCount)

  // 3. Actualizar la base de datos de a bloques
  // Idealmente se usaría una transacción (RPC) en Supabase para mayor consistencia,
  // pero para este caso realizaremos updates por separado o un upsert masivo.

  const updates = []
  
  // Posición general para la tabla
  let position = 1;

  for (const t of titulares) {
    updates.push({
      id: t.id,
      cycle_id: cycleId, // requerido si hay constraint, o solo id si es PK simple
      status: 'titular',
      lottery_position: position++
    })
  }

  for (const s of suplentes) {
    updates.push({
      id: s.id,
      cycle_id: cycleId,
      status: 'suplente',
      lottery_position: position++
    })
  }

  // Update uno por uno para evitar problemas de constraint (upsert exige todos los campos NOT NULL)
  const updatePromises = updates.map(update => 
    supabase
      .from('applicants')
      .update({ 
        status: update.status, 
        lottery_position: update.lottery_position 
      })
      .eq('id', update.id)
  )

  const results = await Promise.all(updatePromises)
  const updateError = results.find(r => r.error)?.error

  if (updateError) {
    console.error('Error actualizando ganadores:', updateError)
    return { error: 'Ocurrió un error al guardar los resultados del sorteo.' }
  }

  // 4. Guardar registro en historial
  const { data: { user } } = await supabase.auth.getUser()
  
  await supabase
    .from('lottery_results')
    .insert({
      cycle_id: cycleId,
      titulares_count: titularesCount,
      suplentes_count: suplentesCount,
      executed_by: user?.id
    })

  // 5. Cerrar el ciclo automáticamente
  await supabase
    .from('cycles')
    .update({ status: 'closed' })
    .eq('id', cycleId)

  revalidatePath('/admin/dashboard')
  revalidatePath('/admin/applicants')
  revalidatePath('/')
  
  return { 
    success: true, 
    titulares: titulares.map(t => ({ ...t, status: 'titular' })), 
    suplentes: suplentes.map(s => ({ ...s, status: 'suplente' })) 
  }
}
