export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id?: string;
  userId: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // stored as ISO String
  note?: string;
  receiptUri?: string; // URI of the local image or URL
  createdAt: string; 
}

export const CATEGORIES = {
  expense: ['Comida', 'Transporte', 'Entretenimiento', 'Vivienda', 'Salud', 'Educación', 'Otros'],
  income: ['Salario', 'Freelance', 'Inversiones', 'Regalos', 'Otros']
};
