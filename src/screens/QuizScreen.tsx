import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { questions, Question } from '../data/questions';

type RootStackParamList = {
  Home: undefined;
  Quiz: undefined;
  Results: { score: number; total: number };
};

type QuizScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Quiz'>;
};

interface SelectedAnswers {
  [key: number]: string | string[];
}

const QuizScreen: React.FC<QuizScreenProps> = ({ navigation }) => {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<SelectedAnswers>({});
  const [score, setScore] = useState<number>(0);

  const currentQuestion: Question = questions[currentIndex];

  const handleAnswerSelect = (choiceKey: string) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion.id]: choiceKey,
    });
  };

  const handleNext = () => {
    const currentAnswer = selectedAnswers[currentQuestion.id];
    let isCorrect = false;

    if (Array.isArray(currentQuestion.answer)) {
      isCorrect = JSON.stringify(currentAnswer) === JSON.stringify(currentQuestion.answer);
    } else {
      isCorrect = currentAnswer === currentQuestion.answer;
    }

    const newScore = isCorrect ? score + 1 : score;
    setScore(newScore);

    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.navigate('Results', { 
        score: newScore,
        total: questions.length 
      });
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const isAnswered = selectedAnswers[currentQuestion.id] !== undefined;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.questionCount}>
          Question {currentIndex + 1}/{questions.length}
        </Text>
        <Text style={styles.score}>Score: {score}</Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.question}>{currentQuestion.question}</Text>

        <View style={styles.choicesContainer}>
          {Object.entries(currentQuestion.choices).map(([key, value]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.choiceButton,
                selectedAnswers[currentQuestion.id] === key && styles.selectedChoice,
              ]}
              onPress={() => handleAnswerSelect(key)}
            >
              <Text style={[
                styles.choiceText,
                selectedAnswers[currentQuestion.id] === key && styles.selectedChoiceText,
              ]}>
                {key}. {value}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.navButton, currentIndex === 0 && styles.disabledButton]}
          onPress={handlePrevious}
          disabled={currentIndex === 0}
        >
          <Text style={styles.navButtonText}>Previous</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navButton, !isAnswered && styles.disabledButton]}
          onPress={handleNext}
          disabled={!isAnswered}
        >
          <Text style={styles.navButtonText}>
            {currentIndex === questions.length - 1 ? 'Finish' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, backgroundColor: 'white', borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  questionCount: { fontSize: 16, color: '#666' },
  score: { fontSize: 16, color: '#007AFF', fontWeight: '600' },
  content: { flex: 1, padding: 20 },
  question: { fontSize: 20, fontWeight: '600', marginBottom: 20, color: '#333' },
  choicesContainer: { marginTop: 10 },
  choiceButton: { backgroundColor: 'white', padding: 15, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: '#e0e0e0' },
  selectedChoice: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  choiceText: { fontSize: 16, color: '#333' },
  selectedChoiceText: { color: 'white' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: '#e0e0e0' },
  navButton: { backgroundColor: '#007AFF', paddingHorizontal: 30, paddingVertical: 12, borderRadius: 8, minWidth: 100, alignItems: 'center' },
  disabledButton: { backgroundColor: '#ccc' },
  navButtonText: { color: 'white', fontSize: 16, fontWeight: '600' },
});

export default QuizScreen;