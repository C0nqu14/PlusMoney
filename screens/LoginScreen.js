import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Alert 
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { MaterialCommunityIcons } from '@expo/vector-icons'; 
import Input from '../components/Input'; 
import Button from '../components/Button'; 


const COLORS = {
  primary: '#2D75E0', 
  background: '#FFFFFF',
  inputBackground: '#F0F3F7', 
  textDark: '#111827', 
  textGray: '#4B5563', 
};

const LoginScreen = () => {
  const navigation = useNavigation();
  const { signIn, loading } = useAuth();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos.');
      return;
    }
    await signIn(email, password);
  };

  return (
    <ScrollView 
      contentContainerStyle={styles.scrollContainer} 
      keyboardShouldPersistTaps="handled" 
    >
      <View style={styles.container}>
        
    
        <View style={styles.headerIconContainer}>
          <View style={styles.iconCircle}>
             <MaterialCommunityIcons name="currency-usd" size={24} color={COLORS.primary} />
          </View>
        </View>

     
        <Text style={styles.title}>Bem-vindo de volta 👋</Text>
        <Text style={styles.subtitle}>Entre para gerir as suas finanças.</Text>

      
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
          placeholder="••••••••" 
          value={password} 
          onChangeText={setPassword}
          secureTextEntry
          customStyle={styles.inputStyle} 
          placeholderTextColor={COLORS.textGray}
        />
        
     
        <TouchableOpacity 
          onPress={() => navigation.navigate('ForgotPassword')}
          style={styles.forgotPasswordContainer}
        >
          <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
        </TouchableOpacity>

        <Button 
          title="Entrar" 
          onPress={handleLogin} 
          loading={loading}
          disabled={!email || !password || loading}
          customStyle={styles.buttonStyle}
        />

        <View style={styles.footer}>
          <Text style={styles.footerText}>Não tem uma conta?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.linkText}> Cadastre-se</Text>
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
  headerIconContainer: {
    alignItems: 'flex-start',
    marginBottom: 40,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.inputBackground, 
    justifyContent: 'center',
    alignItems: 'center',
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
    marginBottom: 20,
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginBottom: 30, 
  },
  forgotPasswordText: {
    color: COLORS.primary,
    fontWeight: '600',
    fontSize: 15,
  },
 
  buttonStyle: {
    backgroundColor: COLORS.primary,
    borderRadius: 10, 
    paddingVertical: 15, 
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

export default LoginScreen;