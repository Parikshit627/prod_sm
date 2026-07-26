
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  BackHandler,
  Image,
  Alert,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import CustomAlert from "../components/CustomAlert";
import { Feather, Ionicons } from "@expo/vector-icons";
import * as ScreenOrientation from "expo-screen-orientation";
import { Dimensions } from "react-native";
import ModeSelectionModal from "../components/ModeSelectionModel";
const InstructionsScreen = () => {
  const router = useRouter();
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<
    "success" | "error" | "confirmation" | "waiting"
  >("confirmation");
const [modeModalVisible, setModeModalVisible] = useState(false);

const handleSelectMode = () => {
  setModeModalVisible(true);
};

const handleModeSelect = (mode: "photo" | "video") => {
  setModeModalVisible(false);
  handleCapturePhoto(mode);
};
  const {
    vehicleNumber: paramVehicle,
    companyGenId: paramCompany,
    referenceNo: paramRef,
    insuranceGenId: paramInsurance,
    item,
  } = useLocalSearchParams();

  // Declare variables only once
  let vehicleNumber = paramVehicle;
  let companyGenId = paramCompany;
  let referenceNo = paramRef;
  let insuranceGenId = paramInsurance;

  // If coming from Detail screen (item), override them
  if (item) {
    try {
      const parsed = JSON.parse(item);
      vehicleNumber = parsed.asset ?? vehicleNumber;
      companyGenId = parsed.companyGenId ?? companyGenId;
      referenceNo = parsed.referenceNo ?? referenceNo;
      insuranceGenId = parsed.insuranceClaimId ?? insuranceGenId;
    } catch (err) {
      console.warn("Invalid item format from Detail screen", err);
    }
  }
const isDeepLink = !item && !!referenceNo;


  useEffect(() => {
    const backAction = () => {
      router.back();
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [router]);

  useEffect(() => {
    // Lock to portrait
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);

    return () => {
      // Unlock orientation when leaving this screen (optional)
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const handleCapturePhoto = (usermode: "photo" | "video") => {
    router.push({
      pathname: "/(tabs)/components/ImageComponent",
      params: {
        vehicleNumber,
        insuranceGenId,
        companyGenId,
        referenceNo,
         usermode, 
         isDeepLink :  isDeepLink.toString(),
      },
    });
  };

  const handleUploadDocument = () => {
    router.push({
      pathname: "/(tabs)/components/DocumentComponent",
      params: {
        vehicleNumber,
        insuranceGenId,
        companyGenId,
        referenceNo,
        isDeepLink :  isDeepLink.toString(),

      },
    });
  };

  const handleOnlineDocument = () => {
    Alert.alert("Coming Soon...");
  };

  const handleGoBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
        <Ionicons name="chevron-back" size={24} color="#093a7d" />
        <Text style={styles.backButtonText}>Back</Text>
      </TouchableOpacity>

      <View style={styles.contentWrapper}>
        <Image
          source={require("../../../assets/images/SurveymasterOne.png")} // adjust the path as needed
          style={styles.logo}
          resizeMode="contain"
          accessibilityLabel="App Logo"
        />

        {vehicleNumber && (
          <View style={styles.vehicleNumberContainer}>
            <Text style={styles.vehicleNumberLabel}>Vehicle No.:</Text>
            <Text style={styles.vehicleNumberText}>{vehicleNumber}</Text>
          </View>
        )}

        <View style={styles.instructionsCard}>
          <Text style={styles.title}>Photo Instructions</Text>
          <Text style={styles.instructionsText}>
            1. Please hold the camera firmly.
          </Text>
          <Text style={styles.instructionsText}>
            2. Take photos from all 4 corners.
          </Text>
          <Text style={styles.instructionsText}>
            3. Capture chassis and odometer.
          </Text>
          <Text style={styles.instructionsText}>
            4. Engine chamber and dicky.
          </Text>
          <Text style={styles.instructionsText}>
            5. All damages from a respectable distance.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.captureButton}
          onPress={handleSelectMode}
        >
          <Feather name="camera" size={22} color="#fff" />
          <Text style={styles.captureButtonText}>Capture Photo/Video</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.uploadButton}
          onPress={handleUploadDocument}
        >
          <Feather name="upload-cloud" size={22} color="#fff" />
          <Text style={styles.uploadButtonText}>Upload Document</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.onlineDocButton}
          onPress={handleOnlineDocument}
        >
          <Feather name="file-text" size={22} color="#fff" />
          <Text style={styles.onlineDocText}>Online Document</Text>
        </TouchableOpacity>

        <View style={styles.sloganContainer}>
          <Text style={styles.sloganText}>Without Prejudice..!!</Text>
        </View>
      </View>

      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />
      <ModeSelectionModal
  visible={modeModalVisible}
  onSelect={handleModeSelect}
  onClose={() => setModeModalVisible(false)}
/>

    </SafeAreaView> 
  );
};

const { width } = Dimensions.get("window");
const containerMaxWidth = 1200;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f1f1",
  },
  contentWrapper: {
    flex: 1,
    paddingTop: 70,
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 9,
    flexDirection: "row",
    alignItems: "center",
    zIndex: 10,
  },
  backButtonText: {
    color: "#093a7d",
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 3,
  },
  vehicleNumberContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 20,
    alignItems: "center",
  },
  vehicleNumberLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: "#093a7d",
    marginRight: 8,
  },
  vehicleNumberText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0f2b5b",
  },
  title: {
    color: "#093a7d",
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 20,
    textAlign: "center",
    backgroundColor: "rgba(249, 242, 216, 0.9)",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#7b0202",
  },
  instructionsCard: {
    backgroundColor: "#0f2b5b",
    padding: 20,
    marginBottom: 40,
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#7b0202",
  },
  instructionsText: {
    color: "#FFFFFF",
    fontSize: 16,
    textAlign: "left",
    marginBottom: 12,
    lineHeight: 22,
  },
  captureButton: {
    backgroundColor: "#093a7d",
    paddingVertical: 14,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    marginHorizontal: 10,
  },
  captureButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginLeft: 10,
    fontWeight: "500",
  },
  uploadButton: {
    backgroundColor: "#093a7d",
    paddingVertical: 14,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10,
  },
  uploadButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginLeft: 10,
    fontWeight: "500",
  },
  onlineDocButton: {
    backgroundColor: "#093a7d",
    paddingVertical: 14,
    borderRadius: 10,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10,
    marginVertical: 16,
  },
  onlineDocText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginLeft: 10,
    fontWeight: "500",
  },
  logo: {
    width: width * 0.9,
    height: 50,
    marginBottom: 20,
    marginLeft: 20,
    marginRight: 20,
    marginTop: 5,
    padding: 8,
    backgroundColor: "#f9f2d8",
    borderWidth: 2,
    borderColor: "#7b0202",
    borderRadius: 10,
  },
  sloganContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#000000",
    paddingVertical: 10,
    paddingHorizontal: 16,
    width: "100%",
    zIndex: 10,
  },
  sloganText: {
    color: "#ffffff",
    fontStyle: "italic",
    fontSize: 20,
    textAlign: "center",
  },
});

export default InstructionsScreen;
