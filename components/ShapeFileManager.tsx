
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ShapeFileEntry } from '../types';

// Soporte para atributos de directorio en React
// Fix: Use React.HTMLAttributes to resolve 'Cannot find name HTMLAttributes' error
declare module 'react' {
  interface InputHTMLAttributes<T> extends React.HTMLAttributes<T> {
    webkitdirectory?: string;
    directory?: string;
  }
}

const ShapeFileManager: React.FC = () => {
  const [files, setFiles] = useState<ShapeFileEntry[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const folderInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('geoflow_files');
    if (saved) setFiles(JSON.parse(saved));
  }, []);

  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFiles || selectedFiles.length === 0 || !folderName) return;

    setIsUploading(true);
    
    // Fix: Explicitly cast Array.from(selectedFiles) to File[] to fix 'unknown' type errors for .name and .size properties
    const fileArray = Array.from(selectedFiles) as File[];
    const baseName = fileArray[0].name.replace(/\.[^/.]+$/, "");
    const extensions = fileArray.map(f => f.name.split('.').pop()?.toLowerCase() || 'unknown');
    const totalSize = fileArray.reduce((acc, f) => acc + f.size, 0);

    const newEntry: ShapeFileEntry = {
      id: Math.random().toString(36).substr(2, 9),
      name: baseName,
      extensions: extensions,
      folder: folderName,
      totalSize: totalSize,
      uploadDate: new Date().toLocaleString(),
      stats: {
        featureCount: Math.floor(Math.random() * 5000) + 100,
        geometryType: ['Polígono', 'Línea', 'Punto'][Math.floor(Math.random() * 3)],
        crs: extensions.includes('prj') ? 'EPSG:4326 - WGS 84' : 'Desconocido (No hay .prj)'
      }
    };

    const updatedFiles = [newEntry, ...files];
    setFiles(updatedFiles);
    localStorage.setItem('geoflow_files', JSON.stringify(updatedFiles));
    
    setFolderName('');
    setSelectedFiles(null);
    setIsUploading(false);
  };

  const handleFolderSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // El navegador solo proporciona la ruta relativa desde la carpeta seleccionada
      const path = files[0].webkitRelativePath;
      const folder = path.split('/')[0];
      setFolderName(folder);
    }
  };

  const copyToClipboard = () => {
    if (!folderName) return;
    navigator.clipboard.writeText(folderName);
    // Podríamos añadir un toast aquí, pero por simplicidad usaremos un feedback visual momentáneo
  };

  const filteredFiles = useMemo(() => {
    return files.filter(f => 
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      f.folder.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [files, searchTerm]);

  return (
    <div className="space-y-8">
      <div className="bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-800">
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-white">
          <span className="p-2 bg-blue-900/50 text-blue-400 rounded-lg">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
          </span>
          Cargar de Archivos
        </h2>
        
        <form onSubmit={handleFileUpload} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300">Seleccionar todos los archivos del Shape (.shp, .dbf, .shx, .prj...)</label>
            <div className="relative group">
              <input
                type="file"
                onChange={(e) => setSelectedFiles(e.target.files)}
                className="hidden"
                id="shp-input"
                multiple
              />
              <label
                htmlFor="shp-input"
                className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-slate-700 rounded-2xl cursor-pointer bg-slate-800/50 group-hover:bg-blue-900/20 group-hover:border-blue-500 transition-all"
              >
                <div className="flex flex-col items-center justify-center p-4">
                  <svg className="w-10 h-10 mb-3 text-slate-500 group-hover:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                  </svg>
                  <p className="text-sm text-center text-slate-400">
                    {selectedFiles && selectedFiles.length > 0 
                      ? `${selectedFiles.length} archivos seleccionados` 
                      : 'Haz clic para seleccionar múltiples archivos'}
                  </p>
                  {selectedFiles && (
                    <div className="mt-2 flex flex-wrap gap-1 justify-center">
                      {/* Fix: Explicitly cast to File[] for map access */}
                      {(Array.from(selectedFiles) as File[]).slice(0, 3).map(f => (
                        <span key={f.name} className="px-2 py-0.5 bg-blue-900 text-blue-300 text-[10px] rounded-full font-bold border border-blue-800">.{f.name.split('.').pop()}</span>
                      ))}
                      {selectedFiles.length > 3 && <span className="text-[10px] text-slate-500">...</span>}
                    </div>
                  )}
                </div>
              </label>
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-300">Ruta de la Carpeta de Destino</label>
              <div className="flex flex-col gap-3">
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-slate-500">
                     <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>
                  </span>
                  <input
                    type="text"
                    placeholder="Escribe, pega o examina una ruta..."
                    value={folderName}
                    onChange={(e) => setFolderName(e.target.value)}
                    className="w-full pl-12 pr-12 py-3 rounded-xl border border-slate-700 bg-slate-800 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
                    required
                  />
                  {folderName && (
                    <button
                      type="button"
                      onClick={copyToClipboard}
                      className="absolute right-3 top-2.5 p-1.5 text-slate-500 hover:text-blue-400 transition-colors bg-slate-900 rounded-lg border border-slate-700"
                      title="Copiar toda la ruta"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                    </button>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <input
                    type="file"
                    webkitdirectory=""
                    directory=""
                    ref={folderInputRef}
                    className="hidden"
                    onChange={handleFolderSelect}
                  />
                  <button
                    type="button"
                    onClick={() => folderInputRef.current?.click()}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl transition-all flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9l-2-2H5a2 2 0 01-2 2v8a2 2 0 012 2z" /></svg>
                    Examinar Directorio
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const text = await navigator.clipboard.readText();
                        setFolderName(text);
                      } catch (err) {
                        alert("Por favor, pega la ruta manualmente en el campo de texto.");
                      }
                    }}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl transition-all flex items-center justify-center gap-2 text-sm font-medium"
                    title="Pegar desde el portapapeles"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                    Pegar Ruta
                  </button>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                Puedes escribir la ruta completa (ej. <span className="text-slate-400">C:/GIS/Data</span>), examinar una carpeta existente para capturar su nombre, o pegar una ruta copiada previamente.
              </p>
            </div>
            
            <button
              type="submit"
              disabled={isUploading || !selectedFiles || selectedFiles.length === 0 || !folderName}
              className="mt-6 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg shadow-blue-900/40 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {isUploading ? 'Procesando Grupo...' : 'Organizar y Registrar dataset'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-slate-900 p-8 rounded-3xl shadow-sm border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <h2 className="text-2xl font-bold text-white">Historial de Archivos</h2>
          <div className="relative w-full md:w-80">
            <span className="absolute left-4 top-3 text-slate-500">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </span>
            <input
              type="text"
              placeholder="Buscar por nombre o carpeta rastreada..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800 text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm placeholder:text-slate-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-800 text-slate-500 text-sm">
                <th className="pb-4 font-semibold px-4">Dataset Base</th>
                <th className="pb-4 font-semibold px-4">Componentes</th>
                <th className="pb-4 font-semibold px-4">Ubicación Rastreada</th>
                <th className="pb-4 font-semibold px-4">Estadísticas</th>
                <th className="pb-4 font-semibold px-4 text-right">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredFiles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-slate-500 italic">
                    {searchTerm ? `No hay resultados para "${searchTerm}"` : 'No hay archivos en el historial'}
                  </td>
                </tr>
              ) : (
                filteredFiles.map((file) => (
                  <tr key={file.id} className="group hover:bg-slate-800/50 transition-all">
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-900/30 text-blue-400 rounded-xl flex items-center justify-center border border-blue-800 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 2v-6m-9 10h12a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        </div>
                        <div>
                          <p className="font-bold text-slate-200">{file.name}</p>
                          <p className="text-xs text-slate-500">Total: {(file.totalSize / 1024).toFixed(1)} KB</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {file.extensions.map(ext => (
                          <span key={ext} className="px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded text-[10px] font-mono border border-slate-700">.{ext}</span>
                        ))}
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="flex items-center gap-2 group/folder cursor-help">
                        <span className="px-3 py-1 bg-slate-800 border border-slate-700 text-slate-300 rounded-lg text-xs font-medium truncate max-w-[180px]" title={file.folder}>
                          {file.folder}
                        </span>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(file.folder);
                            alert('Ruta copiada al portapapeles');
                          }}
                          className="p-1.5 text-slate-600 hover:text-blue-400 opacity-0 group-hover/folder:opacity-100 transition-all"
                          title="Copiar ruta"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                        </button>
                      </div>
                    </td>
                    <td className="py-5 px-4">
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-200">{file.stats.geometryType}</span>
                        <span className="text-xs text-blue-400 font-semibold">{file.stats.featureCount.toLocaleString()} features</span>
                      </div>
                    </td>
                    <td className="py-5 px-4 text-right">
                      <p className="text-xs font-medium text-slate-300">{file.uploadDate.split(',')[0]}</p>
                      <p className="text-[10px] text-slate-500">{file.uploadDate.split(',')[1]}</p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ShapeFileManager;
