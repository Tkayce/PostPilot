import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect } from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { s } from 'react-native-wind';
import { useTheme } from '../contexts/ThemeContext';

const poppinsRegular = { fontFamily: 'Poppins_400Regular' };
const poppinsBold = { fontFamily: 'Poppins_700Bold' };

export default function WelcomeScreen({ navigation }: any) {
  const { colors } = useTheme();
  useEffect(() => {
    AsyncStorage.getItem('welcomeSeen').then(val => {
      if (val === 'true') {
        navigation.replace('Main');
      }
    });
  }, []);

  const handleGetStarted = async () => {
    await AsyncStorage.setItem('welcomeSeen', 'true');
    navigation.replace('Main');
  };

  return (
    <View style={[s`flex-1 justify-center items-center p-6`, { backgroundColor: colors.background }]}>
      <Image source={require('../assets/PostPilot.png')} style={{ width: 96, height: 96, marginBottom: 24 }} />
      <Text style={[s`text-3xl font-bold mb-2 text-center`, poppinsBold, { color: colors.primary }]} >Welcome to PostPilot</Text>
      <Text style={[s`text-lg mb-6 text-center`, poppinsRegular, { color: colors.textLight }]}>Your AI-powered social media content generator for creators, influencers, and marketers.</Text>
      <View style={[s`rounded-xl shadow p-6 mb-6 w-full max-w-md`, { backgroundColor: colors.card }]}>
        <Text style={[s`text-xl font-bold mb-2`, poppinsBold, { color: colors.primary }]}>
          Features
        </Text>
        <Text style={[s`mb-2`, poppinsRegular, { color: colors.text }]}>
          • Generate captions, hashtags, post ideas, and image prompts for Instagram, TikTok, LinkedIn, X, Facebook, YouTube, WhatsApp, and more.
        </Text>
        <Text style={[s`mb-2`, poppinsRegular, { color: colors.text }]}>
          • Powered by AI for creative, engaging, and trend-aware content.
        </Text>
        <Text style={[s`mb-2`, poppinsRegular, { color: colors.text }]}>
          • No login required—start creating instantly.
        </Text>
        <Text style={[s`mb-2`, poppinsRegular, { color: colors.text }]}>
          • Save and manage your content history locally.
        </Text>
        <Text style={[s`mb-2`, poppinsRegular, { color: colors.text }]}>
          • Professional UI with Poppins font and modern design.
        </Text>
        <Text style={[s`mb-2`, poppinsRegular, { color: colors.text }]}>
          • Privacy-focused: your data stays on your device.
        </Text>
      </View>
      <TouchableOpacity
        style={[s`rounded-xl py-3 px-8 mb-2 w-full max-w-xs`, { backgroundColor: colors.primaryDeep }]}
        onPress={handleGetStarted}
      >
        <Text style={[s`text-white text-center font-bold text-lg`, poppinsBold]}>
          Get Started
        </Text>
      </TouchableOpacity>
    </View>
  );
}
