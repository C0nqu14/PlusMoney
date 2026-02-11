import React from 'react';
import { TextInput, StyleSheet, View, Text } from 'react-native';


const COLORS = {
  textDark: '#111827', 
  inputBackground: '#F0F3F7', 
  labelColor: '#4B5563', 
  placeholder: '#9CA3AF', 
  borderColor: '#E5E7EB', 
};


const Input = ({ 
  label, 
  placeholder, 
  value, 
  onChangeText, 
  secureTextEntry = false, 
  keyboardType = 'default',
  customStyle = {} 
}) => {

  const inputStyles = [
    styles.input,
    customStyle 
  ];

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <TextInput
        style={inputStyles}
        placeholder={placeholder}
        placeholderTextColor={COLORS.placeholder}
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        paddingHorizontal={18} 
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 20, 
  },
  label: {
    fontSize: 14, 
    color: COLORS.labelColor, 
    marginBottom: 8, 
    fontWeight: '500', 
  },
  input: {
    minHeight: 55, 
    backgroundColor: COLORS.inputBackground, 
    borderRadius: 10,
    fontSize: 16,
    color: COLORS.textDark,
    
    borderWidth: 0, 
    
  },
});

export default Input;