'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function deleteApplicant(applicantId: string) {
  const supabase = await createClient()

  // Opcional: Podríamos borrar también las imágenes de storage, pero se pueden dejar por historial o borrarlas.
  const { error } = await supabase
    .from('applicants')
    .delete()
    .eq('id', applicantId)

  if (error) {
    return { error: 'Error al eliminar el aspirante' }
  }

  revalidatePath('/admin/applicants')
  revalidatePath('/admin/dashboard')
  return { success: true }
}

export async function getDniUrls(frontPath: string, backPath: string) {
  const supabase = await createClient()
  
  // Create signed URLs valid for 60 seconds since the bucket is private
  const { data: frontData, error: frontError } = await supabase
    .storage
    .from('dni_images')
    .createSignedUrl(frontPath, 60)
    
  const { data: backData, error: backError } = await supabase
    .storage
    .from('dni_images')
    .createSignedUrl(backPath, 60)

  return {
    frontUrl: frontData?.signedUrl || null,
    backUrl: backData?.signedUrl || null,
    error: frontError?.message || backError?.message
  }
}

export async function updateValidationStatus(applicantId: string, validationStatus: 'pending' | 'approved' | 'rejected') {
  const supabase = await createClient()

  const { error } = await supabase
    .from('applicants')
    .update({ validation_status: validationStatus })
    .eq('id', applicantId)

  if (error) {
    return { error: 'Error al actualizar el estado de validación' }
  }

  revalidatePath('/admin/applicants')
  return { success: true }
}
