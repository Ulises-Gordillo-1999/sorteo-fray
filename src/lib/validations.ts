import * as z from 'zod'

export const applicantSchema = z.object({
  first_name: z.string().min(2, { message: 'El nombre debe tener al menos 2 caracteres' }),
  last_name: z.string().min(2, { message: 'El apellido debe tener al menos 2 caracteres' }),
  dni: z.string().regex(/^\d{7,8}$/, { message: 'El DNI debe tener 7 u 8 dígitos numéricos sin puntos' }),
  birth_date: z.string().refine((date) => {
    const d = new Date(date);
    return !isNaN(d.getTime());
  }, { message: 'Fecha de nacimiento inválida' }),
  parent_name: z.string().min(5, { message: 'El nombre del tutor debe tener al menos 5 caracteres' }),
  parent_email: z.string().email({ message: 'Correo electrónico inválido' }),
  parent_phone: z.string().min(8, { message: 'El teléfono debe tener al menos 8 caracteres' }),
  // Estas URLs se obtendrán luego de subir las imágenes a Supabase
  dni_front_url: z.string().optional(),
  dni_back_url: z.string().optional(),
})

export type ApplicantSchemaType = z.infer<typeof applicantSchema>

export const cycleSchema = z.object({
  year: z.number().int().min(2024, { message: 'El año debe ser 2024 o superior' }),
  start_date: z.string(),
  end_date: z.string(),
  lottery_date: z.string(),
  max_quota: z.number().int().min(1, { message: 'El cupo debe ser mayor a 0' }),
})

export type CycleSchemaType = z.infer<typeof cycleSchema>
