import React, { useState, useEffect } from 'react';
import { Stage, Task, TaskStatus } from '../types';

interface TaskFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (task: Partial<Task> & { name: string; stageId: string }, newStageName?: string) => void;
  stages: Stage[];
  taskToEdit?: Task | null;
  stageIdToEdit?: string;
}

const TaskFormModal: React.FC<TaskFormModalProps> = ({ isOpen, onClose, onSubmit, stages, taskToEdit, stageIdToEdit }) => {
  const [stageId, setStageId] = useState<string>('new');
  const [newStageName, setNewStageName] = useState('');
  const [taskName, setTaskName] = useState('');
  const [responsible, setResponsible] = useState('Persona x');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [duration, setDuration] = useState<number | string>('');
  const [status, setStatus] = useState<TaskStatus>(TaskStatus.PENDING);
  const [observations, setObservations] = useState('');
  const [progressMode, setProgressMode] = useState<'automatic' | 'manual'>('automatic');
  const [progress, setProgress] = useState<number | string>(0);

  useEffect(() => {
    if (taskToEdit && stageIdToEdit) {
      setStageId(stageIdToEdit);
      setTaskName(taskToEdit.name);
      setResponsible(taskToEdit.responsible);
      setStartDate(taskToEdit.startDate ? taskToEdit.startDate.toISOString().split('T')[0] : '');
      setEndDate(taskToEdit.endDate ? taskToEdit.endDate.toISOString().split('T')[0] : '');
      setDuration(taskToEdit.duration ?? '');
      setStatus(taskToEdit.status);
      setObservations(taskToEdit.observations ?? '');
      setProgressMode(taskToEdit.progressMode);
      setProgress(taskToEdit.progress);
    } else {
      // Reset form
      setStageId(stages.length > 0 ? stages[0].id : 'new');
      setNewStageName('');
      setTaskName('');
      setResponsible('Persona x');
      setStartDate('');
      setEndDate('');
      setDuration('');
      setStatus(TaskStatus.PENDING);
      setObservations('');
      setProgressMode('automatic');
      setProgress(0);
    }
  }, [taskToEdit, stageIdToEdit, isOpen, stages]);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name === 'startDate') {
      setStartDate(value);
      if (duration && value) {
        const start = new Date(value);
        start.setDate(start.getDate() + parseInt(duration as string, 10));
        setEndDate(start.toISOString().split('T')[0]);
      }
    } else if (name === 'endDate') {
      setEndDate(value);
    } else if (name === 'duration') {
      setDuration(value);
      if (startDate && value) {
        const start = new Date(startDate);
        start.setDate(start.getDate() + parseInt(value, 10));
        setEndDate(start.toISOString().split('T')[0]);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName || (stageId === 'new' && !newStageName)) {
      alert('Por favor complete los campos requeridos.');
      return;
    }

    const taskData = {
      id: taskToEdit?.id,
      name: taskName,
      stageId: stageId,
      responsible: responsible,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      duration: duration ? parseInt(duration as string, 10) : null,
      status,
      observations,
      progress: progressMode === 'manual' ? (typeof progress === 'string' ? parseInt(progress, 10) : progress) : 0,
      progressMode,
    };
    
    onSubmit(taskData, stageId === 'new' ? newStageName : undefined);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-40 flex justify-center items-center" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl p-8 m-4 w-full max-w-2xl" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-6 text-gray-800">{taskToEdit ? 'Editar Tarea' : 'Agregar Nueva Tarea'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Stage Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Etapa</label>
              <select value={stageId} onChange={e => setStageId(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md">
                {stages.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                <option value="new">-- Crear Nueva Etapa --</option>
              </select>
            </div>
            {stageId === 'new' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Nueva Etapa</label>
                <input type="text" value={newStageName} onChange={e => setNewStageName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" placeholder="Nombre de la nueva etapa" />
              </div>
            )}
            
            {/* Task Name */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de la Actividad (Subítem)</label>
              <input type="text" value={taskName} onChange={e => setTaskName(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" placeholder="Descripción de la actividad" required />
            </div>

             {/* Responsible */}
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Responsable</label>
                <input type="text" value={responsible} onChange={e => setResponsible(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" placeholder="Nombre del responsable" />
            </div>

            {/* Dates and Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Inicio</label>
              <input type="date" name="startDate" value={startDate} onChange={handleDateChange} className="w-full p-2 border border-gray-300 rounded-md" />
            </div>
             <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duración (días)</label>
              <input type="number" name="duration" value={duration} onChange={handleDateChange} className="w-full p-2 border border-gray-300 rounded-md" placeholder="Ej: 30" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de Término</label>
              <input type="date" name="endDate" value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-gray-100" readOnly={!!(startDate && duration)} />
            </div>

            {/* Progress Mode */}
            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Cálculo de Progreso</label>
                <div className="flex items-center space-x-4">
                    <label className="flex items-center cursor-pointer">
                    <input type="radio" value="automatic" checked={progressMode === 'automatic'} onChange={() => setProgressMode('automatic')} className="form-radio" />
                    <span className="ml-2">Automático</span>
                    </label>
                    <label className="flex items-center cursor-pointer">
                    <input type="radio" value="manual" checked={progressMode === 'manual'} onChange={() => setProgressMode('manual')} className="form-radio" />
                    <span className="ml-2">Manual</span>
                    </label>
                </div>
            </div>

            {/* Progress Input (if manual) */}
            {progressMode === 'manual' && (
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Progreso (%)</label>
                <input type="number" value={progress} onChange={e => setProgress(e.target.value)} min="0" max="100" className="w-full p-2 border border-gray-300 rounded-md" placeholder="0-100" />
            </div>
            )}
            
            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estado Actual</label>
              <select value={status} onChange={e => setStatus(e.target.value as TaskStatus)} className="w-full p-2 border border-gray-300 rounded-md">
                {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          
          {/* Observations */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Observaciones (Opcional)</label>
            <textarea value={observations} onChange={e => setObservations(e.target.value)} className="w-full p-2 border border-gray-300 rounded-md" rows={3}></textarea>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 mt-8">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">{taskToEdit ? 'Guardar Cambios' : 'Crear Tarea'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskFormModal;