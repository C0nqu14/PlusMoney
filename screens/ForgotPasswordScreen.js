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

const ForgotPasswordScreen = () => {
  const navigation = useNavigation();
  const { resetPassword, loading } = useAuth(); 

  const [email, setEmail] = useState('');

  const handlePasswordReset = async () => {
    
    if (!email) {
        Alert.alert('Erro', 'Por favor, digite o seu email.');
        return;
    }

    
    const { error } = await resetPassword(email);
    
   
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
        
        
        <Text style={styles.title}>Recuperar Senha</Text>
        <Text style={styles.subtitle}>
          Insira o seu email para receber um link de redefinição de senha.
        </Text>

        
        <Input 
          label="Email" 
          placeholder="seu@email.com" 
          value={email} 
          onChangeText={setEmail}
          keyboardType="email-address"
          customStyle={styles.inputStyle} 
          placeholderTextColor={COLORS.textGray}
        />
        
        
        <Button 
          title="Enviar Link de Redefinição" 
          onPress={handlePasswordReset} 
          loading={loading}
          disabled={!email || loading}
          customStyle={styles.buttonStyle} 
        />
        
       
        <View style={styles.footer}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.linkText}>Voltar ao Login</Text>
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
    marginBottom: 0, 
  },

  footer: {
    alignItems: 'center',
    marginTop: 40,
  },
  linkText: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: 15,
  },

});

export default ForgotPasswordScreen;