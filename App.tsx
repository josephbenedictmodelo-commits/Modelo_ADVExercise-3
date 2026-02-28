import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import { QuizProvider } from './src/context/QuizContext';
import PreviewQuizScreen from './src/screens/PreviewQuizScreen';
import QuizSettingsScreen from './src/screens/QuizSettingsScreen';
import ResultsScreen from './src/screens/ResultsScreen';

export type RootStackParamList = {
  MainTabs: undefined;
  Results: { score: number; total: number };
};

export type RootTabParamList = {
  PreviewQuiz: undefined;
  QuizSettings: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<RootTabParamList>();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'PreviewQuiz') {
            iconName = focused ? 'eye' : 'eye-outline';
          } else if (route.name === 'QuizSettings') {
            iconName = focused ? 'settings' : 'settings-outline';
          }
          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
        headerStyle: {
          backgroundColor: '#007AFF',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen 
        name="PreviewQuiz" 
        component={PreviewQuizScreen} 
        options={{ title: 'Preview Quiz' }}
      />
      <Tab.Screen 
        name="QuizSettings" 
        component={QuizSettingsScreen} 
        options={{ title: 'Quiz Settings' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <QuizProvider>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen 
            name="MainTabs" 
            component={TabNavigator} 
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Results" 
            component={ResultsScreen} 
            options={{ title: 'Results' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </QuizProvider>
  );
}