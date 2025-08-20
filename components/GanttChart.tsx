import React, { useMemo, useState, useRef } from 'react';
import { Stage, Task } from '../types';
import { getTaskAlertStatus, TASK_ALERT_COLORS } from '../constants';
import { EditIcon, DeleteIcon, ChevronDownIcon } from './icons';

type ViewMode = 'day' | 'week' | 'month';

interface GanttChartProps {
    stages: Stage[];
    onEditTask: (task: Task, stageId: string) => void;
    onDeleteTask: (taskId: string, stageId: string) => void;
    onUpdateTaskProgress: (taskId: string, stageId: string, progress: number) => void;
}

const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const getDaysDiff = (date1: Date, date2: Date): number => {
    const d1 = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
    const d2 = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
    const diffTime = d2.getTime() - d1.getTime();
    return Math.round(diffTime / (1000 * 60 * 60 * 24));
};

const formatDate = (date: Date | null) => {
    if (!date) return 'N/A';
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

const DAY_WIDTHS: Record<ViewMode, number> = {
    day: 40,
    week: 25,
    month: 12,
};

const DAY_INITIALS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

const AlertLegend = () => (
    <div className="flex items-center space-x-4 mb-4 px-4 text-xs text-slate-600">
        <span className="font-semibold">Leyenda:</span>
        <div className="flex items-center"><div className="w-2.5 h-2.5 rounded-full mr-1.5 bg-red-500"></div>Atrasado</div>
        <div className="flex items-center"><div className="w-2.5 h-2.5 rounded-full mr-1.5 bg-yellow-500"></div>En Riesgo</div>
        <div className="flex items-center"><div className="w-2.5 h-2.5 rounded-full mr-1.5 bg-green-500"></div>En Curso</div>
        <div className="flex items-center"><div className="w-2.5 h-2.5 rounded-full mr-1.5 bg-blue-500"></div>Finalizado</div>
        <div className="flex items-center"><div className="w-2.5 h-2.5 rounded-full mr-1.5 bg-gray-400"></div>Pendiente</div>
    </div>
);


const GanttChart: React.FC<GanttChartProps> = ({ stages, onEditTask, onDeleteTask, onUpdateTaskProgress }) => {
    const [viewMode, setViewMode] = useState<ViewMode>('week');
    const [editingProgress, setEditingProgress] = useState<{ taskId: string; value: string } | null>(null);
    const [collapsedStages, setCollapsedStages] = useState<Record<string, boolean>>({});
    const rightPaneRef = useRef<HTMLDivElement>(null);
    const leftPaneRef = useRef<HTMLDivElement>(null);

    const toggleStage = (stageId: string) => {
        setCollapsedStages(prev => ({
            ...prev,
            [stageId]: !prev[stageId],
        }));
    };

    const { projectStartDate, projectEndDate, totalDays } = useMemo(() => {
        let minDate: Date | null = null;
        let maxDate: Date | null = null;

        stages.forEach(stage => {
            stage.tasks.forEach(task => {
                if (task.startDate && (!minDate || task.startDate < minDate)) minDate = task.startDate;
                if (task.endDate && (!maxDate || task.endDate > maxDate)) maxDate = task.endDate;
            });
        });

        if (!minDate || !maxDate) {
            minDate = new Date();
            maxDate = addDays(new Date(), 30);
        }

        const startDate = addDays(minDate, -7);
        const endDate = addDays(maxDate, 14);
        const days = getDaysDiff(startDate, endDate) + 1;

        return { projectStartDate: startDate, projectEndDate: endDate, totalDays: days };
    }, [stages]);

    const timelineDates = useMemo(() => {
        const dates = [];
        let currentDate = new Date(projectStartDate);
        for (let i = 0; i < totalDays; i++) {
            dates.push(new Date(currentDate));
            currentDate = addDays(currentDate, 1);
        }
        return dates;
    }, [projectStartDate, totalDays]);
    
    const handleScroll = () => {
        if (rightPaneRef.current && leftPaneRef.current) {
            leftPaneRef.current.scrollTop = rightPaneRef.current.scrollTop;
        }
    };

    const todayPosition = getDaysDiff(projectStartDate, new Date()) * DAY_WIDTHS[viewMode];
    
    const ROW_HEIGHT = 48; // px

    return (
        <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden" id="gantt-chart">
            <div className="p-4 border-b border-slate-200">
                <div className="flex items-center justify-between">
                     <div className="flex items-center space-x-2">
                        <span className="font-semibold text-sm text-slate-600">Vista:</span>
                        {(['day', 'week', 'month'] as ViewMode[]).map(mode => (
                            <button key={mode} onClick={() => setViewMode(mode)} className={`px-3 py-1 text-sm rounded-md transition-colors ${viewMode === mode ? 'bg-indigo-600 text-white font-semibold shadow-sm' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>
                                { {day: 'Diaria', week: 'Semanal', month: 'Mensual'}[mode] }
                            </button>
                        ))}
                    </div>
                </div>
                 <div className="mt-4">
                    <AlertLegend />
                </div>
            </div>
            <div className="flex text-sm text-center text-slate-700">
                {/* Left Pane: Task Details */}
                <div className="w-[730px] border-r border-slate-200 flex-shrink-0">
                    <div className="flex bg-slate-100 font-semibold sticky top-0 z-10 border-b border-slate-200">
                        <div className="w-[250px] p-2 border-r border-slate-200 text-left">TAREA</div>
                        <div className="w-[100px] p-2 border-r border-slate-200">RESPONSABLE</div>
                        <div className="w-[120px] p-2 border-r border-slate-200">PROGRESO</div>
                        <div className="w-[90px] p-2 border-r border-slate-200">INICIO</div>
                        <div className="w-[90px] p-2 border-r border-slate-200">FIN</div>
                        <div className="w-[80px] p-2">ACCIONES</div>
                    </div>
                    <div className="overflow-y-hidden" ref={leftPaneRef}>
                        {stages.map(stage => {
                             const isCollapsed = collapsedStages[stage.id];
                             return (
                                <React.Fragment key={stage.id}>
                                    <div className="bg-slate-50 font-bold text-slate-800 text-left cursor-pointer hover:bg-slate-100 border-b border-slate-200" onClick={() => toggleStage(stage.id)} style={{height: `${ROW_HEIGHT}px`}}>
                                        <div className="p-2 flex items-center h-full">
                                            <ChevronDownIcon className={`transition-transform duration-200 text-slate-500 ${isCollapsed ? '-rotate-90' : ''}`} />
                                            <span className="ml-2">{stage.name}</span>
                                        </div>
                                    </div>
                                    {!isCollapsed && stage.tasks.map(task => {
                                        const alertStatus = getTaskAlertStatus(task);
                                        const alertColors = TASK_ALERT_COLORS[alertStatus];

                                        const handleProgressBlur = () => {
                                            if (editingProgress && editingProgress.taskId === task.id) {
                                                const newProgress = parseInt(editingProgress.value, 10);
                                                if (!isNaN(newProgress) && newProgress >= 0 && newProgress <= 100) {
                                                    onUpdateTaskProgress(task.id, stage.id, newProgress);
                                                }
                                                setEditingProgress(null);
                                            }
                                        };
                                        
                                        const handleProgressKeyDown = (e: React.KeyboardEvent) => {
                                            if (e.key === 'Enter') {
                                                handleProgressBlur();
                                            } else if (e.key === 'Escape') {
                                                setEditingProgress(null);
                                            }
                                        };
                                        return (
                                            <div key={task.id} className="flex items-center border-b border-slate-200 hover:bg-indigo-50 group" style={{height: `${ROW_HEIGHT}px`}}>
                                                <div className="w-[250px] px-2 text-left truncate flex items-center">
                                                    <div className={`w-2.5 h-2.5 rounded-full mr-3 flex-shrink-0 ${alertColors.dot}`}></div>
                                                    <span className="truncate">{task.name}</span>
                                                </div>
                                                <div className="w-[100px] px-2 truncate">{task.responsible}</div>
                                                <div className="w-[120px] px-2">
                                                    {editingProgress?.taskId === task.id ? (
                                                        <input
                                                            type="number"
                                                            value={editingProgress.value}
                                                            onChange={(e) => setEditingProgress({ taskId: task.id, value: e.target.value })}
                                                            onBlur={handleProgressBlur}
                                                            onKeyDown={handleProgressKeyDown}
                                                            className="w-full p-1 border rounded text-center"
                                                            autoFocus
                                                        />
                                                    ) : (
                                                        <div 
                                                            className={`flex items-center ${task.progressMode === 'manual' ? 'cursor-pointer' : ''}`}
                                                            onClick={() => {
                                                                if (task.progressMode === 'manual') {
                                                                    setEditingProgress({ taskId: task.id, value: task.progress.toString() });
                                                                }
                                                            }}
                                                        >
                                                            <span className="w-12 text-xs font-semibold">{task.progress}%</span>
                                                            <div className="flex-1 bg-slate-300 rounded-full h-2.5">
                                                                <div className={`${alertColors.bg} h-2.5 rounded-full`} style={{ width: `${task.progress}%` }}></div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="w-[90px] px-2">{formatDate(task.startDate)}</div>
                                                <div className="w-[90px] px-2">{formatDate(task.endDate)}</div>
                                                <div className="w-[80px] px-2 flex items-center justify-center">
                                                    <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button onClick={() => onEditTask(task, stage.id)} className="p-1.5 rounded-full hover:bg-indigo-100 text-indigo-600" title="Editar Tarea">
                                                            <EditIcon />
                                                        </button>
                                                        <button onClick={() => onDeleteTask(task.id, stage.id)} className="p-1.5 rounded-full hover:bg-red-100 text-red-600" title="Eliminar Tarea">
                                                            <DeleteIcon />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>

                {/* Right Pane: Timeline */}
                <div className="flex-1 overflow-x-auto" onScroll={handleScroll} ref={rightPaneRef}>
                    <div className="relative" style={{ width: `${totalDays * DAY_WIDTHS[viewMode]}px` }}>
                        {/* Timeline Header */}
                        <div className="sticky top-0 z-10 bg-white text-xs">
                            {viewMode === 'month' && (
                                <div className="flex border-b border-slate-200">
                                    {Array.from(new Set(timelineDates.map(d => `${d.toLocaleString('es-ES', { month: 'long' })} ${d.getFullYear()}`))).map(month => {
                                        const daysInMonth = timelineDates.filter(d => `${d.toLocaleString('es-ES', { month: 'long' })} ${d.getFullYear()}` === month).length;
                                        return <div key={month} className="font-bold border-r border-slate-200 p-1 capitalize" style={{ width: daysInMonth * DAY_WIDTHS.month }}>{month}</div>
                                    })}
                                </div>
                            )}
                             {viewMode === 'week' && (
                                <div className="flex border-b border-slate-200 bg-slate-50">
                                    {timelineDates.map((date, i) => (
                                        (date.getDay() === 5 || i === 0) &&
                                        <div key={i} className="font-semibold border-r border-slate-200 p-1" style={{ width: 7 * DAY_WIDTHS.week }}>
                                            {`vie, ${formatDate(date)}`}
                                        </div>
                                    ))}
                                </div>
                             )}
                            <div className="flex border-b border-slate-200 bg-slate-50">
                                {timelineDates.map((date, i) => <div key={i} className="font-semibold border-r border-slate-200" style={{ width: DAY_WIDTHS[viewMode] }}>{date.getDate()}</div>)}
                            </div>
                            <div className="flex border-b-2 border-slate-300 bg-slate-50">
                                {timelineDates.map((date, i) => <div key={i} className="font-semibold border-r border-slate-200 text-slate-500" style={{ width: DAY_WIDTHS[viewMode] }}>{DAY_INITIALS[date.getDay()]}</div>)}
                            </div>
                        </div>

                        {/* Chart Body */}
                        <div className="relative">
                           <div className="absolute top-0 h-full" style={{ left: `${todayPosition}px`, zIndex: 5 }}>
                                <div className="w-0.5 h-full bg-red-500 opacity-70"></div>
                                <div className="absolute -top-5 -left-4 bg-red-500 text-white text-xs font-bold py-0.5 px-1.5 rounded-full shadow-lg">Hoy</div>
                           </div>
                           
                           {/* Task Rows and Stage Separators */}
                           <div className="relative">
                               {(() => {
                                    let cumulativeHeight = 0;
                                    const elements: React.ReactNode[] = [];

                                    stages.forEach(stage => {
                                        elements.push(
                                            <div key={`${stage.id}-separator`} className="h-12 border-b border-slate-200 absolute w-full bg-slate-50/50" style={{ top: `${cumulativeHeight}px` }}></div>
                                        );
                                        cumulativeHeight += ROW_HEIGHT; 

                                        const isCollapsed = collapsedStages[stage.id];
                                        if (!isCollapsed) {
                                            stage.tasks.forEach(task => {
                                                if (task.startDate && task.endDate) {
                                                    const alertStatus = getTaskAlertStatus(task);
                                                    const alertColors = TASK_ALERT_COLORS[alertStatus];
                                                    const offsetDays = getDaysDiff(projectStartDate, task.startDate);
                                                    const durationDays = getDaysDiff(task.startDate, task.endDate) + 1;
                                                    const left = offsetDays * DAY_WIDTHS[viewMode];
                                                    const width = durationDays * DAY_WIDTHS[viewMode];
                                                    
                                                    elements.push(
                                                        <div key={task.id} className="absolute h-7 rounded flex items-center" style={{ left: `${left}px`, width: `${width}px`, top: `${cumulativeHeight + (ROW_HEIGHT - 28) / 2}px` }}>
                                                            <div className={`w-full h-full ${alertColors.bg} rounded relative overflow-hidden shadow-sm`}>
                                                                <div className="bg-slate-900/20 h-full rounded absolute right-0 top-0" style={{ width: `${100 - task.progress}%`}}></div>
                                                            </div>
                                                        </div>
                                                    );
                                                }
                                                // Add row separator line for each task
                                                elements.push(
                                                    <div key={`${task.id}-separator`} className="h-12 border-b border-slate-200 absolute w-full" style={{ top: `${cumulativeHeight}px` }}></div>
                                                );
                                                cumulativeHeight += ROW_HEIGHT;
                                            });
                                        }
                                    });
                                    return <div style={{ height: `${cumulativeHeight}px`, position: 'relative' }}>{elements}</div>;
                                })()}
                           </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GanttChart;