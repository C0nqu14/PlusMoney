import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions, ActivityIndicator, TouchableOpacity, Platform, StatusBar, Alert } from 'react-native';
import { PieChart } from 'react-native-chart-kit';
import { useData } from '../context/DataContext';
import { AntDesign } from '@expo/vector-icons';
import { subMonths, startOfMonth, endOfMonth, format, isWithinInterval } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR'; 
import { SafeAreaView } from 'react-native-safe-area-context'; 

const screenWidth = Dimensions.get('window').width;


const COLORS = {
  primary: '#2D75E0',
  background: '#FFFFFF', 
  pageBackground: '#F0F3F7', 
  textDark: '#111827', 
  textGray: '#4B5563', 
  inputBackground: '#F0F3F7',
  income: '#10B981', 
  expense: '#EF4444', 
};


const chartConfig = {
  backgroundColor: COLORS.background,
  backgroundGradientFrom: COLORS.background,
  backgroundGradientTo: COLORS.background,
  decimalPlaces: 0, 
  color: (opacity = 1) => `rgba(45, 117, 224, ${opacity})`, 
  labelColor: (opacity = 1) => `rgba(17, 24, 39, ${opacity})`, 
  propsForLabels: {
    fontSize: 12,
    fontWeight: 'bold',
  }
};

const ReportsScreen = () => {
  const { transactions, dataLoading, categories } = useData();
  const [selectedType, setSelectedType] = useState('despesa'); 
  const [selectedIndex, setSelectedIndex] = useState(null); 
  
  const now = new Date();
  const currentMonthEnd = endOfMonth(now);
  
  const [currentDate, setCurrentDate] = useState(currentMonthEnd);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  
  const goToNextMonth = () => {
    if (format(currentDate, 'yyyy-MM') === format(currentMonthEnd, 'yyyy-MM')) return;
    setCurrentDate(subMonths(currentDate, -1));
  };

  const goToPreviousMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };
  
  const formattedMonth = format(currentDate, 'MMMM yyyy', { locale: ptBR });
  const isCurrentMonth = format(currentDate, 'yyyy-MM') === format(currentMonthEnd, 'yyyy-MM');


  const aggregatedData = useMemo(() => {
    if (dataLoading) return [];

    const filteredTransactions = transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return t.type === selectedType && isWithinInterval(transactionDate, { start: monthStart, end: monthEnd });
    });

    const totalByType = filteredTransactions.reduce((acc, t) => acc + parseFloat(t.value), 0);
    
    const categoryTotals = filteredTransactions.reduce((acc, t) => {
      const categoryId = t.category_id;
      const value = parseFloat(t.value);
      
      acc[categoryId] = (acc[categoryId] || 0) + value;
      return acc;
    }, {});

   
    return Object.keys(categoryTotals).map((categoryId, index) => {
      const category = categories.find(c => c.id === categoryId);
      const value = categoryTotals[categoryId];
      
      const color = category?.color || (selectedType === 'receita' ? COLORS.income : COLORS.expense);
      
      const percentage = totalByType > 0 ? (value / totalByType * 100).toFixed(0) : 0;
      
      return {
        name: `${category?.name || 'Sem Categoria'} (${percentage}%)`,
        value: value,
        color: color,
        legendFontColor: COLORS.textDark,
        legendFontSize: 12,
      };
    }).sort((a, b) => b.value - a.value); 

  }, [transactions, dataLoading, categories, selectedType, currentDate]);

 
  const formatCurrency = (value) => {
    return parseFloat(value).toLocaleString('pt-AO', { 
        style: 'currency', 
        currency: 'AOA' 
    }).replace('AOA', 'Kz '); 
  };
  
 
  const handleSliceClick = (data, index) => {
    const newIndex = selectedIndex === index ? null : index;
    setSelectedIndex(newIndex);
    
    Alert.alert(
      data.name.split(' (')[0], 
      `Valor: ${formatCurrency(data.value)}\nPercentual: ${data.name.split('(')[1].replace(')', '')}`,
      [{ text: 'OK' }]
    );
  };

  
  if (dataLoading) {
    return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={{ marginTop: 10, color: COLORS.textDark }}>Calculando relatórios...</Text>
        </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
        <ScrollView style={styles.container}>
        
        
        <Text style={styles.mainTitle}>Relatórios de Análise</Text>

      
        <View style={styles.monthSelectorContainer}>
          <TouchableOpacity onPress={goToPreviousMonth} style={styles.monthButton}>
            <AntDesign name="left" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.monthText}>{formattedMonth}</Text>
          <TouchableOpacity 
            onPress={goToNextMonth} 
            disabled={isCurrentMonth}
            style={styles.monthButton}
          >
            <AntDesign name="right" size={20} color={isCurrentMonth ? COLORS.textGray : COLORS.primary} />
          </TouchableOpacity>
        </View>

        
        <View style={styles.typeSelector}>
            <TouchableOpacity
                style={[styles.typeButton, selectedType === 'despesa' && styles.typeButtonActive]}
                onPress={() => {
                    setSelectedType('despesa');
                    setSelectedIndex(null); 
                }}
            >
                <Text style={[styles.typeText, selectedType === 'despesa' ? styles.typeTextActive : styles.typeTextInactive]}>
                    DESPESA
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[styles.typeButton, selectedType === 'receita' && styles.typeButtonActive]}
                onPress={() => {
                    setSelectedType('receita');
                    setSelectedIndex(null);
                }}
            >
                <Text style={[styles.typeText, selectedType === 'receita' ? styles.typeTextActive : styles.typeTextInactive]}>
                    RECEITA
                </Text>
            </TouchableOpacity>
        </View>
        
        
        <View style={styles.chartArea}>
            <Text style={styles.chartTitle}>Distribuição de {selectedType.toUpperCase()}</Text>
            {aggregatedData.length > 0 ? (
                <PieChart
                    data={aggregatedData}
                    width={screenWidth - 40}
                    height={220}
                    chartConfig={chartConfig}
                    accessor="value"
                    backgroundColor="transparent"
                    paddingLeft="0" 
                    center={[screenWidth / 4, 0]} 
                    absolute 
                    
                
                />
            ) : (
                <Text style={styles.noDataText}>
                    Nenhuma {selectedType} registrada para {formattedMonth}.
                </Text>
            )}
        </View>
        
        <Text style={styles.detailTitle}>Detalhes por Categoria ({selectedType.toUpperCase()})</Text>
        <View style={styles.detailList}>
            {aggregatedData.length > 0 ? (
                aggregatedData.map((item, index) => (
                    <TouchableOpacity 
                        key={index} 
                        onPress={() => handleSliceClick(item, index)}
                        style={[
                            styles.detailItem,
                            selectedIndex === index && styles.detailItemActive
                        ]}
                    >
                        <View style={[styles.detailColor, { backgroundColor: item.color }]} />
                        <Text style={styles.detailName}>{item.name.split(' (')[0]}</Text>
                        <Text style={styles.detailValue}>
                            {formatCurrency(item.value)}
                        </Text>
                    </TouchableOpacity>
                ))
            ) : (
                <Text style={styles.noDataTextList}>
                    Nenhuma categoria encontrada para este período.
                </Text>
            )}
        </View>

        <View style={{ height: 50 }} />
        </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({

  container: {
    flex: 1,
    paddingHorizontal: 20,
    backgroundColor: COLORS.pageBackground, 
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.pageBackground,
    paddingTop: 50,
  },

  mainTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 20,
    marginTop: 15,
  },

  monthSelectorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.background,
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.41,
  },
  monthButton: {
    padding: 5,
  },
  monthText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textDark,
    textTransform: 'capitalize',
  },

  typeSelector: {
    flexDirection: 'row',
    marginBottom: 20,
    backgroundColor: COLORS.inputBackground, 
    borderRadius: 10,
    overflow: 'hidden',
  },
  typeButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 8,
  },
  typeButtonActive: {
    backgroundColor: COLORS.background, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 2,
    margin: 3, 
    borderRadius: 8,
  },
  typeText: {
    fontWeight: '700',
    fontSize: 14,
  },
  typeTextActive: {
    color: COLORS.primary, 
  },
  typeTextInactive: {
    color: COLORS.textGray, 
  },

  chartArea: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingVertical: 20,
    paddingHorizontal: 10,
    marginBottom: 30,
    alignItems: 'flex-start', 
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.41,
    minHeight: 250,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 10,
    paddingLeft: 10,
  },
  noDataText: {
    textAlign: 'center',
    color: COLORS.textGray,
    padding: 30,
    width: '100%',
  },

  detailTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 15,
  },
  detailList: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1.41,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  detailItemActive: {
      backgroundColor: '#E0E7FF', 
      borderRadius: 8,
      paddingHorizontal: 10,
      marginHorizontal: -10, 
      borderWidth: 1,
      borderColor: COLORS.primary,
  },
  detailColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 15,
  },
  detailName: {
    fontSize: 14,
    color: COLORS.textDark,
    flex: 1,
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  noDataTextList: {
    textAlign: 'center',
    color: COLORS.textGray,
    paddingVertical: 20,
  }
});

export default ReportsScreen;