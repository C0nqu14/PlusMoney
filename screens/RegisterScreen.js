import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext'; 

import Input from '../components/Input'; 
import Button from '../components/Button'; 

const COLORS = {
  primary: '#2D75E0', 
  background: '#FFFFFF',
  textDark: '#111827', 
  textGray: '#4B5563', 
  inputBackground: '#F0F3F7', 
};

const RegisterScreen = () => {
  const navigation = useNavigation();
  const { signUp, loading } = useAuth(); 

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
   
    if (!name || !email || password.length < 6) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos e use uma senha com no mínimo 6 caracteres.');
      return;
    }

  
    const { error } = await signUp(email, password, name);
    
   
    if (!error) {
        navigation.goBack();
    }
  };

  return (
    <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        
       
        <Text style={styles.title}>Crie sua conta</Text>
        <Text style={styles.subtitle}>Gerir suas finanças nunca foi tão fácil.</Text>

        
        <Input 
          label="Nome" 
          placeholder="Seu nome completo" 
          value={name} 
          onChangeText={setName}
          autoCapitalize="words"
          customStyle={styles.inputStyle}
          placeholderTextColor={COLORS.textGray}
        />
        <Input 
          label="Email" 
          placeholder="seu@email.com" 
          value={email} 
          onChangeText={setEmail}
          keyboardType="email-address"
          customStyle={styles.inputStyle}
          placeholderTextColor={COLORS.textGray}
        />
        <Input 
          label="Senha" 
          placeholder="Mínimo 6 caracteres" 
          value={password} 
          onChangeText={setPassword}
          secureTextEntry
          customStyle={styles.inputStyle}
          placeholderTextColor={COLORS.textGray}
        />
        
        <Button 
          title="Cadastrar" 
          onPress={handleRegister} 
          loading={loading}
          disabled={!name || !email || password.length < 6 || loading}
          customStyle={styles.buttonStyle} 
        />
        
        <View style={styles.footer}>
            <Text style={styles.footerText}>Já tem uma conta?</Text>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.linkText}> Entrar</Text>
            </TouchableOpacity>
        </View>
        
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: COLORS.background,
    paddingTop: 50,
  },
  container: {
    flex: 1,
    paddingHorizontal: 25,
    paddingVertical: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700', 
    color: COLORS.textDark,
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.textGray,
    marginBottom: 40, 
  },

  inputStyle: {
    backgroundColor: COLORS.inputBackground, 
    borderRadius: 10, 
    paddingVertical: 14, 
    borderWidth: 0, 
    marginBottom: 15, 
  },

  buttonStyle: {
    backgroundColor: COLORS.primary,
    borderRadius: 10, 
    paddingVertical: 15, 
    marginTop: 20, 
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 40,
  },
  footerText: {
    color: COLORS.textGray,
    fontSize: 15,
  },
  linkText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default RegisterScreen;