import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { AntDesign } from '@expo/vector-icons'; 
import { FontAwesome5 } from '@expo/vector-icons'; 
import { AuthProvider, useAuth } from './context/AuthContext'; 
import { DataProvider } from './context/DataContext'; 
import RegisterScreen from './screens/RegisterScreen';
import LoginScreen from './screens/LoginScreen';
import DashboardScreen from './screens/DashboardScreen';
import ReportsScreen from './screens/ReportsScreen'; 
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import TransactionFormScreen from './screens/TransactionFormScreen';
import CategoriesScreen from './screens/CategoriesScreen';
import SettingsScreen from './screens/SettingsScreen'; 
import AccountDetailsScreen from './screens/AccountDetailsScreen';
import AboutScreen from './screens/AboutScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator(); 


const PRIMARY_COLOR = '#2D75E0'; 
const INACTIVE_COLOR = '#9CA3AF'; 
const BACKGROUND_WHITE = '#FFFFFF';


const LoggedInNavigator = () => {
  return (
    <Tab.Navigator
        screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
                let iconName;
                if (route.name === 'Home') {
                    iconName = focused ? 'home' : 'home';
                    return <AntDesign name={iconName} size={size} color={color} />;
                } else if (route.name === 'Relatórios') {
                    return <FontAwesome5 name="chart-pie" size={size} color={color} />;
                }
            },
            tabBarActiveTintColor: PRIMARY_COLOR, 
            tabBarInactiveTintColor: INACTIVE_COLOR,
            headerShown: false, 
            tabBarStyle: { 
                height: 65, 
                paddingBottom: 8, 
                paddingTop: 8,
                backgroundColor: BACKGROUND_WHITE,
                borderTopWidth: 0,
                elevation: 10, 
                shadowColor: '#000',
                shadowOffset: { width: 0, height: -5 },
                shadowOpacity: 0.05,
                shadowRadius: 5,
            },
            tabBarLabelStyle: {
                fontWeight: '600'
            }
        })}
    >
      <Tab.Screen 
        name="Home" 
        component={DashboardScreen} 
        options={{ title: 'Início' }}
      />
      <Tab.Screen 
        name="Relatórios" 
        component={ReportsScreen} 
        options={{ title: 'Relatórios' }} 
      />
    </Tab.Navigator>
  );
};


const RootNavigator = () => {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
      </View>
    );
  }

  return (
    <Stack.Navigator>
      {session ? (
       
        <>
          <Stack.Screen name="MainTabs" component={LoggedInNavigator} options={{ headerShown: false }} />
          <Stack.Screen name="About" component={AboutScreen} options={{ headerShown: false }} />
          
          <Stack.Screen 
            name="TransactionForm" 
            component={TransactionFormScreen} 
            options={({ route }) => ({ 
                title: route.params?.transaction ? 'Editar Transação' : 'Adicionar', 
                headerStyle: { backgroundColor: PRIMARY_COLOR },
                headerTintColor: BACKGROUND_WHITE 
            })} 
          />
          <Stack.Screen 
            name="Categories" 
            component={CategoriesScreen} 
            options={{ 
              title: 'Gerenciar Categorias',
              headerStyle: { backgroundColor: PRIMARY_COLOR },
              headerTintColor: BACKGROUND_WHITE
            }} 
          />
          <Stack.Screen
            name="Settings" 
            component={SettingsScreen} 
            options={{ 
              title: 'Configurações',
              headerStyle: { backgroundColor: PRIMARY_COLOR },
              headerTintColor: BACKGROUND_WHITE
            }} 
          />
          <Stack.Screen 
            name="AccountDetails" 
            component={AccountDetailsScreen} 
            options={{ 
              title: 'Detalhes da Conta',
              headerStyle: { backgroundColor: PRIMARY_COLOR },
              headerTintColor: BACKGROUND_WHITE
            }} 
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} /> 
          <Stack.Screen 
            name="Register" 
            component={RegisterScreen} 
            options={{ 
                title: 'Criar Conta',
                headerStyle: { backgroundColor: BACKGROUND_WHITE },
                headerTintColor: PRIMARY_COLOR
            }} 
          />
          <Stack.Screen 
            name="ForgotPassword" 
            component={ForgotPasswordScreen} 
            options={{ 
                title: 'Recuperar Senha',
                headerStyle: { backgroundColor: BACKGROUND_WHITE },
                headerTintColor: PRIMARY_COLOR
            }} 
          />
        </>
      )}
    </Stack.Navigator>
  );
};


export default function App() {
  return (
  
    <AuthProvider>
      <DataProvider> 
        <NavigationContainer>
          <StatusBar style="auto" /> 
          <RootNavigator />
        </NavigationContainer>
      </DataProvider>
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: BACKGROUND_WHITE,
  },
});