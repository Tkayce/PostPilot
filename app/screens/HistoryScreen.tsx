import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import * as Clipboard from 'expo-clipboard';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { s } from 'react-native-wind';
import { useTheme } from '../contexts/ThemeContext';

type HistoryItem = {
  prompt: string;
  platform: string;
  type: string;
  audience?: string;
  result: string;
};

const poppinsRegular = { fontFamily: 'Poppins_400Regular' };
const poppinsBold = { fontFamily: 'Poppins_700Bold' };

export default function HistoryScreen() {
  const { colors, isDark } = useTheme();
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const loadHistory = async () => {
    const data = await AsyncStorage.getItem('history');
    if (data) {
      setHistory(JSON.parse(data));
    } else {
      setHistory([]);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadHistory();
    }, [])
  );

  const handleCopy = async (result: string) => {
    if (!result || result.trim() === '') {
      Alert.alert('No Content', 'There is no content to copy.');
      return;
    }
    
    try {
      await Clipboard.setStringAsync(result);
      Alert.alert('Copied!', 'Content has been copied to clipboard successfully');
    } catch (error) {
      Alert.alert('Copy Failed', 'Unable to copy content to clipboard. Please try again.');
    }
  };

  // const handleRegenerate = async (item: any) => {
  //   const res = await generateContent(item.prompt, item.platform, item.type);
  //   handleCopy(res);
  // };

  async function handleDelete(idx: number): Promise<void> {
    const newHistory = history.filter((_, i) => i !== idx);
    setHistory(newHistory);
    await AsyncStorage.setItem('history', JSON.stringify(newHistory));
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? "light" : "dark"} />
      <View style={[s`flex-1 p-4 `, { backgroundColor: colors.background }]}>
        <Text style={[s`text-2xl font-bold mb-6 mt-6 text-center`, poppinsBold, { color: colors.primary }]}>History</Text>
        {history.length === 0 ? (
          <View style={s`flex-1 justify-center items-center py-20`}>
            <MaterialIcons name="history" size={80} color={colors.primaryLight} style={s`mb-4`} />
            <Text style={[s`text-xl font-bold mb-2 text-center`, poppinsBold, { color: colors.primary }]}>No History Yet</Text>
          </View>
        ) : (
          <ScrollView>
            {history.map((item, idx) => (
              <View key={idx} style={[s`p-4 rounded-xl mb-4 shadow border`, { backgroundColor: colors.card, borderColor: colors.primaryLight }]}>
                <Text style={[s`font-bold text-lg mb-1 text-center`, poppinsBold, { color: colors.primary }]}>{item.prompt}</Text>
                {item.audience ? <Text style={[s`italic text-xs mb-2 text-center`, poppinsRegular, { color: colors.textLight }]}>Audience: {item.audience}</Text> : null}
                <Text style={[s`mb-3 text-center`, poppinsRegular, { color: colors.text }]}>{item.result}</Text>
                <View style={s`flex-row justify-end`}>
                  <TouchableOpacity style={[s`rounded px-3 py-2 mr-1`]} onPress={() => handleCopy(item.result)}>
                    <Text style={[s`text-white font-semibold`, poppinsBold, { color: colors.primary }]}>Copy</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[s`rounded px-2 py-2`, { backgroundColor: 'transparent' }]} onPress={() => handleDelete(idx)}>
                    <MaterialIcons name="delete" size={24} color={colors.error} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </SafeAreaProvider>
  );
}
