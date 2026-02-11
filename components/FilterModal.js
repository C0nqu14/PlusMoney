import React, { useState } from 'react';
import { AntDesign } from '@expo/vector-icons';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';


const COLORS = {
  primary: '#2D75E0', 
  background: '#FFFFFF', 
  pageBackground: '#F0F3F7', 
  textDark: '#111827', 
  textGray: '#4B5563', 
  error: '#EF4444', 
};

const PERIOD_OPTIONS = [
    { label: 'Últimos 7 dias', value: '7d' },
    { label: 'Mês Atual', value: '30d' },
    { label: 'Últimos 90 dias', value: '90d' },
    { label: 'Ano Todo', value: '365d' },
];

const STATUS_OPTIONS = [
    { label: 'Todos', value: null },
    { label: 'Pagas', value: true },
    { label: 'Pendentes', value: false },
];

const FilterModal = ({ visible, onClose, currentFilters, onApplyFilters }) => {
    const [tempFilters, setTempFilters] = useState(currentFilters);

    React.useEffect(() => {
        setTempFilters(currentFilters);
    }, [visible, currentFilters]);

    const handleApply = () => {
        onApplyFilters(tempFilters);
        onClose();
    };

    const handleReset = () => {
        const defaultFilters = {
            type: null,
            period: '30d', 
            status: null,
        };
        setTempFilters(defaultFilters);
        onApplyFilters(defaultFilters);
        onClose();
    };

    const setFilter = (key, value) => {
        setTempFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <Modal
            animationType="slide"
            transparent={true}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.centeredView}>
                <View style={styles.modalView}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Filtros Avançados</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <AntDesign name="close" size={20} color={COLORS.textGray} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        <Text style={styles.sectionTitle}>Período</Text>
                        <View style={styles.optionContainer}>
                            {PERIOD_OPTIONS.map(option => (
                                <TouchableOpacity
                                    key={option.value}
                                    style={[
                                        styles.buttonOption,
                                        tempFilters.period === option.value && styles.buttonOptionActive,
                                    ]}
                                    onPress={() => setFilter('period', option.value)}
                                >
                                    <Text style={tempFilters.period === option.value ? styles.textActive : styles.textOption}>
                                        {option.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        
                        <Text style={styles.sectionTitle}>Tipo de Transação</Text>
                        <View style={styles.optionContainer}>
                            <TouchableOpacity
                                style={[styles.buttonOption, tempFilters.type === null && styles.buttonOptionActive]}
                                onPress={() => setFilter('type', null)}
                            >
                                <Text style={tempFilters.type === null ? styles.textActive : styles.textOption}>Todos</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.buttonOption, tempFilters.type === 'receita' && styles.buttonOptionActive]}
                                onPress={() => setFilter('type', 'receita')}
                            >
                                <Text style={tempFilters.type === 'receita' ? styles.textActive : styles.textOption}>Receita</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.buttonOption, tempFilters.type === 'despesa' && styles.buttonOptionActive]}
                                onPress={() => setFilter('type', 'despesa')}
                            >
                                <Text style={tempFilters.type === 'despesa' ? styles.textActive : styles.textOption}>Despesa</Text>
                            </TouchableOpacity>
                        </View>
                        
                        <Text style={styles.sectionTitle}>Status (Em Breve)</Text>
                        <View style={styles.optionContainer}>
                            {STATUS_OPTIONS.map(option => (
                                <TouchableOpacity
                                    key={option.label}
                                    style={[
                                        styles.buttonOption,
                                        tempFilters.status === option.value && styles.buttonOptionActive,
                                    ]}
                                    onPress={() => setFilter('status', option.value)}
                                    disabled={option.value !== null} // Mantido desabilitado
                                >
                                    <Text style={tempFilters.status === option.value && option.value === null ? styles.textActive : styles.textOptionDisabled}>
                                        {option.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <View style={{ height: 30 }} />
                    </ScrollView>

                    <View style={styles.footerButtons}>
                        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
                            <Text style={styles.resetText}>Limpar Filtros</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.applyButton} onPress={handleApply}>
                            <Text style={styles.applyText}>Aplicar Filtros</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    centeredView: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0, 0, 0, 0.6)', 
    },
    modalView: {
        backgroundColor: COLORS.background, 
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -3 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 10,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
        paddingBottom: 10,
        borderBottomWidth: 0, 
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: COLORS.textDark,
    },
    closeButton: {
        padding: 5,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.textDark, 
        marginTop: 15,
        marginBottom: 10,
    },
    optionContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 10,
    },
  
    buttonOption: {
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 25, 
        backgroundColor: COLORS.pageBackground, 
        borderWidth: 1,
        borderColor: COLORS.pageBackground,
    },
    buttonOptionActive: {
        backgroundColor: COLORS.primary, 
        borderColor: COLORS.primary,
    },
    textOption: {
        color: COLORS.textGray,
        fontWeight: '600',
        fontSize: 14,
    },
    textOptionDisabled: {
        color: COLORS.textGray, 
        fontWeight: '600',
        fontSize: 14,
        textDecorationLine: 'line-through',
    },
    textActive: {
        color: COLORS.background, 
        fontWeight: '700',
        fontSize: 14,
    },
   
    footerButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
        paddingTop: 15,
        borderTopWidth: 1,
        borderTopColor: COLORS.pageBackground, 
        backgroundColor: COLORS.background, 
    },
    resetButton: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    resetText: {
        color: COLORS.error,
        fontWeight: '700',
        fontSize: 16,
    },
    applyButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 14,
        paddingHorizontal: 30,
        borderRadius: 10,
        minWidth: 150,
    },
    applyText: {
        color: COLORS.background,
        fontWeight: '700',
        fontSize: 16,
        textAlign: 'center',
    }
});

export default FilterModal;