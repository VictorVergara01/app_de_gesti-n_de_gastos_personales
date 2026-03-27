import React, { createElement, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, ScrollView, Platform, useColorScheme, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getTheme } from '../../theme';
import { TransactionType, CATEGORIES } from '../../types/transaction';
import { useTransactionStore } from '../../store/useTransactionStore';
import { auth } from '../../config/firebase';

export default function AddTransactionScreen() {
  const theme = getTheme(useColorScheme());
  const navigation = useNavigation();
  const { addTransaction, isLoading } = useTransactionStore();

  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [receiptUri, setReceiptUri] = useState<string | undefined>();
  const [error, setError] = useState('');

  const currentCategories = type === 'expense' ? CATEGORIES.expense : CATEGORIES.income;

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) {
      setReceiptUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!amount || isNaN(Number(amount))) {
      setError('Ingresa un monto válido');
      return;
    }
    if (!auth.currentUser) return;

    try {
      const txData: any = {
        userId: auth.currentUser.uid,
        amount: Number(amount),
        type,
        category,
        date: date.toISOString(),
        note,
      };
      
      if (receiptUri) {
        txData.receiptUri = receiptUri;
      }

      await addTransaction(txData);
      navigation.goBack();
    } catch (e: any) {
      setError('Error al guardar: ' + e.message);
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background },
    scrollContainer: { padding: theme.spacing.lg },
    header: { fontSize: 24, fontWeight: 'bold', color: theme.colors.text, marginBottom: theme.spacing.lg },
    typeSelector: { flexDirection: 'row', marginBottom: theme.spacing.lg, backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.md, padding: 4 },
    typeBtn: { flex: 1, padding: theme.spacing.sm, alignItems: 'center', borderRadius: theme.borderRadius.sm },
    typeBtnActiveExpense: { backgroundColor: theme.colors.danger },
    typeBtnActiveIncome: { backgroundColor: theme.colors.success },
    typeText: { color: theme.colors.textMuted, fontWeight: '600' },
    typeTextActive: { color: '#FFF' },
    label: { color: theme.colors.text, fontWeight: '600', marginBottom: theme.spacing.xs, marginTop: theme.spacing.md },
    input: { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, borderWidth: 1, borderRadius: theme.borderRadius.md, padding: theme.spacing.md, color: theme.colors.text },
    categoryContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: theme.spacing.xs },
    categoryBadge: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: theme.borderRadius.pill, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
    categoryBadgeActive: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
    categoryText: { color: theme.colors.textMuted },
    categoryTextActive: { color: '#FFF', fontWeight: 'bold' },
    dateBtn: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, padding: theme.spacing.md, borderRadius: theme.borderRadius.md },
    dateText: { color: theme.colors.text },
    imageBtn: { backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border, borderStyle: 'dashed', padding: theme.spacing.lg, alignItems: 'center', borderRadius: theme.borderRadius.md, marginTop: theme.spacing.md },
    imagePreview: { width: '100%', height: 200, borderRadius: theme.borderRadius.md, marginTop: theme.spacing.md },
    saveBtn: { backgroundColor: theme.colors.primary, padding: theme.spacing.md, borderRadius: theme.borderRadius.md, alignItems: 'center', marginTop: theme.spacing.xxl, marginBottom: theme.spacing.xxl },
    saveBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
    error: { color: theme.colors.danger, marginBottom: theme.spacing.sm }
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.typeSelector}>
          <TouchableOpacity 
            style={[styles.typeBtn, type === 'expense' && styles.typeBtnActiveExpense]}
            onPress={() => { setType('expense'); setCategory(CATEGORIES.expense[0]); }}
          >
            <Text style={[styles.typeText, type === 'expense' && styles.typeTextActive]}>Gasto</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.typeBtn, type === 'income' && styles.typeBtnActiveIncome]}
            onPress={() => { setType('income'); setCategory(CATEGORIES.income[0]); }}
          >
            <Text style={[styles.typeText, type === 'income' && styles.typeTextActive]}>Ingreso</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Monto</Text>
        <TextInput 
          style={styles.input} 
          placeholder="0.00" 
          placeholderTextColor={theme.colors.textMuted} 
          keyboardType="numeric" 
          value={amount} 
          onChangeText={setAmount} 
        />

        <Text style={styles.label}>Categoría</Text>
        <View style={styles.categoryContainer}>
          {currentCategories.map(cat => (
            <TouchableOpacity 
              key={cat} 
              style={[styles.categoryBadge, category === cat && styles.categoryBadgeActive]}
              onPress={() => setCategory(cat)}
            >
              <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Fecha</Text>
        {Platform.OS === 'web' ? (
          createElement('input', {
            type: 'date',
            value: date.toISOString().split('T')[0],
            onChange: (e: any) => {
              if (e.target.value) setDate(new Date(e.target.value + 'T12:00:00'));
            },
            style: {
              backgroundColor: theme.colors.surface,
              color: theme.colors.text,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: 12,
              padding: 16,
              fontSize: 16,
              width: '100%',
              cursor: 'pointer',
              outline: 'none',
            },
          })
        ) : (
          <>
            <TouchableOpacity style={styles.dateBtn} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.dateText}>{date.toLocaleDateString()}</Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={date}
                mode="date"
                display="default"
                onChange={(_, selectedDate) => {
                  setShowDatePicker(Platform.OS === 'ios');
                  if (selectedDate) setDate(selectedDate);
                }}
              />
            )}
          </>
        )}

        <Text style={styles.label}>Nota (Opcional)</Text>
        <TextInput 
          style={styles.input} 
          placeholder="Ej: Almuerzo de negocios" 
          placeholderTextColor={theme.colors.textMuted} 
          value={note} 
          onChangeText={setNote} 
        />

        <Text style={styles.label}>Comprobante (Opcional)</Text>
        <TouchableOpacity style={styles.imageBtn} onPress={handlePickImage}>
          <Text style={styles.dateText}>{receiptUri ? 'Modificar comprobante seleccionado' : 'Adjuntar foto o recibo'}</Text>
        </TouchableOpacity>
        {receiptUri ? <Image source={{ uri: receiptUri }} style={styles.imagePreview} /> : null}

        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={isLoading}>
          <Text style={styles.saveBtnText}>{isLoading ? 'Guardando...' : 'Guardar y Continuar'}</Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}
