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
