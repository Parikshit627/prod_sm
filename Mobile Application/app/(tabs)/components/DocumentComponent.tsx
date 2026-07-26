import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
  BackHandler,
  Alert,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as ScreenOrientation from "expo-screen-orientation";
import { Feather } from "@expo/vector-icons";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useLocalSearchParams } from "expo-router";
import CustomAlert from "./CustomAlert";
import HeaderComponent from "./HeaderComponent";
import { URL } from "@/constants/URL";
import { api } from "@/constants/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthContext } from "../Context/AuthContext";

const DOCUMENT_TYPES = [
  "Other",
  "Intimation/Statement",
  "Insurance Policy",
  "PI/TP/Endossements",
  "KYC PAN/AADHAAR",
  "Estimate",
  "Claimform",
  "Discharge/satisfaction",
  "Driving Licence",
  "RC Book",
  "Permit/Fitness/tax",
  "Load Challan/E-Way Bill",
  "FIR",
  "FIRE Bridge",
  "MLC",
];

const DocumentsComponent = () => {
  const router = useRouter();
  const { imageNames, documentType,flag } = useLocalSearchParams();
  
  useEffect(() => {
    const backAction = () => {
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  const {
    name,
    vehicleNumber,
    insuranceGenId,
    companyGenId,
    referenceNo,
    images,
    videos,
  } = useLocalSearchParams();
  console.log("Params:", {
    vehicleNumber,
    companyGenId,
    referenceNo,
    insuranceGenId,
  });
   const { isDeepLink } = useLocalSearchParams();
  const deepLinkFlag = isDeepLink === "true";
      const { user } = useContext(AuthContext);
  const [documents, setDocuments] = useState<any[]>([]);
  const [capturedDocuments, setCapturedDocuments] = useState<{
    [key: string]: string[];
  }>({});
  const {guestVehicleNumber} = useLocalSearchParams();
  //  const [capturedDocuments, setCapturedDocuments] = useState({});
  const [showAlert, setShowAlert] = useState(false);
  const [alertType, setAlertType] = useState<
    "success" | "error" | "confirmation"
  >("confirmation");
  const [alertMessage, setAlertMessage] = useState("");
  //  const [companyGenId, setId] = useState("");
  //  const [insurenceGenId, setInsId] = useState("");

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    return () => ScreenOrientation.unlockAsync();
  }, []); 
useFocusEffect(
  useCallback(() => {
    const loadStoredCapturedDocs = async () => {
      try {
        const storedPayload = await AsyncStorage.getItem("documentPayload");
        const storedDocType = await AsyncStorage.getItem("documentType");
       
        if (storedPayload && storedDocType) {
          const parsedPayload = JSON.parse(storedPayload);
          const docType = JSON.parse(storedDocType);

          // Extract names
          const docNames = (parsedPayload.documents || []).map(
            (doc: any) => doc.docName || "document.pdf"
          );

          if (docNames.length > 0 && docType) {
            setCapturedDocuments((prev) => {
              const existing = prev[docType] || [];
              const updated = [...new Set([...existing, ...docNames])];
              return {
                ...prev,
                [docType]: updated,
              };
            });

            // Optional: clear after setting
            await AsyncStorage.removeItem("documentPayload");
            await AsyncStorage.removeItem("documentType");
          }
        }
      } catch (err) {
        console.error("❌ Failed to load captured docNames:", err);
      }
    };

    loadStoredCapturedDocs();
  }, [])
);


  console.log("captured docs", capturedDocuments);
  const handleAlertClose = () => {
    setShowAlert(false);
  };
  const handleDocumentPick = async (docType: string) => {
    // if ((user?.userType && user.userType !== "guest")  || deepLinkFlag) {
  if(flag!=="guest"){

    
    try {
      const result = await DocumentPicker.getDocumentAsync({
        copyToCacheDirectory: true,
        multiple: false,
        type: "*/*",
      });

      if (result.canceled) return;

      const doc = result.assets[0];
      console.log("Picked Document:", doc);

      // ✅ Create correct file object
      const fileObject = {
        uri: doc.uri,
        name: doc.name,
        type:
          doc.mimeType || `application/${doc.name.split(".").pop() || "pdf"}`,
      };

      // ✅ Upload file to get UUID
      const uploadResponse = await api.getUUID(fileObject);
      console.log("Upload Response:", uploadResponse);

      if (!uploadResponse || !uploadResponse.uuid) {
        console.error("❌ Failed to get docUUID");
        return;
      }

      // ✅ Construct document object
      const fileType = doc.name.split(".").pop() || "pdf";

      const documentObject = {
        docId: docType,
        docName: doc.name,
        docType: fileType,                                                             
        docTime: new Date().toISOString(),
        docUploadTime: new Date().toISOString(), // ✅ ADD THIS LINE
        uri: fileObject.uri,
        docUUID: uploadResponse.uuid,
      };

      // ✅ Update state
      setDocuments((prev) => {
        const filtered = prev.filter((item) => item.docId !== docType);
        return [...filtered, documentObject];
      }); 
    } catch (error) {
      console.error("Document pick error:", error);
    }}else{
        setTimeout(() => {
    Alert.alert(
      "Upgrade Required",
      "Upgrade to PRO to use this feature"
    );
  }, 1000);
    }
  }; 

  
  const handleCaptureDocument = (docType: string) => {
    router.push({
      pathname: "/(tabs)/components/DocumentCapture",
      params: {
        name,
        vehicleNumber,
        insuranceGenId,
        companyGenId,
        referenceNo,
        documentType: docType,
        guestVehicleNumber,
        isDeepLink,
        flag
      },
    });
  };

  const handleSubmit = async () => {

        if ((user?.userType && user.userType !== "guest")  || deepLinkFlag) {

    console.log("handle submit called");
  
    try {
      
      const payload = {
        vehicleNumber: vehicleNumber || null,
        companyGenId: companyGenId || null,
        referenceNo: referenceNo || null,
        insurenceGenId: insuranceGenId || null,
        action : "submit",
        //uploadtype: "document",
        documents: documents.map((doc) => ({
          docUuid: doc.docUUID || `doc-${Date.now()}`,
          docName: doc.docName || "document.pdf",
          docType: doc.docType || "application/pdf",
          docUploadTime: doc.docUploadTime || new Date().toISOString(),
        })),
      };

      console.log("Final Payload:", JSON.stringify(payload, null, 2)); // 👈 Ensures visible payload in console

      // Submit to API
      const response = await fetch(
        `${URL.BASE_URL}/surveyWizad/finalDocumentSubmission`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      console.log("Response Status:", response.status);

 if (
  response.ok 

) {

        const jsonResponse = await response.json();
        
      } else {
        const error = await response.json();
        console.error("Server responded with error:", error);
        setAlertType("error");
        setAlertMessage("Upload failed. Server error.");
      }
    } catch (error) {
      console.error("Error submitting data:", error);
      setAlertType("error");
      setAlertMessage("Network/server error.");
    }
const hasCapturedDocs = Object.values(capturedDocuments).flat().length > 0;
const hasUploadedDocs = documents.length > 0;

if ( (hasCapturedDocs || hasUploadedDocs)) {
     setAlertType("success");
        setAlertMessage("Upload successful");
       setTimeout(() => {
  router.replace("/(tabs)/screens/SurveyLoginScreen");
}, 1500);

 }else{ 
   setAlertType("error");
      setAlertMessage("Upload at least 1 Document");
 } 
    setShowAlert(true);
}else{
  
    setAlertType("success");
  setAlertMessage("Documents have been saved successfully in the gallery.");
      setShowAlert(true);
     setTimeout(() => {
  router.replace("/(tabs)/screens/DashboardScreen");
}, 1500);

}
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.toptitle}>Documents</Text>
      </View>

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={24} color="#FFD700" />
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>
    
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: 100 }]}>
        {DOCUMENT_TYPES.map((docType) => {
          const uploaded = documents.find((d) => d.docId === docType);
          const captured = capturedDocuments[docType];

          // array of captured image names (if any)

          return (
            <View key={docType} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>{docType}</Text>
                <View style={styles.iconGroup}>
                  <TouchableOpacity
                    onPress={() => handleDocumentPick(docType)}
                    style={styles.iconButton}
                  >
                    <Feather name="upload" size={22} color="#FFD700" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleCaptureDocument(docType)}
                    style={styles.iconButton}
                  >
                    <Feather name="camera" size={22} color="#FFD700" />
                  </TouchableOpacity>
                </View>
              </View>
              {/* Uploaded File Name */}
              {uploaded && (
                <Text style={styles.fileName} numberOfLines={1}>
                    {uploaded.docName}
                </Text>
              )}
            
                {captured &&
  captured.map((imgName, idx) => (
    <Text key={idx} style={styles.fileName} numberOfLines={1}>
      {imgName}
    </Text>
  ))}

            </View>
          );
        })}

      </ScrollView>
  <View style={styles.fixedButtonContainer}>
    <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
      <Text style={styles.submitText}>Final Submit</Text>
    </TouchableOpacity>
  </View>
      <CustomAlert
        visible={showAlert}
        onClose={handleAlertClose}
        message={alertMessage}
        type={alertType}
        showCancelButton={false}
      />
    </View>
  );
};

export default DocumentsComponent;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1A1E22",
  },
  headerContainer: {
    backgroundColor: "#1A1E22",
    paddingTop: 60,
    paddingBottom: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#2C2F34",
    zIndex: 0,
  },
  toptitle: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "500",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginLeft: 20,
    marginBottom: 20,
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 10,
  },

  backText: {
    color: "#FFD700",
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 5,
  },

  scroll: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 20,
    textAlign: "center",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    padding: 15,
    marginBottom: 15,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: "rgba(255, 255, 255, 0.2)",
    shadowColor: "#FFF",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  uploadIcon: {
    padding: 5,
  },

  iconGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10, // Optional: or use marginRight in iconButton for RN < 0.71
  },

  iconButton: {
    padding: 6,
    marginLeft: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  fileName: {
    color: "#FFD700",
    marginTop: 10,
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: "#0f2b5b",
    paddingVertical: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  submitText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  fixedButtonContainer: {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: "#1A1E22",
  padding: 16,
  borderTopWidth: 1,
  borderTopColor: "#2C2F34",
},

});
