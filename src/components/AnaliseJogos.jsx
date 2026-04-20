import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabaseClient'

const AnaliseJogos = ({ userId }) => {
  const [jogo, setJogo] = useState('')
  const [mercado, setMercado] = useState('')
  const [casa, setCasa] = useState('')
  const [odd, setOdd] = useState('')
  const [prob, setProb] = useState('')
  const [stake, setStake] = useState('10')
  const [nota, setNota] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userId) return

    const load = async () => {
      setLoading(true)

      const { data, error } = await supabase
        .from('game_analyses')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })

      if (error) {
        console.error(error.message)
        setItems([])
        setLoading(false)
        return
      }

      setItems(data || [])
      setLoading(false)
    }

    load()
  }, [userId])

  const calc = useMemo(() => {
    const o = Number(odd)
    const p = Number(prob)
    const s = Number(stake)

    if (!o || !p || !s || o <= 1) return null

    const probImplicita = (1 / o) * 100
    const valorEsperado = (p / 100) * (s * (o - 1)) - (1 - p / 100) * s
    const roiEsperado = (valorEsperado / s) * 100
    const edge = p - probImplicita

    return {
      probImplicita,
      valorEsperado,
      roiEsperado,
      edge,
      perdaMaxima: s,
    }
  }, [odd, prob, stake])

  const save = async () => {
    if (!calc || !userId) return

    const payload = {
      user_id: userId,
      jogo,
      mercado,
      casa,
      odd: Number(odd),
      prob: Number(prob),
      stake: Number(stake),
      nota,
      prob_implicita: calc.probImplicita,
      valor_esperado: calc.valorEsperado,
      roi_esperado: calc.roiEsperado,
      edge: calc.edge,
      perda_maxima: calc.perdaMaxima,
    }

    const { error } = await supabase
      .from('game_analyses')
      .insert([payload])

    if (error) {
      console.error(error.message)
      return
    }

    // atualiza lista
    setItems((prev) => [payload, ...prev])
  }

  const remove = async (id) => {
    const { error } = await supabase
      .from('game_analyses')
      .delete()
      .eq('id', id)
      .eq('user_id', userId)

    if (error) {
      console.error(error.message)
      return
    }

    setItems((prev) => prev.filter((item) => item.id !== id))
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="glass-card p-8">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent mb-6">
            Análise de Jogos
          </h2>

          <div className="space-y-4">
            <input className="input-field" value={jogo} onChange={(e) => setJogo(e.target.value)} placeholder="Jogo" />
            <input className="input-field" value={mercado} onChange={(e) => setMercado(e.target.value)} placeholder="Mercado" />
            <input className="input-field" value={casa} onChange={(e) => setCasa(e.target.value)} placeholder="Casa" />
            <input className="input-field" type="number" step="0.01" value={odd} onChange={(e) => setOdd(e.target.value)} placeholder="Odd" />
            <input className="input-field" type="number" step="0.01" value={prob} onChange={(e) => setProb(e.target.value)} placeholder="Probabilidade (%)" />
            <input className="input-field" type="number" step="0.01" value={stake} onChange={(e) => setStake(e.target.value)} placeholder="Stake" />
            <input className="input-field" value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Observação" />

            <button className="btn-primary w-full" onClick={save}>
              Salvar análise
            </button>
          </div>
        </div>

        <div className="glass-card p-8">
          <h3 className="text-xl font-semibold mb-4">Leitura da oportunidade</h3>

          {calc ? (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Prob. implícita</span>
                <span>{calc.probImplicita.toFixed(2)}%</span>
              </div>

              <div className="flex justify-between">
                <span>Edge</span>
                <span className={calc.edge >= 0 ? 'text-green-400' : 'text-red-400'}>
                  {calc.edge.toFixed(2)}%
                </span>
              </div>

              <div className="flex justify-between">
                <span>Valor esperado</span>
                <span>R$ {calc.valorEsperado.toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span>ROI esperado</span>
                <span>{calc.roiEsperado.toFixed(2)}%</span>
              </div>
            </div>
          ) : (
            <p className="text-slate-400">Preencha os dados.</p>
          )}
        </div>
      </div>

      <div className="glass-card p-6 overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr>
              <th>Jogo</th>
              <th>Mercado</th>
              <th>Odd</th>
              <th>Prob</th>
              <th>Edge</th>
              <th>EV</th>
              <th>Ação</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7">Carregando...</td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan="7">Nenhuma análise salva.</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>{item.jogo}</td>
                  <td>{item.mercado}</td>
                  <td>{Number(item.odd).toFixed(2)}</td>
                  <td>{Number(item.prob).toFixed(2)}%</td>
                  <td>{Number(item.edge).toFixed(2)}%</td>
                  <td>R$ {Number(item.valor_esperado).toFixed(2)}</td>
                  <td>
                    <button onClick={() => remove(item.id)}>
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

export default AnaliseJogos