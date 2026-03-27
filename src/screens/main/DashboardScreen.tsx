import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, useColorScheme, TouchableOpacity } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { VictoryPie } from 'victory-native';
import { getTheme } from '../../theme';
import { useTransactionStore } from '../../store/useTransactionStore';
import { auth } from '../../config/firebase';

export default function DashboardScreen() {
  const theme = getTheme(useColorScheme());
  const navigation = useNavigation<any>();
  const { transactions, fetchTransactions } = useTransactionStore();

  useFocusEffect(
    useCallback(() => {
      // Reload transactions whenever dashboard comes into focus
      if (auth.currentUser) {
        fetchTransactions(auth.currentUser.uid);
      }
    }, [])
  );

  const { totalIncome, totalExpense, currentBalance, expensesByCategory } = useMemo(() => {
    let income = 0;
    let expense = 0;
    const catMap: Record<string, number> = {};

    transactions.forEach(t => {
      if (t.type === 'income') {
        income += t.amount;
      } else {
        expense += t.amount;
        catMap[t.category] = (catMap[t.category] || 0) + t.amount;
      }
    });

    const categoriesData = Object.keys(catMap).map(cat => ({
      x: cat,
      y: catMap[cat]
    }));

    return { 
      totalIncome: income, 
      totalExpense: expense, 
      currentBalance: income - expense,
      expensesByCategory: categoriesData
    };
  }, [transactions]);

  // Vibrant color scale for the pie chart
  const colorScale = ["#4F46E5", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#14B8A6"];

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    scrollContainer: { padding: theme.spacing.lg, paddingBottom: 100 },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: theme.spacing.lg },
    title: { fontSize: 28, fontWeight: 'bold', color: theme.colors.text },
    
    balanceCard: {
      backgroundColor: theme.colors.primary,
      borderRadius: theme.borderRadius.xl,
      padding: theme.spacing.xl,
      marginBottom: theme.spacing.lg,
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.3,
      shadowRadius: 20,
      elevation: 10,
    },
    balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 16, marginBottom: theme.spacing.xs },
    balanceAmount: { color: '#FFF', fontSize: 40, fontWeight: 'bold' },
    
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: theme.spacing.lg },
    summaryBox: {
      flex: 1,
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    summaryBoxMargin: { marginLeft: theme.spacing.md },
    summaryBoxLabel: { color: theme.colors.textMuted, fontSize: 14, marginBottom: theme.spacing.xs },
    incomeAmount: { color: theme.colors.success, fontSize: 20, fontWeight: 'bold' },
    expenseAmount: { color: theme.colors.danger, fontSize: 20, fontWeight: 'bold' },

    chartContainer: {
      backgroundColor: theme.colors.surface,
      borderRadius: theme.borderRadius.lg,
      padding: theme.spacing.md,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
      marginBottom: theme.spacing.lg,
    },
    chartTitle: { color: theme.colors.text, fontSize: 18, fontWeight: 'bold', alignSelf: 'flex-start', marginBottom: 10 },

    fab: {
      backgroundColor: theme.colors.primary,
      position: 'absolute',
      right: theme.spacing.lg,
      bottom: theme.spacing.lg,
      width: 60,
      height: 60,
      borderRadius: 30,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: theme.colors.primary,
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 5,
    },
    fabText: { color: '#FFF', fontSize: 32, fontWeight: '300', marginTop: -4 }
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Dashboard</Text>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Balance Actual</Text>
          <Text style={styles.balanceAmount}>${currentBalance.toFixed(2)}</Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryBoxLabel}>Ingresos</Text>
            <Text style={styles.incomeAmount}>+${totalIncome.toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryBox, styles.summaryBoxMargin]}>
            <Text style={styles.summaryBoxLabel}>Gastos</Text>
            <Text style={styles.expenseAmount}>-${totalExpense.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Gastos por Categoría</Text>
          {expensesByCategory.length > 0 ? (
            <VictoryPie
              data={expensesByCategory}
              colorScale={colorScale}
              innerRadius={70}
              padAngle={2}
              width={320}
              height={320}
              style={{
                labels: { fill: theme.colors.text, fontSize: 14, fontWeight: 'bold' }
              }}
            />
          ) : (
             <View style={{height: 200, justifyContent: 'center'}}><Text style={{color: theme.colors.textMuted}}>No hay gastos registrados aún</Text></View>
          )}
        </View>

      </ScrollView>

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('AddTransaction')}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}
