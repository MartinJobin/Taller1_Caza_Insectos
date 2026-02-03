import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { auth } from '../config/firebaseConfig';
import { onAuthStateChanged } from '@firebase/auth';
import { LoginScreen } from '../src/screens/LoginScreen';
import { RegisterScreen } from '../src/screens/RegisterScreen';
import { HomeScreen } from '../src/screens/HomeScreen/HomeScreen';
import { ScoreScreen } from '../src/screens/ScoreScreen';
import GameScreen from '../src/screens/GameScreen';
import ProfileScreen from '../src/screens/ProfileScreen';

const Stack = createStackNavigator();

const LoadingScreen = () => (
  <View style={{ 
    flex: 1, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: '#0a3d62'
  }}>
    <ActivityIndicator animating={true} size={40} color="#f6b93b" />
    <Text style={{ color: 'white', marginTop: 10 }}>Cargando...</Text>
  </View>
);

export const StackNavigator = () => {
  const [isAuth, setIsAuth] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log('Estado de autenticación cambiado:', user ? 'Autenticado' : 'No autenticado');
      setIsAuth(!!user);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  if (isLoading) {
    return <LoadingScreen />;
  }

  console.log('Renderizando navegación para:', isAuth ? 'Usuario autenticado' : 'Usuario no autenticado');

  return (
    <NavigationContainer>
      <Stack.Navigator >
        {isAuth ? (
          // USUARIO AUTENTICADO
      <>
  <Stack.Screen 
    name="HomeScreen" 
    component={HomeScreen}
    options={({ navigation }) => ({
      headerShown: true,
      title: '🕷️ Caza Insectos',
      headerRight: () => (
        <Text
          style={{ marginRight: 15, fontSize: 16 }}
          onPress={() => navigation.navigate('ProfileScreen')}
        >
          👤 Perfil
        </Text>
      ),
    })}
  />

  <Stack.Screen 
    name="GameScreen" 
    component={GameScreen}
    options={{ 
      headerShown: true, 
      title: '🎮 Caza Insectos',
      headerBackTitle: 'Volver',
    }}
  />

  <Stack.Screen 
    name="ScoreScreen" 
    component={ScoreScreen}
    options={{ 
      headerShown: true, 
      title: '🏆 Puntajes',
    }}
  />

  <Stack.Screen
    name="ProfileScreen"
    component={ProfileScreen}
    options={{ 
      headerShown: true,
      title: '👤 Mi Perfil',
    }}
  />
</>
          
        ) : (
          // USUARIO NO AUTENTICADO
          <>
            <Stack.Screen 
              name="LoginScreen" 
              component={LoginScreen}
              options={{ headerShown: false, title: '🔐 Iniciar Sesión' }}
            />
            <Stack.Screen 
              name="RegisterScreen" 
              component={RegisterScreen}
              options={{ headerShown: false, title: '📝 Registrarse' }}
            />
            <Stack.Screen 
              name="GameScreen" 
              component={GameScreen}
              options={{ 
                headerShown: false, 
                title: '🎮 Caza Insectos',
                headerBackTitle: 'Volver'
              }}
            />
            <Stack.Screen 
              name="ScoreScreen" 
              component={ScoreScreen}
              options={{ headerShown: true, title: '🏆 Puntajes' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};