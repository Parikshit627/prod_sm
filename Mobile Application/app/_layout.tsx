
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { router, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import { useColorScheme } from "@/hooks/useColorScheme";
import * as Linking from "expo-linking";
import { addEventListener, parse } from "expo-linking";
import { AuthProvider } from "./(tabs)/Context/AuthContext";

// Prevent splash screen from hiding before assets load
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    // ✅ 1. Handle deep link if app is opened from cold start
    Linking.getInitialURL().then((url) => {
      if (url) {
        handleDeepLink(url);
      }
    });

    // ✅ 2. Listen to NEW link clicks when app is already open
    const subscription = addEventListener("url", ({ url }) => {
      handleDeepLink(url);
    });

    return () => {
      subscription.remove(); // cleanup
    };
  }, []);

  const handleDeepLink = (url: string) => {
    const parsed = parse(url);
    console.log("🔗 Deep link clicked:", parsed);

    if (parsed.hostname === "survey" || parsed.path === "survey") {
      const { vehicleNumber, companyGenId, referenceNo, insuranceGenId } =
        parsed.queryParams || {};

      if (vehicleNumber) {
        router.replace({
          pathname: "/survey",
          params: {
            vehicleNumber,
            companyGenId,
            referenceNo,
            insuranceGenId,
          },
        });
      }
    }
  };

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) return null;

  return (
  <AuthProvider>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="survey" options={{ title: "Survey" }} />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </AuthProvider>
  );
}
