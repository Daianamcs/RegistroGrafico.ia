
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ShapeFileManager from './components/ShapeFileManager';
import AIStudio from './components/AIStudio';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'files' | 'ai-studio'>('files');

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-200">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 ml-64 p-10">
        <header className="mb-12 flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight">
              {activeTab === 'files' ? 'CARGA GRAFICA' : 'Estudio de Imagen IA'}
            </h1>
            <p className="text-slate-400 mt-2 font-medium">
              {activeTab === 'files' 
                ? 'Organiza, analiza y mantén el historial de tus datos geoespaciales.' 
                : 'Mejora y edita contenido visual usando modelos Gemini 2.5 de última generación.'}
            </p>
          </div>
          
          <div className="flex gap-4">
            <div className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-sm font-semibold text-slate-300">API Gemini Conectada</span>
            </div>
          </div>
        </header>

        {activeTab === 'files' ? <ShapeFileManager /> : <AIStudio />}
      </main>

      <footer className="fixed bottom-0 right-0 p-6 text-xs text-slate-500 font-medium">
        &copy; 2026 GeoApp SMART SPACES
      </footer>
    </div>
  );
};

export default App;
