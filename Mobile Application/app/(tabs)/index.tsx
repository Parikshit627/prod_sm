import { useRouter } from "expo-router";
import { useContext, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { AuthContext } from "./Context/AuthContext";

export default function Index() {
  const { user } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (user === undefined) return; // wait for loading
    if (user) {
      router.replace("/(tabs)/screens/DashboardScreen");
    } else {
      router.replace("/(tabs)/screens/SurveyLoginScreen");
    }
  }, [user]);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" color="#093a7d" />
    </View>
  );
}
