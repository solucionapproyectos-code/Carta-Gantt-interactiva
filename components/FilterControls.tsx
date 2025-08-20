import React from 'react';
import { Filters, Stage, TaskStatus } from '../types';
import { FilterIcon } from './icons';

interface FilterControlsProps {
  stages: Stage[];
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
}

const FilterControls: React.FC<FilterControlsProps> = ({ stages, filters, setFilters }) => {

  const handleInputChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    
    if (name === 'startDate' || name === 'endDate') {
        setFilters(prev => ({
            ...prev,
            dateRange: { ...prev.dateRange, [name]: value ? new Date(value) : null }
        }));
    } else {
        setFilters(prev => ({ ...prev, [name]: value }));
    }
  };

  const toInputDate = (date: Date | null) => {
    if (!date) return '';
    return date.toISOString().split('T')[0];
  }

  return (
    <div className="bg-white p-4 my-6 rounded-xl shadow-md border border-slate-200">
      <div className="flex items-center space-x-3 mb-3">
        <FilterIcon />
        <h3 className="text-lg font-semibold text-slate-700">Filtros</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Filter by Status */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-slate-600">Estado</label>
          <select
            id="status"
            name="status"
            value={filters.status}
            onChange={handleInputChange}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="all">Todos</option>
            {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        {/* Filter by Stage */}
        <div>
          <label htmlFor="stage" className="block text-sm font-medium text-slate-600">Etapa</label>
          <select
            id="stage"
            name="stage"
            value={filters.stage}
            onChange={handleInputChange}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="all">Todas</option>
            {stages.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        {/* Filter by Date Range Start */}
        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-slate-600">Fecha de Inicio</label>
          <input
            type="date"
            id="startDate"
            name="startDate"
            value={toInputDate(filters.dateRange.start)}
            onChange={handleInputChange}
            className="mt-1 block w-full pl-3 pr-4 py-2 text-base border-slate-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          />
        </div>
        {/* Filter by Date Range End */}
        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-slate-600">Fecha de Término</label>
          <input
            type="date"
            id="endDate"
            name="endDate"
            value={toInputDate(filters.dateRange.end)}
            onChange={handleInputChange}
            className="mt-1 block w-full pl-3 pr-4 py-2 text-base border-slate-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          />
        </div>
      </div>
    </div>
  );
};

export default FilterControls;