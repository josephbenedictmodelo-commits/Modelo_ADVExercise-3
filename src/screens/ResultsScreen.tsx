import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';

type RootStackParamList = {
  Home: undefined;
  Quiz: undefined;
  Results: { score: number; total: number };
};

type ResultsScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Results'>;
  route: { params: { score: number; total: number } };
};

const ResultsScreen: React.FC<ResultsScreenProps> = ({ navigation, route }) => {
  const { score, total } = route.params;
  const [highestScore, setHighestScore] = useState<number>(0);

  useEffect(() => {
    const saveAndGetHighScore = async () => {
      try {
        const stored = await AsyncStorage.getItem('highestScore');
        const currentHighest = stored ? parseInt(stored) : 0;
        
        if (score > currentHighest) {
          await AsyncStorage.setItem('highestScore', score.toString());
          setHighestScore(score);
        } else {
          setHighestScore(currentHighest);
        }
      } catch (error) {
        console.log('Error saving score:', error);
      }
    };

    saveAndGetHighScore();
  }, [score]);

  const percentage = Math.round((score / total) * 100);

  const getFeedback = (): string => {
    if (percentage >= 80) return "Excellent! 🌟";
    if (percentage >= 60) return "Good job! 👍";
    if (percentage >= 40) return "Keep practicing! 📚";
    return "Better luck next time! 💪";
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Quiz Complete!</Text>
        
        <View style={styles.scoreCard}>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Your Score:</Text>
            <Text style={styles.scoreValue}>{score}/{total}</Text>
          </View>
          
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Percentage:</Text>
            <Text style={styles.scoreValue}>{percentage}%</Text>
          </View>
          
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Highest Score:</Text>
            <Text style={styles.scoreValue}>{highestScore}/{total}</Text>
          </View>
          
          <Text style={styles.feedback}>{getFeedback()}</Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.buttonText}>Play Again</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#333', marginBottom: 30 },
  scoreCard: { backgroundColor: 'white', borderRadius: 15, padding: 25, width: '100%', marginBottom: 30 },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  scoreLabel: { fontSize: 18, color: '#666' },
  scoreValue: { fontSize: 24, fontWeight: 'bold', color: '#007AFF' },
  feedback: { fontSize: 20, textAlign: 'center', marginTop: 20, color: '#333', fontWeight: '600' },
  button: { backgroundColor: '#007AFF', paddingHorizontal: 40, paddingVertical: 15, borderRadius: 10 },
  buttonText: { color: 'white', fontSize: 18, fontWeight: '600' },
});

export default ResultsScreen;