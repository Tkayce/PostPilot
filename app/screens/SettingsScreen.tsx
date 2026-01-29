import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Alert, Linking, ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { s } from 'react-native-wind';
import { useTheme } from '../contexts/ThemeContext';

const poppinsRegular = { fontFamily: 'Poppins_400Regular' };
const poppinsBold = { fontFamily: 'Poppins_700Bold' };

const appVersion = Constants.expoConfig?.version || Constants.manifest2?.extra?.expoClient?.version || '1.0.0';

export default function SettingsScreen() {
  const [autosave, setAutosave] = useState(false);
  const { colors, toggleTheme, isDark } = useTheme();

  // Load autosave setting from AsyncStorage
  React.useEffect(() => {
    AsyncStorage.getItem('autosave').then(val => {
      if (val !== null) setAutosave(val === 'true');
    });
  }, []);

  const handleAutosaveSwitch = async (value: boolean) => {
    setAutosave(value);
    await AsyncStorage.setItem('autosave', value ? 'true' : 'false');
  };

  const handleClearHistory = async () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your saved content and settings. This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Clear All', 
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              setAutosave(false);
              // Force immediate UI update by triggering a re-render
              Alert.alert('Success', 'All local data has been cleared.', [
                {
                  text: 'OK',
                  onPress: () => {
                    // Additional state reset if needed
                  }
                }
              ]);
            } catch (error) {
              Alert.alert('Error', 'Failed to clear data. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handlePrivacyPolicy = () => {
    Linking.openURL('https://sites.google.com/view/postpilot-policy/home');
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? "light" : "dark"} />
      <View style={[s``, { backgroundColor: colors.background }]}>
        <Text style={[s`text-3xl font-bold mt-10 mb-2 text-center`, poppinsBold, { color: colors.primary }]}>
          Settings
        </Text>

        <Text style={[s`text-center mb-8 opacity-80`, poppinsRegular, { color: colors.text }]}>
          Manage your preferences and data
        </Text>
      </View>
      <ScrollView style={[s`flex-1`, { backgroundColor: colors.background }]}>
        <View style={[s`p-6 mt-6`]}>
          {/* Theme Setting */}
          <View style={[s`p-4 rounded-2xl mb-6 border`, { backgroundColor: colors.card, borderColor: colors.primaryLight }]}>
            <View style={s`flex-row items-center justify-between`}>
              <View style={s`flex-1 pr-4`}>
                <View style={s`flex-row items-center mb-1`}>
                  <MaterialIcons name={isDark ? "dark-mode" : "light-mode"} size={20} color={colors.primary} />
                  <Text style={[s`ml-2 font-bold text-lg`, poppinsBold, { color: colors.primary }]}>
                    Dark Mode
                  </Text>
                </View>
                <Text style={[s`text-sm leading-4`, poppinsRegular, { color: colors.text }]}>
                  Toggle between light and dark appearance
                </Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.primaryLight, true: colors.primary }}
                thumbColor={isDark ? colors.card : colors.primaryLight}
                ios_backgroundColor={colors.primaryLight}
              />
            </View>
          </View>
          {/* Free App Notice */}
          <View style={[s`p-4 rounded-2xl mb-6 border`, { backgroundColor: colors.card, borderColor: colors.primaryLight }]}>
            <View style={s`flex-row items-center mb-2`}>
              <MaterialIcons name="verified" size={20} color={colors.primary} />
              <Text style={[s`ml-2 font-bold text-lg`, poppinsBold, { color: colors.primary }]}>
                Free Forever
              </Text>
            </View>
            <Text style={[s`leading-5`, poppinsRegular, { color: colors.text }]}>
              PostPilot is completely free to use with no subscriptions, ads, or hidden costs.
            </Text>
          </View>

          {/* Autosave Setting */}
          <View style={[s`p-4 rounded-2xl mb-6 border`, { backgroundColor: colors.card, borderColor: colors.primaryLight }]}>
            <View style={s`flex-row items-center justify-between`}>
              <View style={s`flex-1 pr-4`}>
                <View style={s`flex-row items-center mb-1`}>
                  <MaterialIcons name="save-alt" size={20} color={colors.primary} />
                  <Text style={[s`ml-2 font-bold text-lg`, poppinsBold, { color: colors.primary }]}>
                    Auto-Save
                  </Text>
                </View>
                <Text style={[s`text-sm leading-4`, poppinsRegular, { color: colors.text }]}>
                  Automatically save generated content to your history
                </Text>
              </View>
              <Switch
                value={autosave}
                onValueChange={handleAutosaveSwitch}
                trackColor={{ false: colors.primaryLight, true: colors.primary }}
                thumbColor={autosave ? colors.card : colors.primaryLight}
                ios_backgroundColor={colors.primaryLight}
              />
            </View>
          </View>

          {/* Data Management */}
          <View style={[s`p-4 rounded-2xl mb-6 border`, { backgroundColor: colors.card, borderColor: colors.primaryLight }]}>
            <View style={s`flex-row items-center mb-3`}>
              <MaterialIcons name="storage" size={20} color={colors.primary} />
              <Text style={[s`ml-2 font-bold text-lg`, poppinsBold, { color: colors.primary }]}>
                Data Management
              </Text>
            </View>
            <TouchableOpacity
              style={[s`flex-row items-center justify-between py-3 px-4 rounded-xl border`, { borderColor: colors.error, backgroundColor: isDark ? '#2D1B1B' : '#fef2f2' }]}
              onPress={handleClearHistory}
            >
              <View style={s`flex-row items-center`}>
                <MaterialIcons name="delete-sweep" size={20} color={colors.error} />
                <Text style={[s`ml-2 font-semibold`, poppinsBold, { color: colors.error }]}>
                  Clear All Data
                </Text>
              </View>
              <MaterialIcons name="chevron-right" size={20} color={colors.error} />
            </TouchableOpacity>
          </View>

          {/* Privacy */}
          <View style={[s`p-4 rounded-2xl mb-6 border`, { backgroundColor: colors.card, borderColor: colors.primaryLight }]}>
            <View style={s`flex-row items-center mb-3`}>
              <MaterialIcons name="privacy-tip" size={20} color={colors.primary} />
              <Text style={[s`ml-2 font-bold text-lg`, poppinsBold, { color: colors.primary }]}>
                Privacy & Legal
              </Text>
            </View>
            <TouchableOpacity
              style={[s`flex-row items-center justify-between py-3 px-4 rounded-xl`, { backgroundColor: colors.accentLight }]}
              onPress={handlePrivacyPolicy}
            >
              <View style={s`flex-row items-center`}>
                <MaterialIcons name="description" size={20} color={colors.accent} />
                <Text style={[s`ml-2 font-semibold`, poppinsBold, { color: colors.accent }]}>
                  Privacy Policy
                </Text>
              </View>
              <MaterialIcons name="open-in-new" size={20} color={colors.accent} />
            </TouchableOpacity>
          </View>

          {/* App Information */}
          <View style={[s`p-4 rounded-2xl mb-8 border`, { backgroundColor: colors.card, borderColor: colors.primaryLight }]}>
            <View style={s`flex-row items-center mb-3`}>
              <MaterialIcons name="info" size={20} color={colors.primary} />
              <Text style={[s`ml-2 font-bold text-lg`, poppinsBold, { color: colors.primary }]}>
                About PostPilot
              </Text>
            </View>
            <View style={s`space-y-2`}>
              <View style={s`flex-row justify-between items-center py-2`}>
                <Text style={[s`font-medium`, poppinsRegular, { color: colors.text }]}>Version</Text>
                <Text style={[s`font-bold`, poppinsBold, { color: colors.primary }]}>{appVersion}</Text>
              </View>
              <View style={[s`h-px`, { backgroundColor: colors.primaryLight }]} />
              <View style={s`flex-row justify-between items-center py-2`}>
                <Text style={[s`font-medium`, poppinsRegular, { color: colors.text }]}>Developer</Text>
                <Text style={[s`font-bold`, poppinsBold, { color: colors.primary }]}>PostPilot Team</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaProvider>
  );
}
