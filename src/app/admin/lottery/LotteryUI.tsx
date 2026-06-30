'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { executeLottery } from './actions'
import { PlayCircle, Gift, Download, Users, Trophy, Loader2, AlertTriangle } from 'lucide-react'
import confetti from 'canvas-confetti'
import * as XLSX from 'xlsx'
import { motion, AnimatePresence } from 'framer-motion'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'

export function LotteryUI({ cycle, totalApplicants, initialResults }: { cycle: any, totalApplicants: number, initialResults?: {titulares: any[], suplentes: any[]} | null }) {
  const [titularesCount, setTitularesCount] = useState(0)
  const [suplentesCount, setSuplentesCount] = useState(0)
  
  const [isDrawing, setIsDrawing] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  
  const [finalResults, setFinalResults] = useState<{titulares: any[], suplentes: any[]} | null>(initialResults || null)
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false)
  
  // Estados para la animación de revelación
  const [isRevealing, setIsRevealing] = useState(false)
  const [revealedTitulares, setRevealedTitulares] = useState<any[]>([])
  const [revealedSuplentes, setRevealedSuplentes] = useState<any[]>([])
  const [currentReveal, setCurrentReveal] = useState<{type: 'titular'|'suplente', data: any} | null>(null)
  const [revealPhase, setRevealPhase] = useState<'spinning' | 'showing'>('spinning')

  if ((cycle.status === 'closed' || cycle.status === 'published') && !finalResults && !isDrawing) {
    return (
      <div className="text-center py-12 space-y-4">
        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trophy className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">El sorteo ya fue ejecutado</h2>
        <p className="text-slate-600">Este ciclo se encuentra cerrado. Puedes consultar los ganadores y suplentes desde el Panel de Gestión de Aspirantes.</p>
        <Button onClick={() => window.location.href = '/admin/applicants'} className="mt-4">
          Ir a Gestión de Aspirantes
        </Button>
      </div>
    )
  }

  const handleStartLottery = () => {
    if (titularesCount <= 0) {
      toast.error('Debes indicar al menos 1 titular.')
      return
    }
    if ((titularesCount + suplentesCount) > totalApplicants) {
      toast.error(`La cantidad a sortear (${titularesCount + suplentesCount}) supera los inscriptos (${totalApplicants}).`)
      return
    }

    setIsConfirmDialogOpen(true)
  }

  const confirmStartLottery = () => {
    setIsConfirmDialogOpen(false)
    setIsDrawing(true)
    setCountdown(5)
  }

  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      performLottery()
    }
  }, [countdown])

  const performLottery = async () => {
    try {
      const res = await executeLottery(cycle.id, titularesCount, suplentesCount)
      if (res.error) {
        toast.error(res.error)
        setIsDrawing(false)
        setCountdown(null)
      } else {
        setFinalResults({ titulares: res.titulares!, suplentes: res.suplentes! })
        setIsDrawing(false)
        setIsRevealing(true)
      }
    } catch (err: any) {
      toast.error('Error de conexión')
      setIsDrawing(false)
      setCountdown(null)
    }
  }

  // Lógica de revelación paso a paso
  useEffect(() => {
    if (!isRevealing || !finalResults) return;

    let currentT = revealedTitulares.length;
    let currentS = revealedSuplentes.length;

    if (currentT < finalResults.titulares.length) {
      const nextApp = finalResults.titulares[currentT]
      if (revealPhase === 'spinning') {
        setCurrentReveal({ type: 'titular', data: nextApp })
        const t = setTimeout(() => setRevealPhase('showing'), 1500)
        return () => clearTimeout(t)
      } else {
        const t = setTimeout(() => {
          setRevealedTitulares(prev => [...prev, nextApp])
          setRevealPhase('spinning')
          setCurrentReveal(null)
        }, 3000)
        return () => clearTimeout(t)
      }
    } else if (currentS < finalResults.suplentes.length) {
      const nextApp = finalResults.suplentes[currentS]
      if (revealPhase === 'spinning') {
        setCurrentReveal({ type: 'suplente', data: nextApp })
        const t = setTimeout(() => setRevealPhase('showing'), 1500)
        return () => clearTimeout(t)
      } else {
        const t = setTimeout(() => {
          setRevealedSuplentes(prev => [...prev, nextApp])
          setRevealPhase('spinning')
          setCurrentReveal(null)
        }, 3000)
        return () => clearTimeout(t)
      }
    } else {
      setIsRevealing(false)
      triggerConfetti()
    }
  }, [isRevealing, finalResults, revealedTitulares, revealedSuplentes, revealPhase])


  const triggerConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#2563eb', '#10b981', '#f59e0b']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#2563eb', '#10b981', '#f59e0b']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }

  const exportToExcel = () => {
    if (!finalResults) return

    const workbook = XLSX.utils.book_new()
    
    const titularesData = finalResults.titulares.map((t, index) => ({
      'Posición': index + 1,
      'N° Sorteo': t.lottery_number,
      'DNI': t.dni,
      'Apellidos': t.last_name,
      'Nombres': t.first_name,
      'Estado': 'TITULAR'
    }))

    const suplentesData = finalResults.suplentes.map((s, index) => ({
      'Posición': index + 1,
      'N° Sorteo': s.lottery_number,
      'DNI': s.dni,
      'Apellidos': s.last_name,
      'Nombres': s.first_name,
      'Estado': 'SUPLENTE'
    }))

    const wsTitulares = XLSX.utils.json_to_sheet(titularesData)
    const wsSuplentes = XLSX.utils.json_to_sheet(suplentesData)

    XLSX.utils.book_append_sheet(workbook, wsTitulares, "Titulares")
    XLSX.utils.book_append_sheet(workbook, wsSuplentes, "Suplentes")

    XLSX.writeFile(workbook, `Resultados_Sorteo_${cycle.year}.xlsx`)
  }

  if (isDrawing && countdown !== null) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900 flex flex-col items-center justify-center">
        <motion.div
          key={countdown}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="text-white text-9xl font-black tracking-tighter"
        >
          {countdown === 0 ? <Loader2 className="w-32 h-32 animate-spin text-blue-500" /> : countdown}
        </motion.div>
        <p className="text-blue-400 mt-8 text-2xl font-medium animate-pulse">
          {countdown === 0 ? 'Seleccionando ganadores de forma aleatoria...' : 'Iniciando sorteo...'}
        </p>
      </div>
    )
  }

  if (isRevealing && currentReveal && finalResults) {
    const isTitular = currentReveal.type === 'titular'
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col items-center justify-center p-12 bg-slate-900 rounded-3xl shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-400 via-transparent to-transparent" />
          
          <h3 className="text-blue-400 text-xl font-medium tracking-widest uppercase mb-8 relative z-10">
            {revealPhase === 'spinning' 
              ? `Sorteando ${isTitular ? 'Titular' : 'Suplente'} ${isTitular ? revealedTitulares.length + 1 : revealedSuplentes.length + 1}...` 
              : `¡${isTitular ? 'Titular' : 'Suplente'} Sorteado!`}
          </h3>

          <div className="h-40 flex items-center justify-center relative z-10">
            {revealPhase === 'spinning' ? (
              <Loader2 className="w-20 h-20 text-white animate-spin" />
            ) : (
              <motion.div
                initial={{ scale: 0.5, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="text-center"
              >
                <div className="text-5xl font-black text-white mb-2">{currentReveal.data.last_name}, {currentReveal.data.first_name}</div>
                <div className="text-2xl text-blue-300">DNI: {currentReveal.data.dni} • N° Sorteo: <span className="font-bold text-white">#{currentReveal.data.lottery_number}</span></div>
              </motion.div>
            )}
          </div>
        </div>

        <ResultsTables 
          titulares={revealedTitulares} 
          suplentes={revealedSuplentes} 
          totalTitulares={finalResults.titulares.length}
          totalSuplentes={finalResults.suplentes.length}
        />
      </div>
    )
  }

  if (finalResults && !isRevealing) {
    return (
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full mb-4">
            <Trophy className="w-10 h-10" />
          </div>
          <h2 className="text-4xl font-extrabold text-slate-900">¡Sorteo Finalizado!</h2>
          <p className="text-slate-500 mt-2 text-lg">Resultados del ciclo {cycle.year}</p>
          <Button onClick={exportToExcel} className="mt-6 bg-emerald-600 hover:bg-emerald-700">
            <Download className="w-4 h-4 mr-2" />
            Exportar Resultados a Excel
          </Button>
        </div>

        <ResultsTables 
          titulares={finalResults.titulares} 
          suplentes={finalResults.suplentes} 
          totalTitulares={finalResults.titulares.length}
          totalSuplentes={finalResults.suplentes.length}
        />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card className="border-2 border-slate-200 shadow-xl">
        <CardHeader className="text-center pb-8 pt-8 bg-slate-900 text-white rounded-t-xl">
          <Gift className="w-16 h-16 mx-auto mb-4 text-blue-400" />
          <CardTitle className="text-3xl">Configuración del Sorteo</CardTitle>
          <CardDescription className="text-slate-400 mt-2">
            Aspirantes disponibles para sortear: <span className="font-bold text-white text-lg">{totalApplicants}</span>
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-8 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label className="text-base">Cantidad de Titulares</Label>
              <Input 
                type="number" 
                className="text-2xl h-14 text-center font-bold" 
                value={titularesCount} 
                onChange={(e) => setTitularesCount(parseInt(e.target.value) || 0)} 
              />
            </div>
            <div className="space-y-3">
              <Label className="text-base">Cantidad de Suplentes</Label>
              <Input 
                type="number" 
                className="text-2xl h-14 text-center font-bold" 
                value={suplentesCount} 
                onChange={(e) => setSuplentesCount(parseInt(e.target.value) || 0)} 
              />
            </div>
          </div>
          
          <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm text-blue-800">
            <strong>Atención:</strong> Iniciar el sorteo ejecutará un algoritmo de selección aleatoria (Fisher-Yates) entre todos los aspirantes registrados. Esta acción no se puede deshacer y cerrará automáticamente el ciclo de inscripciones.
          </div>

          <Button 
            className="w-full h-16 text-xl bg-blue-900 hover:bg-blue-950 shadow-xl shadow-blue-900/20"
            disabled={titularesCount <= 0 || isDrawing}
            onClick={handleStartLottery}
          >
            <PlayCircle className="mr-2 w-6 h-6" /> INICIAR SORTEO OFICIAL
          </Button>
        </CardContent>
      </Card>

      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader className="space-y-3">
            <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-2">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <DialogTitle className="text-center text-xl">¿Ejecutar Sorteo Definitivo?</DialogTitle>
            <DialogDescription className="text-center text-base">
              Estás a punto de sortear <strong>{titularesCount} titulares</strong> y <strong>{suplentesCount} suplentes</strong>.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 text-center text-slate-600">
            Esta acción ejecutará un algoritmo matemático irreversible y cerrará automáticamente el proceso de inscripciones del ciclo actual.
          </div>
          <DialogFooter className="sm:justify-between flex-row-reverse">
            <Button variant="destructive" className="w-full sm:w-auto" onClick={confirmStartLottery}>
              Sí, Iniciar Sorteo
            </Button>
            <Button variant="outline" className="w-full sm:w-auto" onClick={() => setIsConfirmDialogOpen(false)}>
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function ResultsTables({ titulares, suplentes, totalTitulares, totalSuplentes }: { titulares: any[], suplentes: any[], totalTitulares: number, totalSuplentes: number }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card className="border-emerald-200 shadow-lg shadow-emerald-100/50">
        <CardHeader className="bg-emerald-50 rounded-t-xl border-b border-emerald-100">
          <CardTitle className="text-emerald-800 flex items-center">
            <Users className="w-5 h-5 mr-2" /> Titulares ({titulares.length} de {totalTitulares})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[500px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 sticky top-0">
                <tr>
                  <th className="px-4 py-3">Orden</th>
                  <th className="px-4 py-3">N° SORTEO</th>
                  <th className="px-4 py-3">DNI</th>
                  <th className="px-4 py-3">Aspirante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {titulares.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-slate-50 animate-in slide-in-from-top-2">
                    <td className="px-4 py-3 font-medium">{idx + 1}</td>
                    <td className="px-4 py-3 font-bold text-blue-600">#{t.lottery_number}</td>
                    <td className="px-4 py-3 text-slate-600">{t.dni}</td>
                    <td className="px-4 py-3">{t.last_name}, {t.first_name}</td>
                  </tr>
                ))}
                {titulares.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-400">Esperando resultados...</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="border-amber-200 shadow-lg shadow-amber-100/50">
        <CardHeader className="bg-amber-50 rounded-t-xl border-b border-amber-100">
          <CardTitle className="text-amber-800 flex items-center">
            <Users className="w-5 h-5 mr-2" /> Suplentes ({suplentes.length} de {totalSuplentes})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[500px] overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 sticky top-0">
                <tr>
                  <th className="px-4 py-3">Orden</th>
                  <th className="px-4 py-3">N° SORTEO</th>
                  <th className="px-4 py-3">DNI</th>
                  <th className="px-4 py-3">Aspirante</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {suplentes.map((s, idx) => (
                  <tr key={s.id} className="hover:bg-slate-50 animate-in slide-in-from-top-2">
                    <td className="px-4 py-3 font-medium">{idx + 1}</td>
                    <td className="px-4 py-3 font-bold text-blue-600">#{s.lottery_number}</td>
                    <td className="px-4 py-3 text-slate-600">{s.dni}</td>
                    <td className="px-4 py-3">{s.last_name}, {s.first_name}</td>
                  </tr>
                ))}
                {suplentes.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-slate-400">Esperando resultados...</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
