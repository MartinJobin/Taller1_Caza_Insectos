import React, { useEffect, useState, useRef } from 'react';
import { 
  View, 
  TouchableOpacity, 
  Text, 
  StyleSheet,
  Alert,
  Vibration,
  Dimensions,
  SafeAreaView,
  BackHandler 
} from 'react-native';
import { Audio } from 'expo-av';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

const { width, height } = Dimensions.get('window');

interface Insect {
  id: number;
  x: number;
  y: number;
  type: string;
  alive: boolean;
}

const GameScreen = () => {
  const navigation = useNavigation();
  
  // Estados
  const [insects, setInsects] = useState<Insect[]>([]);
  
  // Referencias para sonidos
  const backgroundSound = useRef<Audio.Sound | null>(null);
  const squashSound = useRef<Audio.Sound | null>(null);
  
  // Estados del juego
  const [score, setScore] = useState(0);
  const [gameTime, setGameTime] = useState(60);
  const [gameActive, setGameActive] = useState(true);
  const [insectsSquashed, setInsectsSquashed] = useState(0);

  // ==================== CONTROL DE SONIDOS ====================
  useFocusEffect(
    React.useCallback(() => {
      console.log('🎮 Juego iniciado - Activando sonidos');
      initializeSounds();
      generateInitialInsects(); // Generar insectos iniciales
      
      return () => {
        console.log('🎮 Juego terminado - Deteniendo sonidos');
        stopAllSounds();
      };
    }, [])
  );

  useEffect(() => {
    // Temporizador del juego
    if (gameActive && gameTime > 0) {
      const timer = setInterval(() => {
        setGameTime(prev => {
          if (prev <= 1) {
            endGame();
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
      return () => {
        clearInterval(timer);
      };
    }

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      handleEndGame();
      return true;
    });

    return () => backHandler.remove();
  }, [gameActive, gameTime]);

  const getSafePosition = () => {
  
    const minX = 20;                     
    const maxX = width - 80;            
    const minY = 120;                   
    const maxY = height - 250;          
    
    return {
      x: minX + Math.random() * (maxX - minX),
      y: minY + Math.random() * (maxY - minY)
    };
  };

  const generateInitialInsects = () => {
    const initialInsects: Insect[] = [];
    
    for (let i = 0; i < 5; i++) {
      const safePos = getSafePosition();
      initialInsects.push({
        id: i + 1,
        x: safePos.x,
        y: safePos.y,
        type: ['mosquito', 'mosca', 'araña'][Math.floor(Math.random() * 3)],
        alive: true
      });
    }
    
    setInsects(initialInsects);
  };

  const initializeSounds = async () => {
    try {
      console.log('🎵 Cargando sonidos del juego...');
      
      // Configurar audio
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        staysActiveInBackground: false,
      });

      const { sound: bgSound } = await Audio.Sound.createAsync(
        require('../../assets/sounds/background-music-good-vibes-468506.mp3'),
        { 
          shouldPlay: true, 
          isLooping: true,
          volume: 0.2,
        }
      );
      backgroundSound.current = bgSound;

      const { sound: effectSound } = await Audio.Sound.createAsync(
        require('../../assets/sounds/squirt-86215.mp3'),
        { 
          shouldPlay: false,
          volume: 0.6 
        }
      );
      squashSound.current = effectSound;

      console.log('✅ Sonidos del juego activados');

    } catch (error) {
      console.error('❌ Error cargando sonidos:', error);
    }
  };

  const stopAllSounds = async () => {
    try {
      if (backgroundSound.current) {
        const status = await backgroundSound.current.getStatusAsync();
        if (status.isLoaded && status.isPlaying) {
          await backgroundSound.current.stopAsync();
        }
      }
    } catch (error) {
      console.error('Error deteniendo sonidos:', error);
    }
  };

  const cleanupSounds = async () => {
    try {
      if (backgroundSound.current) {
        await backgroundSound.current.unloadAsync();
        backgroundSound.current = null;
      }
      
      if (squashSound.current) {
        await squashSound.current.unloadAsync();
        squashSound.current = null;
      }
    } catch (error) {
      console.error('Error limpiando sonidos:', error);
    }
  };


  const handleInsectPress = async (insectId: number) => {
    if (!gameActive) return;
    
    try {
  
      if (squashSound.current) {
        await squashSound.current.replayAsync();
      }

  
      Vibration.vibrate(25);

  
      setInsects(prev => 
        prev.map(insect => 
          insect.id === insectId ? { ...insect, alive: false } : insect
        )
      );
      
      // Sumar puntos y contador
      setScore(prev => prev + 10);
      setInsectsSquashed(prev => prev + 1);


      setTimeout(() => {
        const safePos = getSafePosition();
        const newInsect: Insect = {
          id: Date.now(),
          x: safePos.x,
          y: safePos.y,
          type: ['mosquito', 'mosca', 'araña'][Math.floor(Math.random() * 3)],
          alive: true
        };
        setInsects(prev => [...prev.filter(i => i.alive), newInsect]);
      }, 300);

    } catch (error) {
      console.error('Error al aplastar insecto:', error);
    }
  };


  const handleEndGame = () => {
    if (gameActive) {
      Alert.alert(
        'Terminar juego',
        '¿Estás seguro de que quieres terminar el juego?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { 
            text: 'Terminar', 
            style: 'destructive',
            onPress: endGame
          }
        ]
      );
    } else {
      endGame();
    }
  };


  const endGame = () => {
    setGameActive(false);
    stopAllSounds();
  };


  const goToHome = () => {
    stopAllSounds();
    cleanupSounds();
    navigation.goBack();
  };


  const restartGame = () => {
    generateInitialInsects();
    setScore(0);
    setGameTime(60);
    setGameActive(true);
    setInsectsSquashed(0);
    
    
    if (backgroundSound.current) {
      backgroundSound.current.playAsync();
    }
  };

 
  const getInsectEmoji = (type: string) => {
    switch(type) {
      case 'mosquito': return '🦟';
      case 'mosca': return '🪰';
      case 'araña': return '🕷️';
      default: return '🐛';
    }
  };

  
  const getInsectColor = (type: string) => {
    switch(type) {
      case 'mosquito': return '#FF5252';
      case 'mosca': return '#2196F3';
      case 'araña': return '#795548';
      default: return '#9C27B0';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ENCABEZADO */}
      <View style={styles.header}>
        <Text style={styles.title}>🎯 CAZA INSECTOS</Text>
        
        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>TIEMPO</Text>
            <Text style={styles.statValue}>{gameTime}s</Text>
          </View>
          
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>PUNTOS</Text>
            <Text style={styles.statValue}>{score}</Text>
          </View>
          
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>APLASTADOS</Text>
            <Text style={styles.statValue}>{insectsSquashed}</Text>
          </View>
        </View>
      </View>

      {/* ÁREA DE JUEGO */}
      <View style={styles.gameArea}>
        {insects.filter(insect => insect.alive).map(insect => (
          <TouchableOpacity
            key={insect.id}
            onPress={() => handleInsectPress(insect.id)}
            style={[
              styles.insect,
              { 
                left: insect.x,
                top: insect.y,
                backgroundColor: getInsectColor(insect.type)
              }
            ]}
          >
            <Text style={styles.insectEmoji}>
              {getInsectEmoji(insect.type)}
            </Text>
          </TouchableOpacity>
        ))}
        
    
        <TouchableOpacity
          style={styles.endButton}
          onPress={handleEndGame}
        >
          <Text style={styles.endButtonText}>⏹️ TERMINAR JUEGO</Text>
        </TouchableOpacity>
        
        {/* GAME OVER */}
        {!gameActive && (
          <View style={styles.gameOverOverlay}>
            <View style={styles.gameOverCard}>
              <Text style={styles.gameOverIcon}>🏁</Text>
              <Text style={styles.gameOverTitle}>JUEGO TERMINADO</Text>
              
              <View style={styles.finalStats}>
                <View style={styles.finalStat}>
                  <Text style={styles.finalStatValue}>{score}</Text>
                  <Text style={styles.finalStatLabel}>PUNTOS</Text>
                </View>
                
                <View style={styles.finalStat}>
                  <Text style={styles.finalStatValue}>{insectsSquashed}</Text>
                  <Text style={styles.finalStatLabel}>INSECTOS</Text>
                </View>
              </View>
              
              <View style={styles.gameOverButtons}>
                <TouchableOpacity 
                  style={styles.restartButton} 
                  onPress={restartGame}
                >
                  <Text style={styles.restartButtonText}>🔄 JUGAR DE NUEVO</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.homeButton} 
                  onPress={goToHome}
                >
                  <Text style={styles.homeButtonText}>🏠 VOLVER AL INICIO</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a3d62',
  },
  header: {
    backgroundColor: '#1e5799',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderBottomLeftRadius: 15,
    borderBottomRightRadius: 15,
    elevation: 3,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 10,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    marginHorizontal: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '600',
  },
  statValue: {
    color: '#f6b93b',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 2,
  },
  gameArea: {
    flex: 1,
    position: 'relative',
  },
  insect: {
    position: 'absolute',
    width: 65,
    height: 65,
    borderRadius: 32.5,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    borderWidth: 2.5,
    borderColor: 'white',
  },
  insectEmoji: {
    fontSize: 32,
  },

  endButton: {
    position: 'absolute',
    bottom: 30,
    left: '10%',
    right: '10%',
    backgroundColor: '#FF5252',
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  endButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },

  gameOverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  gameOverCard: {
    backgroundColor: '#1a1a2e',
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
    width: '85%',
    borderWidth: 2,
    borderColor: '#f6b93b',
  },
  gameOverIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  gameOverTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 20,
    textAlign: 'center',
  },
  finalStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 25,
  },
  finalStat: {
    alignItems: 'center',
    flex: 1,
  },
  finalStatLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginTop: 5,
  },
  finalStatValue: {
    color: '#f6b93b',
    fontSize: 28,
    fontWeight: 'bold',
  },
  gameOverButtons: {
    width: '100%',
    alignItems: 'center',
  },
  restartButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
    marginBottom: 15,
    width: '80%',
    alignItems: 'center',
    elevation: 4,
  },
  restartButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  homeButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
    width: '80%',
    alignItems: 'center',
    elevation: 4,
  },
  homeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default GameScreen;