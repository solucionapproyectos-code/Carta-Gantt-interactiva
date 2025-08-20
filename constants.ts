import { Stage, Task, TaskStatus, TaskAlertStatus } from './types';

// Helper to parse DD-MM-YYYY dates safely
const parseDate = (dateString: string | null): Date | null => {
  if (!dateString || dateString.includes('1900')) return null;
  const parts = dateString.split('-');
  if (parts.length === 3) {
    const [day, month, year] = parts;
    // Month is 0-indexed in JS Dates
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  }
  return null;
};

// Calculate progress based on today's date
export const calculateProgress = (startDate: Date | null, endDate: Date | null): number => {
  if (!startDate || !endDate) return 0;

  const now = new Date();
  if (now < startDate) return 0;
  if (now > endDate) return 100;

  const totalDuration = endDate.getTime() - startDate.getTime();
  const elapsedDuration = now.getTime() - startDate.getTime();

  if (totalDuration === 0) return 100;

  return Math.round((elapsedDuration / totalDuration) * 100);
};

export const getStatus = (progress: number, startDate: Date | null): TaskStatus => {
    if (!startDate) return TaskStatus.PENDING;
    if (progress === 100) return TaskStatus.COMPLETED;
    if (progress > 0) return TaskStatus.IN_PROGRESS;
    return TaskStatus.PENDING;
};

export const getTaskAlertStatus = (task: Task): TaskAlertStatus => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (task.progress === 100) return 'completed';

    if (!task.startDate || today < task.startDate) {
        return 'pending';
    }

    if (task.endDate && today > task.endDate) {
        return 'overdue';
    }

    if (task.startDate && task.endDate) {
        const totalDuration = task.endDate.getTime() - task.startDate.getTime();
        const remainingTime = task.endDate.getTime() - today.getTime();
        const riskThreshold = totalDuration * 0.25; // At risk if in the last 25% of its time

        if (remainingTime < riskThreshold) {
            return 'atrisk';
        }
    }

    return 'ontrack';
};


const createTask = (
    id: string,
    name: string,
    responsible: string,
    startDateStr: string | null, 
    endDateStr: string | null, 
    duration: number | null,
    observations?: string
): Task => {
    const startDate = parseDate(startDateStr);
    const endDate = parseDate(endDateStr);
    const progress = calculateProgress(startDate, endDate);
    const status = getStatus(progress, startDate);
    return { id, name, responsible, startDate, endDate, duration, progress, status, observations, progressMode: 'automatic' };
};


export const INITIAL_STAGES: Stage[] = [
  {
    id: 'etapa-3',
    name: 'ETAPA 3. CORRECCIÓN PLAN REGULADOR COMUNAL CORREGIDO',
    tasks: [
      createTask('3-1', 'Informe final respuesta de observaciones', 'Persona x', '08-08-2025', '08-09-2025', 31),
      createTask('3-2', 'Actualización Planimetría del Plan', 'Persona x', '08-08-2025', '29-09-2025', 52),
      createTask('3-3', 'Memoria', 'Persona x', '22-08-2025', '12-09-2025', 21),
      createTask('3-4', 'Memoria estudios especiales', 'Persona x', '01-09-2025', '24-09-2025', 23),
      createTask('3-5', 'Preparación expediente físico', 'Persona x', '09-09-2025', '06-10-2025', 27),
      createTask('3-6', 'Carta gantt Consulta Publica', 'Persona x', '00-01-1900', '00-01-1900', 0),
      createTask('3-7', 'Concejo Municipal', 'Persona x', '02-10-2025', null, null),
      createTask('3-8', 'Decreto inicio de consulta publica Plan Regulador Comunal de Purranque', 'Persona x', '09-10-2025', '10-10-2025', 1),
    ],
  },
  {
    id: 'etapa-4',
    name: 'ETAPA 4. PREPARACIÓN DE ANTECEDENTES CONSULTA PUBLICA',
    tasks: [
        createTask('4-1', 'Preparación de antecedentes', 'Persona x', '02-10-2025', '10-10-2025', 8)
    ]
  },
  {
    id: 'etapa-5',
    name: 'ETAPA 5. CONSULTA PUBLICA',
    tasks: [
      createTask('5-1', 'INFORMAR A LOS VECINOS - Envió cartas certificadas', 'Persona x', '13-10-2025', null, null),
      createTask('5-2', 'INFORMAR A LOS VECINOS - 1er. Aviso de prensa Diario Llanquihue', 'Persona x', '13-10-2025', null, null),
      createTask('5-3', 'INFORMAR A LOS VECINOS - 2do. Aviso de prensa Diario Llanquihue', 'Persona x', '20-10-2025', null, null),
      createTask('5-4', 'INFORMAR A LOS VECINOS - Publicación en pagina Web Municipal', 'Persona x', '13-10-2025', null, null),
      createTask('5-5', 'INFORMAR A LOS VECINOS - 1er Aviso radial', 'Persona x', '13-10-2025', null, null),
      createTask('5-6', 'INFORMAR A LOS VECINOS - 2do Aviso radial', 'Persona x', '20-10-2025', null, null),
      createTask('5-7', 'PRIMERA AUDIENCIA PUBLICA - 1era. Audiencia pública Purranque', 'Persona x', '23-10-2025', null, null),
      createTask('5-8', 'PRIMERA AUDIENCIA PUBLICA - 1era. Audiencia pública Corte Alto', 'Persona x', '23-10-2025', null, null),
      createTask('5-9', '1ERA. CONSULTA AL COSOC - 1era. Sesión COSOC citada expresamente', 'Persona x', '24-10-2025', null, null),
      createTask('5-10', 'EXPOSICIÓN - Exposición física del anteproyecto', 'Persona x', '24-10-2025', '23-11-2025', 30),
      createTask('5-11', 'EXPOSICIÓN - Disponibilidad gratuita en sitio web municipal', 'Persona x', '13-10-2025', null, null, 'Se mantendrá durante todo el proceso'),
      createTask('5-12', 'INFORMAR A LOS VECINOS (2da Audiencia) - 1er. Aviso de prensa', 'Persona x', '14-11-2025', null, null),
      createTask('5-13', 'INFORMAR A LOS VECINOS (2da Audiencia) - 2do. Aviso de prensa', 'Persona x', '21-11-2025', null, null),
      createTask('5-14', 'INFORMAR A LOS VECINOS (2da Audiencia) - Publicación en pagina Web', 'Persona x', '14-11-2025', null, null),
      createTask('5-15', 'INFORMAR A LOS VECINOS (2da Audiencia) - 1er Aviso radial', 'Persona x', '14-11-2025', null, null),
      createTask('5-16', 'INFORMAR A LOS VECINOS (2da Audiencia) - 2do Aviso radial', 'Persona x', '21-11-2025', null, null),
      createTask('5-17', 'SEGUNDA AUDIENCIA - 2da. Audiencia pública Purranque', 'Persona x', '24-11-2025', null, null),
      createTask('5-18', 'SEGUNDA AUDIENCIA - 2da. Audiencia pública Corte Alto', 'Persona x', '24-11-2025', null, null),
      createTask('5-19', '2DA. CONSULTA AL COSOC - 2da. Sesión COSOC citada expresamente', 'Persona x', '25-11-2025', null, null),
      createTask('5-20', 'OBSERVACIONES FUNDADAS - Formulación por escrito', 'Persona x', '24-10-2025', '24-12-2025', 61),
    ],
  }
];

export const TASK_ALERT_COLORS: Record<TaskAlertStatus, { dot: string; bg: string; text: string }> = {
  overdue: { dot: 'bg-red-500', bg: 'bg-red-500', text: 'text-white' },
  atrisk: { dot: 'bg-yellow-500', bg: 'bg-yellow-500', text: 'text-yellow-800' },
  ontrack: { dot: 'bg-green-500', bg: 'bg-green-500', text: 'text-white' },
  completed: { dot: 'bg-blue-500', bg: 'bg-blue-500', text: 'text-white' },
  pending: { dot: 'bg-gray-400', bg: 'bg-gray-400', text: 'text-gray-800' },
};