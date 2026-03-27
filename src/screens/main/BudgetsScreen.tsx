import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, useColorScheme, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getTheme } from '../../theme';
import { useBudgetStore } from '../../store/useBudgetStore';
import { useTransactionStore } from '../../store/useTransactionStore';
import { auth } from '../../config/firebase';
import { CATEGORIES } from '../../types/transaction';

export default function BudgetsScreen() {
  const theme = getTheme(useColorScheme());
  const { budgets, fetchBudgets, saveBudget } = useBudgetStore();
  const { transactions, fetchTransactions } = useTransactionStore();

  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [limitInput, setLimitInput] = useState('');

  useEffect(() => {
    if (auth.currentUser) {
      fetchBudgets(auth.currentUser.uid);
      fetchTransactions(auth.currentUser.uid); // Ensure transactions are updated locally too
    }
  }, []);

  const spendingByCategory = useMemo(() => {
    const expenses: Record<string, number> = {};
    transactions.forEach(t => {
      if (t.type === 'expense') {
        expenses[t.category] = (expenses[t.category] || 0) + t.amount;
      }
    });
    return expenses;
  }, [transactions]);

  const handleSaveBudget = async (category: string) => {
    if (!auth.currentUser || !limitInput || isNaN(Number(limitInput))) return;
    const existing = budgets.find(b => b.category === category);
    
    await saveBudget({
      userId: auth.currentUser.uid,
      category,
      limit: Number(limitInput)
    }, existing?.id);
    
    setEditingCategory(null);
    setLimitInput('');
  };

  const renderProgressBar = (spent: number, limit: number) => {
    const percentage = limit > 0 ? (spent / limit) * 100 : 0;
    const cappedPercentage = Math.min(percentage, 100);
    
    let barColor = theme.colors.primary;
    if (percentage >= 100) barColor = theme.colors.danger;
    else if (percentage >= 80) barColor = theme.colors.warning;

    return (
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${cappedPercentage}%`, backgroundColor: barColor }]} />
      </View>
    );
  };

  const renderBudgetCard = (category: string) => {
    const budget = budgets.find(b => b.category === category);
    const spent = spendingByCategory[category] || 0;
    const limit = budget?.limit || 0;
    const isEditing = editingCategory === category;

    const percentage = limit > 0 ? (spent / limit) * 100 : 0;
    
    return (
      <View key={category} style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.categoryName}>{category}</Text>
          {!isEditing && limit > 0 && (
             <TouchableOpacity onPress={() => { setEditingCategory(category); setLimitInput(limit.toString()); }}>
               <Ionicons name="pencil-outline" size={20} color={theme.colors.textMuted} />
             </TouchableOpacity>
          )}
        </View>

        {limit > 0 && !isEditing ? (
          <>
            <View style={styles.amountsRow}>
              <Text style={styles.spentAmount}>${spent.toFixed(2)}</Text>
              <Text style={styles.limitAmount}>de ${limit.toFixed(2)}</Text>
            </View>
            {renderProgressBar(spent, limit)}
            {percentage >= 100 ? (
              <Text style={[styles.alertText, { color: theme.colors.danger }]}>¡Límite excedido!</Text>
            ) : percentage >= 80 ? (
              <Text style={[styles.alertText, { color: theme.colors.warning }]}>¡Cuidado! Estás cerca del límite.</Text>
            ) : null}
          </>
        ) : (
          <View style={styles.editContainer}>
            <TextInput
              style={styles.input}
              placeholder="Establecer límite ($)"
              placeholderTextColor={theme.colors.textMuted}
              keyboardType="numeric"
              value={isEditing ? limitInput : ''}
              onChangeText={setLimitInput}
              onFocus={() => { if (!isEditing) setEditingCategory(category); }}
            />
            {isEditing && (
              <View style={styles.actions}>
                <TouchableOpacity style={styles.saveBtn} onPress={() => handleSaveBudget(category)}>
                  <Text style={styles.saveBtnText}>Guardar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => { setEditingCategory(null); setLimitInput(''); }}>
                  <Text style={styles.cancelBtnText}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    scrollContainer: { padding: theme.spacing.md, paddingBottom: 100 },
    header: { fontSize: 24, fontWeight: 'bold', color: theme.colors.text, marginBottom: theme.spacing.md },
    card: { backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.md, padding: theme.spacing.md, marginBottom: theme.spacing.md, borderWidth: 1, borderColor: theme.colors.border },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.sm },
    categoryName: { fontSize: 18, fontWeight: 'bold', color: theme.colors.text },
    amountsRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: theme.spacing.sm },
    spentAmount: { fontSize: 20, fontWeight: 'bold', color: theme.colors.text },
    limitAmount: { fontSize: 14, color: theme.colors.textMuted, marginLeft: 4, marginBottom: 2 },
    progressTrack: { height: 10, backgroundColor: theme.colors.background, borderRadius: 5, overflow: 'hidden' },
    progressFill: { height: '100%', borderRadius: 5 },
    alertText: { fontSize: 12, marginTop: theme.spacing.xs, fontWeight: '600' },
    editContainer: { marginTop: theme.spacing.xs },
    input: { backgroundColor: theme.colors.background, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.borderRadius.sm, padding: theme.spacing.sm, color: theme.colors.text },
    actions: { flexDirection: 'row', marginTop: theme.spacing.sm, gap: 10 },
    saveBtn: { backgroundColor: theme.colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: theme.borderRadius.sm },
    saveBtnText: { color: '#FFF', fontWeight: 'bold' },
    cancelBtn: { backgroundColor: theme.colors.border, paddingHorizontal: 16, paddingVertical: 8, borderRadius: theme.borderRadius.sm },
    cancelBtnText: { color: theme.colors.textMuted, fontWeight: 'bold' }
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.header}>Mis Presupuestos</Text>
        {CATEGORIES.expense.map(cat => renderBudgetCard(cat))}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
