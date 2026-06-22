import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { useColorScheme } from 'react-native';

import { DB_NAME } from '@/config';
import { migrateDbIfNeeded } from '@/db/schema';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <SQLiteProvider
        databaseName={DB_NAME}
        onInit={migrateDbIfNeeded}
        onError={(e) => console.error('SQLite init failed', e)}>
        <Stack>
          <Stack.Screen name="index" options={{ title: 'Accommodation Tracker' }} />
          <Stack.Screen name="rooms" options={{ title: 'Saved Rooms' }} />
          <Stack.Screen name="viewing" options={{ title: 'Physical Viewing' }} />
          <Stack.Screen name="settings" options={{ title: 'Workplace' }} />
          <Stack.Screen name="room/[id]" options={{ title: 'Room Details' }} />
          <Stack.Screen name="room/new" options={{ title: 'Add Room' }} />
          <Stack.Screen name="room/edit/[id]" options={{ title: 'Edit Room' }} />
        </Stack>
      </SQLiteProvider>
    </ThemeProvider>
  );
}

export const unstable_settings = {
  initialRouteName: 'index',
};
