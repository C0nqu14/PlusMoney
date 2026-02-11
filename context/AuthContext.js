import React, { createContext, useState, useEffect, useContext } from 'react';
import { Alert } from 'react-native';
import supabase from '../config/supabaseClient';


export const AuthContext = createContext({
  session: null,
  user: null, 
  loading: true,
  signUp: () => {},
  signIn: () => {},
  signOut: () => {},
  resetPassword: () => {},
});


export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  
  const fetchUserInfo = async (userId, authUser) => {
    if (!userId) return;

    
    const { data, error } = await supabase
      .from('users_info')
      .select('name')
      .eq('id', userId)
      .limit(1);

    if (error) {
      console.error('Erro ao buscar info do usuário:', error.message);
      
      setUser(authUser); 
      return;
    }

    if (data && data.length > 0) {
      
      setUser({ ...authUser, name: data[0].name });
    } else {
      
      setUser(authUser);
    }
  };


  
  useEffect(() => {
    
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (_event, currentSession) => {
        setSession(currentSession);
        
        if (currentSession?.user) {
          
          await fetchUserInfo(currentSession.user.id, currentSession.user);
        } else {
          // Logout
          setUser(null);
        }
        setLoading(false);
      }
    );

   
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
        if (initialSession) {
            setSession(initialSession);
            if (initialSession.user) {
                
                fetchUserInfo(initialSession.user.id, initialSession.user);
            }
        }
        setLoading(false);
    });

  
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);


  const signUp = async (email, password, name) => {
    setLoading(true);
    const { error, data } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      Alert.alert('Erro no Cadastro', error.message);
      setLoading(false);
      return { error };
    }

    if (data.user) {
      
      const { error: infoError } = await supabase
        .from('users_info')
        .insert([{ id: data.user.id, name: name }]);

      if (infoError) {
        console.warn('Erro ao Salvar Info. Verifique RLS: ' + infoError.message);
        
      }
      
      
      const { error: catError } = await supabase.rpc('create_default_categories', {
        user_id_input: data.user.id,
      });

      if (catError) {
        console.warn('Erro ao Criar Categorias Padrão. Verifique Função SQL: ' + catError.message);
      }
    }
    
    setLoading(false);
    
    Alert.alert(
      'Sucesso!',
      'Verifique seu email para confirmar o cadastro e faça login.'
    );
    return { data };
  };
  
  // B. Login
  const signIn = async (email, password) => {
    setLoading(true);
    const { error, data } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    
    
    if (error) {
      Alert.alert('Erro no Login', error.message);
      setLoading(false);
      return { error };
    }
    setLoading(false);
    return { data };
  };


  const signOut = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      Alert.alert('Erro ao Sair', error.message);
    }
    
    setLoading(false); 
  };


  const resetPassword = async (email) => {
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'SUA_URL_DE_REDEFINICAO', 
    });
    
    setLoading(false);
    
    if (error) {
      Alert.alert('Erro', error.message);
      return { error };
    }

    Alert.alert(
      'Sucesso',
      'Verifique seu email para redefinir sua senha.'
    );
    return { data: true };
  };

  const value = {
    session,
    user,
    loading,
    signUp,
    signIn,
    signOut,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);