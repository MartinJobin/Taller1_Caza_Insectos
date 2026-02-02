import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Card, Title, Paragraph, ActivityIndicator, Button } from 'react-native-paper';
import { getHighScores, ScoreData } from '../services/firebaseService';
import { auth } from '../../config/firebaseConfig';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';


type RootStackParamList = {
  HomeScreen: undefined;
  LoginScreen: undefined;
  GameScreen: undefined;
  ScoreScreen: undefined;
  RegisterScreen: undefined;
};

type ScoreScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ScoreScreen'>;

export const ScoreScreen = () => {
  const navigation = useNavigation<ScoreScreenNavigationProp>();
  const [scores, setScores] = useState<ScoreData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [userBest, setUserBest] = useState<number>(0);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    // Verificar estado de autenticación
    const user = auth.currentUser;
    setIsAuthenticated(!!user);
    
    loadScores();
  }, []);

  const loadScores = async () => {
    setLoading(true);
    try {
      const fetchedScores = await getHighScores();
      setScores(fetchedScores);
      
      // Encontrar la mejor puntuación del usuario actual
      const user = auth.currentUser;
      if (user && user.email) {
        const userScores = fetchedScores.filter(score => score.email === user.email);
        if (userScores.length > 0) {
          setUserBest(userScores[0].score);
        }
      }
    } catch (error) {
      console.error('Error loading scores:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadScores();
  };

 
  const handleBack = () => {
    if (auth.currentUser) {
      // Usuario autenticado: va a HomeScreen
      navigation.navigate('HomeScreen');
    } else {
      // Usuario NO autenticado: va a LoginScreen
      navigation.navigate('LoginScreen');
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return 'Fecha no disponible';
    const date = timestamp.toDate();
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <View style={stylesScore.loadingContainer}>
        <ActivityIndicator size="large" color="#f6b93b" />
        <Text style={stylesScore.loadingText}>Cargando puntuaciones...</Text>
      </View>
    );
  }

  return (
    <View style={stylesScore.container}>
      <View style={stylesScore.header}>
        <Title style={stylesScore.title}>🏆 PUNTUACIONES</Title>
        {auth.currentUser && userBest > 0 && (
          <Card style={stylesScore.userBestCard}>
            <Card.Content>
              <Paragraph style={stylesScore.userBestTitle}>Tu mejor puntuación:</Paragraph>
              <Text style={stylesScore.userBestScore}>{userBest} puntos</Text>
            </Card.Content>
          </Card>
        )}
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#f6b93b']}
          />
        }
      >
        {scores.length === 0 ? (
          <Card style={stylesScore.emptyCard}>
            <Card.Content>
              <Paragraph style={stylesScore.emptyText}>
                No hay puntuaciones aún. ¡Sé el primero en jugar!
              </Paragraph>
            </Card.Content>
          </Card>
        ) : (
          scores.map((score, index) => (
            <Card 
              key={score.id} 
              style={[
                stylesScore.scoreCard,
                index < 3 && stylesScore.topScoreCard
              ]}
            >
              <Card.Content style={stylesScore.scoreContent}>
                <View style={stylesScore.rankContainer}>
                  <Text style={[
                    stylesScore.rank,
                    index === 0 && stylesScore.firstRank,
                    index === 1 && stylesScore.secondRank,
                    index === 2 && stylesScore.thirdRank,
                  ]}>
                    #{index + 1}
                  </Text>
                </View>
                
                <View style={stylesScore.scoreInfo}>
                  <Text style={stylesScore.email}>
                    {score.email ? score.email.split('@')[0] : 'Usuario'}
                  </Text>
                  <Text style={stylesScore.date}>
                    {formatDate(score.date)}
                  </Text>
                </View>
                
                <View style={stylesScore.scoreValueContainer}>
                  <Text style={stylesScore.scoreValue}>
                    {score.score}
                  </Text>
                  <Text style={stylesScore.scoreLabel}>puntos</Text>
                </View>
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>

      <View style={stylesScore.footer}>
        <Button 
          mode="contained" 
          onPress={handleBack}
          style={stylesScore.backButton}
          icon="arrow-left"
        >
          {isAuthenticated ? 'Volver al Menú' : 'Ir al Login'}
        </Button>
      </View>
    </View>
  );
};

const stylesScore = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a3d62',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a3d62',
  },
  loadingText: {
    color: '#fff',
    marginTop: 10,
  },
  header: {
    padding: 20,
    paddingTop: 40,
    backgroundColor: '#1e3799',
  },
  title: {
    color: '#f6b93b',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  userBestCard: {
    backgroundColor: '#4a69bd',
    marginTop: 10,
  },
  userBestTitle: {
    color: '#fff',
    fontSize: 14,
  },
  userBestScore: {
    color: '#f6b93b',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  scoreCard: {
    marginHorizontal: 20,
    marginVertical: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  topScoreCard: {
    borderWidth: 2,
    borderColor: '#f6b93b',
  },
  scoreContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankContainer: {
    marginRight: 15,
  },
  rank: {
    backgroundColor: '#34495e',
    color: '#fff',
    width: 40,
    height: 40,
    borderRadius: 20,
    textAlign: 'center',
    lineHeight: 40,
    fontWeight: 'bold',
    fontSize: 16,
  },
  firstRank: {
    backgroundColor: '#f6b93b',
    color: '#000',
  },
  secondRank: {
    backgroundColor: '#95a5a6',
    color: '#000',
  },
  thirdRank: {
    backgroundColor: '#cd6133',
    color: '#000',
  },
  scoreInfo: {
    flex: 1,
  },
  email: {
    color: '#2c3e50',
    fontSize: 16,
    fontWeight: 'bold',
  },
  date: {
    color: '#7f8c8d',
    fontSize: 12,
  },
  scoreValueContainer: {
    alignItems: 'center',
  },
  scoreValue: {
    color: '#e55039',
    fontSize: 24,
    fontWeight: 'bold',
  },
  scoreLabel: {
    color: '#7f8c8d',
    fontSize: 10,
  },
  emptyCard: {
    margin: 20,
    backgroundColor: '#4a69bd',
  },
  emptyText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
  },
  footer: {
    padding: 20,
    backgroundColor: '#1e3799',
  },
  backButton: {
    backgroundColor: '#e55039',
  },
});