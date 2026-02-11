import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { AntDesign } from '@expo/vector-icons'; 


const COLORS = {
  primary: '#2D75E0', 
  background: '#FFFFFF', 
  textDark: '#111827', 
  textGray: '#4B5563', 
  income: '#10B981', 
  expense: '#EF4444', 
  cardBackground: '#FFFFFF', 
};


const TransactionItem = ({ transaction, onEdit, onDelete }) => {
  const isExpense = transaction.type === 'despesa';
  
 
  const displayValue = parseFloat(transaction.value).toLocaleString('pt-AO', {
    style: 'currency',
    currency: 'AOA',
  }).replace('AOA', 'Kz '); 

  
  const categoryName = transaction.category_name || 'Sem Categoria';
  const categoryIcon = transaction.category_icon || (isExpense ? 'minuscircle' : 'pluscircle');
  const categoryColor = transaction.category_color || (isExpense ? COLORS.expense : COLORS.income);

  
  const dateFormatted = new Date(transaction.date).toLocaleDateString('pt-AO');
  
  
  const valueColor = isExpense ? COLORS.expense : COLORS.income; 

  return (
    
    <View style={styles.itemContainer}>
      
     
      <View style={styles.leftContent}>
        <View style={[styles.iconCircle, { backgroundColor: categoryColor }]}>
            <AntDesign name={categoryIcon} size={18} color={COLORS.background} />
        </View>
        
        <View style={styles.textContainer}>
          
          <Text style={styles.description} numberOfLines={1}>{transaction.description || 'Sem Descrição'}</Text> 
          
          
          <Text style={styles.categoryText}>
            {categoryName} • {dateFormatted}
          </Text>
        </View>
      </View>

      
      <View style={styles.rightContent}>
        <Text style={[styles.value, { color: valueColor }]}>
          {isExpense ? '-' : '+'} {displayValue}
        </Text>
        
        
        <View style={styles.actions}>
          <TouchableOpacity onPress={() => onEdit(transaction)} style={styles.actionButton}>
            <AntDesign name="edit" size={16} color={COLORS.primary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => onDelete(transaction.id)} style={styles.actionButton}>
            <AntDesign name="delete" size={16} color={COLORS.expense} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.cardBackground, 
    padding: 15,
    borderRadius: 12, 
    marginBottom: 10, 
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20, 
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15, 
    borderWidth: 2,
    borderColor: COLORS.background, 
  },
  textContainer: {
    flexShrink: 1, 
  },
  description: {
    fontSize: 16,
    fontWeight: '700', 
    color: COLORS.textDark,
  },
  categoryText: {
    fontSize: 13,
    color: COLORS.textGray,
    marginTop: 2,
    fontWeight: '500',
  },
  rightContent: {
    alignItems: 'flex-end',
    minWidth: 100, 
    marginLeft: 10,
  },
  value: {
    fontSize: 16,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    marginTop: 5,
  },
  actionButton: {
    marginLeft: 12, 
    padding: 2,
  }
});

export default TransactionItem;