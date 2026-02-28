import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Switch,
  SafeAreaView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import { useQuiz } from '../context/QuizContext';
import { Question } from '../context/QuizContext';

const QuizSettingsScreen: React.FC = () => {
  const { questions, addQuestion, editQuestion, deleteQuestion, timerMinutes, setTimerMinutes } = useQuiz();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [timerValue, setTimerValue] = useState(timerMinutes.toString());

  // Form state
  const [questionText, setQuestionText] = useState('');
  const [questionType, setQuestionType] = useState<'multiple' | 'truefalse' | 'checkbox'>('multiple');
  const [choices, setChoices] = useState({ A: '', B: '', C: '', D: '' });
  const [answer, setAnswer] = useState('');

  const resetForm = () => {
    setQuestionText('');
    setQuestionType('multiple');
    setChoices({ A: '', B: '', C: '', D: '' });
    setAnswer('');
    setEditingQuestion(null);
  };

  const handleAddPress = () => {
    resetForm();
    setModalVisible(true);
  };

  const handleEditPress = (question: Question) => {
    setEditingQuestion(question);
    setQuestionText(question.question);
    setQuestionType(question.type as any);
    setChoices(question.choices);
    setAnswer(Array.isArray(question.answer) ? question.answer.join(',') : question.answer);
    setModalVisible(true);
  };

  const handleDeletePress = (id: number) => {
    Alert.alert(
      'Delete Question',
      'Are you sure you want to delete this question?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          onPress: () => deleteQuestion(id),
          style: 'destructive'
        },
      ]
    );
  };

  const handleSave = () => {
    // Validation
    if (!questionText.trim()) {
      Alert.alert('Error', 'Please enter a question');
      return;
    }

    // Validate choices based on question type
    if (questionType === 'multiple') {
      if (!choices.A.trim() || !choices.B.trim() || !choices.C.trim() || !choices.D.trim()) {
        Alert.alert('Error', 'Please fill in all choices (A, B, C, D)');
        return;
      }
    } else if (questionType === 'truefalse') {
      setChoices({ A: 'True', B: 'False', C: '', D: '' });
    }

    if (!answer.trim()) {
      Alert.alert('Error', 'Please enter the correct answer');
      return;
    }

    // Prepare answer based on type
    let finalAnswer: string | string[] = answer;
    if (questionType === 'checkbox') {
      finalAnswer = answer.split(',').map(a => a.trim());
    }

    const questionData: Question = {
      id: editingQuestion?.id || Date.now(),
      type: questionType,
      question: questionText,
      choices: questionType === 'truefalse' ? { A: 'True', B: 'False' } : choices,
      answer: finalAnswer,
    };

    if (editingQuestion) {
      editQuestion(editingQuestion.id, questionData);
      Alert.alert('Success', 'Question updated successfully');
    } else {
      addQuestion(questionData);
      Alert.alert('Success', 'Question added successfully');
    }

    setModalVisible(false);
    resetForm();
  };

  const handleTimerSave = () => {
    const minutes = parseInt(timerValue);
    if (isNaN(minutes) || minutes < 1) {
      Alert.alert('Error', 'Please enter a valid number (minimum 1 minute)');
      return;
    }
    setTimerMinutes(minutes);
    Alert.alert('Success', `Timer set to ${minutes} minutes`);
  };

  const getQuestionTypeLabel = (type: string) => {
    switch(type) {
      case 'multiple': return 'Multiple Choice';
      case 'truefalse': return 'True/False';
      case 'checkbox': return 'Checkbox';
      default: return type;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Timer Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⏱️ Quiz Timer</Text>
          <View style={styles.timerContainer}>
            <TextInput
              style={styles.timerInput}
              value={timerValue}
              onChangeText={setTimerValue}
              keyboardType="numeric"
              placeholder="Minutes"
            />
            <Text style={styles.timerLabel}>minutes</Text>
            <TouchableOpacity style={styles.timerButton} onPress={handleTimerSave}>
              <Text style={styles.timerButtonText}>Set Timer</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Questions List Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>📝 Questions List ({questions.length})</Text>
            <TouchableOpacity style={styles.addButton} onPress={handleAddPress}>
              <Ionicons name="add-circle" size={30} color="#007AFF" />
            </TouchableOpacity>
          </View>

          {questions.map((q, index) => (
            <View key={q.id} style={styles.questionCard}>
              <View style={styles.questionHeader}>
                <Text style={styles.questionNumber}>Q{index + 1}</Text>
                <View style={styles.questionActions}>
                  <TouchableOpacity onPress={() => handleEditPress(q)}>
                    <Ionicons name="create-outline" size={24} color="#007AFF" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDeletePress(q.id)}>
                    <Ionicons name="trash-outline" size={24} color="#FF3B30" />
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.questionText}>{q.question}</Text>
              <Text style={styles.questionType}>{getQuestionTypeLabel(q.type)}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Add/Edit Question Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false);
          resetForm();
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>
                {editingQuestion ? 'Edit Question' : 'Add New Question'}
              </Text>

              {/* Question Type Picker */}
              <Text style={styles.label}>Question Type:</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={questionType}
                  onValueChange={(value) => setQuestionType(value)}
                >
                  <Picker.Item label="Multiple Choice" value="multiple" />
                  <Picker.Item label="True/False" value="truefalse" />
                  <Picker.Item label="Checkbox" value="checkbox" />
                </Picker>
              </View>

              {/* Question Text Input */}
              <Text style={styles.label}>Question:</Text>
              <TextInput
                style={styles.input}
                value={questionText}
                onChangeText={setQuestionText}
                placeholder="Enter your question"
                multiline
              />

              {/* Choices Input */}
              <Text style={styles.label}>Choices:</Text>
              
              {questionType === 'multiple' && (
                <>
                  {['A', 'B', 'C', 'D'].map((letter) => (
                    <View key={letter} style={styles.choiceRow}>
                      <Text style={styles.choiceLetter}>{letter}:</Text>
                      <TextInput
                        style={styles.choiceInput}
                        value={choices[letter]}
                        onChangeText={(text) => setChoices({...choices, [letter]: text})}
                        placeholder={`Choice ${letter}`}
                      />
                    </View>
                  ))}
                </>
              )}

              {questionType === 'truefalse' && (
                <View style={styles.trueFalseContainer}>
                  <Text>True / False (fixed choices)</Text>
                </View>
              )}

              {questionType === 'checkbox' && (
                <>
                  {['A', 'B', 'C', 'D'].map((letter) => (
                    <View key={letter} style={styles.choiceRow}>
                      <Text style={styles.choiceLetter}>{letter}:</Text>
                      <TextInput
                        style={styles.choiceInput}
                        value={choices[letter]}
                        onChangeText={(text) => setChoices({...choices, [letter]: text})}
                        placeholder={`Choice ${letter}`}
                      />
                    </View>
                  ))}
                  <Text style={styles.hint}>For correct answer, enter letters separated by commas (e.g., A,B)</Text>
                </>
              )}

              {/* Answer Input */}
              <Text style={styles.label}>Correct Answer:</Text>
              <TextInput
                style={styles.input}
                value={answer}
                onChangeText={setAnswer}
                placeholder={questionType === 'checkbox' ? 'e.g., A,B' : 'e.g., B'}
              />

              {/* Modal Buttons */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setModalVisible(false);
                    resetForm();
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={handleSave}
                >
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  timerInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
  },
  timerLabel: {
    fontSize: 16,
    color: '#666',
  },
  timerButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
  },
  timerButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  addButton: {
    padding: 5,
  },
  questionCard: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  questionActions: {
    flexDirection: 'row',
    gap: 15,
  },
  questionText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 5,
  },
  questionType: {
    fontSize: 12,
    color: '#999',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 5,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  choiceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 10,
  },
  choiceLetter: {
    fontSize: 16,
    fontWeight: 'bold',
    width: 30,
  },
  choiceInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  trueFalseContainer: {
    padding: 15,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    alignItems: 'center',
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    fontStyle: 'italic',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    marginBottom: 10,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default QuizSettingsScreen;