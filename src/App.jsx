// ============================================================================
// 경로: C:\Users\user\Documents\workspace\sec\src\App.jsx
// 역할: 프로파일이 제거되고, 100대 글로벌 표준 룰셋 및 전체 로그 타임라인 탐색에 집중한 통합 UI
// ============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldAlert, Database, Search, Bell, ChevronRight, BarChart2, Shield, 
  Zap, AlertTriangle, FileText, ArrowUpDown, Layers, AlertOctagon, Activity, Crosshair
} from 'lucide-react';
import { analyzeLogs } from './api/engineApi';

// ============================================================================
// 1. Sidebar Component
// ============================================================================
function Sidebar({ activeMenu, setActiveMenu }) {
  const menus = [
    { id: 'dashboard', icon: BarChart2, label: '관제 대시보드' },
    { id: 'logs', icon: Database, label: '전체 로그 타임라인' },
    { id: 'rules', icon: Shield, label: 'MITRE ATT&CK 룰셋' },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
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

// ============================================================================
// 2. Dashboard Component
// ============================================================================
function Dashboard({ engineResult }) {
  const [alertSortOrder, setAlertSortOrder] = useState('desc');
  
  const getLevelColor = (level) => {
    switch(level) {
      case 'critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'high': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'medium': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'low': return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const sortedAlerts = useMemo(() => {
    const alertsCopy = [...(engineResult.alerts || [])];
    return alertsCopy.sort((a, b) => {
      const timeA = a.time || "";
      const timeB = b.time || "";
      return alertSortOrder === 'desc' ? timeB.localeCompare(timeA) : timeA.localeCompare(timeB);
    });
  }, [engineResult.alerts, alertSortOrder]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-slate-400 text-sm font-medium">Logs Processed</div>
            <Database size={16} className="text-slate-500" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {engineResult.metrics.totalLogs?.toLocaleString()}
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-slate-400 text-sm font-medium">Engine Throughput</div>
            <Zap size={16} className="text-slate-500" />
          </div>
          <div className="text-2xl font-bold text-slate-100 font-mono">
            {engineResult.metrics.processedEPS?.toLocaleString()}{' '}
            <span className="text-sm font-normal text-slate-500 font-sans">EPS</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-slate-400 text-sm font-medium">Active Standards</div>
            <Shield size={16} className="text-slate-500" />
          </div>
          <div className="text-xl font-bold text-indigo-400 truncate">
            {engineResult.metrics.activeRules || 100} Rules
          </div>
        </div>
        <div className="bg-red-500/5 border border-red-500/20 p-5 rounded-xl shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-red-400 text-sm font-medium">Critical Threats</div>
            <ShieldAlert size={16} className="text-red-500" />
          </div>
          <div className="text-3xl font-bold text-red-500">
            {engineResult.alerts.filter((a) => a.level === 'critical').length}
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
          <h2 className="font-semibold text-slate-200 flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" /> Live Threat Intel Alerts
          </h2>
          <button 
            onClick={() => setAlertSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 rounded-lg border border-slate-700 transition-all"
          >
            <ArrowUpDown size={13} />
            {alertSortOrder === 'desc' ? '최신 발생순' : '과거 발생순'}
          </button>
        </div>
        <div className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 bg-slate-950/50 uppercase border-b border-slate-800">
              <tr>
                <th className="px-6 py-3">Time</th>
                <th className="px-6 py-3">Severity</th>
                <th className="px-6 py-3">Source Engine</th>
                <th className="px-6 py-3">MITRE ID</th>
                <th className="px-6 py-3">Threat Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {sortedAlerts.map((alert, index) => (
                <tr key={index} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-400 whitespace-nowrap">
                    {alert.time}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border ${getLevelColor(alert.level)}`}>
                      {alert.level}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                    {alert.source}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-indigo-400 whitespace-nowrap">
                    {alert.mitre || "-"}
                  </td>
                  <td className="px-6 py-4 text-slate-200 font-medium">
                    {alert.msg}
                  </td>
                </tr>
              ))}
              {sortedAlerts.length === 0 && (
                <tr>
                  <td colSpan="5" className="text-center py-10 text-slate-500">
                    탐지된 위협 경보가 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. LogExplorer Component (모든 로그 원본 표시 및 시간순 정렬)
// ============================================================================
function LogExplorer({ logs = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [logSortOrder, setLogSortOrder] = useState('desc'); // 'desc': 최신순, 'asc': 과거순

  // 검색어가 있을 때만 필터링, 없으면 모든 로그 표시
  const filteredLogs = logs.filter(log => 
    log.raw.toLowerCase().includes(searchTerm.toLowerCase()) || 
    log.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 타임스탬프 기반 정밀 시간순 정렬
  const sortedLogs = useMemo(() => {
    const logsCopy = [...filteredLogs];
    return logsCopy.sort((a, b) => {
      // 숫자형 timestamp가 존재하면 우선 사용, 없으면 문자열 time 비교
      if (a.timestamp && b.timestamp) {
        return logSortOrder === 'desc' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp;
      }
      const timeA = a.time || "";
      const timeB = b.time || "";
      return logSortOrder === 'desc' ? timeB.localeCompare(timeA) : timeA.localeCompare(timeB);
    });
  }, [filteredLogs, logSortOrder]);

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500/20 p-2 rounded-lg">
            <FileText size={20} className="text-indigo-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-200">Universal Log Timeline</h2>
            <p className="text-xs text-slate-400">수집된 모든 이기종 원본 로그 타임라인 (누락 없음)</p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
          <button 
            onClick={() => setLogSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
            className="flex items-center justify-center gap-1.5 w-full sm:w-auto px-4 py-2 bg-slate-950 hover:bg-slate-800 text-xs font-semibold text-slate-300 rounded-lg border border-slate-800 transition-all whitespace-nowrap"
          >
            <ArrowUpDown size={13} />
            {logSortOrder === 'desc' ? '최신 시간순 ▼' : '과거 시간순 ▲'}
          </button>

          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search raw payload, source..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-sm text-slate-200 rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto h-[600px]">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 bg-slate-950/80 uppercase border-b border-slate-800 sticky top-0 backdrop-blur-md">
              <tr>
                <th className="px-6 py-4">Time</th>
                <th className="px-6 py-4">Normalized Source</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Raw Payload (Original Log)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {sortedLogs.length > 0 ? sortedLogs.map((log, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-400 whitespace-nowrap">{log.time}</td>
                  <td className="px-6 py-4 font-mono text-indigo-300 text-xs whitespace-nowrap">{log.source}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 bg-slate-800 border border-slate-700 rounded text-xs font-semibold text-slate-300">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-500 break-all">{log.raw}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="text-center py-16 text-slate-500 bg-slate-900/50">
                    {searchTerm ? '검색어와 일치하는 로그가 없습니다.' : '수집된 원본 로그가 없습니다.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. RulePipeline Component (100대 글로벌 룰셋 & MITRE 매트릭스)
// ============================================================================
function RulePipeline({ allRules = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTactic, setSelectedTactic] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');

  const tacticStats = useMemo(() => {
    const stats = {};
    allRules.forEach(rule => {
      stats[rule.tactic] = (stats[rule.tactic] || 0) + 1;
    });
    return stats;
  }, [allRules]);

  const filteredRules = useMemo(() => {
    return allRules.filter(rule => {
      const matchesSearch = 
        rule.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rule.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        rule.technique.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesTactic = selectedTactic === 'All' || rule.tactic === selectedTactic;
      const matchesLevel = selectedLevel === 'All' || rule.level === selectedLevel;

      return matchesSearch && matchesTactic && matchesLevel;
    });
  }, [allRules, searchTerm, selectedTactic, selectedLevel]);

  const getLevelBadge = (level) => {
    switch (level) {
      case 'critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'high': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'medium': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Shield size={24} className="text-indigo-400" /> SIEM Essential Rule Registry
          </h2>
          <p className="text-sm text-slate-400">
            글로벌 5대 보안 저장소를 완벽 매핑한 <strong className="text-indigo-300">Essential Baseline (100개 표준 탐지 규칙)</strong> 엔진 컴파일 상태입니다.
          </p>
        </div>
        <div className="flex gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800/80 shrink-0">
          <div className="text-center px-4 border-r border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">Total Loaded</span>
            <span className="text-2xl font-black text-indigo-400 font-mono">{allRules.length}</span>
          </div>
          <div className="text-center px-4">
            <span className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">Matching Query</span>
            <span className="text-2xl font-black text-emerald-400 font-mono">{filteredRules.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {['Credential Access', 'Persistence', 'Execution', 'Defense Evasion', 'Exfiltration'].map((tactic) => {
          const isSelected = selectedTactic === tactic;
          return (
            <button
              key={tactic}
              onClick={() => setSelectedTactic(isSelected ? 'All' : tactic)}
              className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden group ${
                isSelected 
                  ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300 shadow-md ring-1 ring-indigo-500/30' 
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700 text-slate-400 hover:bg-slate-800/50'
              }`}
            >
              <span className="text-[9px] font-bold uppercase text-slate-500 block">MITRE Tactic</span>
              <span className="font-bold text-sm text-slate-200 block truncate mt-0.5">{tactic}</span>
              <span className="text-xs font-mono font-semibold mt-3 inline-block text-indigo-400">
                {tacticStats[tactic] || 0} Rules Active
              </span>
              <div className="absolute right-2 bottom-2 opacity-5 group-hover:opacity-10 transition-opacity">
                <Layers size={40} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col md:flex-row gap-4 bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm justify-between">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder="Search by rule title, ID, or MITRE Technique..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 text-sm text-slate-200 rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        
        <div className="flex gap-3 items-center w-full md:w-auto">
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="w-full md:w-auto bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-300 rounded-lg px-3 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="All">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
          </select>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-md">
        <div className="overflow-y-auto h-[480px]">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 bg-slate-950/80 uppercase border-b border-slate-800 sticky top-0 backdrop-blur-md">
              <tr>
                <th className="px-6 py-4">Rule ID</th>
                <th className="px-6 py-4">Rule Info</th>
                <th className="px-6 py-4">MITRE ATT&CK Mapping</th>
                <th className="px-6 py-4">Severity</th>
                <th className="px-6 py-4">Normalized Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filteredRules.length > 0 ? (
                filteredRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-indigo-300 font-bold whitespace-nowrap">
                      {rule.id}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-200">{rule.title}</div>
                      <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                        Matched Library: {rule.source}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-xs text-slate-300 font-semibold">{rule.technique}</div>
                      <div className="text-[10px] text-slate-500 font-sans mt-0.5">{rule.tactic}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border ${getLevelBadge(rule.level)}`}>
                        {rule.level}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-400 whitespace-nowrap">
                      {rule.service}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center py-16 text-slate-500 bg-slate-900/50 font-semibold">
                    필터 조건에 매칭되는 규칙이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. Main App Component (엔트리 포인트)
// ============================================================================
export default function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [apiMode, setApiMode] = useState('connecting');
  const [engineResult, setEngineResult] = useState({ alerts: [], metrics: {}, logs: [], all_rules: [] });

  useEffect(() => {
    let isMounted = true;
    setApiMode('connecting');

    // engineApi.js 에서 policy 파라미터 없이 글로벌 표준 룰 스캔을 호출합니다.
    analyzeLogs().then(result => {
      if (isMounted) {
        setEngineResult({ 
          alerts: result.data.alerts || [], 
          metrics: result.data.metrics || {},
          logs: result.data.logs || [],
          all_rules: result.data.all_rules || []
        });
        setApiMode(result.mode);
      }
    });

    return () => { isMounted = false; };
  }, []);

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-300 font-sans flex w-full">
      <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>SOC Workspace</span><ChevronRight size={14} />
            <span className="text-slate-200 capitalize font-medium">
              {activeMenu === 'dashboard' ? '관제 대시보드' : 
               activeMenu === 'logs' ? '전체 로그 타임라인' : 'MITRE ATT&CK 룰셋'}
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1.5 border rounded-full text-xs font-medium transition-colors ${
              apiMode === 'api' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
              apiMode === 'local' ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' :
              'bg-slate-500/10 border-slate-500/30 text-slate-400'
            }`}>
              <span className="relative flex h-2 w-2">
                {apiMode !== 'connecting' && <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${apiMode === 'api' ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>}
                <span className={`relative inline-flex rounded-full h-2 w-2 ${apiMode === 'api' ? 'bg-emerald-500' : apiMode === 'local' ? 'bg-amber-500' : 'bg-slate-500'}`}></span>
              </span>
              {apiMode === 'api' ? 'Backend API Connected' : apiMode === 'local' ? 'Local Fallback Mode' : 'Connecting...'}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-950">
          <div className="max-w-7xl mx-auto space-y-6">
            {activeMenu === 'dashboard' && <Dashboard engineResult={engineResult} />}
            {activeMenu === 'logs' && <LogExplorer logs={engineResult.logs} />}
            {activeMenu === 'rules' && <RulePipeline allRules={engineResult.all_rules} />}
          </div>
        </div>
      </main>
    </div>
  );
}