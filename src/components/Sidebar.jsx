import React from 'react';
import { ShieldAlert, BarChart2, Database, Settings, Shield } from 'lucide-react';

export default function Sidebar({ activeMenu, setActiveMenu }) {
  const menus = [
    { id: 'dashboard', icon: BarChart2, label: '관제 대시보드' },
    { id: 'logs', icon: Database, label: '로그 익스플로러' },
    { id: 'profile', icon: Settings, label: '프로파일 정책' },
    { id: 'rules', icon: Shield, label: '엔진 파이프라인' },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col hidden md:flex">
      <div className="p-5 flex items-center gap-3 border-b border-slate-800">
        <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-600/20">
          <ShieldAlert size={22} className="text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-100 tracking-tight">RLAD <span className="text-indigo-400">Enterprise</span></h1>
          <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">SOC Dashboard</p>
        </div>
      </div>
      
      <nav className="flex-1 px-3 py-6 space-y-1">
        {menus.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveMenu(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeMenu === item.id ? 'bg-indigo-600/10 text-indigo-400' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
            }`}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
