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
