import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Define the Question type
export interface Question {
  id: number;
  type: "multiple" | "truefalse" | "checkbox";
  question: string;
  choices: {
    [key: string]: string;
  };
  answer: string | string[];
}

// Define the context type
interface QuizContextType {
  questions: Question[];
  timerMinutes: number;
  addQuestion: (question: Question) => void;
  editQuestion: (id: number, updatedQuestion: Question) => void;
  deleteQuestion: (id: number) => void;
  setTimerMinutes: (minutes: number) => void;
}

// Create the context
const QuizContext = createContext<QuizContextType | undefined>(undefined);

// Default questions (your existing questions)
const defaultQuestions: Question[] = [
  {
    id: 1,
    type: "multiple",
    question: "What does CPU stand for?",
    choices: {
      A: "Central Process Unit",
      B: "Central Processing Unit",
      C: "Computer Personal Unit",
      D: "Central Program Utility",
    },
    answer: "B",
  },
  {
    id: 2,
    type: "multiple",
    question: "Which of the following is a programming language?",
    choices: {
      A: "HTML",
      B: "CSS",
      C: "Python",
      D: "HTTP",
    },
    answer: "C",
  },
  {
    id: 3,
    type: "multiple",
    question: "What symbol is used for comments in Python?",
    choices: {
      A: "/",
      B: "<!--- -->",
      C: "#",
      D: "/ * /",
    },
    answer: "C",
  },
  {
    id: 4,
    type: "truefalse",
    question: "Boolean data type stores true or false values.",
    choices: {
      A: "True",
      B: "False",
    },
    answer: "A",
  },
  {
    id: 5,
    type: "multiple",
    question: "What is the result of 2 + 3 * 2?",
    choices: {
      A: "10",
      B: "7",
      C: "12",
      D: "8",
    },
    answer: "B",
  },
  {
    id: 6,
    type: "multiple",
    question: "Which keyword defines a function in Python?",
    choices: {
      A: "func",
      B: "function",
      C: "define",
      D: "def",
    },
    answer: "D",
  },
  {
    id: 7,
    type: "multiple",
    question: "What does OOP stand for?",
    choices: {
      A: "Object Oriented Programming",
      B: "Open Object Protocol",
      C: "Operational Object Process",
      D: "Ordered Output Program",
    },
    answer: "A",
  },
  {
    id: 8,
    type: "multiple",
    question: "Which loop is guaranteed to execute at least once?",
    choices: {
      A: "for",
      B: "while",
      C: "do-while",
      D: "foreach",
    },
    answer: "C",
  },
  {
    id: 9,
    type: "multiple",
    question: "Which symbol is used for equality comparison in most languages?",
    choices: {
      A: "=",
      B: "==",
      C: "===",
      D: "!=",
    },
    answer: "B",
  },
  {
    id: 10,
    type: "multiple",
    question: "What does IDE stand for?",
    choices: {
      A: "Integrated Development Environment",
      B: "Internal Design Engine",
      C: "Integrated Debug Editor",
      D: "Independent Development Environment",
    },
    answer: "A",
  },
  {
    id: 11,
    type: "checkbox",
    question: "Which data structures use FIFO and LIFO?",
    choices: {
      A: "Stack",
      B: "Queue",
      C: "Array",
      D: "Tree",
    },
    answer: ["B", "C"],
  },
  {
    id: 12,
    type: "multiple",
    question: "Which keyword is used to create a class in Python?",
    choices: {
      A: "object",
      B: "class",
      C: "struct",
      D: "define",
    },
    answer: "B",
  },
  {
    id: 13,
    type: "multiple",
    question: "Which operator is used for logical AND?",
    choices: {
      A: "%",
      B: "&&",
      C: "||",
      D: "!",
    },
    answer: "B",
  },
];

// Provider component
export const QuizProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [questions, setQuestions] = useState<Question[]>(defaultQuestions);
  const [timerMinutes, setTimerMinutes] = useState<number>(5);

  // Load questions from AsyncStorage on startup
  useEffect(() => {
    loadQuestions();
    loadTimer();
  }, []);

  const loadQuestions = async () => {
    try {
      const stored = await AsyncStorage.getItem('quizQuestions');
      if (stored) {
        setQuestions(JSON.parse(stored));
      } else {
        // Save default questions to storage
        await AsyncStorage.setItem('quizQuestions', JSON.stringify(defaultQuestions));
      }
    } catch (error) {
      console.log('Error loading questions:', error);
    }
  };

  const loadTimer = async () => {
    try {
      const stored = await AsyncStorage.getItem('quizTimer');
      if (stored) {
        setTimerMinutes(parseInt(stored));
      }
    } catch (error) {
      console.log('Error loading timer:', error);
    }
  };

  const saveQuestions = async (newQuestions: Question[]) => {
    try {
      await AsyncStorage.setItem('quizQuestions', JSON.stringify(newQuestions));
      setQuestions(newQuestions);
    } catch (error) {
      console.log('Error saving questions:', error);
    }
  };

  const addQuestion = (question: Question) => {
    const newQuestions = [...questions, { ...question, id: Date.now() }];
    saveQuestions(newQuestions);
  };

  const editQuestion = (id: number, updatedQuestion: Question) => {
    const newQuestions = questions.map(q => 
      q.id === id ? { ...updatedQuestion, id } : q
    );
    saveQuestions(newQuestions);
  };

  const deleteQuestion = (id: number) => {
    const newQuestions = questions.filter(q => q.id !== id);
    saveQuestions(newQuestions);
  };

  const saveTimer = async (minutes: number) => {
    try {
      await AsyncStorage.setItem('quizTimer', minutes.toString());
      setTimerMinutes(minutes);
    } catch (error) {
      console.log('Error saving timer:', error);
    }
  };

  return (
    <QuizContext.Provider value={{
      questions,
      timerMinutes,
      addQuestion,
      editQuestion,
      deleteQuestion,
      setTimerMinutes: saveTimer,
    }}>
      {children}
    </QuizContext.Provider>
  );
};

// Custom hook to use the quiz context
export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
};