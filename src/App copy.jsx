// ============================================================================
// 경로: C:\Users\user\Documents\workspace\sec\src\App.jsx
// 역할: UI가 깨지지 않고 컴포넌트 누락으로 인한 백화 현상을 방지하는 완전 통합형 SIEM 메인 컴포넌트
// ============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldAlert, Settings, FileText, Activity, AlertTriangle, 
  Database, Terminal, Search, Download, Filter, 
  Bell, User, ChevronRight, BarChart2, Shield, Clock, Zap,
  SlidersHorizontal, Info, CheckCircle, Sliders, Crosshair, AlertOctagon, ArrowRight
} from 'lucide-react';

const defaultProfile = {
  version: "2.0.1-enterprise",
  domain: "RabbitMall",
  description: "전자상거래 특화 프로파일 (Production)",
  critical_assets: ["1001", "1002", "1003"],
  watch_accounts: ["admin", "opslead", "root"],
  thresholds: {
    price_drop_ratio: 0.5,
    order_burst_count: 50,
    off_hours: { start: 22, end: 6 }
  }
};

// [로컬 폴백용 하드코딩 로그] 백엔드 서버가 닫혀있을 때 화면 시연을 유지하기 위해 사용
const fallbackRawLogs = [
  { timestamp: 1723679539000, time: "08:52:19", source: "admin_access", level: "info", user: "admin", ip: "10.10.9.21", action: "ADMIN_LOGIN_SUCCESS", detail: "normal office login", raw: "2026-08-15T08:52:19+09:00 level=INFO event=ADMIN_LOGIN_SUCCESS user=admin..." },
  { timestamp: 1723681858000, time: "09:30:58", source: "nginx_access", level: "info", user: "-", ip: "10.30.8.41", action: "GET", detail: "/order/84100/complete", raw: '10.30.8.41 - - [15/Aug/2026:09:30:58 +0900] "GET /order/84100/complete HTTP/1.1" 200...' },
  { timestamp: 1723682191000, time: "09:36:31", source: "auth", level: "info", user: "opslead", ip: "10.10.9.35", action: "ADMIN_LOGIN_SUCCESS", detail: "incident investigation login", raw: "Aug 15 09:36:31 rm-web-01 rabbit-auth[4012]: ADMIN_LOGIN_SUCCESS user=opslead src_ip=10.10.9.35..." },
  { timestamp: 1723682322000, time: "09:38:42", source: "product_audit", level: "critical", user: "opslead", ip: "10.10.9.35", action: "PRODUCT_UPDATE", detail: "product_id=1001", oldPrice: 1300000, newPrice: 130000, raw: '2026-08-15T09:38:42+09:00 level=CRITICAL action=PRODUCT_UPDATE product_id=1001... old="1300000" new="130000"' },
  { timestamp: 1723682362000, time: "09:39:22", source: "snort_alert", level: "high", user: "system", ip: "-", action: "SNORT_ALERT", detail: "RabbitMall Abnormal Order Volume", count: 95, raw: "[**] [1:3003001:1] RabbitMall Abnormal Order Volume For Discounted Product [**]... OrderBurstWindow: count=95" },
];

// ============================================================================
// 1. Sidebar Component
// ============================================================================
function Sidebar({ activeMenu, setActiveMenu }) {
  const menus = [
    { id: 'dashboard', icon: BarChart2, label: '관제 대시보드' },
    { id: 'logs', icon: Database, label: '로그 익스플로러' },
    { id: 'profile', icon: Settings, label: '프로파일 정책' },
    { id: 'rules', icon: Shield, label: '엔진 파이프라인' },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen shrink-0">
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
function Dashboard({ engineResult, currentProfile }) {
  const getLevelColor = (level) => {
    switch(level) {
      case 'critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'high': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'low': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-slate-400 text-sm font-medium">Logs Processed</div>
            <Database size={16} className="text-slate-500" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {engineResult.metrics.totalLogs.toLocaleString()}
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-slate-400 text-sm font-medium">Engine Throughput</div>
            <Zap size={16} className="text-slate-500" />
          </div>
          <div className="text-2xl font-bold text-slate-100 font-mono">
            {engineResult.metrics.processedEPS.toLocaleString()}{' '}
            <span className="text-sm font-normal text-slate-500 font-sans">EPS</span>
          </div>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <div className="text-slate-400 text-sm font-medium">Active Policy</div>
            <Settings size={16} className="text-slate-500" />
          </div>
          <div className="text-xl font-bold text-indigo-400 truncate">
            {currentProfile.domain}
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
            <AlertTriangle size={18} className="text-amber-500" /> API Stream Alerts
          </h2>
        </div>
        <div className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 bg-slate-950/50 uppercase border-b border-slate-800">
              <tr>
                <th className="px-6 py-3">Time</th>
                <th className="px-6 py-3">Severity</th>
                <th className="px-6 py-3">Rule ID</th>
                <th className="px-6 py-3">Message</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {engineResult.alerts.map((alert, index) => (
                <tr key={index} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-400 whitespace-nowrap">
                    {alert.time}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase border ${getLevelColor(
                        alert.level
                      )}`}
                    >
                      {alert.level}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-300">
                    {alert.rule}
                  </td>
                  <td className="px-6 py-4 text-slate-200 font-medium">
                    {alert.msg}
                  </td>
                </tr>
              ))}
              {engineResult.alerts.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-10 text-slate-500">
                    No active alerts.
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
// 3. ProfileManager Component
// ============================================================================
function ProfileManager({ currentProfile, profileText, setProfileText, handleApplyProfile, isProcessing }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-5 text-sm text-indigo-200 shadow-sm">
          <h3 className="font-bold text-indigo-400 mb-2 flex items-center gap-2">
            <Settings size={16} /> API Payload Sync
          </h3>
          <p>
            우측에서 프로파일을 수정하고 배포하면, 프론트엔드는 이 데이터를 JSON Payload로 묶어 백엔드(FastAPI) 서버로 POST 요청을 보냅니다.
          </p>
        </div>
      </div>
      <div className="lg:col-span-2">
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm flex flex-col h-[500px]">
          <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
            <h2 className="font-semibold text-slate-200 flex items-center gap-2">
              <FileText size={18} /> {currentProfile.domain} Profile
            </h2>
            <button 
              onClick={handleApplyProfile} 
              disabled={isProcessing} 
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-all shadow-lg shadow-indigo-600/20"
            >
              {isProcessing ? 'Syncing...' : 'Deploy Policy API'}
            </button>
          </div>
          <div className="flex-1 bg-[#0d1117] relative">
            <textarea
              value={profileText} 
              onChange={(e) => setProfileText(e.target.value)}
              className="w-full h-full bg-transparent text-emerald-400 font-mono text-sm p-4 outline-none resize-none leading-6" 
              spellCheck="false"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4. LogExplorer Component
// ============================================================================
function LogExplorer({ logs = [] }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLogs = logs.filter(log => 
    log.raw.toLowerCase().includes(searchTerm.toLowerCase()) || 
    log.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500/20 p-2 rounded-lg">
            <FileText size={20} className="text-indigo-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-200">Log Explorer</h2>
            <p className="text-xs text-slate-400">로컬 log 폴더에서 실시간 수집 및 파싱된 원본 로그</p>
          </div>
        </div>
        
        <div className="relative w-full md:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search raw logs, source, action..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 text-sm text-slate-200 rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 bg-slate-950/50 uppercase border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Time</th>
                <th className="px-6 py-4">Source</th>
                <th className="px-6 py-4">Action</th>
                <th className="px-6 py-4">Raw Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredLogs.length > 0 ? filteredLogs.map((log, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-400 whitespace-nowrap">{log.time}</td>
                  <td className="px-6 py-4 font-mono text-indigo-300 text-xs">{log.source}</td>
                  <td className="px-6 py-4"><span className="px-2 py-1 bg-slate-800 rounded text-xs font-semibold text-slate-300">{log.action}</span></td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-500 truncate max-w-md">{log.raw}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="4" className="text-center py-10 text-slate-500">
                    {searchTerm ? '검색 결과가 없습니다.' : '수집된 로그가 없습니다. (log 폴더 확인)'}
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
// 5. RulePipeline Component
// ============================================================================
function RulePipeline() {
  const rules = [
    { id: 'GEN-001', name: 'Watch Account Access', desc: '프로파일에 등록된 주요 관찰 대상 계정(admin, opslead 등)의 로그인 행위 발생 시 즉시 로깅합니다.', icon: Crosshair, color: 'text-blue-400' },
    { id: 'GEN-004a', name: 'Critical Asset Price Drop', desc: '핵심 자산(상품)의 가격이 프로파일에 설정된 임계치(예: 50% 이상)를 초과하여 비정상적으로 하락할 경우 탐지합니다.', icon: AlertOctagon, color: 'text-red-500' },
    { id: 'RM-008', name: 'Abnormal Order Burst', desc: 'Snort/IDS 등에서 특정 시간 내 대량 주문(Order Burst) 경보가 임계치 건수 이상 수집될 경우 위협으로 분류합니다.', icon: Activity, color: 'text-orange-500' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm">
        <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2 mb-2"><Shield size={20} className="text-indigo-400"/> SIEM Detection Pipeline</h2>
        <p className="text-sm text-slate-400">현재 백엔드 분석 엔진에 활성화되어 있는 단일 룰셋 및 연관 분석 시나리오입니다.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {rules.map((rule) => (
          <div key={rule.id} className="bg-slate-900 border border-slate-800 p-5 rounded-xl hover:border-slate-600 transition-colors">
            <div className="flex justify-between items-start mb-3">
              <span className="px-2 py-1 bg-slate-800 rounded text-xs font-mono text-slate-300">{rule.id}</span>
              <rule.icon size={18} className={rule.color} />
            </div>
            <h3 className="font-semibold text-slate-200 mb-2">{rule.name}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{rule.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-r from-red-900/20 to-slate-900 border border-red-500/20 p-6 rounded-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
          <div className="flex-1">
            <span className="px-2 py-1 bg-red-500/20 border border-red-500/30 rounded text-xs font-mono text-red-400 mb-3 inline-block">CORR-01 (연관 분석)</span>
            <h3 className="text-lg font-bold text-slate-200 mb-2">Complex Attack Correlation</h3>
            <p className="text-sm text-slate-400 mb-4">단일 룰로는 판단하기 힘든 복합 침해(Incident)를 판별합니다. 자산 가격이 변조된 직후, 조직적인 대량 주문이 발생하면 가장 높은 Critical 등급의 경보를 발생시킵니다.</p>
          </div>
          <div className="flex items-center gap-3 text-slate-500 font-mono text-xs p-4 bg-slate-950/50 rounded-lg border border-slate-800/50">
            <div className="text-center"><div className="w-20 py-2 bg-slate-800 rounded mb-1 text-slate-300">GEN-004a</div><span className="text-[10px]">Price Drop</span></div>
            <ArrowRight size={16} />
            <div className="text-center"><div className="w-20 py-2 bg-slate-800 rounded mb-1 text-slate-300">RM-008</div><span className="text-[10px]">Order Burst</span></div>
            <ArrowRight size={16} className="text-red-500" />
            <div className="text-center"><div className="w-20 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded mb-1">INCIDENT</div><span className="text-[10px]">Critical</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. Main App Component
// ============================================================================
export default function App() {
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [currentProfile, setCurrentProfile] = useState(defaultProfile);
  const [profileText, setProfileText] = useState(JSON.stringify(defaultProfile, null, 2));
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // 엔터프라이즈 API 연동 상태 관리
  const [apiMode, setApiMode] = useState('connecting'); // 'api', 'local', 'connecting'
  const [engineResult, setEngineResult] = useState({ alerts: [], metrics: { totalLogs: 0, processedEPS: 0 } });
  const [logs, setLogs] = useState([]);

  // --- [핵심 아키텍처 변화: 엔진 분리 및 API 통신] ---
  useEffect(() => {
    let isMounted = true;
    setApiMode('connecting');
    setIsProcessing(true);

    const fetchBackendEngine = async () => {
      try {
        // 실제 운영 환경의 백엔드(FastAPI) 서버로 프로파일 데이터를 전송하고 분석 결과를 받아옵니다.
        const res = await fetch('http://localhost:8000/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(currentProfile)
        });
        
        if (!res.ok) throw new Error('API Server Down');
        const data = await res.json();
        
        if (isMounted) {
          setEngineResult({ alerts: data.alerts, metrics: data.metrics });
          setLogs(data.logs);
          setApiMode('api');
          setIsProcessing(false);
        }
      } catch (err) {
        // [장애 조치(Failover)] 백엔드 서버가 로컬에 띄워져 있지 않을 경우 프론트엔드가 엔진 역할을 넘겨받습니다.
        if (isMounted) {
          console.warn("Backend API not reachable. Switching to Local Simulator Engine.");
          runLocalFallbackEngine();
          setApiMode('local');
          setIsProcessing(false);
        }
      }
    };

    fetchBackendEngine();
    return () => { isMounted = false; };
  }, [currentProfile]);

  // (API 서버 장애 시 구동되는 프론트엔드 모의 엔진)
  const runLocalFallbackEngine = () => {
    let alerts = [];
    let state = { lastPriceDropTime: null };
    
    fallbackRawLogs.forEach(log => {
      if (log.action === "PRODUCT_UPDATE") {
        const dropRatio = (log.oldPrice - log.newPrice) / log.oldPrice;
        if (dropRatio >= currentProfile.thresholds.price_drop_ratio) {
          alerts.push({ id: `ALT-${log.timestamp}-02`, level: 'critical', rule: 'GEN-004a', time: log.time, msg: `자산 임계치 초과 가격 하락! (하락률: ${(dropRatio*100).toFixed(0)}%)`, ip: log.ip, source: log.source });
          state.lastPriceDropTime = log.time;
        }
      }
      if (log.action === "SNORT_ALERT" && log.count >= currentProfile.thresholds.order_burst_count) {
        alerts.push({ id: `ALT-${log.timestamp}-03`, level: 'high', rule: 'RM-008', time: log.time, msg: `주문 폭증 알럿 (건수: ${log.count})`, ip: log.ip, source: log.source });
        if (state.lastPriceDropTime) {
          alerts.push({ id: `INC-${log.timestamp}-CRIT`, level: 'critical', rule: 'CORR-01', time: log.time, msg: `[복합 침해] 자산 변조 후 대량 주문 (로컬 모드)`, ip: 'Multiple', source: 'Local Engine' });
        }
      }
    });
    setLogs(fallbackRawLogs);
    setEngineResult({
      alerts: alerts.reverse(),
      metrics: { totalLogs: 14208, processedEPS: 1240, mttd: "45s" } // 로컬 모드일 때의 축소된 매트릭스
    });
  };

  const handleApplyProfile = () => {
    try {
      const parsed = JSON.parse(profileText);
      setCurrentProfile(parsed);
    } catch (e) {
      alert('프로파일 형식이 올바른 JSON이 아닙니다.');
    }
  };

  const getLevelColor = (level) => {
    switch(level) {
      case 'critical': return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'high': return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'low': return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-300 font-sans flex w-full">
      <Sidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span>SOC Workspace</span><ChevronRight size={14} />
            <span className="text-slate-200 capitalize font-medium">{activeMenu}</span>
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
              {apiMode === 'api' ? 'Backend API Connected' : apiMode === 'local' ? 'Local Fallback Mode' : 'Connecting to Engine...'}
            </div>
            
            <button className="text-slate-400 hover:text-slate-200 relative">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 rounded-full text-[10px] font-bold text-white flex items-center justify-center border-2 border-slate-900">
                {engineResult.alerts.filter(a => a.level === 'critical').length}
              </span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-950">
          <div className="max-w-7xl mx-auto space-y-6">
            {activeMenu === 'dashboard' && <Dashboard engineResult={engineResult} currentProfile={currentProfile} />}
            {activeMenu === 'profile' && (
              <ProfileManager 
                currentProfile={currentProfile} 
                profileText={profileText} 
                setProfileText={setProfileText} 
                handleApplyProfile={handleApplyProfile} 
                isProcessing={isProcessing} 
              />
            )}
            {activeMenu === 'logs' && <LogExplorer logs={logs} />}
            {activeMenu === 'rules' && <RulePipeline />}
          </div>
        </div>
      </main>
    </div>
  );
}