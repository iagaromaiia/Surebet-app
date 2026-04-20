import { useState } from 'react'
import { supabase } from '../supabaseClient'
import Sidebar from './Sidebar'
import CalculadoraSurebet from './CalculadoraSurebet'
import PainelLucros from './PainelLucros'
import AnaliseJogos from './AnaliseJogos'

const Dashboard = ({ session }) => {
  const [activeTab, setActiveTab] = useState('calculadora')
  const user = session.user

  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-slate-900 via-purple-900/10 to-slate-900 overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800/50 px-6 py-4 sticky top-0 z-20">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Surebet Pro
            </h1>

            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-sm font-bold">
                {user.email?.[0]?.toUpperCase()}
              </div>
              <span className="text-sm text-slate-400 hidden md:block truncate max-w-[260px]">
                {user.email}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="md:hidden mb-6 grid grid-cols-3 gap-2">
            <button
              className={`btn-secondary py-2 px-2 ${activeTab === 'calculadora' ? '!bg-indigo-600 !border-indigo-500' : ''}`}
              onClick={() => setActiveTab('calculadora')}
            >
              Surebet
            </button>

            <button
              className={`btn-secondary py-2 px-2 ${activeTab === 'lucros' ? '!bg-indigo-600 !border-indigo-500' : ''}`}
              onClick={() => setActiveTab('lucros')}
            >
              Lucros
            </button>

            <button
              className={`btn-secondary py-2 px-2 ${activeTab === 'analise' ? '!bg-indigo-600 !border-indigo-500' : ''}`}
              onClick={() => setActiveTab('analise')}
            >
              Jogos
            </button>
          </div>

          {activeTab === 'calculadora' && <CalculadoraSurebet userId={user.id} />}
          {activeTab === 'lucros' && <PainelLucros userId={user.id} />}
          {activeTab === 'analise' && <AnaliseJogos userId={user.id} />}
        </main>
      </div>
    </div>
  )
}

export default Dashboard