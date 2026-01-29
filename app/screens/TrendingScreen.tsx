import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { s } from 'react-native-wind';
import { generateTrendingTopics } from '../../utils/openai';
import { useTheme } from '../contexts/ThemeContext';

const poppinsRegular = { fontFamily: 'Poppins_400Regular' };
const poppinsBold = { fontFamily: 'Poppins_700Bold' };

export default function TrendingScreen() {
  const { colors, isDark } = useTheme();
  const [topics, setTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTrending = async () => {
    setLoading(true);
    const result = await generateTrendingTopics();
    setTopics(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchTrending();
    const interval = setInterval(fetchTrending, 300000); // 5 minutes
    return () => clearInterval(interval);
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? "light" : "dark"} />
      <ScrollView style={[s`flex-1 p-4`, { backgroundColor: colors.background }]}>
        <View style={[s`rounded-xl shadow p-6 mb-6`, { backgroundColor: colors.card }]}>
          <Text style={[s`text-2xl font-bold mb-2`, poppinsBold, { color: colors.primary }]}>Trending Topics</Text>
          <Text style={[s`mb-4`, poppinsRegular, { color: colors.textLight }]}>Latest general trending topics (refreshed every 5 minutes):</Text>
          {loading ? <ActivityIndicator style={s`mb-4`} color={colors.primary} /> : null}
          {topics.length > 0 ? (
            topics.map((topic, idx) => (
              <View key={idx} style={s`mb-3`}>
                <Text style={[s`text-lg`, poppinsRegular, { color: colors.text }]}>• {topic}</Text>
              </View>
            ))
          ) : !loading ? (
            <Text style={[s``, poppinsRegular, { color: colors.textLight }]}>No trending topics found.</Text>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaProvider>
  );
}
