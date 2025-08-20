import React, { useState, useMemo, useCallback } from 'react';
import Header from './components/Header';
import GanttChart from './components/GanttChart';
import TaskFormModal from './components/TaskFormModal';
import FilterControls from './components/FilterControls';
import ExportModal from './components/ExportModal';
import { Stage, Task, Filters, TaskStatus } from './types';
import { INITIAL_STAGES, calculateProgress, getStatus } from './constants';

declare const html2canvas: any;

declare global {
  interface Window {
    jspdf: any;
  }
}

const App: React.FC = () => {
  const [stages, setStages] = useState<Stage[]>(INITIAL_STAGES);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<{ task: Task; stageId: string } | null>(null);
  const [filters, setFilters] = useState<Filters>({
    status: 'all',
    stage: 'all',
    dateRange: { start: null, end: null },
  });

  const handleSaveTask = useCallback((taskData: Partial<Task> & { name: string; stageId: string }, newStageName?: string) => {
    setStages(prevStages => {
      let newStages = [...prevStages];
      const isUpdate = newStages.some(s => s.tasks.some(t => t.id === taskData.id));

      if (isUpdate) {
        newStages = newStages.map(stage => ({
          ...stage,
          tasks: stage.tasks.filter(t => t.id !== taskData.id),
        }));
      }

      let targetStageId = taskData.stageId;

      if (taskData.stageId === 'new' && newStageName) {
        targetStageId = `stage-${Date.now()}`;
        const newStage: Stage = { id: targetStageId, name: newStageName, tasks: [] };
        newStages.push(newStage);
      }
      
      const stageIndex = newStages.findIndex(s => s.id === targetStageId);
      if (stageIndex === -1) return prevStages;

      const progress = taskData.progressMode === 'automatic'
        ? calculateProgress(taskData.startDate || null, taskData.endDate || null)
        : taskData.progress || 0;
      
      const status = getStatus(progress, taskData.startDate || null);

      const finalTask: Task = {
        id: taskData.id || Date.now().toString(),
        name: taskData.name,
        responsible: taskData.responsible || 'Persona x',
        startDate: taskData.startDate || null,
        endDate: taskData.endDate || null,
        duration: taskData.duration || null,
        observations: taskData.observations || '',
        progress: progress,
        status: status,
        progressMode: taskData.progressMode || 'automatic',
      };

      newStages[stageIndex] = {
        ...newStages[stageIndex],
        tasks: [...newStages[stageIndex].tasks, finalTask].sort((a,b) => (a.startDate && b.startDate) ? a.startDate.getTime() - b.startDate.getTime() : 0),
      };

      return newStages;
    });
  }, []);

  const handleEditTask = (task: Task, stageId: string) => {
    setTaskToEdit({ task, stageId });
    setIsModalOpen(true);
  };

  const handleDeleteTask = (taskId: string, stageId: string) => {
    if (window.confirm('¿Está seguro de que desea eliminar esta tarea?')) {
        setStages(prevStages =>
            prevStages.map(stage =>
                stage.id === stageId
                    ? { ...stage, tasks: stage.tasks.filter(t => t.id !== taskId) }
                    : stage
            ).filter(stage => stage.tasks.length > 0 || prevStages.length === 1)
        );
    }
  };

  const handleUpdateTaskProgress = (taskId: string, stageId: string, progress: number) => {
      setStages(prevStages =>
          prevStages.map(stage =>
              stage.id === stageId
                  ? {
                      ...stage,
                      tasks: stage.tasks.map(task =>
                          task.id === taskId
                              ? { ...task, progress, status: getStatus(progress, task.startDate) }
                              : task
                      ),
                  }
                  : stage
          )
      );
  };
  
  const handleExport = useCallback(async (format: 'png' | 'pdf', options?: { fileName: string; pageSize: string }) => {
    if (format === 'pdf' && !options) {
        setIsExportModalOpen(true);
        return;
    }
    
    setIsExporting(true);
    if(format === 'pdf') setIsExportModalOpen(false);

    const chartElement = document.getElementById('gantt-chart');
    if (!chartElement) {
        setIsExporting(false);
        return;
    }

    const leftPane = chartElement.querySelector('.flex-shrink-0') as HTMLElement;
    const rightPane = chartElement.querySelector('.overflow-x-auto') as HTMLElement;

    if (!leftPane || !rightPane) {
        console.error("Could not find Gantt chart panes for export.");
        setIsExporting(false);
        return;
    }

    const originalScroll = { x: rightPane.scrollLeft, y: rightPane.scrollTop };
    rightPane.scrollLeft = 0;
    rightPane.scrollTop = 0;

    const originalStyles = {
        chart: {
            width: chartElement.style.width,
            position: chartElement.style.position,
            left: chartElement.style.left,
            top: chartElement.style.top,
            boxShadow: chartElement.style.boxShadow,
            border: chartElement.style.border,
        },
        body: {
            overflow: document.body.style.overflow,
        }
    };

    const fullWidth = leftPane.offsetWidth + rightPane.scrollWidth;
    document.body.style.overflow = 'hidden';
    chartElement.style.position = 'absolute';
    chartElement.style.left = '0';
    chartElement.style.top = '0';
    chartElement.style.width = `${fullWidth}px`;
    chartElement.style.boxShadow = 'none';
    chartElement.style.border = '1px solid #e2e8f0';

    await new Promise(resolve => setTimeout(resolve, 100)); // Allow DOM to update

    const canvas = await html2canvas(chartElement, {
        allowTaint: true,
        useCORS: true,
        scale: 2, // Higher resolution
    });

    // Restore original styles and scroll position
    chartElement.style.width = originalStyles.chart.width;
    chartElement.style.position = originalStyles.chart.position;
    chartElement.style.left = originalStyles.chart.left;
    chartElement.style.top = originalStyles.chart.top;
    chartElement.style.boxShadow = originalStyles.chart.boxShadow;
    chartElement.style.border = originalStyles.chart.border;
    document.body.style.overflow = originalStyles.body.overflow;
    rightPane.scrollLeft = originalScroll.x;
    rightPane.scrollTop = originalScroll.y;

    const imgData = canvas.toDataURL('image/png', 0.95);

    if (format === 'png') {
        const link = document.createElement('a');
        link.href = imgData;
        link.download = 'carta-gantt.png';
        link.click();
    } else if (options) {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: options.pageSize.toLowerCase(),
        });

        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const margin = 5;

        const usableWidth = pdfWidth - 2 * margin;
        const usableHeight = pdfHeight - 2 * margin;
        
        const imgProps = pdf.getImageProperties(imgData);
        const imgAspectRatio = imgProps.width / imgProps.height;
        
        let finalImgWidth, finalImgHeight;

        if (usableWidth / usableHeight > imgAspectRatio) {
            finalImgHeight = usableHeight;
            finalImgWidth = finalImgHeight * imgAspectRatio;
        } else {
            finalImgWidth = usableWidth;
            finalImgHeight = finalImgWidth / imgAspectRatio;
        }

        const x = margin + (usableWidth - finalImgWidth) / 2;
        const y = margin + (usableHeight - finalImgHeight) / 2;
        
        pdf.addImage(imgData, 'PNG', x, y, finalImgWidth, finalImgHeight);
        pdf.save(`${options.fileName}.pdf`);
    }

    setIsExporting(false);
  }, []);

  const filteredStages = useMemo(() => {
    return stages
      .map(stage => {
        const filteredTasks = stage.tasks.filter(task => {
          const statusMatch = filters.status === 'all' || task.status === filters.status;
          
          const dateMatch = (() => {
            if (!filters.dateRange.start && !filters.dateRange.end) return true;
            if (!task.startDate || !task.endDate) return false;
            const taskStart = task.startDate.getTime();
            const taskEnd = task.endDate.getTime();
            const filterStart = filters.dateRange.start ? filters.dateRange.start.getTime() : -Infinity;
            const filterEnd = filters.dateRange.end ? filters.dateRange.end.getTime() : Infinity;
            return Math.max(taskStart, filterStart) <= Math.min(taskEnd, filterEnd);
          })();
          
          return statusMatch && dateMatch;
        });

        if (filters.stage === 'all' || stage.id === filters.stage) {
            return { ...stage, tasks: filters.stage === 'all' ? filteredTasks : stage.tasks };
        }
        
        return { ...stage, tasks: filteredTasks };
      })
      .filter(stage => {
          if (filters.stage !== 'all' && stage.id !== filters.stage) return false;
          return stage.tasks.length > 0;
      });
  }, [stages, filters]);

  return (
    <div className="min-h-screen bg-slate-100 font-sans">
      <Header 
        onAddTask={() => { 
          setTaskToEdit(null); 
          setIsModalOpen(true); 
        }} 
        onExport={handleExport} 
      />
      <main className="p-4 md:p-6 lg:p-8 max-w-screen-2xl mx-auto">
        <FilterControls stages={stages} filters={filters} setFilters={setFilters} />
        <GanttChart 
            stages={filteredStages}
            onEditTask={handleEditTask}
            onDeleteTask={handleDeleteTask}
            onUpdateTaskProgress={handleUpdateTaskProgress}
        />
      </main>
      <TaskFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setTaskToEdit(null);
        }}
        onSubmit={handleSaveTask}
        stages={stages}
        taskToEdit={taskToEdit?.task}
        stageIdToEdit={taskToEdit?.stageId}
      />
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExport={(fileName, pageSize) => handleExport('pdf', { fileName, pageSize })}
        isExporting={isExporting}
      />
    </div>
  );
};

export default App;
