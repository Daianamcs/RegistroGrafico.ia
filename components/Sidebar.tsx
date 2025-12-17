
import React from 'react';

interface SidebarProps {
  activeTab: 'files' | 'ai-studio';
  setActiveTab: (tab: 'files' | 'ai-studio') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="w-64 bg-slate-900 h-screen fixed left-0 top-0 text-white p-6 flex flex-col border-r border-slate-800">
      <div className="flex items-center gap-3 mb-10">
        <div className="p-2 bg-blue-600 rounded-lg">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
          </svg>
        </div>
        <h1 className="text-xl font-bold tracking-tight">GeoApp</h1>
      </div>

      <nav className="space-y-2 flex-grow">
        <button
          onClick={() => setActiveTab('files')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'files' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-slate-800 text-slate-400'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9l-2-2H5a2 2 0 01-2 2v8a2 2 0 012 2z" />
          </svg>
          Gestión de Archivos
        </button>
        <button
          onClick={() => setActiveTab('ai-studio')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
            activeTab === 'ai-studio' ? 'bg-blue-600 shadow-lg shadow-blue-900/20' : 'hover:bg-slate-800 text-slate-400'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          AI Studio (Edición)
        </button>
      </nav>

      <div className="pt-6 border-t border-slate-800 mt-auto">
        <div className="flex items-center gap-3 p-2">
          <img src="https://picsum.photos/40/40" className="w-10 h-10 rounded-full" alt="Profile" />
          <div>
            <p className="text-sm font-medium text-white">Especialista Técnico GIS</p>
            <p className="text-xs text-slate-500">Conrad Mariano</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;