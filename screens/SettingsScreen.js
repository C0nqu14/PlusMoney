import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext'; 
import { AntDesign, Feather } from '@expo/vector-icons'; 
import { useNavigation } from '@react-navigation/native';

const PRIMARY_COLOR = '#2D75E0'; 
const BACKGROUND_WHITE = '#FFFFFF'; 
const TEXT_DARK = '#111827';
const TEXT_GRAY = '#4B5563';
const CARD_BG = '#F0F3F7';
const EXPENSE_COLOR = '#EF4444';

const SettingsScreen = () => {
    const { user, signOut } = useAuth();
    const navigation = useNavigation();

    const handleNavigation = (screenName) => {
        navigation.navigate(screenName);
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Configurações</Text>
            
            <View style={styles.userInfoCard}>
                <Feather name="user" size={30} color={PRIMARY_COLOR} style={{ marginBottom: 10 }} />
                <Text style={styles.userName}>Olá, {user?.displayName || 'Usuário'}</Text>
                <Text style={styles.userEmail}>{user?.email || 'email@nao-disponivel.com'}</Text>
            </View>

            <View style={styles.settingsGroup}>
                <Text style={styles.groupTitle}>Gerenciamento de Dados</Text>
                
                <TouchableOpacity 
                    style={styles.settingItem} 
                    onPress={() => handleNavigation('Categories')}
                >
                    <AntDesign name="tags" size={20} color={PRIMARY_COLOR} />
                    <Text style={styles.settingText}>Gerenciar Categorias</Text>
                    <AntDesign name="right" size={16} color={TEXT_GRAY} />
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.settingItem} 
                    onPress={() => handleNavigation('AccountDetails')} 
                >
                    <AntDesign name="idcard" size={20} color={PRIMARY_COLOR} />
                    <Text style={styles.settingText}>Detalhes da Conta</Text>
                    <AntDesign name="right" size={16} color={TEXT_GRAY} />
                </TouchableOpacity>

                <TouchableOpacity 
                    style={styles.settingItem} 
                    onPress={() => handleNavigation('About')} 
                >
                    <Feather name="info" size={20} color={PRIMARY_COLOR} />
                    <Text style={styles.settingText}>Sobre o Aplicativo</Text>
                    <AntDesign name="right" size={16} color={TEXT_GRAY} />
                </TouchableOpacity>
            </View>

    
            <TouchableOpacity style={styles.logoutButton} onPress={signOut}>
                <AntDesign name="logout" size={20} color={EXPENSE_COLOR} />
                <Text style={styles.logoutText}>Sair</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: CARD_BG, 
        padding: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: TEXT_DARK,
        marginBottom: 30,
        marginTop: 10,
    },
    userInfoCard: {
        backgroundColor: BACKGROUND_WHITE,
        borderRadius: 12,
        padding: 20,
        alignItems: 'center',
        marginBottom: 30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 3,
    },
    userName: {
        fontSize: 18,
        fontWeight: '700',
        color: TEXT_DARK,
        marginBottom: 5,
    },
    userEmail: {
        fontSize: 14,
        color: TEXT_GRAY,
    },
    settingsGroup: {
        backgroundColor: BACKGROUND_WHITE,
        borderRadius: 12,
        marginBottom: 20,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    groupTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: TEXT_GRAY,
        paddingHorizontal: 20,
        paddingTop: 15,
        paddingBottom: 5,
    },
    settingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 15,
        paddingHorizontal: 20,
        backgroundColor: BACKGROUND_WHITE,
        borderBottomWidth: 1,
        borderBottomColor: CARD_BG,
    },
    settingText: {
        flex: 1,
        fontSize: 16,
        color: TEXT_DARK,
        marginLeft: 15,
        fontWeight: '500',
    },
    logoutButton: {
        flexDirection: 'row',
        backgroundColor: BACKGROUND_WHITE,
        borderRadius: 12,
        padding: 15,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 20,
        shadowColor: EXPENSE_COLOR,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    logoutText: {
        color: EXPENSE_COLOR,
        fontSize: 18,
        fontWeight: '700',
        marginLeft: 10,
    }
});

export default SettingsScreen;