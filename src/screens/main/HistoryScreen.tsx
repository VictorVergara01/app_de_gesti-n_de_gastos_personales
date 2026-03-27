import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, useColorScheme, FlatList, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getTheme } from '../../theme';
import { useTransactionStore } from '../../store/useTransactionStore';
import { auth } from '../../config/firebase';
import { Transaction } from '../../types/transaction';

export default function HistoryScreen() {
  const theme = getTheme(useColorScheme());
  const { transactions, fetchTransactions, isLoading, deleteTransaction } = useTransactionStore();
  const [search, setSearch] = useState('');

  useEffect(() => {
    // Focus effect or simpler mount effect
    if (auth.currentUser) {
      fetchTransactions(auth.currentUser.uid);
    }
  }, []);

  const filteredTransactions = transactions.filter(t => 
    t.note?.toLowerCase().includes(search.toLowerCase()) || 
    t.category.toLowerCase().includes(search.toLowerCase()) ||
    t.amount.toString().includes(search)
  );

  const handleDelete = (id?: string) => {
    if (id) deleteTransaction(id);
  };

  const renderItem = ({ item }: { item: Transaction }) => {
    const isExpense = item.type === 'expense';
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={[styles.amount, { color: isExpense ? theme.colors.danger : theme.colors.success }]}>
            {isExpense ? '-' : '+'}${item.amount.toFixed(2)}
          </Text>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.date}>{new Date(item.date).toLocaleDateString()}</Text>
          <Text style={styles.note} numberOfLines={1}>{item.note || 'Sin nota'}</Text>
        </View>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(item.id)}>
          <Ionicons name="trash-outline" size={20} color={theme.colors.danger} />
        </TouchableOpacity>
      </View>
    );
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background, padding: theme.spacing.md },
    searchInput: { backgroundColor: theme.colors.surface, color: theme.colors.text, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, borderWidth: 1, borderColor: theme.colors.border, marginBottom: theme.spacing.md },
    listContent: { paddingBottom: 100 },
    card: { backgroundColor: theme.colors.surface, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, marginBottom: theme.spacing.sm, borderWidth: 1, borderColor: theme.colors.border, position: 'relative' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: theme.spacing.xs, paddingRight: 30 },
    category: { color: theme.colors.text, fontWeight: 'bold', fontSize: 16 },
    amount: { fontWeight: 'bold', fontSize: 16 },
    cardBody: { flexDirection: 'row', justifyContent: 'space-between', paddingRight: 30 },
    date: { color: theme.colors.textMuted, fontSize: 12 },
    note: { color: theme.colors.textMuted, fontSize: 12, flex: 1, textAlign: 'right', marginLeft: 10 },
    emptyText: { color: theme.colors.textMuted, textAlign: 'center', marginTop: theme.spacing.xl },
    deleteBtn: { position: 'absolute', right: theme.spacing.md, top: theme.spacing.md, padding: 4 }
  });

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Buscar por nota, categoría o monto..."
        placeholderTextColor={theme.colors.textMuted}
        value={search}
        onChangeText={setSearch}
      />
      <FlatList
        data={filteredTransactions}
        keyExtractor={item => item.id || Math.random().toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<Text style={styles.emptyText}>{isLoading ? 'Cargando...' : 'No hay transacciones guardadas.'}</Text>}
      />
    </View>
  );
}
