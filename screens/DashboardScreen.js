import React, { useMemo, useState } from 'react'; 
import { 
    View, 
    Text, 
    StyleSheet, 
    ScrollView, 
    SafeAreaView, 
    ActivityIndicator, 
    TouchableOpacity, 
    RefreshControl,
} from 'react-native';

import { useAuth } from '../context/AuthContext'; 
import { useData } from '../context/DataContext'; 
import { AntDesign, Ionicons } from '@expo/vector-icons'; 
import { useNavigation } from '@react-navigation/native';
import FilterModal from '../components/FilterModal'; 
import { subDays, startOfMonth, isWithinInterval, format } from 'date-fns'; 
import ptBR from 'date-fns/locale/pt-BR'; 
import TransactionItem from '../components/TransactionItem';


const PRIMARY_COLOR = '#2D75E0'; 
const INCOME_COLOR = '#10B981'; 
const EXPENSE_COLOR = '#EF4444';
const BACKGROUND_WHITE = '#FFFFFF'; 
const TEXT_DARK = '#111827';
const TEXT_GRAY = '#4B5563';
const CARD_BG = '#F0F3F7'; 


const CATEGORY_COLORS = ['#06B6D4', '#6366F1', '#F59E0B', '#EF4444', '#10B981'];



const SpendingBreakdownCard = ({ data, totalExpenses, formatCurrency, navigation }) => {
    
    const topCategories = data.slice(0, 3);
    const hasExpenses = totalExpenses > 0;

    
    const totalOther = data.slice(3).reduce((sum, item) => sum + item.value, 0);
    
    
    const otherPercentage = hasExpenses ? (totalOther / totalExpenses) * 100 : 0;
    
    
    const barData = [
        ...topCategories,
        ...(totalOther > 0 ? [{ 
            label: 'Outros', 
            value: totalOther, 
            color: TEXT_GRAY, 
            percentage: otherPercentage 
        }] : [])
    ];

    return (
        <View style={chartStyles.chartContainer}>
            <Text style={chartStyles.chartTitle}>Análise de Despesas por Categoria</Text>
            
            {hasExpenses ? (
                <View>
                
                    <View style={chartStyles.barContainer}>
                        {barData.map((item, index) => (
                            <View 
                                key={index} 
                                style={[
                                    chartStyles.barSegment, 
                                    { 
                                        backgroundColor: item.color,
                                       
                                        width: `${Math.max(item.percentage, 1)}%` 
                                    }
                                ]} 
                            />
                        ))}
                    </View>

                   
                    <Text style={chartStyles.totalExpensesText}>
                        Total de Despesas: <Text style={{ color: EXPENSE_COLOR, fontWeight: '700' }}>{formatCurrency(totalExpenses)}</Text>
                    </Text>

                    
                    <View style={chartStyles.legendArea}>
                        {topCategories.map((item, index) => (
                            <View key={item.label} style={chartStyles.legendItem}>
                                <View style={chartStyles.legendDetail}>
                                    <View style={[chartStyles.legendDot, { backgroundColor: item.color }]} />
                                    <Text style={chartStyles.legendText} numberOfLines={1}>{item.label}</Text>
                                </View>
                                <Text style={chartStyles.legendValue}>
                                    {item.percentage.toLocaleString('pt-AO', { maximumFractionDigits: 0 })}%
                                </Text>
                            </View>
                        ))}
                      
                        {totalOther > 0 && (
                             <View style={chartStyles.legendItem}>
                                <View style={chartStyles.legendDetail}>
                                    <View style={[chartStyles.legendDot, { backgroundColor: TEXT_GRAY }]} />
                                    <Text style={chartStyles.legendText}>Outros</Text>
                                </View>
                                <Text style={chartStyles.legendValue}>
                                    {otherPercentage.toLocaleString('pt-AO', { maximumFractionDigits: 0 })}%
                                </Text>
                            </View>
                        )}
                        
                    </View>
                    
                </View>
            ) : (
                
                <View style={chartStyles.emptyContent}>
                    <Ionicons name="stats-chart-outline" size={32} color={TEXT_GRAY} />
                    <Text style={chartStyles.emptyText}>Adicione despesas para ver a análise de gastos.</Text>
                </View>
            )}

       
            <TouchableOpacity 
                style={chartStyles.addButton} 
                onPress={() => navigation.navigate('TransactionForm')}
            >
                 <AntDesign name="plus" size={16} color={BACKGROUND_WHITE} />
            </TouchableOpacity>
        </View>
    );
};



const DEFAULT_FILTERS = {
    type: null, 
    period: '30d', 
    status: null, 
};

const DashboardScreen = () => {
  const navigation = useNavigation();
  const { user, signOut, loading: authLoading } = useAuth();
  const { 
    transactions, 
    dataLoading, 
    deleteTransaction, 
    fetchInitialData,
  } = useData(); 
  
  const [isFilterModalVisible, setFilterModalVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState(DEFAULT_FILTERS);

  const formatCurrency = (value) => {
    
    return parseFloat(value).toLocaleString('pt-AO', { 
        style: 'currency', 
        currency: 'AOA' 
    }).replace('AOA', 'Kz '); 
  };

  const getPeriodDates = (period) => {
    const now = new Date();
    
    if (period === '30d') {
        return { start: startOfMonth(now), end: now }; 
    }
    
    switch (period) {
        case '7d':
            return { start: subDays(now, 7), end: now };
        case '90d':
            return { start: subDays(now, 90), end: now };
        case '365d':
            return { start: subDays(now, 365), end: now };
        default:
            return { start: new Date(0), end: now }; 
    }
  };

  const filteredTransactions = useMemo(() => {
    let filtered = transactions;
    const { start, end } = getPeriodDates(activeFilters.period);
    
    
    filtered = filtered.filter(t => {
        const transactionDate = new Date(t.date);
        return isWithinInterval(transactionDate, { start, end });
    });
    
   
    if (activeFilters.type) {
        filtered = filtered.filter(t => t.type === activeFilters.type);
    }
    
   
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    return filtered;
  }, [transactions, activeFilters]);

 
  const { totalBalance, totalIncome, totalExpenses, expensesByCategory } = useMemo(() => {
    let income = 0;
    let expenses = 0;
    const categories = {};

    filteredTransactions.forEach(t => {
      const value = parseFloat(t.value); 
      if (t.type === 'receita') {
        income += value;
      } else if (t.type === 'despesa') {
        expenses += value;
        const categoryName = t.category || 'Outros';
        categories[categoryName] = (categories[categoryName] || 0) + value;
      }
    });

    
    const chartData = Object.keys(categories).map((category, index) => ({
        label: category,
        value: categories[category],
        color: CATEGORY_COLORS[index % CATEGORY_COLORS.length], 
        percentage: (categories[category] / expenses) * 100 
    })).sort((a, b) => b.value - a.value); 

    return {
      totalIncome: income,
      totalExpenses: expenses,
      totalBalance: income - expenses,
      expensesByCategory: chartData,
    };
  }, [filteredTransactions]);


  const handleEdit = (transaction) => { navigation.navigate('TransactionForm', { transaction }); };
  const handleDelete = (id) => { deleteTransaction(id); };
  const handleApplyFilters = (filters) => { setActiveFilters(filters); setFilterModalVisible(false); };

  if (dataLoading && transactions.length === 0) {
    return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={PRIMARY_COLOR} />
            <Text style={{ marginTop: 10, color: TEXT_GRAY }}>Carregando seus dados...</Text>
        </View>
    );
  }

  return (
    
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        style={styles.scrollViewContent}
        refreshControl={
           
            <RefreshControl refreshing={dataLoading} onRefresh={fetchInitialData} tintColor={PRIMARY_COLOR} />
        }
      >
       
        <View style={styles.newHeader}>
            <Text style={styles.newHeaderTitle}>Início</Text>
            
            <TouchableOpacity onPress={() => navigation.navigate('Settings')}> 
                 <AntDesign name="setting" size={24} color={TEXT_DARK} />
            </TouchableOpacity>
        </View>

        
        <View style={styles.balanceSection}>
            <Text style={styles.balanceLabel}>Saldo Atual</Text>
            <Text style={styles.balanceValue}>{formatCurrency(totalBalance)}</Text>
        </View>
        
        
        <View style={styles.summaryContainer}>
            
            <View style={styles.summaryCardWrapper}>
                <View style={styles.summaryCardInner}>
                    <Text style={styles.summaryCardTitle}>Entradas</Text>
                    <Text style={[styles.summaryCardValue, { color: INCOME_COLOR }]}>
                        {formatCurrency(totalIncome)}
                    </Text>
                </View>
            </View>
            {/* Saída Card */}
            <View style={styles.summaryCardWrapper}>
                <View style={styles.summaryCardInner}>
                    <Text style={styles.summaryCardTitle}>Saídas</Text>
                    <Text style={[styles.summaryCardValue, { color: EXPENSE_COLOR }]}>
                        {formatCurrency(totalExpenses)}
                    </Text>
                </View>
            </View>
        </View>

        
        <SpendingBreakdownCard 
            data={expensesByCategory} 
            totalExpenses={totalExpenses} 
            formatCurrency={formatCurrency}
            navigation={navigation}
        />

        
        <View style={styles.transactionsListContainer}>
            <Text style={styles.sectionTitle}>Transações Recentes</Text>
            
            {dataLoading && transactions.length > 0 ? (
                <ActivityIndicator size="small" color={PRIMARY_COLOR} style={{ marginVertical: 20 }} />
            ) : filteredTransactions.length > 0 ? ( 
                filteredTransactions.slice(0, 5).map(t => ( 
                    <TransactionItem 
                        key={t.id} 
                        transaction={t} 
                        onEdit={handleEdit} 
                        onDelete={handleDelete}
                    />
                ))
            ) : (
                <Text style={styles.noDataText}>Nenhuma transação encontrada no período selecionado.</Text>
            )}
            
           
            {filteredTransactions.length > 5 && (
                <TouchableOpacity style={styles.viewAllButton} onPress={() => navigation.navigate('Reports', { initialTab: 'list' })}>
                    <Text style={styles.viewAllButtonText}>Ver todas as transações</Text>
                </TouchableOpacity>
            )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
      
      
      <FilterModal
        visible={isFilterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        currentFilters={activeFilters}
        onApplyFilters={handleApplyFilters}
      />
      
    
      <TouchableOpacity 
          style={styles.fab} 
          onPress={() => navigation.navigate('TransactionForm')}
      >
          <AntDesign name="plus" size={24} color={BACKGROUND_WHITE} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1, 
        backgroundColor: BACKGROUND_WHITE, 
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: BACKGROUND_WHITE,
    },
    scrollViewContent: {
        flexGrow: 1,
    },
   
    newHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 27, 
    },
    newHeaderTitle: {
        fontSize: 26, 
        fontWeight: '800', 
        color: TEXT_DARK,
    },
  
    balanceSection: {
        paddingHorizontal: 20,
        marginTop: 10,
        marginBottom: 30,
    },
    balanceLabel: {
        fontSize: 16,
        color: TEXT_GRAY,
        fontWeight: '500',
        marginBottom: 5,
    },
    balanceValue: {
        fontSize: 38, 
        fontWeight: '800',
        color: TEXT_DARK,
    },
    
    summaryContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 30,
    },
    summaryCardWrapper: {
        width: '48%',
        backgroundColor: CARD_BG, 
        borderRadius: 15, 
        padding: 20,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    summaryCardTitle: {
        fontSize: 14,
        color: TEXT_GRAY,
        marginBottom: 4,
    },
    summaryCardValue: {
        fontSize: 20, 
        fontWeight: '800',
    },
 
    transactionsListContainer: {
        paddingHorizontal: 20,
        marginTop: 10,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: TEXT_DARK,
        marginBottom: 15,
    },
    viewAllButton: {
        marginTop: 15,
        alignItems: 'center',
        padding: 10,
    },
    viewAllButtonText: {
        color: PRIMARY_COLOR,
        fontWeight: '600',
    },
    noDataText: {
        textAlign: 'center',
        color: TEXT_GRAY,
        padding: 30,
        borderRadius: 15,
        backgroundColor: CARD_BG,
    },
    
    fab: {
        position: 'absolute',
        width: 60,
        height: 60,
        alignItems: 'center',
        justifyContent: 'center',
        right: 30,
        bottom: 90, 
        backgroundColor: PRIMARY_COLOR, 
        borderRadius: 30,
        elevation: 8, 
        shadowColor: PRIMARY_COLOR,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
    },
});


const chartStyles = StyleSheet.create({
    chartContainer: {
        backgroundColor: BACKGROUND_WHITE,
        borderRadius: 15,
        padding: 20,
        marginHorizontal: 20,
        marginBottom: 30,
        
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        position: 'relative',
    },
    chartTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: TEXT_DARK,
        marginBottom: 20,
    },
    emptyContent: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: CARD_BG,
        borderRadius: 10,
        padding: 30,
    },
    emptyText: {
        marginTop: 8,
        fontSize: 14,
        color: TEXT_GRAY,
        textAlign: 'center',
    },
 
    barContainer: {
        flexDirection: 'row',
        height: 12,
        backgroundColor: CARD_BG,
        borderRadius: 6,
        overflow: 'hidden',
        marginBottom: 15,
    },
    barSegment: {
        height: '100%',
        minWidth: 1, 
    },
    totalExpensesText: {
        fontSize: 14,
        color: TEXT_DARK,
        fontWeight: '600',
        marginBottom: 20,
        textAlign: 'center',
    },
  
    legendArea: {
       
    },
    legendItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
        paddingVertical: 5,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6', 
    },
    legendDetail: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    legendDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 10,
    },
    legendText: {
        fontSize: 14,
        color: TEXT_DARK,
        fontWeight: '500',
        flexShrink: 1,
    },
    legendValue: {
        fontSize: 14,
        fontWeight: '700',
        color: PRIMARY_COLOR, 
    },
    addButton: {
        position: 'absolute',
        top: 20,
        right: 20,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: PRIMARY_COLOR,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
    },
});


export default DashboardScreen;