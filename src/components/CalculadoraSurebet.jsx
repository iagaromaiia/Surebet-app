import { useMemo, useState } from 'react'
import { supabase } from '../supabaseClient'

const CalculadoraSurebet = ({ userId }) => {
  const [evento, setEvento] = useState('')
  const [mercado, setMercado] = useState('')
  const [book1, setBook1] = useState('')
  const [sel1, setSel1] = useState('')
  const [odd1, setOdd1] = useState('')
  const [book2, setBook2] = useState('')
  const [sel2, setSel2] = useState('')
  const [odd2, setOdd2] = useState('')
  const [stakeTotal, setStakeTotal] = useState('100')
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  const result = useMemo(() => {
    const o1 = Number(odd1)
    const o2 = Number(odd2)
    const stake = Number(stakeTotal)

    if (!o1 || !o2 || !stake || o1 <= 1 || o2 <= 1 || stake <= 0) return null

    const inv = 1 / o1 + 1 / o2
    const isSurebet = inv < 1

    const s1 = stake * ((1 / o1) / inv)
    const s2 = stake * ((1 / o2) / inv)

    const retorno = Math.min(s1 * o1, s2 * o2)
    const lucro = retorno - stake

    // ROI correto
    const roi = (lucro / stake) * 100

    return { isSurebet, roi, s1, s2, retorno, lucro }
  }, [odd1, odd2, stakeTotal])

  const saveOperation = async () => {
    if (!result || !userId) return

    setSaving(true)
    setMessage('')

    const payload = {
      user_id: userId,
      evento,
      mercado,
      book1,
      sel1,
      odd1: Number(odd1),
      s1: Number(result.s1),
      book2,
      sel2,
      odd2: Number(odd2),
      s2: Number(result.s2),
      stake_total: Number(stakeTotal),
      lucro: Number(result.lucro),
      roi: Number(result.roi),
      status: result.isSurebet ? 'Surebet válida' : 'Não é surebet',
    }

    const { error } = await supabase.from('surebets').insert([payload])

    if (error) {
      setMessage(`Erro ao salvar: ${error.message}`)
      setSaving(false)
      return
    }

    setMessage('Operação salva no banco.')
    setSaving(false)
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="glass-card p-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">
          Calculadora Surebet
        </h2>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Evento</label>
              <input
                className="input-field"
                value={evento}
                onChange={(e) => setEvento(e.target.value)}
                placeholder="Ex: Flamengo x Palmeiras"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Mercado</label>
              <input
                className="input-field"
                value={mercado}
                onChange={(e) => setMercado(e.target.value)}
                placeholder="Ex: Over / Under 2.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Casa 1</label>
                <input
                  className="input-field"
                  value={book1}
                  onChange={(e) => setBook1(e.target.value)}
                  placeholder="Bet365"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Seleção 1</label>
                <input
                  className="input-field"
                  value={sel1}
                  onChange={(e) => setSel1(e.target.value)}
                  placeholder="Over 2.5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Odd 1</label>
                <input
                  className="input-field"
                  type="number"
                  step="0.01"
                  value={odd1}
                  onChange={(e) => setOdd1(e.target.value)}
                  placeholder="2.10"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Casa 2</label>
                <input
                  className="input-field"
                  value={book2}
                  onChange={(e) => setBook2(e.target.value)}
                  placeholder="Betano"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Seleção 2</label>
                <input
                  className="input-field"
                  value={sel2}
                  onChange={(e) => setSel2(e.target.value)}
                  placeholder="Under 2.5"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Odd 2</label>
                <input
                  className="input-field"
                  type="number"
                  step="0.01"
                  value={odd2}
                  onChange={(e) => setOdd2(e.target.value)}
                  placeholder="2.05"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Stake Total (R$)</label>
              <input
                className="input-field"
                type="number"
                step="0.01"
                value={stakeTotal}
                onChange={(e) => setStakeTotal(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-slate-200 mb-4">Resultado</h3>

            {result ? (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Stake 1</span>
                  <span className="text-green-400 font-semibold">R$ {result.s1.toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">Stake 2</span>
                  <span className="text-green-400 font-semibold">R$ {result.s2.toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">Retorno garantido</span>
                  <span className="text-white font-semibold">R$ {result.retorno.toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-slate-400">ROI</span>
                  <span className={result.isSurebet ? 'text-green-400 font-semibold' : 'text-red-400 font-semibold'}>
                    {result.roi.toFixed(2)}%
                  </span>
                </div>

                <div className="pt-3 border-t border-slate-700/50 flex justify-between text-lg">
                  <span>Lucro</span>
                  <span className={result.lucro >= 0 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                    R$ {result.lucro.toFixed(2)}
                  </span>
                </div>

                <div className={`text-sm ${result.isSurebet ? 'text-green-300' : 'text-amber-300'}`}>
                  {result.isSurebet
                    ? 'A arbitragem fecha entre os 2 lados.'
                    : 'Essa combinação não fecha arbitragem real.'}
                </div>

                <button
                  className="btn-primary w-full mt-4"
                  onClick={saveOperation}
                  disabled={saving}
                >
                  {saving ? 'Salvando...' : 'Salvar operação'}
                </button>

                {message && (
                  <div className={message.startsWith('Erro') ? 'text-red-300 text-sm' : 'text-green-300 text-sm'}>
                    {message}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-400">Preencha as odds e a stake para calcular.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CalculadoraSurebet