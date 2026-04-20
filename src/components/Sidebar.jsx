const Sidebar = ({ activeTab, setActiveTab, user, onLogout }) => {
  const tabs = [
    { id: 'calculadora', icon: '🧮', label: 'Calculadora Surebet' },
    { id: 'lucros', icon: '📈', label: 'Painel de Lucros' },
    { id: 'analise', icon: '🎯', label: 'Análise de Jogos' },
  ]

  return (
    <div className="w-64 bg-slate-900/95 backdrop-blur-md border-r border-slate-800/50 flex-col hidden md:flex">
      <div className="p-6 border-b border-slate-800/50">
        <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">Surebet Pro</h2>
        <p className="text-xs text-slate-500 mt-1">Dashboard Profissional</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-white shadow-lg shadow-indigo-500/25'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent hover:border-slate-700'
            }`}
          >
            <span className="text-xl">{tab.icon}</span>
            <span className="font-medium">{tab.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800/50">
        <div className="text-xs text-slate-500 mb-3 truncate">{user?.email}</div>
        <button onClick={onLogout} className="w-full btn-secondary">Sair</button>
      </div>
    </div>
  )
}

export default Sidebar
