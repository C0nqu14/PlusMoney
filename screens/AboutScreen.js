import React from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    ScrollView, 
    SafeAreaView, 
    Image,
    TouchableOpacity
} from 'react-native';
import { AntDesign, Ionicons } from '@expo/vector-icons'; 
import { useNavigation } from '@react-navigation/native';


const PRIMARY_COLOR = '#2D75E0'; 
const BACKGROUND_WHITE = '#FFFFFF'; 
const TEXT_DARK = '#111827';
const TEXT_GRAY = '#4B5563';
const CARD_BG = '#F0F3F7';


const INSTITUTION_LOGO_PATH = require('../assets/school.jpg'); 

const AboutScreen = () => {
    const navigation = useNavigation();

    
    const students = [
        "Zenilda Costa",
        "Edna Gravata",
        "Lourena Ieca",
        "Câmia Mule",
    ];

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={TEXT_DARK} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Sobre</Text>
            </View>

            <ScrollView contentContainerStyle={styles.contentContainer}>
                
               
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>O Projeto Plus Money</Text>
                    <Text style={styles.descriptionText}>
                        Este é um aplicativo de gestão de finanças pessoal, desenvolvido para permitir
                        o controlo simples e eficaz das receitas e despesas. O objetivo é fornecer
                        uma ferramenta intuitiva que ajude os utilizadores a terem uma visão clara
                        da sua saúde financeira, facilitando o planeamento e a tomada de decisões
                        para alcançar a estabilidade económica.
                    </Text>
                </View>

               
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionTitle}>Criado por:</Text>
                    <View style={styles.studentsContainer}>
                        {students.map((name, index) => (
                            <Text key={index} style={styles.studentName}>
                                <AntDesign name="user" size={16} color={PRIMARY_COLOR} /> {name}
                            </Text>
                        ))}
                    </View>
                </View>

               
                <View style={[styles.sectionCard, styles.logoSection]}>
                    <Text style={styles.institutionText}>Desenvolvido no âmbito do trabalho de fim de curso na instituição:</Text>
                    <Image
                        style={styles.logo}
                      
                        source={INSTITUTION_LOGO_PATH}
                        resizeMode="contain"
                    />
                    <Text style={styles.institutionTextSmall}>
                       Complexo Escolar Privado Padre Builu
                    </Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: BACKGROUND_WHITE,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 40,
        borderBottomWidth: 1,
        borderBottomColor: CARD_BG,
    },
    backButton: {
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: TEXT_DARK,
    },
    contentContainer: {
        padding: 20,
        paddingBottom: 40,
    },
    sectionCard: {
        backgroundColor: CARD_BG,
        borderRadius: 15,
        padding: 20,
        marginBottom: 20,
        elevation: 1,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: PRIMARY_COLOR,
        marginBottom: 10,
    },
    descriptionText: {
        fontSize: 16,
        lineHeight: 24,
        color: TEXT_DARK,
    },
    studentsContainer: {
        paddingLeft: 10,
    },
    studentName: {
        fontSize: 16,
        fontWeight: '600',
        color: TEXT_DARK,
        marginVertical: 5,
    },

    logoSection: {
        alignItems: 'center',
        textAlign: 'center',
    },
    institutionText: {
        fontSize: 14,
        color: TEXT_GRAY,
        marginBottom: 15,
        textAlign: 'center',
    },
    logo: {
        width: 150,
        height: 150,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: PRIMARY_COLOR,
        backgroundColor: BACKGROUND_WHITE,
    },
    institutionTextSmall: {
        marginTop: 10,
        fontSize: 12,
        color: TEXT_GRAY,
        fontStyle: 'italic',
    }
});

export default AboutScreen;