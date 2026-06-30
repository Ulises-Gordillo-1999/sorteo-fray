import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { buttonVariants } from '@/components/ui/button'
import { CalendarDays, Users, AlertCircle, ArrowRight, ShieldCheck, FileCheck, GraduationCap, Trophy, CheckCircle2 } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export const dynamic = 'force-dynamic'

function ofuscarDNI(dni: string) {
  if (!dni || dni.length < 5) return dni;
  // Ejemplo: "42123456" -> "42.***.456"
  // Dejamos los 2 primeros y los 3 últimos
  const inicio = dni.slice(0, 2);
  const fin = dni.slice(-3);
  return `${inicio}.***.${fin}`;
}

export default async function HomePage() {
  const supabase = await createClient()

  // Buscar el ciclo activo, en borrador, cerrado o publicado
  const { data: cycle } = await supabase
    .from('cycles')
    .select('*')
    .in('status', ['open', 'draft', 'closed', 'published'])
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  const isOpen = cycle?.status === 'open'
  const isDraft = cycle?.status === 'draft'
  const isClosed = cycle?.status === 'closed'
  const isPublished = cycle?.status === 'published'

  let titulares: any[] = []
  let suplentes: any[] = []

  if (isPublished && cycle) {
    const { data: t } = await supabase
      .from('applicants')
      .select('id, first_name, last_name, dni, lottery_number')
      .eq('cycle_id', cycle.id)
      .eq('status', 'titular')
      .order('lottery_position', { ascending: true })
      
    const { data: s } = await supabase
      .from('applicants')
      .select('id, first_name, last_name, dni, lottery_number')
      .eq('cycle_id', cycle.id)
      .eq('status', 'suplente')
      .order('lottery_position', { ascending: true })

    if (t) titulares = t
    if (s) suplentes = s
  }

  return (
    <div className="flex flex-col flex-grow bg-slate-50 font-sans">

      {/* Hero Section con imagen de fondo */}
      <section className="relative w-full h-[600px] flex items-center justify-center overflow-hidden">
        {/* Imagen de Fondo */}
        <div className="absolute inset-0 z-0">
          <Image 
            src="/hero-fondo.jpg" 
            alt="Colegio Fray UNCA" 
            fill 
            className="object-cover object-center"
            priority
          />
          {/* Overlay oscuro/azulado para dar contraste al texto */}
          <div className="absolute inset-0 bg-blue-950/70 backdrop-blur-[2px]"></div>
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center mt-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-900/50 border border-blue-400/30 text-blue-100 font-medium text-sm mb-6 backdrop-blur-md">
            <GraduationCap className="w-5 h-5" />
            Escuela Preuniversitaria "Fray Mamerto Esquiú"
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight mb-6 drop-shadow-md">
            Sorteo de Ingreso al <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-white">Nivel Inicial</span>
          </h1>
          <p className="text-lg md:text-2xl text-blue-100 mb-10 max-w-3xl mx-auto leading-relaxed drop-shadow-sm font-light">
            Sistema oficial de registro de aspirantes para la sala de 4 años. Un proceso transparente, equitativo y auditable.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            {isOpen ? (
              <div className="flex flex-col items-center gap-3">
                <Link 
                  href="/register" 
                  className={buttonVariants({ 
                    size: "lg", 
                    className: "rounded-full px-10 py-7 text-lg bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_40px_rgba(37,99,235,0.4)] hover:shadow-[0_0_60px_rgba(37,99,235,0.6)] transition-all border border-blue-500/50" 
                  })}
                >
                  Completar Inscripción <ArrowRight className="ml-2 w-6 h-6" />
                </Link>
                <p className="text-sm text-blue-200/80 font-medium">Las inscripciones se encuentran abiertas</p>
              </div>
            ) : isDraft ? (
              <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-100 font-medium text-lg backdrop-blur-md">
                <AlertCircle className="w-6 h-6 text-amber-400" />
                El periodo de inscripciones aún no ha comenzado.
              </div>
            ) : isPublished ? (
              <div className="flex flex-col items-center gap-3">
                <div className="inline-flex items-center gap-3 px-8 py-5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-100 font-bold text-xl backdrop-blur-md shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                  <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                  Resultados Oficiales Publicados
                </div>
                <p className="text-sm text-blue-200/80 font-medium">Desplázate hacia abajo para ver a los ganadores</p>
              </div>
            ) : (
              <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-slate-900/50 border border-slate-700/50 text-slate-200 font-medium text-lg backdrop-blur-md">
                <AlertCircle className="w-6 h-6 text-slate-400" />
                Actualmente no hay inscripciones abiertas.
              </div>
            )}
          </div>
        </div>
        
        {/* Decoración inferior que conecta con el bloque siguiente */}
        <div className="absolute bottom-0 w-full h-16 bg-gradient-to-t from-slate-50 to-transparent z-10"></div>
      </section>

      {/* Información del Ciclo */}
      {cycle && (
        <section className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 mb-16">
          <div className="bg-white rounded-3xl shadow-2xl shadow-blue-900/5 border border-slate-100 overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-100">
              
              <div className="p-8 sm:p-10 flex flex-col items-center text-center hover:bg-blue-50/30 transition-colors group">
                <div className="w-16 h-16 bg-blue-50 text-blue-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-100 transition-all">
                  <CalendarDays className="w-8 h-8" />
                </div>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Apertura</h3>
                <p className="text-xl font-bold text-slate-900">
                  {cycle.start_date ? format(new Date(cycle.start_date), "dd 'de' MMMM, yyyy", { locale: es }) : 'Por definir'}
                </p>
              </div>

              <div className="p-8 sm:p-10 flex flex-col items-center text-center hover:bg-blue-50/30 transition-colors group">
                <div className="w-16 h-16 bg-blue-50 text-blue-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-100 transition-all">
                  <CalendarDays className="w-8 h-8" />
                </div>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Cierre</h3>
                <p className="text-xl font-bold text-slate-900">
                  {cycle.end_date ? format(new Date(cycle.end_date), "dd 'de' MMMM, yyyy", { locale: es }) : 'Por definir'}
                </p>
              </div>

              <div className="p-8 sm:p-10 flex flex-col items-center text-center hover:bg-blue-50/30 transition-colors group">
                <div className="w-16 h-16 bg-blue-50 text-blue-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-blue-100 transition-all">
                  <Users className="w-8 h-8" />
                </div>
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Cupo Disponible</h3>
                <p className="text-xl font-bold text-slate-900">{cycle.max_quota} Vacantes</p>
              </div>

            </div>
            
            <div className="bg-blue-900 text-white p-6 sm:px-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-blue-950/20">
              <div className="flex items-center gap-3">
                <FileCheck className="w-6 h-6 text-blue-300" />
                <span className="text-blue-100 font-medium text-lg">Día oficial del Sorteo Público:</span>
              </div>
              <span className="font-bold text-2xl tracking-wide">
                {cycle.lottery_date ? format(new Date(cycle.lottery_date), "dd 'de' MMMM, yyyy", { locale: es }) : 'A confirmar'}
              </span>
            </div>
          </div>
        </section>
      )}

      {/* Resultados Públicos */}
      {isPublished && cycle && (
        <section className="py-10 bg-slate-50 border-t border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 text-blue-600 rounded-full mb-6 shadow-sm border border-blue-200">
                <Trophy className="w-10 h-10" />
              </div>
              <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">Resultados del Sorteo</h2>
              <p className="text-slate-500 mt-4 text-lg">Los siguientes aspirantes han sido seleccionados de forma aleatoria y transparente para el ciclo {cycle.year}.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Tabla de Titulares */}
              <div className="bg-white rounded-3xl border border-emerald-200 shadow-xl shadow-emerald-100/50 overflow-hidden">
                <div className="bg-emerald-50 px-6 py-5 border-b border-emerald-100 flex items-center">
                  <Users className="w-6 h-6 mr-3 text-emerald-700" />
                  <h3 className="text-xl font-bold text-emerald-900">Titulares ({titulares.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-4 font-bold">Orden</th>
                        <th className="px-6 py-4 font-bold">N° SORTEO</th>
                        <th className="px-6 py-4 font-bold">DNI</th>
                        <th className="px-6 py-4 font-bold">Aspirante</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {titulares.map((t, idx) => (
                        <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-900">{idx + 1}</td>
                          <td className="px-6 py-4 font-bold text-blue-600">#{t.lottery_number}</td>
                          <td className="px-6 py-4 font-medium text-slate-600">{ofuscarDNI(t.dni)}</td>
                          <td className="px-6 py-4 font-semibold text-slate-800">{t.last_name}, {t.first_name}</td>
                        </tr>
                      ))}
                      {titulares.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-6 py-8 text-center text-slate-400">No hay titulares registrados.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Tabla de Suplentes */}
              <div className="bg-white rounded-3xl border border-amber-200 shadow-xl shadow-amber-100/50 overflow-hidden">
                <div className="bg-amber-50 px-6 py-5 border-b border-amber-100 flex items-center">
                  <Users className="w-6 h-6 mr-3 text-amber-700" />
                  <h3 className="text-xl font-bold text-amber-900">Suplentes ({suplentes.length})</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm whitespace-nowrap">
                    <thead className="bg-slate-50 text-slate-500 border-b border-slate-100">
                      <tr>
                        <th className="px-6 py-4 font-bold">Orden</th>
                        <th className="px-6 py-4 font-bold">N° SORTEO</th>
                        <th className="px-6 py-4 font-bold">DNI</th>
                        <th className="px-6 py-4 font-bold">Aspirante</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {suplentes.map((s, idx) => (
                        <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-900">{idx + 1}</td>
                          <td className="px-6 py-4 font-bold text-blue-600">#{s.lottery_number}</td>
                          <td className="px-6 py-4 font-medium text-slate-600">{ofuscarDNI(s.dni)}</td>
                          <td className="px-6 py-4 font-semibold text-slate-800">{s.last_name}, {s.first_name}</td>
                        </tr>
                      ))}
                      {suplentes.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-6 py-8 text-center text-slate-400">No hay suplentes registrados.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* Normas y Requisitos - Solo mostrar si NO están los resultados publicados */}
      {!isPublished && (
        <section className="py-20 bg-white border-t border-slate-100">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-extrabold text-blue-950 tracking-tight">Normas y Requisitos</h2>
              <p className="text-slate-500 mt-4 text-lg max-w-2xl mx-auto">Por favor, lee atentamente los lineamientos establecidos por la Universidad antes de proceder con el registro.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                  <ShieldCheck className="w-7 h-7 text-blue-700" />
                </div>
                <h3 className="font-bold text-xl text-slate-900 mb-4">Documentación</h3>
                <p className="text-slate-600 leading-relaxed">
                  Deberás subir fotos legibles del DNI del aspirante (frente y dorso). Inscripciones con documentación inválida o borrosa serán rechazadas durante la validación institucional.
                </p>
              </div>
              
              <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                  <AlertCircle className="w-7 h-7 text-blue-700" />
                </div>
                <h3 className="font-bold text-xl text-slate-900 mb-4">Registro Único</h3>
                <p className="text-slate-600 leading-relaxed">
                  Solo se permite una inscripción por DNI. El sistema bloqueará automáticamente los intentos de registros duplicados para garantizar la transparencia y equidad.
                </p>
              </div>

              <div className="bg-slate-50 rounded-3xl p-8 border border-slate-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                  <Users className="w-7 h-7 text-blue-700" />
                </div>
                <h3 className="font-bold text-xl text-slate-900 mb-4">Número de Sorteo</h3>
                <p className="text-slate-600 leading-relaxed">
                  Al completar el registro de forma exitosa, recibirás un identificador único. Este número te representará durante la ejecución del sorteo público.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

    </div>
  )
}
