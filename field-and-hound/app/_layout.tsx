import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import Colors from '../constants/Colors';

export default function RootLayout() {
  return (
    <View style={{ flex: 1, backgroundColor: Colors.cream }}>
      <StatusBar style="dark" backgroundColor={Colors.cream} />
      <Stack screenOptions={{ headerShown: false }} />
    </View>
  );
}
