/**
 * SchedulerService — Farm task scheduling with AsyncStorage + notifications.
 */
import { getItem, setItem, STORAGE_KEYS } from './storageService';
import { scheduleLocalReminder, cancelReminder } from './notificationService';

export type TaskCategory = 'watering' | 'pesticide' | 'fertilizer' | 'harvest' | 'planting' | 'general';

export interface FarmTask {
    id: string;
    title: string;
    description: string;
    date: string; // ISO date string (YYYY-MM-DD)
    time?: string; // HH:MM
    category: TaskCategory;
    completed: boolean;
    hasReminder: boolean;
    reminderId?: string;
    createdAt: string;
}

export const TASK_CATEGORY_INFO: Record<TaskCategory, { emoji: string; label: string; color: string }> = {
    watering: { emoji: '💧', label: 'Watering', color: '#2196F3' },
    pesticide: { emoji: '🛡️', label: 'Pesticide', color: '#F44336' },
    fertilizer: { emoji: '🧪', label: 'Fertilizer', color: '#FF9800' },
    harvest: { emoji: '🌾', label: 'Harvest', color: '#4CAF50' },
    planting: { emoji: '🌱', label: 'Planting', color: '#8BC34A' },
    general: { emoji: '📋', label: 'General', color: '#607D8B' },
};

async function loadTasks(): Promise<FarmTask[]> {
    return (await getItem<FarmTask[]>(STORAGE_KEYS.farmTasks)) ?? [];
}

async function saveTasks(tasks: FarmTask[]): Promise<void> {
    await setItem(STORAGE_KEYS.farmTasks, tasks);
}

export async function addTask(
    data: Omit<FarmTask, 'id' | 'createdAt' | 'completed' | 'reminderId'>
): Promise<FarmTask> {
    const task: FarmTask = {
        ...data,
        id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        completed: false,
        createdAt: new Date().toISOString(),
    };

    // Schedule notification if reminder requested
    if (task.hasReminder && task.time) {
        try {
            const triggerDate = new Date(`${task.date}T${task.time}:00`);
            if (triggerDate > new Date()) {
                const reminder = await scheduleLocalReminder({
                    title: `🌿 ${TASK_CATEGORY_INFO[task.category].emoji} ${task.title}`,
                    body: task.description || `Time for: ${task.title}`,
                    triggerDate: triggerDate.toISOString(),
                    category: task.category === 'planting' || task.category === 'general'
                        ? 'general'
                        : task.category,
                });
                task.reminderId = reminder.id;
            }
        } catch (e) {
            console.warn('[Scheduler] Failed to set reminder:', e);
        }
    }

    const existing = await loadTasks();
    existing.push(task);
    await saveTasks(existing);
    return task;
}

export async function updateTask(
    id: string,
    updates: Partial<Omit<FarmTask, 'id' | 'createdAt'>>
): Promise<FarmTask | null> {
    const tasks = await loadTasks();
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    tasks[idx] = { ...tasks[idx], ...updates };
    await saveTasks(tasks);
    return tasks[idx];
}

export async function deleteTask(id: string): Promise<void> {
    const tasks = await loadTasks();
    const task = tasks.find((t) => t.id === id);

    // Cancel associated reminder
    if (task?.reminderId) {
        try {
            await cancelReminder(task.reminderId);
        } catch (e) {
            console.warn('[Scheduler] Failed to cancel reminder:', e);
        }
    }

    await saveTasks(tasks.filter((t) => t.id !== id));
}

export async function toggleTaskComplete(id: string): Promise<FarmTask | null> {
    const tasks = await loadTasks();
    const idx = tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    tasks[idx].completed = !tasks[idx].completed;
    await saveTasks(tasks);
    return tasks[idx];
}

export async function getTasksForDate(date: string): Promise<FarmTask[]> {
    const all = await loadTasks();
    return all.filter((t) => t.date === date).sort((a, b) => {
        if (a.time && b.time) return a.time.localeCompare(b.time);
        return 0;
    });
}

export async function getTasksForMonth(yearMonth: string): Promise<FarmTask[]> {
    const all = await loadTasks();
    return all.filter((t) => t.date.startsWith(yearMonth));
}

export async function getTaskDatesForMonth(yearMonth: string): Promise<Set<string>> {
    const tasks = await getTasksForMonth(yearMonth);
    return new Set(tasks.map((t) => t.date));
}
