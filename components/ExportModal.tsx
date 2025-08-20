import React, { useState } from 'react';
import { CloseIcon } from './icons';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (fileName: string, pageSize: string) => void;
  isExporting: boolean;
}

const pageSizes = ['A0', 'A1', 'A2', 'A3', 'A4', 'Letter', 'Legal'];

const ExportModal: React.FC<ExportModalProps> = ({ isOpen, onClose, onExport, isExporting }) => {
  const [fileName, setFileName] = useState('carta-gantt');
  const [pageSize, setPageSize] = useState('A2');

  if (!isOpen) return null;

  const handleExportClick = () => {
    if (fileName.trim()) {
        onExport(fileName, pageSize);
    } else {
        alert("Por favor, ingrese un nombre de archivo.");
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl p-8 m-4 w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Exportar como PDF</h2>
          <button onClick={onClose} className="p-1 rounded-full text-gray-500 hover:bg-gray-200 transition-colors">
            <CloseIcon />
          </button>
        </div>
        
        <div className="space-y-6">
          <div>
            <label htmlFor="fileName" className="block text-sm font-medium text-gray-700 mb-1">Nombre del Archivo</label>
            <input
              type="text"
              id="fileName"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="Ej: mi-proyecto"
            />
          </div>
          
          <div>
            <label htmlFor="pageSize" className="block text-sm font-medium text-gray-700 mb-1">Tamaño de Página (Horizontal)</label>
            <select
              id="pageSize"
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
            >
              {pageSizes.map(size => (
                <option key={size} value={size}>{`${size}`}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end space-x-4 mt-8">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 transition-colors" disabled={isExporting}>
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleExportClick}
            className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center min-w-[120px]"
            disabled={isExporting}
          >
            {isExporting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Exportando...
              </>
            ) : (
              'Exportar'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
