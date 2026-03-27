import { collection, addDoc, query, where, getDocs, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Budget } from '../types/budget';

const COLLECTION_NAME = 'budgets';

export const getUserBudgets = async (userId: string) => {
  const q = query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", userId)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Budget[];
};

export const saveBudget = async (budget: Omit<Budget, 'id'>, existingId?: string) => {
  if (existingId) {
    const docRef = doc(db, COLLECTION_NAME, existingId);
    await updateDoc(docRef, { limit: budget.limit });
    return { id: existingId, ...budget };
  } else {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), budget);
    return { id: docRef.id, ...budget };
  }
};

export const deleteBudget = async (budgetId: string) => {
  const docRef = doc(db, COLLECTION_NAME, budgetId);
  await deleteDoc(docRef);
};
