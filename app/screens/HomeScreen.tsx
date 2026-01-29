import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import * as Clipboard from 'expo-clipboard';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { s } from 'react-native-wind';
import { generateContent } from '../../utils/openai';
import { useTheme } from '../contexts/ThemeContext';

const PLATFORMS = ['Any', 'Instagram', 'TikTok', 'LinkedIn', 'X', 'Facebook', 'YouTube', 'WhatsApp'];
const TYPES = ['Caption', 'Hashtags', 'Post Idea'];
const TONES = ['Default', 'Funny', 'Professional', 'Mean', 'Friendly', 'Inspirational', 'Casual', 'Serious'];

const poppinsRegular = { fontFamily: 'Poppins_400Regular' };
const poppinsBold = { fontFamily: 'Poppins_700Bold' };

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const [prompt, setPrompt] = useState('');
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['Caption']);
  const [tone, setTone] = useState('Default');
  const [audience, setAudience] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const handleClear = () => {
    setPrompt('');
    setAudience('');
    setResult('');
    setSelectedTypes(['Caption']);
    setPlatform(PLATFORMS[0]);
    setTone('Default');
    setIsSaved(false);
  };

  const handleTypeToggle = (type: string) => {
    setSelectedTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      Alert.alert('Missing Topic', 'Please enter a topic to generate content.');
      return;
    }
    
    if (selectedTypes.length === 0) {
      Alert.alert('Select Content Type', 'Please select at least one content type to generate.');
      return;
    }

    setLoading(true);
    setIsSaved(false);
    
    try {
      // Process all content types in a single optimized call
      const contentPrompt = `Generate ${selectedTypes.join(', ')} for the following:\nPrompt: ${prompt}\n${platform !== 'Any' ? `Platform: ${platform}\n` : ''}${audience ? `Audience: ${audience}\n` : ''}${tone !== 'Default' ? `Tone: ${tone}` : ''}`;
      
      const res = await generateContent(contentPrompt, platform === 'Any' ? '' : platform, selectedTypes.join(','), audience, tone !== 'Default' ? tone : undefined);
      
      if (!res || res.trim() === '') {
        throw new Error('Unable to generate content at this time. Please try again.');
      }
      
      setResult(res.trim());
      
      // Check if autosave is enabled and auto-save if so
      const autosave = await AsyncStorage.getItem('autosave');
      if (autosave === 'true') {
        await performSave(res.trim());
      }
    } catch (error) {
      Alert.alert(
        'Generation Failed', 
        error instanceof Error ? error.message : 'Failed to generate content. Please check your internet connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result || result.trim() === '') {
      Alert.alert('No Content', 'Please generate content first before copying.');
      return;
    }
    
    try {
      await Clipboard.setStringAsync(result);
      Alert.alert('Copied!', 'Content has been copied to clipboard successfully');
    } catch (error) {
      Alert.alert('Copy Failed', 'Unable to copy content. Please try again.');
    }
  };

  // Shared save function to prevent duplicates
  const performSave = async (contentToSave: string, isManualSave: boolean = false) => {
    try {
      const history = await AsyncStorage.getItem('history');
      const newHistory = history ? JSON.parse(history) : [];
      
      // Use the full generated content, not a summary
      const fullContent = contentToSave;
      
      // Check if this exact content already exists to prevent duplicates
      interface HistoryItem {
        prompt: string;
        platform: string;
        types: string[];
        audience: string;
        tone: string;
        result: string;
      }

      const historyArr: HistoryItem[] = newHistory as HistoryItem[];

      const exists = historyArr.some((item: HistoryItem) => 
        item.prompt === prompt && 
        item.platform === platform &&
        JSON.stringify(item.types) === JSON.stringify(selectedTypes) &&
        item.result === fullContent
      );
      
      if (!exists) {
        const newItem = {
          prompt, 
          platform, 
          types: selectedTypes, 
          audience, 
          tone, 
          result: fullContent,
          timestamp: new Date().toISOString()
        };
        newHistory.unshift(newItem);
        await AsyncStorage.setItem('history', JSON.stringify(newHistory.slice(0, 50)));
        
        // Only set isSaved state for manual saves to allow manual save button to work properly
        if (isManualSave) {
          setIsSaved(true);
        }
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  };

  const handleSave = async () => {
    if (!result || isSaved) return;
    
    const success = await performSave(result, true);
    if (success) {
      Alert.alert('Saved', 'Content has been saved to History!');
    } else {
      Alert.alert('Info', 'This content is already saved in your history.');
    }
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? "light" : "dark"} />
      <View style={[s`flex-1 p-4`, { backgroundColor: colors.background }]}>
        <View style={s`items-center mt-6 mb-6`}>
          <Text style={[s`text-3xl font-bold mb-2 text-center`, poppinsBold, { color: colors.primary }]}>AI Content Generator</Text>
          <Text style={[s`text-center leading-5 px-4`, poppinsRegular, { color: colors.text, opacity: 0.8 }]}>Create engaging content for your social media platforms with AI</Text>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
          <View style={[s`rounded-2xl shadow-lg p-6 mb-4`, { backgroundColor: colors.card }]}>
          {/* Input Section */}
          <View style={s`mb-6`}>
            <View style={[s`rounded-xl p-4 mb-4 border`, { backgroundColor: isDark ? colors.card : '#f9fafb', borderColor: colors.primaryLight }]}>
              <Text style={[s`font-bold mb-2 text-sm`, poppinsBold, { color: colors.primary }]}>TOPIC</Text>
              <TextInput
                style={[s`bg-white border border-gray-200 h-12 rounded-lg px-3`, poppinsRegular, { fontSize: 16, color: colors.text, backgroundColor: colors.card }]}
                placeholder="Context of your content..."
                placeholderTextColor={colors.textLight}
                value={prompt}
                onChangeText={setPrompt}
              />
            </View>
            
            <View style={[s`rounded-xl p-4 mb-4 border`, { backgroundColor: isDark ? colors.card : '#f9fafb', borderColor: colors.primaryLight }]}>
              <Text style={[s`font-bold mb-2 text-sm`, poppinsBold, { color: colors.primary }]}>AUDIENCE (OPTIONAL)</Text>
              <TextInput
                style={[s`bg-white border border-gray-200 h-12 rounded-lg px-3`, poppinsRegular, { fontSize: 16, color: colors.text, backgroundColor: colors.card }]}
                placeholder="Target audience..."
                placeholderTextColor={colors.textLight}
                value={audience}
                onChangeText={setAudience}
              />
            </View>
          </View>
          {/* Settings Section */}
          <View style={s`mb-6`}>
            <View style={[s`rounded-xl p-4 mb-4 border`, { backgroundColor: isDark ? colors.card : '#f9fafb', borderColor: colors.primaryLight }]}>
              <Text style={[s`font-bold mb-3 text-sm`, poppinsBold, { color: colors.primary }]}>PLATFORM</Text>
              <View style={[s`bg-white border border-gray-200 rounded-lg`, { overflow: 'hidden', backgroundColor: colors.card }]}>
                <Picker
                  selectedValue={platform}
                  onValueChange={setPlatform}
                  style={[{ height: 50 }, poppinsRegular, { fontSize: 16 }, { color: colors.text }]}>
                  {PLATFORMS.map(p => (
                    <Picker.Item key={p} label={p === 'Any' ? 'Select Platform' : p} value={p} style={poppinsRegular} />
                  ))}
                </Picker>
              </View>
            </View>

            <View style={[s`rounded-xl p-4 mb-4 border`, { backgroundColor: isDark ? colors.card : '#f9fafb', borderColor: colors.primaryLight }]}>
              <Text style={[s`font-bold mb-3 text-sm`, poppinsBold, { color: colors.primary }]}>TONE</Text>
              <View style={[s`bg-white border border-gray-200 rounded-lg`, { overflow: 'hidden', backgroundColor: colors.card }]}>
                <Picker
                  selectedValue={tone}
                  onValueChange={setTone}
                  style={[{ height: 50 }, poppinsRegular, { fontSize: 16, color: colors.text }]}
                >
                  {TONES.map(t => (
                    <Picker.Item key={t} label={t} value={t} style={[poppinsRegular, { color: colors.text }]} />
                  ))}
                </Picker>
              </View>
            </View>
          </View>
          {/* Content Type Selection */}
          <View style={[s`rounded-xl p-4 mb-6 border`, { backgroundColor: isDark ? colors.card : '#f9fafb', borderColor: colors.primaryLight }]}>
            <Text style={[s`font-bold mb-3 text-sm`, poppinsBold, { color: colors.primary }]}>CONTENT TYPE</Text>
            <View style={s`flex-row justify-between`}>
              {TYPES.map(t => (
                <TouchableOpacity
                  key={t}
                  style={[
                    s`px-2 py-3 rounded-xl border-2 items-center flex-1`,
                    { marginHorizontal: 2 },
                    selectedTypes.includes(t)
                      ? { backgroundColor: colors.primaryDeep, borderColor: colors.primaryDeep }
                      : { backgroundColor: colors.card, borderColor: colors.primaryLight }
                  ]}
                  onPress={() => handleTypeToggle(t)}
                >
                  <Text style={[
                    s`font-semibold text-xs text-center`,
                    poppinsBold,
                    { color: selectedTypes.includes(t) ? (isDark ? colors.background : 'white') : colors.primary }
                  ]}>{t}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          {/* Generate Button */}
          <TouchableOpacity 
            style={[
              s`rounded-xl py-4 mb-4 shadow-lg`,
              { 
                backgroundColor: loading 
                  ? colors.primaryLight 
                  : (isDark ? colors.primary : colors.primaryDeep),
                opacity: loading ? 0.7 : 1
              }
            ]} 
            onPress={handleGenerate} 
            disabled={loading || !prompt.trim()}
          >
            <View style={s`flex-row items-center justify-center`}>
              {loading && <ActivityIndicator color="white" style={s`mr-2`} />}
              <Text style={[s`text-white text-center font-bold text-lg`, poppinsBold]}>
                {loading ? 'Creating Magic...' : 'Generate Content'}
              </Text>
            </View>
          </TouchableOpacity>
          {/* Results Section */}
          {result ? (
            <View style={[
              s`rounded-2xl shadow-lg border flex-1`,
              { 
                backgroundColor: colors.card,
                borderColor: colors.primaryLight,
                minHeight: 200
              }
            ]}>
              <View style={[s`p-4 border-b`, { borderColor: colors.primaryLight }]}>
                <View style={s`flex-row items-center justify-between`}>
                  <Text style={[s`font-bold text-lg`, poppinsBold, { color: colors.primary }]}>Generated Content</Text>
                  <TouchableOpacity 
                    onPress={handleClear} 
                    style={[s`px-3 py-1 rounded-lg`, { backgroundColor: colors.accent }]}
                  >
                    <Text style={[s`text-white font-semibold text-sm`, poppinsBold]}>Clear</Text>
                  </TouchableOpacity>
                </View>
              </View>
              
              <ScrollView 
                style={s`p-4 flex-1`}
                showsVerticalScrollIndicator={true}
                contentContainerStyle={{ paddingBottom: 20, flexGrow: 1 }}
                nestedScrollEnabled={true}
              >
                <Text style={[
                  poppinsRegular,
                  { 
                    color: colors.text, 
                    fontSize: 16,
                    lineHeight: 28,
                    letterSpacing: 0.3,
                    textAlign: 'left'
                  }
                ]}>{result.split('\n').map((line: string, index: number) => (
                  <Text key={index}>
                    {line}
                    {index < result.split('\n').length - 1 && '\n'}
                  </Text>
                ))}</Text>
              </ScrollView>
              
              <View style={[s`p-4 border-t`, { borderColor: colors.primaryLight }]}>
                <View style={s`flex-row gap-3`}>
                  <TouchableOpacity 
                    style={[
                      s`rounded-xl py-3 flex-1 shadow`,
                      { backgroundColor: colors.primary }
                    ]} 
                    onPress={handleCopy}
                  >
                    <Text style={[s`text-white text-center font-bold`, poppinsBold]}>Copy Content</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[
                      s`rounded-xl py-3 flex-1 shadow`,
                      { 
                        backgroundColor: isSaved ? colors.primaryLight : colors.accent,
                        opacity: isSaved ? 0.7 : 1
                      }
                    ]} 
                    onPress={handleSave}
                    disabled={isSaved}
                  >
                    <Text style={[
                      s`text-center font-bold`,
                      poppinsBold,
                      { color: isSaved ? colors.primary : 'white' }
                    ]}>{isSaved ? 'Saved ✓' : 'Save'}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ) : null}
        </View>
        </ScrollView>
      </View>
    </SafeAreaProvider>
  );
}
