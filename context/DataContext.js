import React, { createContext, useState, useEffect, useContext } from 'react';
import { Alert } from 'react-native';
import supabase from '../config/supabaseClient';
import { useAuth } from './AuthContext';


export const DataContext = createContext({

});


export const DataProvider = ({ children }) => {
  const { user, session } = useAuth(); 
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);

  
  const fetchInitialData = async () => {
    if (!user) return; 
    setDataLoading(true);

    try {
   
      const { data: catData, error: catError } = await supabase
        .from('categories')
        .select('*')
        .order('name', { ascending: true });

      if (catError) throw catError;
      setCategories(catData || []);
      
    
      console.log('RLS Check: Categorias carregadas:', catData ? catData.length : 0);

     
      const { data: transData, error: transError } = await supabase
        .from('transactions')
        .select(`
          *,
          category_name:categories(name, icon, color)
        `)
        .order('date', { ascending: false })
        .limit(20); 

      if (transError) throw transError;
      
      const mappedTransactions = transData.map(t => ({
        ...t,
        category_name: t.category_name?.name,
        category_icon: t.category_name?.icon,
        category_color: t.category_name?.color,
      }));

      setTransactions(mappedTransactions || []);

    } catch (error) {
      Alert.alert('Erro ao Carregar Dados', error.message);
    } finally {
      setDataLoading(false);
    }
  };
  
  
  useEffect(() => {
    if (session && user) {
      fetchInitialData();
    } else {
    
      setTransactions([]);
      setCategories([]);
    }
  }, [session, user]); 


  const addTransaction = async (newTransaction) => {
    setDataLoading(true);
    const transactionWithId = { ...newTransaction, user_id: user.id };
    
    const { data, error } = await supabase
      .from('transactions')
      .insert([transactionWithId])
      .select(`
          *,
          category_name:categories(name, icon, color)
      `);

    setDataLoading(false);

    if (error) {
      Alert.alert('Erro ao Adicionar Transação', error.message);
      return false;
    }
    
    const mappedNewTransaction = {
      ...data[0],
      category_name: data[0].category_name?.name,
      category_icon: data[0].category_name?.icon,
      category_color: data[0].category_name?.color,
    };
    
    setTransactions((prev) => [mappedNewTransaction, ...prev.slice(0, 19)]); 
   
    return true;
  };


  const updateTransaction = async (id, updatedFields) => {
    setDataLoading(true);

    const { data, error } = await supabase
      .from('transactions')
      .update(updatedFields)
      .eq('id', id)
      .select(`
        *,
        category_name:categories(name, icon, color)
      `);

    setDataLoading(false);

    if (error) {
      Alert.alert('Erro ao Atualizar Transação', error.message);
      return false;
    }
    
    const mappedUpdatedTransaction = {
      ...data[0],
      category_name: data[0].category_name?.name,
      category_icon: data[0].category_name?.icon,
      category_color: data[0].category_name?.color,
    };

    setTransactions((prev) => 
        prev.map(t => (t.id === id ? mappedUpdatedTransaction : t))
    );
   
    return true;
  };

  
  const deleteTransaction = async (id) => {
    setDataLoading(true);
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);

    setDataLoading(false);

    if (error) {
      Alert.alert('Erro ao Excluir Transação', error.message);
      return false;
    }
    
    setTransactions((prev) => prev.filter(t => t.id !== id));
   
    Alert.alert('Sucesso', 'Transação excluída.');
    return true;
  };


  const addCategory = async (newCategory) => {
    setDataLoading(true);
    const categoryWithId = { ...newCategory, user_id: user.id };
    
    const { data, error } = await supabase
      .from('categories')
      .insert([categoryWithId])
      .select();

    setDataLoading(false);

    if (error) {
      Alert.alert('Erro ao Adicionar Categoria', error.message);
      return false;
    }
    
    setCategories((prev) => [...prev, data[0]].sort((a, b) => a.name.localeCompare(b.name)));
    return true;
  };

 
  const updateCategory = async (id, updatedFields) => {
    setDataLoading(true);
    
    const { data, error } = await supabase
      .from('categories')
      .update(updatedFields)
      .eq('id', id)
      .select();

    setDataLoading(false);

    if (error) {
      Alert.alert('Erro ao Atualizar Categoria', error.message);
      return false;
    }

    setCategories((prev) => 
        prev.map(c => (c.id === id ? data[0] : c)).sort((a, b) => a.name.localeCompare(b.name))
    );
   
    return true;
  };

 
  const deleteCategory = async (id) => {
    setDataLoading(true);
    
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id);

    setDataLoading(false);

    if (error) {
      Alert.alert('Erro ao Excluir Categoria', 'Verifique se não há transações ligadas a esta categoria. Erro: ' + error.message);
      return false;
    }
    
    setCategories((prev) => prev.filter(c => c.id !== id));
    
    return true;
  };


  const value = {
    transactions,
    categories,
    dataLoading,
    fetchInitialData,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCategory,
    updateCategory,
    deleteCategory,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};


export const useData = () => useContext(DataContext);