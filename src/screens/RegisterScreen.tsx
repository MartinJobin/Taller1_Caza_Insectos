import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView,
  Animated,
  Easing
} from 'react-native';
import { Button, Snackbar, TextInput, ActivityIndicator } from 'react-native-paper';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../config/firebaseConfig';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  LoginScreen: undefined;
  RegisterScreen: undefined;
};

type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'RegisterScreen'>;

interface FormRegister {
  email: string;
  password: string;
  confirmPassword: string;
}

interface ShowMessage {
  visible: boolean;
  message: string;
  color: string;
}

export const RegisterScreen = () => {
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  const [formRegister, setFormRegister] = useState<FormRegister>({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showMessage, setShowMessage] = useState<ShowMessage>({
    visible: false,
    message: '',
    color: '',
  });
  const [hiddenPassword, setHiddenPassword] = useState<boolean>(true);
  const [hiddenConfirmPassword, setHiddenConfirmPassword] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  
  // Animaciones
  const [titleAnim] = useState(new Animated.Value(0));
  const [cardAnim] = useState(new Animated.Value(0));

  useEffect(() => {
 
    Animated.parallel([
      Animated.timing(titleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.elastic(1),
      }),
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 600,
        delay: 200,
        useNativeDriver: true,
        easing: Easing.out(Easing.cubic),
      }),
    ]).start();
  }, []);

  const handleSetValues = (key: string, value: string) => {
    setFormRegister({ ...formRegister, [key]: value });
  };

  const handleRegisterUser = async () => {
 
    if (!formRegister.email || !formRegister.password || !formRegister.confirmPassword) {
      setShowMessage({ visible: true, message: '¡Completa todos los campos!', color: '#ff6b6b' });
      return;
    }

    if (formRegister.password !== formRegister.confirmPassword) {
      setShowMessage({ visible: true, message: 'Las contraseñas no coinciden', color: '#ff6b6b' });
      return;
    }

    if (formRegister.password.length < 6) {
      setShowMessage({ visible: true, message: 'La contraseña debe tener al menos 6 caracteres', color: '#ff6b6b' });
      return;
    }

    setLoading(true);

    try {
      await createUserWithEmailAndPassword(auth, formRegister.email, formRegister.password);
      setShowMessage({ visible: true, message: '🎉 ¡Registro exitoso!', color: '#4cd137' });
    } catch (ex: any) {
      console.log(ex);
      let errorMessage = 'Error al registrar usuario';
      
      if (ex.code === 'auth/email-already-in-use') {
        errorMessage = 'Este email ya está registrado';
      } else if (ex.code === 'auth/invalid-email') {
        errorMessage = 'Email inválido';
      } else if (ex.code === 'auth/weak-password') {
        errorMessage = 'Contraseña muy débil';
      }
      
      setShowMessage({ visible: true, message: `❌ ${errorMessage}`, color: '#ff6b6b' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    navigation.navigate('LoginScreen');
  };

  // Verificaciones de contraseña
  const hasMinLength = formRegister.password.length >= 6;
  const passwordsMatch = formRegister.password === formRegister.confirmPassword && formRegister.password.length > 0;

  return (
    <ScrollView 
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
     
      <View style={styles.background}>
        <Text style={[styles.decoration, styles.decoration1]}>🦟</Text>
        <Text style={[styles.decoration, styles.decoration2]}>🐞</Text>
        <Text style={[styles.decoration, styles.decoration3]}>✨</Text>
        <Text style={[styles.decoration, styles.decoration4]}>🕷️</Text>
      </View>

    
      <Animated.View 
        style={[
          styles.header,
          {
            opacity: titleAnim,
            transform: [{
              translateY: titleAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-30, 0]
              })
            }]
          }
        ]}
      >
        <Text style={styles.title}>🎯 NUEVO CAZADOR</Text>
        <Text style={styles.subtitle}>ÚNETE A LA AVENTURA</Text>
        <View style={styles.titleLine} />
      </Animated.View>

   
      <Animated.View 
        style={[
          styles.registerCard,
          {
            opacity: cardAnim,
            transform: [{
              translateY: cardAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0]
              })
            }]
          }
        ]}
      >
   
        <View style={styles.cardIcon}>
          <Text style={styles.cardIconText}>👤</Text>
        </View>

      
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>📧</Text>
          <TextInput
            label="Correo Electrónico"
            mode="outlined"
            value={formRegister.email}
            onChangeText={(value) => handleSetValues('email', value)}
            style={styles.input}
            theme={{
              colors: {
                primary: '#f6b93b',
                background: 'rgba(255, 255, 255, 0.95)',
              }
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            outlineColor="#4cd137"
            activeOutlineColor="#f6b93b"
            left={<TextInput.Icon icon="email" color="#4cd137" />}
          />
        </View>

       
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>🔒</Text>
          <TextInput
            label="Contraseña"
            mode="outlined"
            value={formRegister.password}
            onChangeText={(value) => handleSetValues('password', value)}
            style={styles.input}
            secureTextEntry={hiddenPassword}
            theme={{
              colors: {
                primary: '#f6b93b',
                background: 'rgba(255, 255, 255, 0.95)',
              }
            }}
            outlineColor="#4cd137"
            activeOutlineColor="#f6b93b"
            left={<TextInput.Icon icon="lock" color="#4cd137" />}
            right={
              <TextInput.Icon 
                icon={hiddenPassword ? "eye-off" : "eye"} 
                color="#f6b93b"
                onPress={() => setHiddenPassword(!hiddenPassword)}
              />
            }
          />
        </View>

        
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>✅</Text>
          <TextInput
            label="Confirmar Contraseña"
            mode="outlined"
            value={formRegister.confirmPassword}
            onChangeText={(value) => handleSetValues('confirmPassword', value)}
            style={styles.input}
            secureTextEntry={hiddenConfirmPassword}
            theme={{
              colors: {
                primary: '#f6b93b',
                background: 'rgba(255, 255, 255, 0.95)',
              }
            }}
            outlineColor="#4cd137"
            activeOutlineColor="#f6b93b"
            left={<TextInput.Icon icon="lock-check" color="#4cd137" />}
            right={
              <TextInput.Icon 
                icon={hiddenConfirmPassword ? "eye-off" : "eye"} 
                color="#f6b93b"
                onPress={() => setHiddenConfirmPassword(!hiddenConfirmPassword)}
              />
            }
          />
        </View>

      
        <View style={styles.passwordRequirements}>
          <Text style={styles.requirementsTitle}>🔐 La contraseña debe tener:</Text>
          
          <View style={styles.requirementItem}>
            <Text style={[
              styles.requirementIcon,
              hasMinLength && styles.requirementMetIcon
            ]}>
              {hasMinLength ? '✅' : '⚪'}
            </Text>
            <Text style={[
              styles.requirementText,
              hasMinLength && styles.requirementMetText
            ]}>
              Al menos 6 caracteres
            </Text>
          </View>
          
          <View style={styles.requirementItem}>
            <Text style={[
              styles.requirementIcon,
              passwordsMatch && styles.requirementMetIcon
            ]}>
              {passwordsMatch ? '✅' : '⚪'}
            </Text>
            <Text style={[
              styles.requirementText,
              passwordsMatch && styles.requirementMetText
            ]}>
              Ambas contraseñas coinciden
            </Text>
          </View>
        </View>

        
        <TouchableOpacity
          style={styles.registerButton}
          onPress={handleRegisterUser}
          disabled={loading || !hasMinLength || !passwordsMatch}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <View style={styles.buttonContent}>
              <Text style={styles.buttonIcon}>🎮</Text>
              <Text style={styles.registerButtonText}>CREAR CUENTA</Text>
            </View>
          )}
        </TouchableOpacity>

       
        <View style={styles.separator}>
          <View style={styles.separatorLine} />
          <Text style={styles.separatorText}>¿YA TIENES CUENTA?</Text>
          <View style={styles.separatorLine} />
        </View>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
          activeOpacity={0.7}
        >
          <View style={styles.buttonContent}>
            <Text style={styles.buttonIcon}>🔑</Text>
            <Text style={styles.loginButtonText}>INICIAR SESIÓN</Text>
          </View>
        </TouchableOpacity>

        
        <View style={styles.benefits}>
          <Text style={styles.benefitsTitle}>🎁 Beneficios al registrarte:</Text>
          
          <View style={styles.benefitItem}>
            <Text style={styles.benefitIcon}>🏆</Text>
            <Text style={styles.benefitText}>Guarda tus récords</Text>
          </View>
          
          <View style={styles.benefitItem}>
            <Text style={styles.benefitIcon}>📈</Text>
            <Text style={styles.benefitText}>Sigue tu progreso</Text>
          </View>
          
          <View style={styles.benefitItem}>
            <Text style={styles.benefitIcon}>👑</Text>
            <Text style={styles.benefitText}>Aparece en el ranking</Text>
          </View>
        </View>
      </Animated.View>

    
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          🛡️ 100% SEGURO Y GRATIS 🛡️
        </Text>
      </View>

   
      <Snackbar
        visible={showMessage.visible}
        onDismiss={() => setShowMessage({ ...showMessage, visible: false })}
        duration={3000}
        style={[
          styles.snackbar,
          { backgroundColor: showMessage.color }
        ]}
      >
        <Text style={styles.snackbarText}>{showMessage.message}</Text>
      </Snackbar>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#0a2463',
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  decoration: {
    position: 'absolute',
    fontSize: 40,
    opacity: 0.15,
  },
  decoration1: {
    top: '15%',
    right: '15%',
    transform: [{ rotate: '20deg' }],
  },
  decoration2: {
    top: '30%',
    left: '10%',
    transform: [{ rotate: '-15deg' }],
  },
  decoration3: {
    bottom: '25%',
    right: '20%',
    fontSize: 50,
  },
  decoration4: {
    bottom: '15%',
    left: '15%',
    transform: [{ rotate: '-25deg' }],
  },
  header: {
    alignItems: 'center',
    marginTop: 70,
    marginBottom: 30,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#f6b93b',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 8,
    letterSpacing: 1.5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#4cd137',
    marginTop: 8,
    fontWeight: '600',
    letterSpacing: 1,
  },
  titleLine: {
    width: 140,
    height: 4,
    backgroundColor: '#e55039',
    marginTop: 12,
    borderRadius: 2,
  },
  registerCard: {
    backgroundColor: 'rgba(30, 55, 153, 0.85)',
    borderRadius: 25,
    padding: 30,
    marginBottom: 30,
    borderWidth: 3,
    borderColor: '#f6b93b',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  cardIcon: {
    alignItems: 'center',
    marginBottom: 25,
  },
  cardIconText: {
    fontSize: 50,
  },
  inputWrapper: {
    marginBottom: 20,
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 12,
    top: 12,
    zIndex: 1,
    fontSize: 20,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    paddingLeft: 45,
    fontSize: 16,
  },
  passwordRequirements: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  requirementsTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  requirementIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  requirementMetIcon: {
    color: '#4cd137',
  },
  requirementText: {
    color: '#95a5a6',
    fontSize: 13,
  },
  requirementMetText: {
    color: '#4cd137',
    fontWeight: '600',
  },
  registerButton: {
    backgroundColor: '#e55039',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    paddingVertical: 16,
    marginTop: 10,
    borderWidth: 2,
    borderColor: '#ff9f43',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 25,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  separatorText: {
    color: '#f6b93b',
    fontSize: 14,
    marginHorizontal: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    paddingVertical: 15,
    borderWidth: 2,
    borderColor: '#f6b93b',
    backgroundColor: 'transparent',
    marginBottom: 20,
  },
  loginButtonText: {
    color: '#f6b93b',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  benefits: {
    backgroundColor: 'rgba(246, 185, 59, 0.1)',
    borderRadius: 12,
    padding: 15,
    borderWidth: 1,
    borderColor: 'rgba(246, 185, 59, 0.3)',
  },
  benefitsTitle: {
    color: '#f6b93b',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  benefitIcon: {
    fontSize: 18,
    marginRight: 10,
  },
  benefitText: {
    color: '#fff',
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  snackbar: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 10,
  },
  snackbarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});