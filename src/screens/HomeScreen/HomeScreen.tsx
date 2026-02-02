// src/screens/HomeScreen/HomeScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Animated,
  Easing,
  ActivityIndicator
} from 'react-native';
import { Card, Title, Paragraph } from 'react-native-paper';
import { auth } from '../../../config/firebaseConfig';
import { getHighScores, ScoreData } from '../../services/firebaseService';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CommonActions } from '@react-navigation/native';

// Definir tipos de navegación
type RootStackParamList = {
  HomeScreen: undefined;
  GameScreen: undefined;
  ScoreScreen: undefined;
  LoginScreen: undefined;
};

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'HomeScreen'>;

export const HomeScreen = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [userEmail, setUserEmail] = useState<string>('');
  const [highScores, setHighScores] = useState<ScoreData[]>([]);
  const [userHighScore, setUserHighScore] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [logoutLoading, setLogoutLoading] = useState<boolean>(false);
  
  // Animaciones
  const [titleAnim] = useState(new Animated.Value(0));
  const [statsAnim] = useState(new Animated.Value(0));
  const [buttonAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    // Obtener usuario actual
    const user = auth.currentUser;
    if (user) {
      setUserEmail(user.email || '');
    }
    
    // Cargar mejores puntuaciones
    loadHighScores();
    
    // Iniciar animaciones
    Animated.sequence([
      Animated.timing(titleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
        easing: Easing.elastic(1),
      }),
      Animated.timing(statsAnim, {
        toValue: 1,
        duration: 600,
        delay: 200,
        useNativeDriver: true,
        easing: Easing.out(Easing.back(1)),
      }),
      Animated.timing(buttonAnim, {
        toValue: 1,
        duration: 500,
        delay: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const loadHighScores = async () => {
    setLoading(true);
    try {
      const scores = await getHighScores();
      setHighScores(scores);
      
      // Buscar la mejor puntuación del usuario actual
      const user = auth.currentUser;
      if (user && user.email) {
        const userScore = scores.find(score => score.email === user.email);
        if (userScore) {
          setUserHighScore(userScore.score);
        }
      }
    } catch (error) {
      console.error('Error cargando puntuaciones:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartGame = () => {
    navigation.navigate('GameScreen');
  };

  const handleQuickGame = () => {
    navigation.navigate('GameScreen');
  };

  const handleLogout = () => {
    Alert.alert(
      '🚪 Cerrar Sesión',
      '¿Estás seguro de que quieres salir del juego?',
      [
        {
          text: '❌ Cancelar',
          style: 'cancel',
        },
        {
          text: '✅ Sí, salir',
          style: 'destructive',
          onPress: performLogout,
        },
      ],
      { cancelable: true }
    );
  };

  const performLogout = async () => {
    setLogoutLoading(true);
    try {
      await auth.signOut();
      console.log('✅ Sesión cerrada exitosamente');
      
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'LoginScreen' }],
        })
      );
      
    } catch (error) {
      console.error('❌ Error al cerrar sesión:', error);
      Alert.alert(
        'Error',
        'No se pudo cerrar sesión. Intenta de nuevo.',
        [{ text: 'OK' }]
      );
    } finally {
      setLogoutLoading(false);
    }
  };

  const handleViewScores = () => {
    navigation.navigate('ScoreScreen');
  };

  const handleHowToPlay = () => {
    Alert.alert(
      '🎮 CÓMO JUGAR',
      `🎯 OBJETIVO:
Toca todos los insectos que aparezcan en pantalla.

⏰ TIEMPO:
Tienes 60 segundos por partida.

⭐ PUNTUACIÓN:
• Insecto pequeño: 10 puntos 🐜
• Insecto mediano: 15 puntos 🦟
• Insecto grande: 20-25 puntos 🕷️

🏆 CONSEJOS:
1. Los insectos aparecen aleatoriamente
2. Desaparecen rápido
3. ¡Mantén el ritmo!
4. Cada toque cuenta

¡Diviértete y rompe récords! 🎯`,
      [{ text: '¡A JUGAR!', style: 'default' }]
    );
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return 'Fecha N/A';
    const date = timestamp.toDate();
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `Hace ${diffDays} días`;
    
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short'
    });
  };

  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* BIENVENIDA */}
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
        <View style={styles.headerContent}>
          <Text style={styles.title}>🦟 CAZA INSECTOS 🐞</Text>
          {userEmail ? (
            <View style={styles.userInfo}>
              <Text style={styles.welcomeIcon}>👋</Text>
              <Text style={styles.welcomeText}>¡Hola, {userEmail.split('@')[0]}!</Text>
            </View>
          ) : null}
        </View>
        
        {userEmail && (
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={handleLogout}
            activeOpacity={0.7}
            disabled={logoutLoading}
          >
            {logoutLoading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Text style={styles.logoutIcon}>🚪</Text>
                <Text style={styles.logoutText}>Salir</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </Animated.View>

      {/*ESTADÍSTICAS */}
      <Animated.View
        style={[
          styles.statsWrapper,
          {
            opacity: statsAnim,
            transform: [{
              scale: statsAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.9, 1]
              })
            }]
          }
        ]}
      >
        <Card style={styles.statsCard}>
          <Card.Content>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>🏆</Text>
                <Text style={styles.statValue}>{userHighScore}</Text>
                <Text style={styles.statLabel}>Tu Récord</Text>
              </View>
              
              <View style={styles.statDivider} />
              
              <View style={styles.statItem}>
                <Text style={styles.statIcon}>👑</Text>
                <Text style={styles.statValue}>
                  {highScores.length > 0 ? highScores[0]?.score || 0 : 0}
                </Text>
                <Text style={styles.statLabel}>Récord Global</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
      </Animated.View>

      {/* BOTÓN PRINCIPAL DE JUGAR */}
      <Animated.View
        style={[
          styles.buttonWrapper,
          {
            opacity: buttonAnim,
            transform: [{
              translateY: buttonAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [30, 0]
              })
            }]
          }
        ]}
      >
        <TouchableOpacity 
          style={styles.playButton} 
          onPress={handleStartGame}
          activeOpacity={0.8}
        >
          <View style={styles.playButtonContent}>
            <Text style={styles.playButtonIcon}>🎮</Text>
            <View style={styles.playButtonTextContainer}>
              <Text style={styles.playButtonTitle}>¡JUGAR AHORA!</Text>
              <Text style={styles.playButtonSubtitle}>60 segundos de diversión</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>

      {/* BOTONES SECUNDARIOS */}
      <View style={styles.quickActions}>
        <TouchableOpacity 
          style={styles.quickButton}
          onPress={handleQuickGame}
          activeOpacity={0.7}
        >
          <Text style={styles.quickButtonIcon}>⚡</Text>
          <Text style={styles.quickButtonText}>Juego Rápido</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.quickButton}
          onPress={handleViewScores}
          activeOpacity={0.7}
        >
          <Text style={styles.quickButtonIcon}>🏆</Text>
          <Text style={styles.quickButtonText}>Puntuaciones</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.quickButton}
          onPress={handleHowToPlay}
          activeOpacity={0.7}
        >
          <Text style={styles.quickButtonIcon}>❓</Text>
          <Text style={styles.quickButtonText}>Cómo Jugar</Text>
        </TouchableOpacity>
      </View>

      {/* INSTRUCCIONES */}
      <Card style={styles.instructionsCard}>
        <Card.Content>
          <View style={styles.cardHeader}>
            <Text style={styles.cardHeaderIcon}>📋</Text>
            <Title style={styles.cardTitle}>Instrucciones Rápidas</Title>
          </View>
          
          <View style={styles.instructionItem}>
            <Text style={styles.instructionIcon}>👆</Text>
            <Paragraph style={styles.instructionText}>
              Toca los insectos para ganar puntos
            </Paragraph>
          </View>
          
          <View style={styles.instructionItem}>
            <Text style={styles.instructionIcon}>⏰</Text>
            <Paragraph style={styles.instructionText}>
              60 segundos por partida
            </Paragraph>
          </View>
          
          <View style={styles.instructionItem}>
            <Text style={styles.instructionIcon}>⭐</Text>
            <Paragraph style={styles.instructionText}>
              Diferentes insectos = diferentes puntos
            </Paragraph>
          </View>
          
          <View style={styles.instructionItem}>
            <Text style={styles.instructionIcon}>☁️</Text>
            <Paragraph style={styles.instructionText}>
              Guarda tus récords en línea
            </Paragraph>
          </View>
        </Card.Content>
      </Card>

      {/* TABLA DE MEJORES PUNTUACIONES */}
      {highScores.length > 0 && (
        <Card style={styles.scoresCard}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <Text style={styles.cardHeaderIcon}>🏆</Text>
              <Title style={styles.cardTitle}>TOP 5 CAZADORES</Title>
            </View>
            
            {highScores.slice(0, 5).map((score, index) => (
              <View key={score.id} style={styles.scoreRow}>
                <View style={[
                  styles.rankBadge,
                  index === 0 && styles.firstRank,
                  index === 1 && styles.secondRank,
                  index === 2 && styles.thirdRank,
                ]}>
                  <Text style={styles.rankText}>#{index + 1}</Text>
                </View>
                
                <View style={styles.scoreInfo}>
                  <Text style={styles.playerName} numberOfLines={1}>
                    {score.email ? score.email.split('@')[0] : 'Jugador'}
                  </Text>
                  <Text style={styles.scoreDate}>
                    {formatDate(score.date)}
                  </Text>
                </View>
                
                <View style={styles.scorePoints}>
                  <Text style={styles.pointsText}>{score.score}</Text>
                  <Text style={styles.pointsLabel}>pts</Text>
                </View>
              </View>
            ))}
            
            <TouchableOpacity 
              style={styles.seeAllButton}
              onPress={handleViewScores}
              activeOpacity={0.7}
            >
              <Text style={styles.seeAllText}>Ver todas las puntuaciones</Text>
              <Text style={styles.seeAllIcon}>➡️</Text>
            </TouchableOpacity>
          </Card.Content>
        </Card>
      )}

      {/* FOOTER */}
      <View style={styles.footer}>
        
        <Text style={styles.footerSubtext}>
          Caza todos los insectos que puedas! 🎯
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a3d62',
  },
  header: {
    backgroundColor: '#1e3799',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#f6b93b',
    textAlign: 'left',
    marginBottom: 10,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
    letterSpacing: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  welcomeIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  welcomeText: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(229, 80, 57, 0.2)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e55039',
    minWidth: 80,
    minHeight: 36,
  },
  logoutIcon: {
    fontSize: 18,
    marginRight: 5,
  },
  logoutText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  statsWrapper: {
    marginHorizontal: 20,
    marginTop: -15,
  },
  statsCard: {
    backgroundColor: '#4a69bd',
    borderRadius: 20,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: '#f6b93b',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 5,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#dfe4ea',
    marginTop: 2,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 60,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  buttonWrapper: {
    marginHorizontal: 20,
    marginTop: 20,
  },
  playButton: {
    backgroundColor: '#e55039',
    borderRadius: 20,
    paddingVertical: 25,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    borderWidth: 3,
    borderColor: '#ff9f43',
  },
  playButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonIcon: {
    fontSize: 40,
    marginRight: 15,
  },
  playButtonTextContainer: {
    alignItems: 'center',
  },
  playButtonTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  playButtonSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 14,
    marginTop: 2,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginTop: 25,
    marginBottom: 20,
  },
  quickButton: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 15,
    alignItems: 'center',
    width: '31%',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  quickButtonIcon: {
    fontSize: 28,
    marginBottom: 5,
  },
  quickButtonText: {
    color: '#0a3d62',
    fontWeight: 'bold',
    fontSize: 12,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  instructionsCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#1e3799',
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#f6b93b',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  cardHeaderIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  instructionIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  instructionText: {
    color: '#dfe4ea',
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  scoresCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#4a69bd',
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#f6b93b',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  rankBadge: {
    backgroundColor: '#34495e',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  firstRank: {
    backgroundColor: '#f6b93b',
  },
  secondRank: {
    backgroundColor: '#95a5a6',
  },
  thirdRank: {
    backgroundColor: '#cd6133',
  },
  rankText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 14,
  },
  scoreInfo: {
    flex: 1,
  },
  playerName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  scoreDate: {
    color: '#dfe4ea',
    fontSize: 11,
    marginTop: 2,
    fontStyle: 'italic',
  },
  scorePoints: {
    alignItems: 'center',
  },
  pointsText: {
    color: '#f6b93b',
    fontSize: 22,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  pointsLabel: {
    color: '#dfe4ea',
    fontSize: 10,
    marginTop: -2,
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 10,
    backgroundColor: 'rgba(246, 185, 59, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(246, 185, 59, 0.3)',
  },
  seeAllText: {
    color: '#f6b93b',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 8,
  },
  seeAllIcon: {
    fontSize: 16,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 25,
    paddingHorizontal: 20,
    backgroundColor: '#1e3799',
    marginTop: 10,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  footerText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 5,
    fontWeight: '500',
  },
  footerSubtext: {
    color: '#dfe4ea',
    fontSize: 12,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
});