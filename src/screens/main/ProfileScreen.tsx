import React, { useState } from 'react';
import { Platform, View, Text, StyleSheet, useColorScheme, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { auth } from '../../config/firebase';
import { signOut } from 'firebase/auth';
import { getTheme } from '../../theme';
import { useTransactionStore } from '../../store/useTransactionStore';

export default function ProfileScreen() {
  const theme = getTheme(useColorScheme());
  const { transactions } = useTransactionStore();
  const [isExporting, setIsExporting] = useState(false);

  const handleLogout = () => {
    signOut(auth);
  };

  const generatePDF = async () => {
    setIsExporting(true);
    try {
      const currentDate = new Date();
      const currentMonth = currentDate.getMonth();
      const currentYear = currentDate.getFullYear();
      const month = currentDate.toLocaleString('es', { month: 'long', year: 'numeric' });

      const monthlyTransactions = transactions.filter(t => {
        const txDate = new Date(t.date);
        return txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;
      });

      let income = 0;
      let expense = 0;
      const rows = monthlyTransactions.map(t => {
        if (t.type === 'income') income += t.amount;
        else expense += t.amount;

        const date = new Date(t.date).toLocaleDateString('es');
        const amountStr = t.type === 'income' ? `+$${t.amount.toFixed(2)}` : `-$${t.amount.toFixed(2)}`;
        const color = t.type === 'income' ? 'green' : 'red';

        return `
          <tr>
            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${date}</td>
            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${t.category}</td>
            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${t.note || '-'}</td>
            <td style="padding: 8px; border-bottom: 1px solid #ddd; color: ${color}; font-weight: bold;">${amountStr}</td>
          </tr>
        `;
      }).join('');

      const htmlInfo = `
        <html>
          <head>
            <style>
              body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; color: #333; }
              h1 { color: #4F46E5; text-align: center; }
              .summary { display: flex; justify-content: space-around; background: #f3f4f6; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
              .box { text-align: center; }
              .box h3 { margin: 0; color: #6b7280; font-size: 14px; }
              .box p { margin: 5px 0 0; font-size: 20px; font-weight: bold; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th { text-align: left; padding: 8px; border-bottom: 2px solid #4F46E5; color: #4F46E5; }
            </style>
          </head>
          <body>
            <h1>Reporte de WalletTrack</h1>
            <p style="text-align: center; margin-bottom: 30px;">Reporte mensual de <strong>${month}</strong></p>
            
            <div class="summary">
              <div class="box">
                <h3>Total Ingresos</h3>
                <p style="color: green;">+$${income.toFixed(2)}</p>
              </div>
              <div class="box">
                <h3>Total Gastos</h3>
                <p style="color: red;">-$${expense.toFixed(2)}</p>
              </div>
              <div class="box">
                <h3>Balance Actual</h3>
                <p>$${(income - expense).toFixed(2)}</p>
              </div>
            </div>

            <h2>Desglose de Transacciones</h2>
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Categoría</th>
                  <th>Nota</th>
                  <th>Monto</th>
                </tr>
              </thead>
              <tbody>
                ${rows || '<tr><td colspan="4" style="text-align: center; padding: 20px; color: #6b7280;">No hay transacciones registradas este mes</td></tr>'}
              </tbody>
            </table>
          </body>
        </html>
      `;

      if (Platform.OS === 'web') {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
          printWindow.document.write(htmlInfo);
          printWindow.document.close();
          printWindow.focus();
          setTimeout(() => printWindow.print(), 500);
        }
      } else {
        const { uri } = await Print.printToFileAsync({ html: htmlInfo });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
        } else {
          Alert.alert('Error', 'No pudimos abrir el diálogo para compartir el PDF.');
        }
      }
    } catch (e: any) {
      Alert.alert('Error', 'No se pudo generar el PDF: ' + e.message);
    } finally {
      setIsExporting(false);
    }
  };

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.colors.background, padding: theme.spacing.lg },
    header: { alignItems: 'center', marginBottom: theme.spacing.xxl, marginTop: theme.spacing.xl },
    emailText: { color: theme.colors.text, fontSize: 20, fontWeight: 'bold', marginTop: theme.spacing.sm },
    section: { backgroundColor: theme.colors.surface, borderRadius: theme.borderRadius.lg, padding: theme.spacing.md, marginBottom: theme.spacing.lg, borderWidth: 1, borderColor: theme.colors.border },
    btnRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: theme.spacing.md },
    btnText: { color: theme.colors.text, fontSize: 16, marginLeft: 15, flex: 1, fontWeight: '600' },
    btnBorder: { borderBottomWidth: 1, borderBottomColor: theme.colors.border },
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="person-circle" size={80} color={theme.colors.primary} />
        <Text style={styles.emailText}>{auth.currentUser?.email}</Text>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={[styles.btnRow, styles.btnBorder]} onPress={generatePDF} disabled={isExporting}>
          <Ionicons name="document-text" size={24} color={theme.colors.primary} />
          <Text style={styles.btnText}>{isExporting ? 'Generando PDF...' : 'Exportar Reporte Mensual (PDF)'}</Text>
          {isExporting ? <ActivityIndicator size="small" color={theme.colors.primary} /> : <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />}
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.btnRow} onPress={handleLogout}>
          <Ionicons name="log-out" size={24} color={theme.colors.danger} />
          <Text style={[styles.btnText, { color: theme.colors.danger }]}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
