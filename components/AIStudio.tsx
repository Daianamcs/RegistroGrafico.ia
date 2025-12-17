
import React, { useState, useRef } from 'react';
import { editImageWithAI } from '../services/geminiService';
import { ImageEditState } from '../types';

const AIStudio: React.FC = () => {
  const [state, setState] = useState<ImageEditState>({
    originalImage: null,
    editedImage: null,
    isProcessing: false,
    error: null,
  });
  const [prompt, setPrompt] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setState({
          ...state,
          originalImage: event.target?.result as string,
          editedImage: null,
          error: null
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEdit = async () => {
    if (!state.originalImage || !prompt) return;

    setState(prev => ({ ...prev, isProcessing: true, error: null }));
    try {
      const result = await editImageWithAI(state.originalImage, prompt);
      setState(prev => ({ ...prev, editedImage: result, isProcessing: false }));
    } catch (err) {
      setState(prev => ({ 
        ...prev, 
        isProcessing: false, 
        error: "Hubo un error al procesar la imagen. Verifica tu API Key o el formato de la imagen." 
      }));
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-800">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2 text-white">
          <span className="p-2 bg-purple-900/50 text-purple-400 rounded-lg">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
          </span>
          AI Visual Lab
        </h2>
        <p className="text-slate-500 mb-8">Usa IA de Gemini para editar tus capas de mapas, fotos satelitales o assets visuales con prompts naturales.</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="space-y-6">
            <div className="relative group aspect-video bg-slate-800 border-2 border-dashed border-slate-700 rounded-3xl overflow-hidden flex items-center justify-center">
              {state.originalImage ? (
                <img src={state.originalImage} className="w-full h-full object-cover" alt="Original" />
              ) : (
                <div className="text-center p-6">
                  <svg className="w-12 h-12 text-slate-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <button onClick={() => fileInputRef.current?.click()} className="text-blue-400 font-semibold hover:underline">Selecciona una imagen</button>
                </div>
              )}
              <input type="file" ref={fileInputRef} onChange={handleImageSelect} className="hidden" accept="image/*" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300">Instrucción para la IA</label>
              <textarea
                placeholder="Ej: 'Añade un filtro retro', 'Haz que parezca una foto satelital térmica', 'Resalta las zonas verdes'..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full h-32 px-4 py-3 rounded-2xl border border-slate-700 bg-slate-800 text-white focus:ring-2 focus:ring-purple-500 outline-none resize-none transition-all placeholder:text-slate-600"
              />
            </div>

            <button
              onClick={handleEdit}
              disabled={state.isProcessing || !state.originalImage || !prompt}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-purple-900/40 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {state.isProcessing ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Generando con Gemini 2.5...
                </>
              ) : 'Generar Edición'}
            </button>
            
            {state.error && <p className="text-red-400 text-sm mt-2 font-medium">{state.error}</p>}
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Resultado</h3>
            <div className="aspect-video bg-black rounded-3xl overflow-hidden relative flex items-center justify-center border border-slate-800">
              {state.editedImage ? (
                <img src={state.editedImage} className="w-full h-full object-contain" alt="Resultado AI" />
              ) : (
                <div className="text-center text-slate-700">
                  {state.isProcessing ? 'Procesando píxeles...' : 'El resultado aparecerá aquí'}
                </div>
              )}
            </div>
            {state.editedImage && (
              <a 
                href={state.editedImage} 
                download="geoflow-edit.png" 
                className="inline-flex items-center gap-2 text-blue-400 font-semibold hover:text-blue-300 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0L8 8m4 4V4" /></svg>
                Descargar Resultado
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIStudio;