import React from 'react';
import { PlusIcon, DownloadIcon } from './icons';

interface HeaderProps {
  onAddTask: () => void;
  onExport: (format: 'png' | 'pdf') => void;
}

const Header: React.FC<HeaderProps> = ({ onAddTask, onExport }) => {
  return (
    <header className="bg-white shadow-sm p-4 flex justify-between items-center sticky top-0 z-20 border-b border-slate-200">
      <h1 className="text-2xl font-bold text-slate-800">Generador de Carta Gantt Interactiva</h1>
      <div className="flex items-center space-x-3">
        <button
          onClick={onAddTask}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 transition duration-200 flex items-center space-x-2 shadow-sm"
        >
          <PlusIcon />
          <span>Agregar Tarea</span>
        </button>
        <div className="relative group">
            <button className="bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-opacity-50 transition duration-200 flex items-center space-x-2 shadow-sm">
                <DownloadIcon />
                <span>Exportar</span>
            </button>
            <div className="absolute right-0 top-full pt-2 w-48 bg-white rounded-md shadow-lg z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 invisible group-hover:visible border border-slate-100">
                <a onClick={() => onExport('png')} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 cursor-pointer">Como Imagen (PNG)</a>
                <a onClick={() => onExport('pdf')} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 cursor-pointer">Como Documento (PDF)</a>
            </div>
        </div>
      </div>
    </header>
  );
};

export default Header;