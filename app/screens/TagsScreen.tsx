import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import * as Clipboard from 'expo-clipboard';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { s } from 'react-native-wind';
import { generateTags } from '../../utils/openai';
import { useTheme } from '../contexts/ThemeContext';

const PLATFORMS = ['Instagram', 'TikTok', 'LinkedIn', 'X', 'Facebook', 'YouTube', 'WhatsApp'];
const CONTENT_TYPES = ['Comedy', 'Blog', 'Fashion', 'Tech', 'Travel', 'Food', 'Fitness', 'Education', 'Other'];
const TONES = ['Default', 'Funny', 'Professional', 'Mean', 'Friendly', 'Inspirational', 'Casual', 'Serious'];

const poppinsRegular = { fontFamily: 'Poppins_400Regular' };
const poppinsBold = { fontFamily: 'Poppins_700Bold' };

export default function TagsScreen() {
  const { colors, isDark } = useTheme();
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState(PLATFORMS[0]);
  const [contentType, setContentType] = useState(CONTENT_TYPES[0]);
  const [tone, setTone] = useState('Default');
  const [loading, setLoading] = useState(false);
  const [tags, setTags] = useState<string[]>([]);
  const [numTags, setNumTags] = useState<number | undefined>(undefined);
  const [isSaved, setIsSaved] = useState(false);
  const handleClearEverything = () => {
    setTags([]);
    setTopic('');
    setPlatform(PLATFORMS[0]);
    setContentType(CONTENT_TYPES[0]);
    setTone('Default');
    setNumTags(undefined);
    setIsSaved(false);
  };

  const handleCopyAll = async () => {
    if (!tags || tags.length === 0) {
      Alert.alert('No Tags', 'There are no generated tags to copy. Please generate tags first.');
      return;
    }
    
    try {
      const tagsText = tags.join(' ');
      await Clipboard.setStringAsync(tagsText);
      Alert.alert('Copied', 'All tags have been copied to clipboard successfully!');
    } catch (error) {
      Alert.alert('Copy Failed', 'Unable to copy tags to clipboard. Please try again.');
    }
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      Alert.alert('Missing Topic', 'Please enter a topic to generate tags.');
      return;
    }

    setLoading(true);
    setIsSaved(false);
    
    try {
      const result = await generateTags(topic, platform, contentType, tone !== 'Default' ? tone : undefined, numTags);
      
      if (!result || result.length === 0) {
        throw new Error('Unable to generate tags at this time. Please try again.');
      }
      
      // Prefix each tag with '#' and format for better readability
      const hashTags = result.map(tag => {
        const cleanTag = tag.trim().replace(/^#+/, '');
        return `#${cleanTag}`;
      });
      
      setTags(hashTags);
      
      // Check if autosave is enabled and auto-save if so
      const autosave = await AsyncStorage.getItem('autosave');
      if (autosave === 'true') {
        await performSave(hashTags.join('\n\n'));
      }
    } catch (error) {
      Alert.alert(
        'Generation Failed',
        error instanceof Error ? error.message : 'Failed to generate tags. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Shared save function to prevent duplicates
  const performSave = async (contentToSave: string, isManualSave: boolean = false) => {
    try {
      const history = await AsyncStorage.getItem('history');
      const newHistory = history ? JSON.parse(history) : [];
      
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
        item.prompt === topic && 
        item.platform === platform &&
        item.result === contentToSave
      );
      
      if (!exists) {
        const newItem = {
          prompt: topic, 
          platform, 
          types: ['Tags'], 
          audience: contentType, 
          tone, 
          result: contentToSave,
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
    if (tags.length === 0 || isSaved) return;
    
    const success = await performSave(tags.join('\n\n'), true);
    if (success) {
      Alert.alert('Saved', 'Tags have been saved to History!');
    } else {
      Alert.alert('Info', 'These tags are already saved in your history.');
    }
  };

  const handleCopy = async () => {
    if (!tags || tags.length === 0) {
      Alert.alert('No Tags', 'There are no generated tags to copy. Please generate tags first.');
      return;
    }
    
    try {
      const tagsText = tags.join(' ');
      await Clipboard.setStringAsync(tagsText);
      Alert.alert('Copied', 'Tags have been copied to clipboard successfully!');
    } catch (error) {
      Alert.alert('Copy Failed', 'Unable to copy tags to clipboard. Please try again.');
    }
  };

  const handleClear = () => {
    setTags([]);
    setTopic('');
    setPlatform(PLATFORMS[0]);
    setContentType(CONTENT_TYPES[0]);
    setTone('Default');
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={isDark ? "light" : "dark"} />
      <View style={[s`flex-1 p-4`, { backgroundColor: colors.background }]}>
        <View style={[s`rounded-xl shadow p-2 mt-5 mb-6`, { backgroundColor: colors.card }]}>
          <Text style={[s`text-2xl font-bold mb-2 text-center`, poppinsBold, { color: colors.primary }]}>High-Performing Tags Generator</Text>
          <Text style={[s`mb-4 text-center`, poppinsRegular, { color: colors.text }]}>Generate viral tags for your content based on your preferences.</Text>
        <ScrollView>
          <TextInput
            style={[
              s`h-12 rounded-lg p-3 mb-4 border`,
              { 
                backgroundColor: colors.card,
                borderColor: colors.primaryLight,
                color: colors.text
              },
              poppinsRegular
            ]}
            placeholder="What's your content topic?"
            placeholderTextColor={colors.textLight}
            value={topic}
            onChangeText={setTopic}
          />
          <TextInput
            style={[
              s`h-12 rounded-lg p-3 mb-4 border`,
              { 
                backgroundColor: colors.card,
                borderColor: colors.primaryLight,
                color: colors.text
              },
              poppinsRegular
            ]}
            placeholder="Number of tags (recommended: 15-20)"
            placeholderTextColor={colors.textLight}
            value={numTags !== undefined ? numTags.toString() : ''}
            onChangeText={val => {
              const num = Number(val.replace(/[^0-9]/g, ''));
              setNumTags(val === '' ? undefined : num);
            }}
            keyboardType="numeric"
          />
          <Text style={[s`font-semibold mb-2 text-sm`, poppinsBold, { color: colors.primary }]}>PLATFORM:</Text>
          <View style={[s`border rounded-lg mb-4`, { borderColor: colors.primaryLight, backgroundColor: colors.card }]}>
            <Picker
              selectedValue={platform}
              onValueChange={setPlatform}
              style={[{ height: 50 }, poppinsRegular, { color: colors.text }]}
            >
              {PLATFORMS.map(p => (
                <Picker.Item key={p} label={p} value={p} style={poppinsRegular} />
              ))}
            </Picker>
          </View>
          <Text style={[s`font-semibold mb-2 text-sm`, poppinsBold, { color: colors.primary }]}>CONTENT TYPE:</Text>
          <View style={[s`border rounded-lg mb-4`, { borderColor: colors.primaryLight, backgroundColor: colors.card }]}>
            <Picker
              selectedValue={contentType}
              onValueChange={setContentType}
              style={[{ height: 50 }, poppinsRegular, { color: colors.text }]}
            >
              {CONTENT_TYPES.map(c => (
                <Picker.Item key={c} label={c} value={c} style={poppinsRegular} />
              ))}
            </Picker>
          </View>
          <Text style={[s`font-semibold mb-2 text-sm`, poppinsBold, { color: colors.primary }]}>TONE (OPTIONAL):</Text>
          <View style={[s`border rounded-lg mb-4`, { borderColor: colors.primaryLight, backgroundColor: colors.card }]}>
            <Picker
              selectedValue={tone}
              onValueChange={setTone}
              style={[{ height: 50 }, poppinsRegular, { color: colors.text }]}
            >
              {TONES.map(t => (
                <Picker.Item key={t} label={t} value={t} style={[poppinsRegular, { color: colors.text }]} />
              ))}
            </Picker>
          </View>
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
            disabled={loading || !topic.trim()}
          >
            <View style={s`flex-row items-center justify-center`}>
              {loading && <ActivityIndicator color="white" style={s`mr-2`} />}
              <Text style={[s`text-white text-center font-bold text-lg`, poppinsBold]}>
                {loading ? 'Creating Magic...' : 'Generate Tags'}
              </Text>
            </View>
          </TouchableOpacity>
          {tags.length > 0 && (
            <View style={[
              s`p-4 rounded-xl border shadow-lg`,
              { 
                backgroundColor: colors.card, 
                borderColor: colors.primaryLight,
                marginBottom: 100
              }
            ]}> 
              <View style={s`flex-row justify-between items-center mb-4`}>
                <Text style={[s`font-bold text-lg`, poppinsBold, { color: colors.primary }]}>Generated Tags</Text>
                <View style={s`flex-row gap-2`}>
                  <TouchableOpacity 
                    onPress={handleClearEverything} 
                    style={[s`px-3 py-2 rounded-lg`, { backgroundColor: colors.accent }]}
                  >
                    <Text style={[s`text-white font-bold text-sm`, poppinsBold]}>Clear</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    onPress={handleCopyAll} 
                    style={[s`px-3 py-2 rounded-lg`, { backgroundColor: colors.primary }]}
                  >
                    <Text style={[s`text-white font-bold text-sm`, poppinsBold]}>Copy All</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <ScrollView 
                style={[s`p-4 flex-1`]}
                showsVerticalScrollIndicator={true}
                contentContainerStyle={{ paddingBottom: 60, flexGrow: 1 }}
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
                ]}>{tags.join('\n\n')}</Text>
              </ScrollView>
              <View style={s`flex-row mt-4 gap-3`}>
                <TouchableOpacity 
                  style={[
                    s`rounded-xl py-3 flex-1 shadow`,
                    { backgroundColor: colors.primary }
                  ]} 
                  onPress={handleCopy}
                >
                  <Text style={[s`text-white text-center font-bold`, poppinsBold]}>Copy Tags</Text>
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
          )}
        </ScrollView>
      </View>
    </View>
    </SafeAreaProvider>
  );
}
