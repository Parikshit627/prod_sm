import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, router } from "expo-router";
import { useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";

export default function SurveyScreen() {
  const { vehicleNumber, companyGenId, referenceNo, insuranceGenId } =
    useLocalSearchParams();
  const infoList = useMemo(() => {
    return [
      { label: "🚗 Vehicle Number", value: vehicleNumber },
      { label: "🏢 Company Gen ID", value: companyGenId },
      { label: "🔖 Reference No", value: referenceNo },
      { label: "📋 Insurance Gen ID", value: insuranceGenId },
    ];
  }, [vehicleNumber, companyGenId, referenceNo, insuranceGenId]);

  useEffect(() => {
    console.log("Deep link opened with params:");
    console.log(infoList);
  }, [infoList]);
useEffect(() => {
  if (vehicleNumber && companyGenId && referenceNo && insuranceGenId) {
    AsyncStorage.setItem("deepLinkFlag", "true");
    console.log("Deep link flag saved ✅");
  }
}, [vehicleNumber, companyGenId, referenceNo, insuranceGenId]);


  const handleCardPress = () => {
    router.push({
      pathname: "./(tabs)/screens/InstructionsScreen",
      params: {
        vehicleNumber,
        companyGenId,
        referenceNo,
        insuranceGenId,
        
      },
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Vehicle Survey</Text>
      </View>

      <TouchableOpacity
        style={styles.card}
        onPress={handleCardPress}
        activeOpacity={0.9}
      >
        <View style={styles.cardHeader}>
          <Text style={styles.title}>Survey Details</Text>
        </View>

        <View style={styles.detailsContainer}>
          {infoList.map((item, index) => (
            <View key={index} style={styles.item}>
              <Text style={styles.label}>{item.label}</Text>
              <Text style={styles.value} numberOfLines={1} ellipsizeMode="tail">
                {item.value}
              </Text>
              {index < infoList.length - 1 && <View style={styles.separator} />}
            </View>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={styles.tapHint}>Tap to continue</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6FA",
    paddingTop: 50,
  },
  header: {
    padding: 20,
    paddingBottom: 10,
    width: "100%",
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#093a7d",
    textAlign: "left",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    margin: 20,
    marginTop: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 20,
    elevation: 10,
    overflow: "hidden",
  },
  cardHeader: {
    backgroundColor: "#f9f2d8",
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#093a7d",
    textAlign: "left",
  },
  detailsContainer: {
    paddingHorizontal: 20,
  },
  item: {
    paddingVertical: 18,
  },
  label: {
    fontWeight: "600",
    color: "#0f2b5b",
    fontSize: 16,
    marginBottom: 4,
    opacity: 0.9,
  },
  value: {
    fontSize: 18,
    fontWeight: "500",
    color: "#000000",
    maxWidth: width - 80, // Prevents text overflow
  },
  separator: {
    height: 1,
    backgroundColor: "#f9f2d8",
    marginVertical: 4,
  },
  footer: {
    padding: 20,
    paddingTop: 10,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    backgroundColor: "#f9f2d8",
  },
  tapHint: {
    fontStyle: "italic",
    fontSize: 16,
    color: "#7b0202",
    textAlign: "center",
    fontWeight: "500",
  },
});
