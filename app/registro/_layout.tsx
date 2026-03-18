import { Stack } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
 
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {/* 👇 Agrega screenOptions global */}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="registro" />
        {/* No necesitas agregar "contactos-confianza/index" aquí */}
      </Stack>
    </SafeAreaProvider>
  );
}