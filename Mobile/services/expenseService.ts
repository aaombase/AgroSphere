/**
 * ExpenseService — Local expense tracking with AsyncStorage.
 */
import { getItem, setItem, STORAGE_KEYS } from './storageService';

export type ExpenseCategory =
    | 'seeds'
    | 'fertilizer'
    | 'labor'
    | 'equipment'
    | 'pesticide'
    | 'irrigation'
    | 'transport'
    | 'other';

export interface Expense {
    id: string;
    amount: number;
    category: ExpenseCategory;
    description: string;
    date: string; // ISO date string
    createdAt: string;
}

export const CATEGORY_INFO: Record<ExpenseCategory, { emoji: string; label: string; color: string }> = {
    seeds: { emoji: '🌱', label: 'Seeds', color: '#4CAF50' },
    fertilizer: { emoji: '🧪', label: 'Fertilizer', color: '#FF9800' },
    labor: { emoji: '👷', label: 'Labor', color: '#2196F3' },
    equipment: { emoji: '🚜', label: 'Equipment', color: '#9C27B0' },
    pesticide: { emoji: '🛡️', label: 'Pesticide', color: '#F44336' },
    irrigation: { emoji: '💧', label: 'Irrigation', color: '#00BCD4' },
    transport: { emoji: '🚛', label: 'Transport', color: '#795548' },
    other: { emoji: '📦', label: 'Other', color: '#607D8B' },
};

async function loadExpenses(): Promise<Expense[]> {
    return (await getItem<Expense[]>(STORAGE_KEYS.expenses)) ?? [];
}

async function saveExpenses(expenses: Expense[]): Promise<void> {
    await setItem(STORAGE_KEYS.expenses, expenses);
}

export async function addExpense(data: Omit<Expense, 'id' | 'createdAt'>): Promise<Expense> {
    const expense: Expense = {
        ...data,
        id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
    };
    const existing = await loadExpenses();
    existing.unshift(expense); // newest first
    await saveExpenses(existing);
    return expense;
}

export async function updateExpense(id: string, updates: Partial<Omit<Expense, 'id' | 'createdAt'>>): Promise<Expense | null> {
    const expenses = await loadExpenses();
    const idx = expenses.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    expenses[idx] = { ...expenses[idx], ...updates };
    await saveExpenses(expenses);
    return expenses[idx];
}

export async function deleteExpense(id: string): Promise<void> {
    const expenses = await loadExpenses();
    await saveExpenses(expenses.filter((e) => e.id !== id));
}

export async function getExpenses(month?: string): Promise<Expense[]> {
    const all = await loadExpenses();
    if (!month) return all;
    // month format: "2026-02"
    return all.filter((e) => e.date.startsWith(month));
}

export async function getMonthlyTotal(month: string): Promise<number> {
    const expenses = await getExpenses(month);
    return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export async function getMonthlySummary(month: string): Promise<Record<ExpenseCategory, number>> {
    const expenses = await getExpenses(month);
    const summary = {} as Record<ExpenseCategory, number>;
    for (const cat of Object.keys(CATEGORY_INFO) as ExpenseCategory[]) {
        summary[cat] = 0;
    }
    for (const e of expenses) {
        summary[e.category] = (summary[e.category] || 0) + e.amount;
    }
    return summary;
}
