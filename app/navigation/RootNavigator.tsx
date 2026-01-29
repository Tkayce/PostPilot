import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import HistoryScreen from '../screens/HistoryScreen';
import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';
import TagsScreen from '../screens/TagsScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import AppNavigator from './AppNavigator';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Main" component={AppNavigator} />
      <Stack.Screen name="History" component={HistoryScreen} />
            <Stack.Screen name="Tags" component={TagsScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Home" component={HomeScreen} />
    </Stack.Navigator>
  );
}
