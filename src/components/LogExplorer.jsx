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