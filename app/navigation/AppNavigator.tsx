import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer, NavigationIndependentTree, useNavigationState } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { useNavigationContext } from '../contexts/NavigationContext';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import HistoryScreen from '../screens/HistoryScreen';
import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';
import TagsScreen from '../screens/TagsScreen';

const Tab = createBottomTabNavigator();

// Navigation state tracker component
function NavigationStateTracker() {
  const { setActiveScreen, setPreviousScreen, activeScreen } = useNavigationContext();
  
  const routeName = useNavigationState(state => {
    if (!state) return 'Home';
    const route = state.routes[state.index];
    return route.name;
  });

  useEffect(() => {
    if (routeName && routeName !== activeScreen) {
      setPreviousScreen(activeScreen);
      setActiveScreen(routeName);
    }
  }, [routeName, activeScreen, setActiveScreen, setPreviousScreen]);

  return null;
}

// Themed Tab Navigator - this component has access to theme context
function ThemedTabNavigator() {
  const { colors } = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route, navigation }) => ({
        tabBarIcon: ({ color, size, focused }) => {
          if (route.name === 'Home') {
            return <Ionicons name={focused ? 'home' : 'home-outline'} size={size} color={color} />;
          } else if (route.name === 'History') {
            return <MaterialCommunityIcons name="history" size={size} color={color} />;
          } else if (route.name === 'Settings') {
            return <Ionicons name={focused ? 'settings' : 'settings-outline'} size={size} color={color} />;
          } else if (route.name === 'Tags') {
            return <MaterialCommunityIcons name={focused ? 'tag-multiple' : 'tag-multiple-outline'} size={size} color={color} />;
          }
          return null;
        },
        tabBarActiveTintColor: colors.primaryDeep,
        tabBarInactiveTintColor: colors.textLight,
        headerShown: false,
        tabBarStyle: {
          paddingBottom: 10,
          paddingTop: 8,
          height: 120,
          backgroundColor: colors.card,
          borderTopWidth: 1,
          borderTopColor: colors.primaryLight,
          shadowColor: colors.text,
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 3.84,
          elevation: 5,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginBottom: 4,
          fontFamily: 'Poppins_600SemiBold',
        },
        tabBarItemStyle: {
          paddingVertical: 5,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{
          title: 'Home',
          tabBarAccessibilityLabel: 'Home Tab'
        }} 
      />
      <Tab.Screen 
        name="Tags" 
        component={TagsScreen} 
        options={{
          title: 'Tags',
          tabBarAccessibilityLabel: 'Tags Tab'
        }} 
      />
      <Tab.Screen 
        name="History" 
        component={HistoryScreen} 
        options={{
          title: 'History',
          tabBarAccessibilityLabel: 'History Tab'
        }} 
      />
      <Tab.Screen 
        name="Settings" 
        component={SettingsScreen} 
        options={{
          title: 'Settings',
          tabBarAccessibilityLabel: 'Settings Tab'
        }} 
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationIndependentTree>
      <NavigationContainer>
        <ThemeProvider>
          <NavigationStateTracker />
          <ThemedTabNavigator />
        </ThemeProvider>
      </NavigationContainer>
    </NavigationIndependentTree>
  );
}
