/**
 * Example component demonstrating active screen detection usage
 * This shows how any component can access current navigation state
 */

import React from 'react';
import { Text, View } from 'react-native';
import { s } from 'react-native-wind';
import { useIsActiveScreen, useNavigationContext } from '../contexts/NavigationContext';
import { COLORS } from '../screens/WelcomeScreen';

export default function ActiveScreenIndicator() {
  const { activeScreen, previousScreen } = useNavigationContext();
  const isHomeActive = useIsActiveScreen('Home');
  const isHistoryActive = useIsActiveScreen('History');
  const isSettingsActive = useIsActiveScreen('Settings');
  const isTagsActive = useIsActiveScreen('Tags');

  return (
    <View style={[
      s`bg-gray-100 p-3 m-2 rounded-lg border`,
      { borderColor: COLORS.primaryLight }
    ]}>
      <Text style={[s`font-bold text-sm mb-2`, { color: COLORS.primary }]}>
        NAVIGATION STATE
      </Text>
      
      <Text style={[s`text-sm`, { color: COLORS.text }]}>
        Current: <Text style={s`font-bold`}>{activeScreen}</Text>
      </Text>
      
      {previousScreen && (
        <Text style={[s`text-sm`, { color: COLORS.textLight }]}>
          Previous: {previousScreen}
        </Text>
      )}
      
      <View style={s`flex-row flex-wrap mt-2 gap-2`}>
        <Text style={[
          s`px-2 py-1 rounded text-xs`,
          { 
            backgroundColor: isHomeActive ? COLORS.primaryDeep : COLORS.primaryLight,
            color: isHomeActive ? 'white' : COLORS.text
          }
        ]}>
          Home {isHomeActive ? '●' : '○'}
        </Text>
        
        <Text style={[
          s`px-2 py-1 rounded text-xs`,
          { 
            backgroundColor: isHistoryActive ? COLORS.primaryDeep : COLORS.primaryLight,
            color: isHistoryActive ? 'white' : COLORS.text
          }
        ]}>
          History {isHistoryActive ? '●' : '○'}
        </Text>
        
        <Text style={[
          s`px-2 py-1 rounded text-xs`,
          { 
            backgroundColor: isSettingsActive ? COLORS.primaryDeep : COLORS.primaryLight,
            color: isSettingsActive ? 'white' : COLORS.text
          }
        ]}>
          Settings {isSettingsActive ? '●' : '○'}
        </Text>
        
        <Text style={[
          s`px-2 py-1 rounded text-xs`,
          { 
            backgroundColor: isTagsActive ? COLORS.primaryDeep : COLORS.primaryLight,
            color: isTagsActive ? 'white' : COLORS.text
          }
        ]}>
          Tags {isTagsActive ? '●' : '○'}
        </Text>
      </View>
    </View>
  );
}