import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { hasSupabaseEnv, supabase } from './supabaseClient'
import Login from './components/Login'
import Register from './components/Register'
import Dashboard from './components/Dashboard'

function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let subscription

    async function loadSession() {
      if (!hasSupabaseEnv || !supabase) {
        setLoading(false)
        return
      }

      const { data, error } = await supabase.auth.getSession()

      if (error) {
        console.error('Erro ao buscar sessão:', error.message)
        setLoading(false)
        return
      }

      setSession(data.session ?? null)
      setLoading(false)

      const authListener = supabase.auth.onAuthStateChange((_event, newSession) => {
        setSession(newSession ?? null)
        setLoading(false)
      })

      subscription = authListener?.data?.subscription
    }

    loadSession()

    return () => {
      if (subscription) {
        subscription.unsubscribe()
      }
    }
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-400 mx-auto mb-4"></div>
          <p className="text-slate-400">Carregando...</p>
        </div>
      </div>
    )
  }

  if (!hasSupabaseEnv || !supabase) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 text-white flex items-center justify-center p-6">
        <div className="glass-card p-8 max-w-2xl w-full">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
            Surebet Pro
          </h1>

          <p className="text-slate-300 mb-4">
            O projeto está completo, mas falta configurar o Supabase.
          </p>

          <ol className="list-decimal pl-5 space-y-2 text-slate-400">
            <li>
              Renomeie <code className="text-indigo-300">.env.example</code> para{' '}
              <code className="text-indigo-300">.env</code>.
            </li>
            <li>
              Preencha <code className="text-indigo-300">VITE_SUPABASE_URL</code> e{' '}
              <code className="text-indigo-300">VITE_SUPABASE_KEY</code>.
            </li>
            <li>
              Reinicie com <code className="text-indigo-300">npm run dev</code>.
            </li>
          </ol>
        </div>
      </div>
    )
  }

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/20 to-slate-900 text-white">
        <Routes>
          <Route
            path="/login"
            element={session ? <Navigate to="/dashboard" replace /> : <Login />}
          />
          <Route
            path="/register"
            element={session ? <Navigate to="/dashboard" replace /> : <Register />}
          />
          <Route
            path="/dashboard"
            element={session ? <Dashboard session={session} /> : <Navigate to="/login" replace />}
          />
          <Route path="/" element={<Navigate to={session ? '/dashboard' : '/login'} replace />} />
          <Route path="*" element={<Navigate to={session ? '/dashboard' : '/login'} replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App