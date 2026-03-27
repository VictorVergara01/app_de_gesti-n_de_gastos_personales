import { create } from 'zustand';
import { Budget } from '../types/budget';
import { getUserBudgets, saveBudget as saveBd, deleteBudget as delBd } from '../services/budgetService';

interface BudgetState {
  budgets: Budget[];
  isLoading: boolean;
  error: string | null;
  fetchBudgets: (userId: string) => Promise<void>;
  saveBudget: (budget: Omit<Budget, 'id'>, existingId?: string) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
}

export const useBudgetStore = create<BudgetState>((set, get) => ({
  budgets: [],
  isLoading: false,
  error: null,
  fetchBudgets: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const data = await getUserBudgets(userId);
      set({ budgets: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  saveBudget: async (budget, existingId) => {
    set({ isLoading: true, error: null });
    try {
      const newBd = await saveBd(budget, existingId);
      set((state) => {
        if (existingId) {
          return {
             budgets: state.budgets.map(b => b.id === existingId ? newBd : b),
             isLoading: false
          };
        }
        return { 
          budgets: [...state.budgets, newBd],
          isLoading: false 
        };
      });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
  deleteBudget: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await delBd(id);
      set((state) => ({
        budgets: state.budgets.filter(b => b.id !== id),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  }
}));
