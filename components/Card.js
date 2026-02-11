import React from 'react';
import { View, Text, StyleSheet } from 'react-native';


const COLORS = {
  primary: '#2D75E0', 
  background: '#FFFFFF', 
  textDark: '#111827', 
  textGray: '#4B5563', 
  income: '#10B981', 
  expense: '#EF4444', 
};


const Card = ({ title, value, color = COLORS.primary, style }) => {
  
  
  return (
    <View style={[styles.card, { backgroundColor: color }, style]}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );

  /* // Opção 2: Card de Fundo Branco (Usado para Cartões de Detalhes)
  
  return (
    <View style={[styles.card, styles.cardWhite, { borderColor: color }, style]}>
      <Text style={[styles.title, styles.titleDark]}>{title}</Text>
      <Text style={[styles.value, { color: COLORS.textDark }]}>{value}</Text>
    </View>
  );
  */
};

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 12,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  title: {
    fontSize: 14,
    color: COLORS.background, 
    marginBottom: 5,
    opacity: 0.9,
    fontWeight: '500',
  },
  value: {
    fontSize: 32,
    fontWeight: '800', 
    color: COLORS.background,
  },

  cardWhite: {
    backgroundColor: COLORS.background,
    borderLeftWidth: 5,
    borderWidth: 1, 
    borderColor: '#E5E7EB',
  },
  titleDark: {
    color: COLORS.textGray,
    opacity: 1,
  }
});

export default Card;