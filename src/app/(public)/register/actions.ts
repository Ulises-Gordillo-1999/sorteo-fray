'use server'

import { createClient } from '@/lib/supabase/server'
import { applicantSchema } from '@/lib/validations'
// import nodemailer from 'nodemailer'

export async function submitRegistration(formData: any, cycleId: string) {
  try {
    // 1. Validate data
    const validatedData = applicantSchema.parse(formData)

    const supabase = await createClient()

    // 2. Comprobar duplicado manualmente por si acaso, aunque la DB tiene un constraint
    const { data: existing } = await supabase
      .from('applicants')
      .select('id')
      .eq('cycle_id', cycleId)
      .eq('dni', validatedData.dni)
      .single()

    if (existing) {
      return { error: 'Ya existe una inscripción registrada con este DNI en el ciclo actual.' }
    }

    // 3. Insert in Database
    // La base de datos (trigger) asignará automáticamente el lottery_number
    const { data: newApplicant, error: insertError } = await supabase
      .from('applicants')
      .insert({
        cycle_id: cycleId,
        first_name: validatedData.first_name,
        last_name: validatedData.last_name,
        dni: validatedData.dni,
        birth_date: validatedData.birth_date,
        parent_name: validatedData.parent_name,
        parent_email: validatedData.parent_email,
        parent_phone: validatedData.parent_phone,
        dni_front_url: validatedData.dni_front_url,
        dni_back_url: validatedData.dni_back_url,
      })
      .select('first_name, last_name, lottery_number')
      .single()

    if (insertError) {
      console.error('Error insertando aspirante:', insertError)
      if (insertError.code === '23505') { // Unique violation
        return { error: 'El DNI ya se encuentra registrado.' }
      }
      return { error: 'Ocurrió un error al registrar la inscripción. Inténtalo de nuevo.' }
    }

    // 4. Enviar email de notificación al tutor
    // Se deja preparado para cuando se provean las credenciales SMTP institucionales.
    try {
      /*
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT),
        secure: true,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: '"Colegio Fray" <no-reply@unca.edu.ar>',
        to: validatedData.parent_email,
        subject: 'Confirmación de Inscripción al Sorteo',
        html: `
          <h1>¡Inscripción Exitosa!</h1>
          <p>Hola ${validatedData.parent_name},</p>
          <p>La inscripción para <strong>${validatedData.first_name} ${validatedData.last_name}</strong> se ha completado correctamente.</p>
          <p>Tu <strong>Número de Sorteo</strong> es: <h2 style="color: #2563eb; font-size: 24px;">${newApplicant.lottery_number}</h2></p>
          <p>Guarda este correo, ya que necesitarás este número para verificar los resultados del sorteo.</p>
        `
      });
      */
      console.log('Simulando envío de email a:', validatedData.parent_email, 'Número:', newApplicant.lottery_number)
    } catch (emailError) {
      console.error('Error enviando email:', emailError)
      // No bloqueamos el éxito del registro si falla el email, pero se podría manejar distinto
    }

    return { 
      success: true, 
      lotteryNumber: newApplicant.lottery_number,
      applicantName: `${newApplicant.first_name} ${newApplicant.last_name}`
    }

  } catch (error: any) {
    console.error('Error en validación o proceso:', error)
    return { error: error.message || 'Error desconocido al procesar la solicitud.' }
  }
}
