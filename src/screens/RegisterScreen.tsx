import React, { useState, useEffect } from 'react';
import {View,Text,StyleSheet,TouchableOpacity,ScrollView,Animated,Easing,Image,Alert} from 'react-native';
import { Button, Snackbar, TextInput, ActivityIndicator } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../../config/firebaseConfig';
import {
  createUserProfile,
  uploadUserImage,
  getDefaultAvatar,
  validateEmail,
  validatePassword,
  validateNick,
  validateAge
} from '../services/firebaseService';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

type RootStackParamList = {
  LoginScreen: undefined;
  RegisterScreen: undefined;
  HomeScreen: undefined;
};

type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'RegisterScreen'>;

interface FormRegister {
  email: string;
  nick: string;
  age: string;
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
    nick: '',
    age: '',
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
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState<boolean>(false);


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

  const handleSetValues = (key: keyof FormRegister, value: string) => {
    setFormRegister({ ...formRegister, [key]: value });
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permiso requerido',
          'Necesitamos acceso a tu galería para seleccionar una foto de perfil.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error selecting image:', error);
      setShowMessage({
        visible: true,
        message: '❌ Error al seleccionar la imagen',
        color: '#ff6b6b'
      });
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permiso requerido',
          'Necesitamos acceso a tu cámara para tomar una foto.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled) {
        setImageUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      setShowMessage({
        visible: true,
        message: '❌ Error al tomar la foto',
        color: '#ff6b6b'
      });
    }
  };

  const handleRegisterUser = async () => {
  
    if (!formRegister.email || !formRegister.nick || !formRegister.age ||
      !formRegister.password || !formRegister.confirmPassword) {
      setShowMessage({
        visible: true,
        message: '¡Completa todos los campos!',
        color: '#ff6b6b'
      });
      return;
    }

  
    if (!validateEmail(formRegister.email)) {
      setShowMessage({
        visible: true,
        message: '❌ Email inválido',
        color: '#ff6b6b'
      });
      return;
    }

   
    if (!validateNick(formRegister.nick)) {
      setShowMessage({
        visible: true,
        message: '❌ El nick debe tener entre 3 y 20 caracteres',
        color: '#ff6b6b'
      });
      return;
    }

  
    const ageNum = parseInt(formRegister.age);
    if (!validateAge(ageNum)) {
      setShowMessage({
        visible: true,
        message: '❌ La edad debe estar entre 13 y 120 años',
        color: '#ff6b6b'
      });
      return;
    }

    
    const passwordValidation = validatePassword(formRegister.password);
    if (!passwordValidation.isValid) {
      setShowMessage({
        visible: true,
        message: `❌ ${passwordValidation.errors[0]}`,
        color: '#ff6b6b'
      });
      return;
    }

    if (formRegister.password !== formRegister.confirmPassword) {
      setShowMessage({
        visible: true,
        message: '❌ Las contraseñas no coinciden',
        color: '#ff6b6b'
      });
      return;
    }

    setLoading(true);

    try {
   
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formRegister.email,
        formRegister.password
      );

      const user = userCredential.user;

     
      let avatarUrl = getDefaultAvatar();
      if (imageUri) {
        setImageLoading(true);
        try {
          avatarUrl = await uploadUserImage(imageUri, user.uid);
        } catch (uploadError) {
          console.warn("No se pudo subir la imagen, usando avatar por defecto");
        } finally {
          setImageLoading(false);
        }
      }

   
      const profileCreated = await createUserProfile({
        uid: user.uid,
        email: formRegister.email,
        nick: formRegister.nick,
        age: ageNum,
        avatarUrl: avatarUrl
      });

      if (profileCreated) {
        setShowMessage({
          visible: true,
          message: '🎉 ¡Registro exitoso! Redirigiendo...',
          color: '#4cd137'
        });

  
        setTimeout(() => {
          navigation.navigate('HomeScreen');
        }, 2000);
      } else {
        setShowMessage({
          visible: true,
          message: '❌ Error al crear perfil',
          color: '#ff6b6b'
        });
      }

    } catch (ex: any) {
      console.log(ex);
      let errorMessage = 'Error al registrar usuario';

      if (ex.code === 'auth/email-already-in-use') {
        errorMessage = '📧 Este email ya está registrado';
      } else if (ex.code === 'auth/invalid-email') {
        errorMessage = '❌ Email inválido';
      } else if (ex.code === 'auth/weak-password') {
        errorMessage = '🔒 Contraseña muy débil';
      } else if (ex.code === 'auth/network-request-failed') {
        errorMessage = '📡 Error de conexión. Verifica tu internet';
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

  const handleLogin = () => {
    navigation.navigate('LoginScreen');
  };

 
  const passwordValidation = validatePassword(formRegister.password);
  const passwordsMatch = formRegister.password === formRegister.confirmPassword && formRegister.password.length > 0;
  const emailValid = validateEmail(formRegister.email);
  const nickValid = validateNick(formRegister.nick);
  const ageValid = validateAge(parseInt(formRegister.age) || 0);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
   
      <View style={styles.background}>
        <Text style={[styles.decoration, styles.decoration1]}>🦟</Text>
        <Text style={[styles.decoration, styles.decoration2]}>🐞</Text>
        <Text style={[styles.decoration, styles.decoration3]}>✨</Text>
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
        <Text style={styles.title}>👤 NUEVO CAZADOR</Text>
        <Text style={styles.subtitle}>CREA TU PERFIL</Text>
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
      
        <View style={styles.avatarSection}>
          <TouchableOpacity
            style={styles.avatarContainer}
            onPress={pickImage}
            activeOpacity={0.7}
          >
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarPlaceholderText}>📷</Text>
                <Text style={styles.avatarPlaceholderLabel}>Foto</Text>
              </View>
            )}
            {imageLoading && (
              <View style={styles.avatarLoading}>
                <ActivityIndicator color="#fff" size="small" />
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.avatarButtons}>
            <TouchableOpacity
              style={styles.avatarButton}
              onPress={pickImage}
              activeOpacity={0.7}
            >
              <Text style={styles.avatarButtonIcon}>📁</Text>
              <Text style={styles.avatarButtonText}>Galería</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.avatarButton}
              onPress={takePhoto}
              activeOpacity={0.7}
            >
              <Text style={styles.avatarButtonIcon}>📸</Text>
              <Text style={styles.avatarButtonText}>Cámara</Text>
            </TouchableOpacity>
          </View>
        </View>

     
        <View style={styles.formSection}>
     
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>📧</Text>
            <TextInput
              label="Correo Electrónico *"
              mode="outlined"
              value={formRegister.email}
              onChangeText={(value) => handleSetValues('email', value)}
              style={styles.input}
              theme={{
                colors: {
                  primary: emailValid ? '#4cd137' : '#f6b93b',
                  background: 'rgba(255, 255, 255, 0.95)',
                }
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              left={<TextInput.Icon icon="email" color={emailValid ? '#4cd137' : '#95a5a6'} />}
              right={
                formRegister.email.length > 0 && (
                  <TextInput.Icon
                    icon={emailValid ? "check-circle" : "alert-circle"}
                    color={emailValid ? '#4cd137' : '#e55039'}
                  />
                )
              }
            />
          </View>

       
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>👤</Text>
            <TextInput
              label="Nick / Nombre de usuario *"
              mode="outlined"
              value={formRegister.nick}
              onChangeText={(value) => handleSetValues('nick', value)}
              style={styles.input}
              theme={{
                colors: {
                  primary: nickValid ? '#4cd137' : '#f6b93b',
                  background: 'rgba(255, 255, 255, 0.95)',
                }
              }}
              maxLength={20}
              left={<TextInput.Icon icon="account" color={nickValid ? '#4cd137' : '#95a5a6'} />}
              right={
                formRegister.nick.length > 0 && (
                  <TextInput.Icon
                    icon={nickValid ? "check-circle" : "alert-circle"}
                    color={nickValid ? '#4cd137' : '#e55039'}
                  />
                )
              }
            />
            {formRegister.nick.length > 0 && !nickValid && (
              <Text style={styles.errorText}>Mínimo 3 caracteres, máximo 20</Text>
            )}
          </View>

       
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>🎂</Text>
            <TextInput
              label="Edad *"
              mode="outlined"
              value={formRegister.age}
              onChangeText={(value) => handleSetValues('age', value)}
              style={styles.input}
              theme={{
                colors: {
                  primary: ageValid ? '#4cd137' : '#f6b93b',
                  background: 'rgba(255, 255, 255, 0.95)',
                }
              }}
              keyboardType="number-pad"
              maxLength={3}
              left={<TextInput.Icon icon="cake" color={ageValid ? '#4cd137' : '#95a5a6'} />}
              right={
                formRegister.age.length > 0 && (
                  <TextInput.Icon
                    icon={ageValid ? "check-circle" : "alert-circle"}
                    color={ageValid ? '#4cd137' : '#e55039'}
                  />
                )
              }
            />
            {formRegister.age.length > 0 && !ageValid && (
              <Text style={styles.errorText}>Debes tener entre 13 y 120 años</Text>
            )}
          </View>

        
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              label="Contraseña *"
              mode="outlined"
              value={formRegister.password}
              onChangeText={(value) => handleSetValues('password', value)}
              style={styles.input}
              secureTextEntry={hiddenPassword}
              theme={{
                colors: {
                  primary: passwordValidation.isValid ? '#4cd137' : '#f6b93b',
                  background: 'rgba(255, 255, 255, 0.95)',
                }
              }}
              left={<TextInput.Icon icon="lock" color={passwordValidation.isValid ? '#4cd137' : '#95a5a6'} />}
              right={
                <View style={styles.passwordIcons}>
                  {formRegister.password.length > 0 && (
                    <TextInput.Icon
                      icon={passwordValidation.isValid ? "check-circle" : "alert-circle"}
                      color={passwordValidation.isValid ? '#4cd137' : '#e55039'}
                    />
                  )}
                  <TextInput.Icon
                    icon={hiddenPassword ? "eye-off" : "eye"}
                    color="#f6b93b"
                    onPress={() => setHiddenPassword(!hiddenPassword)}
                  />
                </View>
              }
            />
          </View>

       
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>✅</Text>
            <TextInput
              label="Confirmar Contraseña *"
              mode="outlined"
              value={formRegister.confirmPassword}
              onChangeText={(value) => handleSetValues('confirmPassword', value)}
              style={styles.input}
              secureTextEntry={hiddenConfirmPassword}
              theme={{
                colors: {
                  primary: passwordsMatch ? '#4cd137' : '#f6b93b',
                  background: 'rgba(255, 255, 255, 0.95)',
                }
              }}
              left={<TextInput.Icon icon="lock-check" color={passwordsMatch ? '#4cd137' : '#95a5a6'} />}
              right={
                <View style={styles.passwordIcons}>
                  {formRegister.confirmPassword.length > 0 && (
                    <TextInput.Icon
                      icon={passwordsMatch ? "check-circle" : "alert-circle"}
                      color={passwordsMatch ? '#4cd137' : '#e55039'}
                    />
                  )}
                  <TextInput.Icon
                    icon={hiddenConfirmPassword ? "eye-off" : "eye"}
                    color="#f6b93b"
                    onPress={() => setHiddenConfirmPassword(!hiddenConfirmPassword)}
                  />
                </View>
              }
            />
          </View>

     
          <View style={styles.passwordRequirements}>
            <Text style={styles.requirementsTitle}>🔐 Requisitos de la contraseña:</Text>

            {[
              { condition: formRegister.password.length >= 6, text: 'Mínimo 6 caracteres' },
              { condition: /[A-Z]/.test(formRegister.password), text: 'Al menos una mayúscula' },
              { condition: /[0-9]/.test(formRegister.password), text: 'Al menos un número' },
              { condition: /[!@#$%^&*(),.?":{}|<>]/.test(formRegister.password), text: 'Al menos un carácter especial' },
              { condition: passwordsMatch, text: 'Las contraseñas coinciden' },
            ].map((req, index) => (
              <View key={index} style={styles.requirementItem}>
                <Text style={[
                  styles.requirementIcon,
                  req.condition && styles.requirementMetIcon
                ]}>
                  {req.condition ? '✅' : '⚪'}
                </Text>
                <Text style={[
                  styles.requirementText,
                  req.condition && styles.requirementMetText
                ]}>
                  {req.text}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.registerButton,
            (!emailValid || !nickValid || !ageValid || !passwordValidation.isValid || !passwordsMatch) &&
            styles.registerButtonDisabled
          ]}
          onPress={handleRegisterUser}
          disabled={loading || !emailValid || !nickValid || !ageValid || !passwordValidation.isValid || !passwordsMatch}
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
      </Animated.View>

    
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          🛡️ Tus datos están seguros con Firebase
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
    top: '10%',
    right: '10%',
    transform: [{ rotate: '20deg' }],
  },
  decoration2: {
    top: '30%',
    left: '5%',
    transform: [{ rotate: '-15deg' }],
  },
  decoration3: {
    bottom: '20%',
    right: '20%',
    fontSize: 50,
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 20,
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
    backgroundColor: 'rgba(30, 55, 153, 0.9)',
    borderRadius: 25,
    padding: 25,
    marginBottom: 30,
    borderWidth: 3,
    borderColor: '#f6b93b',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 10,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: 25,
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#f6b93b',
    marginBottom: 15,
    overflow: 'hidden',
    position: 'relative',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
  },
  avatarPlaceholder: {
    alignItems: 'center',
  },
  avatarPlaceholderText: {
    fontSize: 40,
    marginBottom: 5,
  },
  avatarPlaceholderLabel: {
    color: '#fff',
    fontSize: 14,
    opacity: 0.8,
  },
  avatarLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 60,
  },
  avatarButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  avatarButton: {
    backgroundColor: 'rgba(246, 185, 59, 0.2)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#f6b93b',
    alignItems: 'center',
    minWidth: 100,
  },
  avatarButtonIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  avatarButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  formSection: {
    marginBottom: 20,
  },
  inputWrapper: {
    marginBottom: 15,
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 12,
    top: 18,
    zIndex: 1,
    fontSize: 20,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    paddingLeft: 45,
    fontSize: 16,
  },
  passwordIcons: {
    flexDirection: 'row',
  },
  errorText: {
    color: '#e55039',
    fontSize: 12,
    marginTop: 5,
    marginLeft: 10,
  },
  passwordRequirements: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: 12,
    padding: 15,
    marginTop: 10,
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
    color: '#95a5a6',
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
    marginTop: 15,
    borderWidth: 2,
    borderColor: '#ff9f43',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  registerButtonDisabled: {
    backgroundColor: '#95a5a6',
    borderColor: '#7f8c8d',
    opacity: 0.7,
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
    marginVertical: 20,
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
  },
  loginButtonText: {
    color: '#f6b93b',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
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
    opacity: 0.8,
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
export default RegisterScreen;