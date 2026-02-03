import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView,Dimensions,Animated,Easing} from 'react-native';
import { Button, Snackbar, TextInput, ActivityIndicator } from 'react-native-paper';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../config/firebaseConfig';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { updateUserProfile } from '../services/firebaseService';

const { width, height } = Dimensions.get('window');

type RootStackParamList = {
  LoginScreen: undefined;
  RegisterScreen: undefined;
  HomeScreen: undefined;
};

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'LoginScreen'>;

interface FormLogin {
  email: string;
  password: string;
}

interface ShowMessage {
  visible: boolean;
  message: string;
  color: string;
}

export const LoginScreen = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const [formLogin, setFormLogin] = useState<FormLogin>({
    email: '',
    password: '',
  });
  const [showMessage, setShowMessage] = useState<ShowMessage>({
    visible: false,
    message: '',
    color: '',
  });
  const [hiddenPassword, setHiddenPassword] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  
  // Animaciones
  const [titleAnim] = useState(new Animated.Value(0));
  const [cardAnim] = useState(new Animated.Value(0));
  const [insectAnim1] = useState(new Animated.Value(0));
  const [insectAnim2] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.timing(titleAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
        easing: Easing.elastic(1),
      }),
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 800,
        delay: 300,
        useNativeDriver: true,
        easing: Easing.out(Easing.back(1)),
      }),
      Animated.timing(insectAnim1, {
        toValue: 1,
        duration: 1500,
        delay: 500,
        useNativeDriver: true,
      }),
      Animated.timing(insectAnim2, {
        toValue: 1,
        duration: 1500,
        delay: 700,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleSetValues = (key: string, value: string) => {
    setFormLogin({ ...formLogin, [key]: value });
  };

  const handleLoginUser = async () => {
    if (!formLogin.email || !formLogin.password) {
      setShowMessage({ 
        visible: true, 
        message: '¡Completa todos los campos!', 
        color: '#ff6b6b' 
      });
      return;
    }

    setLoading(true);
    
    try {
      await signInWithEmailAndPassword(auth, formLogin.email, formLogin.password);
      
   
      await updateUserProfile({ lastLogin: new Date() });
      
      setShowMessage({ 
        visible: true, 
        message: '🎮 ¡Acceso concedido!', 
        color: '#4cd137' 
      });
      
    
      setTimeout(() => {
        navigation.navigate('HomeScreen');
      }, 1500);
      
    } catch (ex: any) {
      console.log(ex);
      let errorMessage = 'Error al iniciar sesión';
      
      if (ex.code === 'auth/user-not-found') {
        errorMessage = '❌ Usuario no encontrado';
      } else if (ex.code === 'auth/wrong-password') {
        errorMessage = '❌ Contraseña incorrecta';
      } else if (ex.code === 'auth/invalid-email') {
        errorMessage = '❌ Email inválido';
      } else if (ex.code === 'auth/too-many-requests') {
        errorMessage = '⏳ Demasiados intentos. Intenta más tarde';
      }
      
      setShowMessage({ 
        visible: true, 
        message: errorMessage, 
        color: '#ff6b6b' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = () => {
    navigation.navigate('RegisterScreen');
  };

  return (
    <ScrollView 
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
 
      <View style={styles.backgroundPattern}>
        <View style={[styles.patternCircle, styles.circle1]} />
        <View style={[styles.patternCircle, styles.circle2]} />
        <View style={[styles.patternCircle, styles.circle3]} />
      </View>

  
      <Animated.Text 
        style={[
          styles.floatingInsect,
          styles.insect1,
          {
            opacity: insectAnim1,
            transform: [{
              translateY: insectAnim1.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 10]
              })
            }]
          }
        ]}
      >
        🦟
      </Animated.Text>
      
      <Animated.Text 
        style={[
          styles.floatingInsect,
          styles.insect2,
          {
            opacity: insectAnim2,
            transform: [{
              translateX: insectAnim2.interpolate({
                inputRange: [0, 1],
                outputRange: [0, -15]
              })
            }]
          }
        ]}
      >
        🐞
      </Animated.Text>

      <Animated.View 
        style={[
          styles.header,
          {
            opacity: titleAnim,
            transform: [{
              translateY: titleAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-50, 0]
              })
            }]
          }
        ]}
      >
        <Text style={styles.title}>🎮 CAZA INSECTOS</Text>
        <Text style={styles.subtitle}>INICIA TU AVENTURA</Text>
        <View style={styles.titleUnderline} />
      </Animated.View>

    
      <Animated.View 
        style={[
          styles.loginCard,
          {
            opacity: cardAnim,
            transform: [{
              scale: cardAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1]
              })
            }]
          }
        ]}
      >
      
        <View style={styles.cardHeader}>
          <Text style={styles.cardIcon}>🎯</Text>
          <Text style={styles.cardTitle}>ACCESO AL JUEGO</Text>
        </View>

      
        <View style={styles.inputContainer}>
          <Text style={styles.inputIcon}>📧</Text>
          <TextInput
            label="Correo Electrónico"
            mode="flat"
            value={formLogin.email}
            onChangeText={(value) => handleSetValues('email', value)}
            style={styles.input}
            theme={{
              colors: {
                primary: '#f6b93b',
                background: 'rgba(255, 255, 255, 0.95)',
                placeholder: '#7f8c8d',
                text: '#2c3e50',
              }
            }}
            left={<TextInput.Icon icon="at" color="#4cd137" />}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

      
        <View style={styles.inputContainer}>
          <Text style={styles.inputIcon}>🔒</Text>
          <TextInput
            label="Contraseña"
            mode="flat"
            value={formLogin.password}
            onChangeText={(value) => handleSetValues('password', value)}
            style={styles.input}
            secureTextEntry={hiddenPassword}
            theme={{
              colors: {
                primary: '#f6b93b',
                background: 'rgba(255, 255, 255, 0.95)',
                placeholder: '#7f8c8d',
                text: '#2c3e50',
              }
            }}
            left={<TextInput.Icon icon="key" color="#4cd137" />}
            right={
              <TextInput.Icon 
                icon={hiddenPassword ? "eye-off" : "eye"} 
                color="#4cd137"
                onPress={() => setHiddenPassword(!hiddenPassword)}
              />
            }
          />
        </View>

      
        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLoginUser}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <View style={styles.buttonContent}>
              <Text style={styles.buttonIcon}>🎮</Text>
              <Text style={styles.loginButtonText}>INICIAR AVENTURA</Text>
            </View>
          )}
        </TouchableOpacity>

   
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>¿NUEVO EN EL JUEGO?</Text>
          <View style={styles.dividerLine} />
        </View>

   
        <TouchableOpacity
          style={styles.registerButton}
          onPress={handleRegister}
          activeOpacity={0.7}
        >
          <View style={styles.buttonContent}>
            <Text style={styles.buttonIcon}>👤</Text>
            <Text style={styles.registerButtonText}>CREAR NUEVA CUENTA</Text>
          </View>
        </TouchableOpacity>

   
        <View style={styles.infoBox}>
          <Text style={styles.infoIcon}>🛡️</Text>
          <Text style={styles.infoText}>Tus datos están protegidos</Text>
        </View>
      </Animated.View>

  
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          ⚔️ DESAFÍA TUS REFLEJOS ⚔️
        </Text>
        <Text style={styles.footerSubtext}>
          ⏰ 60 segundos de acción pura 🎯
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
        action={{
          label: 'OK',
          onPress: () => setShowMessage({ ...showMessage, visible: false }),
        }}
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
  backgroundPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  patternCircle: {
    position: 'absolute',
    borderRadius: 500,
    backgroundColor: 'rgba(246, 185, 59, 0.05)',
  },
  circle1: {
    width: 400,
    height: 400,
    top: -200,
    right: -150,
  },
  circle2: {
    width: 300,
    height: 300,
    bottom: -100,
    left: -100,
  },
  circle3: {
    width: 200,
    height: 200,
    top: '40%',
    left: -50,
  },
  floatingInsect: {
    position: 'absolute',
    fontSize: 40,
  },
  insect1: {
    top: 120,
    right: 40,
    opacity: 0.2,
  },
  insect2: {
    bottom: 200,
    left: 30,
    opacity: 0.2,
  },
  header: {
    alignItems: 'center',
    marginTop: 80,
    marginBottom: 40,
  },
  title: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#f6b93b',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 10,
    letterSpacing: 2,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 20,
    color: '#4cd137',
    marginTop: 10,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  titleUnderline: {
    width: 120,
    height: 4,
    backgroundColor: '#e55039',
    marginTop: 15,
    borderRadius: 2,
  },
  loginCard: {
    backgroundColor: 'rgba(30, 55, 153, 0.9)',
    borderRadius: 25,
    padding: 30,
    elevation: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    borderWidth: 3,
    borderColor: '#f6b93b',
    marginBottom: 30,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  cardIcon: {
    fontSize: 40,
    marginRight: 15,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  inputContainer: {
    marginBottom: 25,
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 15,
    top: 15,
    zIndex: 1,
    fontSize: 20,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 15,
    paddingLeft: 50,
    borderWidth: 2,
    borderColor: '#4cd137',
    fontSize: 16,
    height: 60,
  },
  loginButton: {
    backgroundColor: '#e55039',
    borderRadius: 15,
    paddingVertical: 18,
    marginTop: 10,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    borderWidth: 3,
    borderColor: '#ff9f43',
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
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 25,
  },
  dividerLine: {
    flex: 1,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  dividerText: {
    color: '#f6b93b',
    fontSize: 14,
    marginHorizontal: 15,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  registerButton: {
    backgroundColor: 'transparent',
    borderRadius: 15,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: '#f6b93b',
    marginBottom: 20,
  },
  registerButtonText: {
    color: '#f6b93b',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
  },
  infoIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  infoText: {
    color: '#95a5a6',
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    marginTop: 20,
  },
  footerText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 5,
    letterSpacing: 1,
  },
  footerSubtext: {
    color: '#95a5a6',
    fontSize: 14,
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