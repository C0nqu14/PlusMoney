import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, Platform, Switch } from 'react-native';
import Input from '../components/Input';
import Button from '../components/Button';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useData } from '../context/DataContext';
import DropDownPicker from 'react-native-dropdown-picker'; 
import DateTimePicker from '@react-native-community/datetimepicker';
import { AntDesign } from '@expo/vector-icons';
import { format } from 'date-fns';

const COLORS = {
  primary: '#2D75E0', 
  background: '#FFFFFF',
  textDark: '#111827', 
  textGray: '#4B5563', 
  inputBackground: '#F0F3F7', 
  income: '#10B981', 
  expense: '#EF4444', 
};

const TransactionFormScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { addTransaction, updateTransaction, categories, dataLoading } = useData();
  
  const existingTransaction = route.params?.transaction || null;
  const isEditing = !!existingTransaction;

  const [type, setType] = useState(existingTransaction?.type || 'despesa');
  const [value, setValue] = useState(existingTransaction?.value ? parseFloat(existingTransaction.value).toFixed(2).replace('.', ',') : '');
  const [category, setCategory] = useState(existingTransaction?.category_id || null);
  const [description, setDescription] = useState(existingTransaction?.description || '');
  const [date, setDate] = useState(existingTransaction ? new Date(existingTransaction.date) : new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  
  const [categoryOpen, setCategoryOpen] = useState(false);
  
  const categoryItems = useMemo(() => {
    const filteredCategories = categories.filter(c => c.type === type);
    
    return filteredCategories.map(c => ({
        label: c.name, 
        value: c.id,   
        icon: () => (
            <AntDesign 
                name={c.icon || (type === 'despesa' ? 'minuscircle' : 'pluscircle')} 
                size={18} 
                color={c.color || (type === 'despesa' ? COLORS.expense : COLORS.income)} 
                style={{marginRight: 8}}
            />
        ),
    }));
  }, [categories, type]);
  

  useEffect(() => {
    const currentCategoryIsValid = categoryItems.some(item => item.value === category);

    if (!currentCategoryIsValid) {
      
      if (categoryItems.length > 0) {
        setCategory(categoryItems[0].value);
      } else {
        setCategory(null);
      }
    }
  }, [type, categoryItems]); 

 
  const handleDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || date;
    setShowDatePicker(Platform.OS === 'ios');
    setDate(currentDate);
  };
  
  const handleSubmit = async () => {
    
    const parsedValue = parseFloat(value.replace(',', '.')); 
    
    if (isNaN(parsedValue) || parsedValue <= 0) {
      Alert.alert('Erro', 'O valor deve ser um número positivo e válido.');
      return;
    }
    if (!category) {
        Alert.alert('Erro', 'Por favor, selecione uma categoria.');
        return;
    }
    
    const transactionData = {
      type,
      value: parsedValue, 
      category_id: category,
      description: description || null,
      date: format(date, 'yyyy-MM-dd'),
    };

    let success = false;
    
    if (isEditing) {
      success = await updateTransaction(existingTransaction.id, transactionData);
      if (success) Alert.alert('Sucesso', 'Transação atualizada!');
    } else {
      success = await addTransaction(transactionData);
      if (success) Alert.alert('Sucesso', 'Transação adicionada!');
    }

    if (success) {
      navigation.goBack();
    }
  };

  return (
    <ScrollView 
        contentContainerStyle={styles.container} 
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled"
    > 
      <Text style={styles.title}>{isEditing ? 'Editar Transação' : 'Adicionar Transação'}</Text>
      
      <View style={styles.typeSelector}>
        <TouchableOpacity
          style={[styles.typeButton, type === 'receita' && styles.typeButtonActive]}
          onPress={() => setType('receita')}
        >
          <Text style={[styles.typeText, type === 'receita' ? styles.typeTextActive : styles.typeTextInactive]}>RECEITA</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeButton, type === 'despesa' && styles.typeButtonActive]}
          onPress={() => setType('despesa')}
        >
          <Text style={[styles.typeText, type === 'despesa' ? styles.typeTextActive : styles.typeTextInactive]}>DESPESA</Text>
        </TouchableOpacity>
      </View>

      <Input
        label="Valor (Kz)"
        placeholder="100,00"
        value={value}
        onChangeText={setValue}
        keyboardType="decimal-pad"
        customStyle={styles.inputStyle}
      />

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Categoria</Text>
        <DropDownPicker
            open={categoryOpen}
            value={category}
            items={categoryItems}
            setOpen={setCategoryOpen}
            setValue={setCategory}
            setItems={() => {}} 
            placeholder="Selecione a Categoria"
            zIndex={3000} 
            zIndexInverse={1000}
            style={[styles.inputStyle, { minHeight: 55, borderWidth: 0, paddingHorizontal: 15 }]}
            containerStyle={styles.dropdownContainer}
            dropDownContainerStyle={styles.dropdownMenu}
            labelStyle={{ color: COLORS.textDark, fontSize: 16 }}
            listItemLabelStyle={{ color: COLORS.textDark, fontSize: 16 }}
            selectedItemLabelStyle={{ fontWeight: '600' }}
            listMode="SCROLLVIEW" 
            key={type} 
        />
        
        {categoryItems.length === 0 && (
           <Text style={styles.categoryWarning}>Você precisa criar uma categoria de {type} antes de continuar.</Text>
        )}
      </View>
      
      <Input
        label="Descrição (opcional)"
        placeholder="Ex: Pagamento de aluguel"
        value={description}
        onChangeText={setDescription}
        customStyle={styles.inputStyle}
      />
      
      <View style={styles.datePickerContainer}>
        <Text style={styles.label}>Data</Text>
        <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
          <Text style={styles.dateText}>{format(date, 'dd/MM/yyyy')}</Text>
          <AntDesign name="calendar" size={20} color={COLORS.textGray} />
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
            maximumDate={new Date()}
          />
        )}
      </View>


      <Button
        title={isEditing ? 'Salvar Alterações' : 'Adicionar Transação'}
        onPress={handleSubmit}
        loading={dataLoading}
        disabled={dataLoading || !value || !category || isNaN(parseFloat(value.replace(',', '.')))}
        customStyle={styles.buttonStyle}
      />
      <View style={{ marginTop: 10 }}>
        <Button
            title="Cancelar"
            onPress={() => navigation.goBack()}
            variant="secondary"
            customStyle={styles.buttonSecondaryStyle}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 25,
    backgroundColor: COLORS.background, 
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 30, 
    marginTop: 10,
  },
  typeSelector: {
    flexDirection: 'row',
    marginBottom: 25,
    backgroundColor: COLORS.inputBackground,
    borderRadius: 10,
    overflow: 'hidden',
  },
  typeButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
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
  
  inputGroup: {
    marginBottom: 25,
    width: '100%',
    zIndex: 3000, 
  },
  label: {
    fontSize: 14,
    color: COLORS.textDark, 
    marginBottom: 8,
    fontWeight: '600',
  },
  inputStyle: { 
    backgroundColor: COLORS.inputBackground,
    borderRadius: 10,
    paddingVertical: 14,
    borderWidth: 0,
    marginBottom: 0, 
  },
  dropdownContainer: {
    height: 55,
  },
  dropdownMenu: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.inputBackground, 
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 0, 
  },
  categoryWarning: {
    color: COLORS.expense,
    marginTop: 5,
    fontSize: 12,
  },
  
  datePickerContainer: {
    marginBottom: 25,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 55,
    backgroundColor: COLORS.inputBackground, 
    borderRadius: 10,
    paddingHorizontal: 18,
    borderWidth: 0, 
  },
  dateText: {
    fontSize: 16,
    color: COLORS.textDark,
  },
  buttonStyle: {
    backgroundColor: COLORS.primary,
    borderRadius: 10, 
    paddingVertical: 15, 
    marginTop: 10,
  },
  buttonSecondaryStyle: {
    borderColor: COLORS.primary,
    borderWidth: 1,
  }
});

export default TransactionFormScreen;