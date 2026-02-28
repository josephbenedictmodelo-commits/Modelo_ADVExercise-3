import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useQuiz } from '../context/QuizContext';

type RootStackParamList = {
  Results: { score: number; total: number };
};

type PreviewQuizScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Results'>;
};

interface SelectedAnswers {
  [key: number]: string | string[];
}

const PreviewQuizScreen: React.FC<PreviewQuizScreenProps> = ({ navigation }) => {
  const { questions, timerMinutes } = useQuiz();
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<SelectedAnswers>({});
  const [score, setScore] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(timerMinutes * 60);
  const [isTimerActive, setIsTimerActive] = useState<boolean>(true);

  useEffect(() => {
    setTimeLeft(timerMinutes * 60);
  }, [timerMinutes]);

  useEffect(() => {
    if (!isTimerActive || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isTimerActive]);

  const handleTimeUp = () => {
    setIsTimerActive(false);
    Alert.alert(
      "Time's Up!",
      "Your quiz has been automatically submitted.",
      [{ text: "OK", onPress: () => calculateFinalScore() }]
    );
  };

  const calculateFinalScore = () => {
    let finalScore = 0;
    questions.forEach(q => {
      const answer = selectedAnswers[q.id];
      if (Array.isArray(q.answer)) {
        if (JSON.stringify(answer) === JSON.stringify(q.answer)) {
          finalScore++;
        }
      } else {
        if (answer === q.answer) {
          finalScore++;
        }
      }
    });
    navigation.navigate('Results', { score: finalScore, total: questions.length });
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (!questions.length) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.noQuestions}>No questions available</Text>
          <Text>Go to Quiz Settings to add questions</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentQuestion = questions[currentIndex];

  const handleAnswerSelect = (choiceKey: string) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestion.id]: choiceKey,
    });
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      calculateFinalScore();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const isAnswered = selectedAnswers[currentQuestion?.id] !== undefined;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.questionCount}>
          Question {currentIndex + 1}/{questions.length}
        </Text>
        <View style={styles.timerContainer}>
          <Text style={[styles.timer, timeLeft < 60 && styles.timerWarning]}>
            ⏱️ {formatTime(timeLeft)}
          </Text>
        </View>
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
            {currentIndex === questions.length - 1 ? 'Submit' : 'Next'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  noQuestions: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  header: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    padding: 20, 
    backgroundColor: 'white', 
    borderBottomWidth: 1, 
    borderBottomColor: '#e0e0e0' 
  },
  questionCount: { fontSize: 16, color: '#666' },
  timerContainer: { flexDirection: 'row', alignItems: 'center' },
  timer: { fontSize: 18, fontWeight: '600', color: '#007AFF' },
  timerWarning: { color: 'red' },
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

export default PreviewQuizScreen;