import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext'; 


const PRIMARY_COLOR = '#2D75E0'; 
const BACKGROUND_WHITE = '#FFFFFF'; 
const TEXT_DARK = '#111827';
const TEXT_GRAY = '#4B5563';
const CARD_BG = '#F0F3F7';


const AccountDetailsScreen = () => {
    
    const { user } = useAuth(); 
    
    return (
        <ScrollView style={styles.container}>
            <Text style={styles.title}>Detalhes da Conta</Text>
            
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>Informações do Perfil</Text>
                
                <View style={styles.detailRow}>
                    <Text style={styles.label}>Nome de Usuário:</Text>
                    <Text style={styles.value}>{user?.displayName || 'N/A'}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.label}>E-mail:</Text>
                    <Text style={styles.value}>{user?.email || 'N/A'}</Text>
                </View>

                <View style={styles.detailRow}>
                    <Text style={styles.label}>ID de Usuário (UID):</Text>
                    <Text style={[styles.value, {fontSize: 12}]}>{user?.uid || 'N/A'}</Text>
                </View>
                
            </View>

            <Text style={styles.infoText}>Esta seção está pronta para receber funcionalidades como alterar senha e atualizar nome de usuário.</Text>

        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: CARD_BG,
        padding: 20,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: TEXT_DARK,
        marginBottom: 30,
        marginTop: 10,
    },
    card: {
        backgroundColor: BACKGROUND_WHITE,
        borderRadius: 12,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: PRIMARY_COLOR,
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: CARD_BG,
        paddingBottom: 5,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: CARD_BG,
    },
    label: {
        fontSize: 14,
        color: TEXT_GRAY,
        fontWeight: '600',
    },
    value: {
        fontSize: 14,
        color: TEXT_DARK,
        maxWidth: '60%',
        textAlign: 'right',
    },
    infoText: {
        fontSize: 12,
        color: TEXT_GRAY,
        textAlign: 'center',
        marginTop: 20,
    }
});

export default AccountDetailsScreen;