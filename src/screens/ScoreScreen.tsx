import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Image
} from 'react-native';
import { Card, Title, Paragraph, ActivityIndicator, Button } from 'react-native-paper';
import { getHighScores, ScoreData, getUserProfile } from '../services/firebaseService';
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
  const [userAvatar, setUserAvatar] = useState<string>('');
  const [userNick, setUserNick] = useState<string>('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  

  useEffect(() => {
   
    const user = auth.currentUser;
    setIsAuthenticated(!!user);
    
    loadScores();
  }, []);

  const loadScores = async () => {
    setLoading(true);
    try {
      const fetchedScores = await getHighScores(20);
      setScores(fetchedScores);
      
     
      const user = auth.currentUser;
      if (user) {
        const userScores = fetchedScores.filter(score => score.userId === user.uid);
        if (userScores.length > 0) {
          setUserBest(userScores[0].score);
          setUserAvatar(userScores[0].avatarUrl);
          setUserNick(userScores[0].nick);
        }
        
        // Si no hay puntuaciones, obtener perfil del usuario
        const userProfile = await getUserProfile(user.uid);
        if (userProfile) {
          setUserNick(userProfile.nick);
          if (userProfile.avatarUrl) {
            setUserAvatar(userProfile.avatarUrl);
          }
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
      navigation.navigate('HomeScreen');
    } else {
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
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#f6b93b" />
        <Text style={styles.loadingText}>Cargando puntuaciones...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.title}>🏆 PUNTUACIONES</Title>
        
        {isAuthenticated && userBest > 0 && (
          <Card style={styles.userBestCard}>
            <Card.Content style={styles.userBestContent}>
              {userAvatar ? (
                <Image source={{ uri: userAvatar }} style={styles.userAvatar} />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarPlaceholderText}>👤</Text>
                </View>
              )}
              <View style={styles.userBestInfo}>
                <Paragraph style={styles.userBestName}>
                  {userNick || 'Tú'}
                </Paragraph>
                <Text style={styles.userBestScore}>{userBest} puntos</Text>
              </View>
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
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Paragraph style={styles.emptyText}>
                No hay puntuaciones aún. ¡Sé el primero en jugar!
              </Paragraph>
            </Card.Content>
          </Card>
        ) : (
          scores.map((score, index) => (
            <Card 
              key={score.id} 
              style={[
                styles.scoreCard,
                index < 3 && styles.topScoreCard
              ]}
            >
              <Card.Content style={styles.scoreContent}>
                <View style={styles.rankContainer}>
                  <Text style={[
                    styles.rank,
                    index === 0 && styles.firstRank,
                    index === 1 && styles.secondRank,
                    index === 2 && styles.thirdRank,
                  ]}>
                    #{index + 1}
                  </Text>
                </View>
                
                <View style={styles.avatarContainer}>
                  {score.avatarUrl ? (
                    <Image source={{ uri: score.avatarUrl }} style={styles.scoreAvatar} />
                  ) : (
                    <View style={styles.scoreAvatarPlaceholder}>
                      <Text style={styles.scoreAvatarText}>👤</Text>
                    </View>
                  )}
                </View>
                
                <View style={styles.scoreInfo}>
                  <Text style={styles.nick} numberOfLines={1}>
                    {score.nick || score.email?.split('@')[0] || 'Usuario'}
                  </Text>
                  <Text style={styles.date}>
                    {formatDate(score.date)}
                  </Text>
                </View>
                
                <View style={styles.scoreValueContainer}>
                  <Text style={styles.scoreValue}>
                    {score.score}
                  </Text>
                  <Text style={styles.scoreLabel}>puntos</Text>
                </View>
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>

      <View style={styles.footer}>
        <Button 
          mode="contained" 
          onPress={handleBack}
          style={styles.backButton}
          icon="arrow-left"
        >
          {isAuthenticated ? 'Volver al Menú' : 'Ir al Login'}
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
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
  userBestContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f6b93b',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  avatarPlaceholderText: {
    fontSize: 24,
    color: '#000',
  },
  userBestInfo: {
    flex: 1,
  },
  userBestName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  userBestScore: {
    color: '#f6b93b',
    fontSize: 20,
    fontWeight: 'bold',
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
    marginRight: 10,
  },
  rank: {
    backgroundColor: '#34495e',
    color: '#fff',
    width: 35,
    height: 35,
    borderRadius: 17.5,
    textAlign: 'center',
    lineHeight: 35,
    fontWeight: 'bold',
    fontSize: 14,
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
  avatarContainer: {
    marginRight: 10,
  },
  scoreAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  scoreAvatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4a69bd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreAvatarText: {
    fontSize: 20,
    color: '#fff',
  },
  scoreInfo: {
    flex: 1,
  },
  nick: {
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
    fontSize: 20,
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
export default ScoreScreen;