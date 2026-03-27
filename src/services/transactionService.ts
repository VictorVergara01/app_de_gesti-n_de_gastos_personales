import { collection, addDoc, query, where, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { Transaction } from '../types/transaction';

const COLLECTION_NAME = 'transactions';

export const addTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
  const newTransaction = {
    ...transaction,
    createdAt: new Date().toISOString()
  };
  const docRef = await addDoc(collection(db, COLLECTION_NAME), newTransaction);
  return { id: docRef.id, ...newTransaction };
};

export const getUserTransactions = async (userId: string) => {
  const q = query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", userId),
    orderBy("date", "desc")
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as Transaction[];
};

export const deleteTransaction = async (transactionId: string) => {
  const docRef = doc(db, COLLECTION_NAME, transactionId);
  await deleteDoc(docRef);
};
