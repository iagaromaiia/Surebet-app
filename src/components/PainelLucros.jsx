import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabaseClient'

const PainelLucros = ({ userId }) => {
  const [ops, setOps] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return

    const loadOps = async () => {
      setLoading(true)

      const { data, error } = await supabase
        .from('surebets')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Erro ao carregar operações:', error.message)
        setOps([])
        setLoading(false)
        return
      }

      setOps(data || [])
      setLoading(false)
    }

    loadOps()
  }, [userId])

  const totalPreso = useMemo(
    () => ops.reduce((acc, op) => acc + Number(op.s1 || 0) + Number(op.s2 || 0), 0),
    [ops]
  )

  const totalLucro = useMemo(
    () => ops.reduce((acc, op) => acc + Number(op.lucro || 0), 0),
    [ops]
  )

  const roiMedio = totalPreso > 0 ? (totalLucro / totalPreso) * 100 : 0

  const removeOp = async (id) => {
    const { error } = await supabase
      .from('surebets')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (error) {
      console.error('Erro ao excluir operação:', error.message)
      return
    }

    setOps((prev) => prev.filter((op) => op.id !== id))
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-8 text-center">
          <div className="text-3xl font-bold text-green-400 mb-1">R$ {totalLucro.toFixed(2)}</div>
          <div className="text-sm text-slate-400">Lucro Projetado</div>
        </div>

        <div className="glass-card p-8 text-center">
          <div className="text-3xl font-bold text-indigo-400 mb-1">R$ {totalPreso.toFixed(2)}</div>
          <div className="text-sm text-slate-400">Capital Preso</div>
        </div>

        <div className="glass-card p-8 text-center">
          <div className="text-3xl font-bold text-purple-400 mb-1">{roiMedio.toFixed(2)}%</div>
          <div className="text-sm text-slate-400">ROI Médio</div>
        </div>
      </div>

      <div className="glass-card p-6 overflow-x-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
            Histórico de Operações
          </h2>
        </div>

        <table className="w-full min-w-[760px]">
          <thead>
            <tr className="border-b border-slate-800/50">
              <th className="table-cell text-left text-slate-300">Data</th>
              <th className="table-cell text-left text-slate-300">Evento</th>
              <th className="table-cell text-left text-slate-300">Mercado</th>
              <th className="table-cell text-right text-slate-300">Preso</th>
              <th className="table-cell text-right text-slate-300">Lucro</th>
              <th className="table-cell text-right text-slate-300">Ação</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td className="table-cell text-slate-400" colSpan="6">
                  Carregando operações...
                </td>
              </tr>
            ) : ops.length === 0 ? (
              <tr>
                <td className="table-cell text-slate-400" colSpan="6">
                  Nenhuma operação salva ainda.
                </td>
              </tr>
            ) : (
              ops.map((op) => (
                <tr key={op.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="table-cell">
                    {op.created_at
                      ? new Date(op.created_at).toLocaleString('pt-BR')
                      : '-'}
                  </td>

                  <td className="table-cell">{op.evento || '-'}</td>
                  <td className="table-cell">{op.mercado || '-'}</td>

                  <td className="table-cell text-right">
                    R$ {(Number(op.s1 || 0) + Number(op.s2 || 0)).toFixed(2)}
                  </td>

                  <td className="table-cell text-right">
                    <span className={Number(op.lucro) >= 0 ? 'text-green-400 font-semibold' : 'text-red-400 font-semibold'}>
                      R$ {Number(op.lucro || 0).toFixed(2)}
                    </span>
                  </td>

                  <td className="table-cell text-right">
                    <button onClick={() => removeOp(op.id)} className="btn-secondary py-2 px-4">
                      Excluir
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default PainelLucros