import { create } from 'zustand';
import { Transaction } from '../types/transaction';
import { getUserTransactions, addTransaction as addTx, deleteTransaction as delTx } from '../services/transactionService';

interface TransactionState {
  transactions: Transaction[];
  isLoading: boolean;
  error: string | null;
  fetchTransactions: (userId: string) => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  isLoading: false,
  error: null,
  fetchTransactions: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const data = await getUserTransactions(userId);
      set({ transactions: data, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },
  addTransaction: async (transaction) => {
    set({ isLoading: true, error: null });
    try {
      const newTx = await addTx(transaction);
      set((state) => ({ 
        transactions: [newTx, ...state.transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        isLoading: false 
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
  deleteTransaction: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await delTx(id);
      set((state) => ({
        transactions: state.transactions.filter(t => t.id !== id),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  }
}));
