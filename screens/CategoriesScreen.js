import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity, ActivityIndicator, TextInput, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context'; 
import { useData } from '../context/DataContext';
import { AntDesign } from '@expo/vector-icons';
import Button from '../components/Button';


const COLORS = {
  primary: '#2D75E0', 
  background: '#FFFFFF', 
  textDark: '#111827', 
  textGray: '#4B5563', 
  inputBackground: '#F0F3F7', 
  income: '#10B981', 
  expense: '#EF4444', 
  cardBorder: '#D1D5DB',
};



const COLOR_OPTIONS = [
    COLORS.primary, COLORS.income, COLORS.expense, 
    '#F59E0B', '#3B82F6', '#EC4899', 
    '#8B5CF6', '#06B6D4', COLORS.textGray,
];


const SUGGESTED_CATEGORIES = [
    { name: 'Renda de Casa', type: 'despesa', icon: 'home', color: '#3B82F6' },
    { name: 'Supermercado', type: 'despesa', icon: 'shoppingcart', color: '#EF4444' }, 
    { name: 'Combustível/Táxi', type: 'despesa', icon: 'car', color: '#F59E0B' },
    { name: 'Salário', type: 'receita', icon: 'bank', color: COLORS.income },
    { name: 'Rendimentos Extras', type: 'receita', icon: 'linechart', color: COLORS.primary },
    { name: 'Saúde/Farmácia', type: 'despesa', icon: 'heart', color: '#8B5CF6' },
];


const ICON_OPTIONS = [
  'tag', 'folder1', 'home', 'car', 'shoppingcart', 'wallet', 
  'bank', 'linechart', 'heart', 'book', 'gift', 'bulb1', 
  'camera', 'fork', 'tool', 'rocket1', 'mobile1', 'smileo' 
];


const CategoryItem = ({ category, onEdit, onDelete }) => (
  <View style={[styles.categoryItem, { borderLeftColor: category.color || COLORS.textGray }]}>
    <View style={styles.categoryInfo}>
      <View style={[styles.iconCircle, { backgroundColor: category.color || COLORS.textGray }]}>
        <AntDesign 
          name={category.icon || 'tag'} 
          size={18} 
          color={COLORS.background} 
        />
      </View>
      <Text style={styles.categoryName}>{category.name}</Text>
    </View>
    <View style={styles.categoryActions}>
      <Text style={[styles.categoryType, { color: category.type === 'receita' ? COLORS.income : COLORS.expense }]}>
        {category.type.toUpperCase()}
      </Text>
      <TouchableOpacity onPress={() => onEdit(category)} style={{ marginLeft: 15 }}>
        <AntDesign name="edit" size={20} color={COLORS.primary} />
      </TouchableOpacity>
      <TouchableOpacity onPress={() => onDelete(category.id)} style={{ marginLeft: 15 }}>
        <AntDesign name="delete" size={20} color={COLORS.expense} />
      </TouchableOpacity>
    </View>
  </View>
);

const CategoriesScreen = () => {
  const { categories, dataLoading, addCategory, updateCategory, deleteCategory } = useData();
  
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null); 
  const [name, setName] = useState('');
  const [type, setType] = useState('despesa');
  const [color, setColor] = useState(COLOR_OPTIONS[0]);
  const [icon, setIcon] = useState('tag');
  
  const isEditing = !!currentCategory;


  const startAdd = () => {
    setCurrentCategory(null);
    setName('');
    setType('despesa');
    setColor(COLOR_OPTIONS[0]);
    setIcon('tag');
    setIsFormVisible(true);
  };
  
  const startEdit = (category) => {
    setCurrentCategory(category);
    setName(category.name);
    setType(category.type);
    const initialColor = COLOR_OPTIONS.includes(category.color) ? category.color : COLOR_OPTIONS[0];
    setColor(initialColor);
    setIcon(category.icon || 'tag');
    setIsFormVisible(true);
  };
  
  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Erro', 'O nome da categoria é obrigatório.');
      return;
    }
    
    const categoryData = { name: name.trim(), type, color, icon };
    let success = false;
    
    if (isEditing) {
      success = await updateCategory(currentCategory.id, categoryData);
    } else {
      const exists = categories.some(c => c.name.toLowerCase() === name.trim().toLowerCase() && c.type === type);
      if (exists) {
        Alert.alert('Erro', `A categoria "${name}" (Tipo: ${type}) já existe.`);
        return;
      }
      success = await addCategory(categoryData);
    }
    
    if (success) {
      setIsFormVisible(false);
    }
  };

  const handleDelete = (id) => {
    Alert.alert(
      "Confirmar Exclusão",
      "Tem certeza que deseja excluir esta categoria? As transações relacionadas permanecerão.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Excluir", onPress: () => handleDeleteConfirmed(id), style: 'destructive' }
      ]
    );
  };
  
  const handleDeleteConfirmed = async (id) => {
      const success = await deleteCategory(id);
      if (success) {
          Alert.alert('Sucesso', 'Categoria excluída!');
      }
  }

  const applySuggestion = (suggestion) => {
      setName(suggestion.name);
      setType(suggestion.type);
      setColor(suggestion.color);
      setIcon(suggestion.icon);
  };



  const CategoryForm = (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>{isEditing ? 'Editar Categoria' : 'Nova Categoria'}</Text>
      
      
      {!isEditing && (
        <>
            <Text style={styles.label}>Sugestões Angolanas</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.suggestionSelectorContainer}>
                {SUGGESTED_CATEGORIES.map((s, index) => (
                    <TouchableOpacity
                        key={index}
                        onPress={() => applySuggestion(s)}
                        style={[styles.suggestionButton, { borderColor: s.type === 'receita' ? COLORS.income : COLORS.expense }]}
                    >
                        <AntDesign name={s.icon} size={16} color={s.type === 'receita' ? COLORS.income : COLORS.expense} style={{ marginRight: 5 }} />
                        <Text style={[styles.suggestionText, { color: s.type === 'receita' ? COLORS.income : COLORS.expense }]}>{s.name}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </>
      )}

    
      <TextInput
        style={styles.input}
        placeholder="Nome da Categoria (Ex: Transporte)"
        placeholderTextColor={COLORS.textGray}
        value={name}
        onChangeText={setName}
      />
      
    
      <View style={styles.typeSelectorForm}>
        <TouchableOpacity
          style={[styles.typeButtonForm, type === 'receita' && styles.typeButtonActiveForm]}
          onPress={() => setType('receita')}
        >
          <Text style={[styles.typeTextForm, type === 'receita' ? styles.typeTextActiveForm : styles.typeTextInactiveForm]}>RECEITA</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.typeButtonForm, type === 'despesa' && styles.typeButtonActiveForm]}
          onPress={() => setType('despesa')}
        >
          <Text style={[styles.typeTextForm, type === 'despesa' ? styles.typeTextActiveForm : styles.typeTextInactiveForm]}>DESPESA</Text>
        </TouchableOpacity>
      </View>
      
    
      <Text style={styles.label}>Cor</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorSelectorContainer}>
        {COLOR_OPTIONS.map((hexColor, index) => (
          <TouchableOpacity
            key={index}
            onPress={() => setColor(hexColor)}
            style={[
              styles.colorOption,
              { backgroundColor: hexColor },
              color === hexColor && styles.colorOptionActive,
            ]}
          />
        ))}
      </ScrollView>
      

      <Text style={styles.label}>Ícone</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconSelectorContainer}>
        {ICON_OPTIONS.map(iconName => (
          <TouchableOpacity
            key={iconName}
            onPress={() => setIcon(iconName)}
            style={[
              styles.iconOption,
              icon === iconName && styles.iconOptionActive,
              { 
                backgroundColor: icon === iconName ? color : COLORS.background, 
                borderColor: icon === iconName ? color : COLORS.cardBorder 
              }
            ]}
          >
            <AntDesign name={iconName} size={24} color={icon === iconName ? COLORS.background : COLORS.textGray} />
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Button title={isEditing ? 'Salvar' : 'Adicionar'} onPress={handleSave} loading={dataLoading} customStyle={styles.buttonPrimaryStyle} />
      <Button title="Cancelar" onPress={() => setIsFormVisible(false)} variant="secondary" customStyle={styles.buttonSecondaryStyle} />
    </View>
  );

  
  return (
    
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView contentContainerStyle={styles.container}>
        
        <Text style={styles.mainTitle}>Gerenciar Categorias</Text>
        
        <Button 
          title="Criar Nova Categoria" 
          onPress={startAdd} 
          variant="primary" 
          customStyle={styles.createButton}
          disabled={isFormVisible}
        />

        {isFormVisible && CategoryForm}

        <View style={styles.categoryListContainer}>
            <Text style={styles.listHeader}>Categorias Existentes</Text>
            
            {dataLoading && !isFormVisible ? (
                <ActivityIndicator size="large" color={COLORS.primary} style={{ marginVertical: 30 }} />
            ) : categories.length === 0 ? (
                <Text style={styles.noDataText}>Nenhuma categoria encontrada. Use as sugestões ou crie uma nova.</Text>
            ) : (
                categories.map(cat => (
                <CategoryItem 
                    key={cat.id} 
                    category={cat} 
                    onEdit={startEdit} 
                    onDelete={handleDelete} 
                />
                ))
            )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20, 
    paddingVertical: 20,
    backgroundColor: COLORS.background,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 20,
    marginTop: 10,
  },
  createButton: {
    marginBottom: 20,
    borderRadius: 10,
    paddingVertical: 15,
  },

  categoryListContainer: {
    marginTop: 10,
  },
  listHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 15,
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.inputBackground,
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 5,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textDark,
    flexShrink: 1,
  },
  categoryActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryType: {
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: COLORS.background, 
  },
  noDataText: {
    textAlign: 'center',
    color: COLORS.textGray,
    padding: 30,
    borderRadius: 12,
    backgroundColor: COLORS.inputBackground,
  },
  
  formContainer: {
    backgroundColor: COLORS.background,
    padding: 20,
    borderRadius: 15,
    marginBottom: 25,
    
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    borderWidth: 1, 
    borderColor: COLORS.cardBorder,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 15,
  },
  input: {
    height: 55, 
    backgroundColor: COLORS.inputBackground,
    borderRadius: 10, 
    paddingHorizontal: 15,
    fontSize: 16,
    color: COLORS.textDark,
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    color: COLORS.textDark, 
    marginBottom: 8,
    fontWeight: '600',
    marginTop: 10,
  },

  typeSelectorForm: {
    flexDirection: 'row',
    marginBottom: 25,
    backgroundColor: COLORS.inputBackground,
    borderRadius: 10,
    overflow: 'hidden',
  },
  typeButtonForm: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 8,
  },
  typeButtonActiveForm: {
    backgroundColor: COLORS.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 2,
    margin: 3, 
    borderRadius: 8,
  },
  typeTextForm: {
    fontWeight: '700',
    fontSize: 14,
  },
  typeTextActiveForm: {
    color: COLORS.primary,
  },
  typeTextInactiveForm: {
    color: COLORS.textGray,
  },

  suggestionSelectorContainer: {
    marginBottom: 20,
    paddingVertical: 5,
  },
  suggestionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    backgroundColor: COLORS.background,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  suggestionText: {
    fontSize: 14,
    fontWeight: '600',
  },

  colorSelectorContainer: {
    marginBottom: 15,
    paddingVertical: 5,
  },
  colorOption: {
    width: 35,
    height: 35,
    borderRadius: 18,
    marginRight: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2, 
    borderColor: 'transparent',
  },
  colorOptionActive: {
    borderColor: COLORS.background, 
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    elevation: 5,
  },

  iconSelectorContainer: {
    marginBottom: 25,
  },
  iconOption: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    
  },
  iconOptionActive: {
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  
  buttonPrimaryStyle: {
    marginTop: 20,
    borderRadius: 10,
  },
  buttonSecondaryStyle: {
    marginTop: 10,
    borderColor: COLORS.primary,
    borderWidth: 1,
    marginBottom: 10,
  }
});

export default CategoriesScreen;