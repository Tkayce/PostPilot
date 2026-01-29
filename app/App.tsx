import { Poppins_400Regular, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { useFonts } from 'expo-font';
import { ThemeProvider } from './contexts/ThemeContext';
import RootNavigator from './navigation/RootNavigator';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_700Bold,
  });
  if (!fontsLoaded) {
    return null;
  }
  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}
