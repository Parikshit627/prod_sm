import React, { useState, useRef, useEffect, useContext } from "react";
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  Modal,
  FlatList,
  BackHandler,
} from "react-native";
import { CameraView, CameraType, useCameraPermissions } from "expo-camera";
import Ionicons from "react-native-vector-icons/Ionicons";
import { useRouter } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import * as Location from "expo-location";
import CustomAlert from "./CustomAlert";
import SettingsModal from "./SettingsModal";
import { api } from "@/constants/api";
import { useLocalSearchParams } from "expo-router";
import { URL } from "@/constants/URL";
import DocumentPreview from "./DocumentPreview";
import { Camera } from "expo-camera";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthContext } from "../Context/AuthContext";
import RNFS from 'react-native-fs';

import * as ImageManipulator from "expo-image-manipulator";

import * as FileSystem from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
const DocumentCapture = () => {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const [cameraType, setCameraType] = useState<CameraType>("back");
  const [images, setImages] = useState<any[]>([]);
  const [latestUri, setLatestUri] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [modalVisible, setModalVisible] = useState(false);
  const [file, setFile] = useState([]);
    const [focusState, setFocusState] = useState("focusing"); // "focusing" | "locked"
  
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  }>({ latitude: 0, longitude: 0 });
    const { isDeepLink , flag} = useLocalSearchParams();
  const deepLinkFlag = isDeepLink === "true";
      let mediaPermissionsGranted = false;

  const [showAlert, setShowAlert] = useState(false);
  const [alertType, setAlertType] = useState<
    "success" | "error" | "confirmation"
  >("confirmation");
  const [alertMessage, setAlertMessage] = useState("");
  const [settingModalVisible, setSettingModalVisible] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);
  const {
    name,
    vehicleNumber,
    insuranceGenId,
    companyGenId,
    referenceNo,
    documentType,
  } = useLocalSearchParams();
    const {guestVehicleNumber} = useLocalSearchParams();
  const { user } = useContext(AuthContext);
  const handleAlertClose = () => {
    setShowAlert(false);
  };
  useEffect(() => {
    setFocusState("focusing");
    const timer = setTimeout(() => {
      setFocusState("locked");
    }, 1000); // fake 1 second focus
  
    return () => clearTimeout(timer);
  }, []);
  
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
    const fetchLocation = async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setAlertType("error");
        setAlertMessage("Location permissions are required.");
        setShowAlert(true);
        return;
      }

      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 500,
          distanceInterval: 1,
        },
        (location) => {
          const { latitude, longitude } = location.coords;
          setCurrentLocation({ latitude, longitude });
        }
      );
    };

    fetchLocation();
  }, []);

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    return () => ScreenOrientation.unlockAsync();
  }, []);

const ensureMediaPermission = async () => {
  if (mediaPermissionsGranted) return true;

  const { granted, canAskAgain } = await MediaLibrary.getPermissionsAsync();
  if (granted) {
    mediaPermissionsGranted = true;
    return true;
  }

  const { status } = await MediaLibrary.requestPermissionsAsync();
  if (status === 'granted') {
    mediaPermissionsGranted = true;
    return true;
  }

  if (!canAskAgain) {
    Alert.alert(
      "Permission Denied",
      "Please enable media access from your device settings."
    );
  }

  return false;
};
  if (!permission || !permission.granted) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.permissionText}>
          Camera permission is required to use this feature.
        </Text>
        <TouchableOpacity onPress={requestPermission}>
          <Text style={{ color: "#FFD700", marginTop: 10, fontWeight: "600" }}>
            Grant Permission
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 1,
        base64: false,
        skipProcessing: true,
        mute: true,
      });
      const { uri, width, height } = photo;
      const fileType = uri.split(".").pop() || "jpg";
      const name = `IMG_${Date.now()}.${fileType}`;
      const fileObject = {
        uri,
        name,
        type: `image/${fileType}`,
      };

        const resizedPhoto = await ImageManipulator.manipulateAsync(
      uri,
       [{ resize: { width: 1240, height: 1754 } }], // A4 @150 DPI
      {
        //compress: 0.5,
            compress: 0.7,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );
      setFile(fileObject);

      const response = await api.getUUID(fileObject);
      console.log(response);
      console.log("Upload Response:", response);

      if (!response|| !response.uuid) {
        console.error("❌ Failed to get docUUID");
        return;
      }
      const imgObj = {
        imgId: images.length + 1,
        imgName: name,
        imgType: fileType,
        imgUUID: response.uuid,
        imgTime: new Date().toISOString(),
        uri,
        width,
        height,
        location: {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
        },
      };
   await saveToNestedFolder(
 

  resizedPhoto.uri, "image", vehicleNumber, response.uuid
);
const savedFileUri = await saveToNestedFolder(resizedPhoto.uri, "image", vehicleNumber, response.uuid);
      await saveToExternalFolder(savedFileUri!, "document",  Array.isArray(vehicleNumber) ? vehicleNumber[0] : vehicleNumber, response.uuid)

const albumName =
  user?.userType !== "guest"
    ? `smd_${vehicleNumber}`
    : `smd_${guestVehicleNumber}`;

await showInGallery(savedFileUri, "Surveymaster");

      setImages((prev) => [...prev, imgObj]);
      setLatestUri(uri);

      //Alert.alert("Document Captured Successfully");
    } catch (error) {
      console.error("Error during capture:", error);
    }
  };

  const handleOpenSettings = () => setSettingModalVisible(true);
  const handleCancelSettings = () => setSettingModalVisible(false);
  const handleApplySettings = () => setSettingModalVisible(false);
  //    async function saveToExternalFolder(
  //   uri: string,
  //   type: 'image' | 'video' | 'document',
  //   vehicleNumber: string,
  //   uuid: string
  // ): Promise<string | null> {
  //   try {
  //     const baseDir = `${RNFS.ExternalDirectoryPath}/SurveyMaster/${vehicleNumber}`;
  //     const folderMap = {
  //       image: 'images',
  //       video: 'videos',
  //       document: 'documents',
  //     };
  
  //     const folderName = folderMap[type];
  //     const finalPath = `${baseDir}/${folderName}`;
  
  //     await RNFS.mkdir(finalPath); // ✅ makes parent folders
  
  //     const fileExtension = uri.split('.').pop() || 'jpg';
  //     const destPath = `${finalPath}/${uuid}.${fileExtension}`;
  
  //     console.log('📤 Saving to:', destPath);
  //     console.log('📥 Copying from:', uri);
  
  //     await RNFS.copyFile(uri, destPath);
  //     console.log('✅ File saved to:', destPath);
  //     return destPath;
  //   } catch (err: any) {
  //     console.error('❌ Save failed:', err.message, err);
  //     return null;
  //   }
  // }
  async function saveToExternalFolder(
  uri: string,
  type: 'image' | 'video' | 'document',
  vehicleNumber: string,
  uuid: string
): Promise<string | null> {
  try {
    // 🆕 Base directory for the vehicle only
    const baseDir = `${RNFS.ExternalDirectoryPath}/SurveyMaster/${vehicleNumber}`;
    await RNFS.mkdir(baseDir); // ensures the vehicle folder exists

    const fileExtension = uri.split('.').pop() || 'jpg'; // fallback to jpg
    const destPath = `${baseDir}/${uuid}.${fileExtension}`; // no type subfolder

    console.log('📤 Saving to:', destPath);
    console.log('📥 Copying from:', uri);

    await RNFS.copyFile(uri, destPath);
    console.log('✅ File saved to:', destPath);
    return destPath;
  } catch (err: any) {
    console.error('❌ Save failed:', err.message, err);
    return null;
  }
}

  const saveToNestedFolder = async (uri, type , vehicleNumber, uuid) => {
  try {
    const extension = type === "video" ? "mp4" : "jpg";
    const filename = `${type}_${vehicleNumber}_${uuid}.${extension}`;
    const folderPath = `${FileSystem.documentDirectory}surveymaster/${vehicleNumber}/${type}s/`;

    // Ensure folder exists
    const folderInfo = await FileSystem.getInfoAsync(folderPath);
    if (!folderInfo.exists) {
      await FileSystem.makeDirectoryAsync(folderPath, { intermediates: true });
      console.log("📁 Folder created:", folderPath);
    }

    const newPath = folderPath + filename;

    // Copy file
    await FileSystem.copyAsync({ from: uri, to: newPath });
    console.log(`✅ File saved at: ${newPath}`);

    return newPath;
  } catch (error) {
    console.error(`❌ Failed to save ${type}:`, error);
  }
};

const showInGallery = async (fileUri, albumName) => {
  const hasPermission = await ensureMediaPermission();
  if (!hasPermission) return;
  try {
    const asset = await MediaLibrary.createAssetAsync(fileUri);
    const album = await MediaLibrary.getAlbumAsync(albumName);
    if (!album) {
      await MediaLibrary.createAlbumAsync(albumName, asset, true);
      //  await FileSystem.deleteAsync(fileUri);
            await FileSystem.deleteAsync(fileUri, { idempotent: true });
      console.log(`✅ Created album '${albumName}' and added asset`);
    } else {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, true);
     //   await FileSystem.deleteAsync(fileUri);
            await FileSystem.deleteAsync(fileUri, { idempotent: true });

      console.log(`✅ Added asset to existing album '${albumName}'`);
    }
  try {
      await FileSystem.deleteAsync(fileUri, { idempotent: true });
      console.log("🗑️ Deleted original file from app storage");
      //  await MediaLibrary.deleteAssetsAsync([asset.id]);
    
    // 🗑️ 3. Now delete the gallery (DCIM) copy
   // await MediaLibrary.deleteAssetsAsync([asset.id]);
    console.log("✅ Deleted asset from gallery");
    } catch (err) {
      console.warn("⚠️ Could not delete original file:", err);
    }

  //   // ✅ Delete original file to avoid double saving
  //  await MediaLibrary.deleteAssetsAsync([asset.id]);
  //   console.log(`🗑️ Deleted asset from DCIM/Camera`);

    return asset.uri;
  } catch (error) {
    console.error("❌ Failed to save to gallery:", error);
    Alert.alert("Error", "Could not save to gallery.");
  }
  
};
// const showInGallery = async (fileUri, albumName ) => {

//   const { status } = await MediaLibrary.requestPermissionsAsync();
//   if (status !== "granted") {
//     Alert.alert("Permission Denied", "Media access is required.");
//     return;
//   }

//   try {
//     const asset = await MediaLibrary.createAssetAsync(fileUri);
//     let album = await MediaLibrary.getAlbumAsync(albumName);

//     if (!album) {
//       await MediaLibrary.createAlbumAsync(albumName, asset, false);
//       console.log(`✅ Created album '${albumName}' and added file`);
//     } else {
//       await MediaLibrary.addAssetsToAlbumAsync([asset], album.id, false);
//       console.log(`✅ Added file to existing album '${albumName}'`);
//     }

//     return asset.uri;
//   } catch (e) {
//     console.error("❌ Gallery insert failed:", e);
//   }
// };

  const handleSubmit = async () => {
    if (images.length === 0) {
      Alert.alert("No documents to submit");
      return;
    }
        // if ((user?.userType && user.userType !== "guest")  || deepLinkFlag) {
          if(flag!=="guest"){
    const payload = {
      vehicleNumber: vehicleNumber || null,
      companyGenId: companyGenId || null,
      referenceNo: referenceNo || null,
      insurenceGenId: insuranceGenId || null,
       action : "submit",
       //uploadtype : "document"
      documents: images.map((doc) => ({
        docUuid: doc.imgUUID || `doc-${Date.now()}`,
        docName: doc.imgName || "document.pdf",
        docType: doc.imgType || "application/pdf",
        docUploadTime: doc.imgTime || new Date().toISOString(),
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

    console.log("Response Status for document Captured:", response.status);

    if (response.ok) {
      const jsonResponse = await response.json();
      console.log("Captured Document Upload successful:", jsonResponse);
      setAlertType("success");
      setAlertMessage("Upload successful");
    } else {
      const error = await response.json();
      console.error("Server responded with error:", error);
      setAlertType("error");
      setAlertMessage("Upload failed. Server error.");
    }
    const imageNames = images.map((doc) => doc.imgName);
    console.log("imgames : ", imageNames); 
    // Implement your submission logic here (API calls etc.)
    console.log("Submitting Captured Documents:", images);
    Alert.alert("Documents submitted successfully!");
   
  

await AsyncStorage.setItem("documentPayload", JSON.stringify(payload));
await AsyncStorage.setItem("documentType", JSON.stringify(documentType));
router.back();
  }else{ 
          
    await AsyncStorage.setItem("documentType", JSON.stringify(documentType));
    Alert.alert("Saved", "Documents have been saved successfully in the gallery.");
     router.back();
  }
  };

  const handleDeleteDocument = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCropDocument = (doc) => {
    // Implement your cropping logic here
    Alert.alert("Crop functionality not implemented yet.");
  };

  const renderMediaItem = ({ item }: { item: any }) => (
    <View style={styles.mediaItem}>
      <Image source={{ uri: item.uri }} style={styles.mediaThumbnail} />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cameraContainer}>
        <CameraView
          ref={cameraRef}
          style={styles.cameraPreview}
          type={cameraType}
           autoFocus="on"

        />
         <View style={styles.focusDotContainer}>
            <View
              style={[
                styles.focusDot,
                { backgroundColor: focusState === "locked" ? "green" : "red" },
              ]}
            />
          </View>
      </View>

      {/* Control Bar */}
      {/* Submit Button Above Control Bar */}
      <View style={styles.controlBar2}>
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          accessibilityLabel="Submit documents"
        >
          <Text style={styles.submitButtonText}>SAVE</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.previewButton}
          onPress={() => setPreviewVisible(true)}
          accessibilityLabel="Preview"
        >
          <Text style={styles.previewButtonText}>Preview Documents</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.controlBar}>
        <View style={styles.counterContainer}>
          <Text style={styles.counterText}>{images.length}</Text>
        </View>

        <TouchableOpacity
          onPress={handleCapture}
          activeOpacity={0.7}
          style={styles.captureButton}
          accessibilityLabel="Capture photo"
        >
          <View style={styles.outerCircle}>
            <View style={styles.innerCircle} />
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleOpenSettings}
          style={styles.settingsButton}
          accessibilityLabel="Open settings"
        >
          <Ionicons name="settings-sharp" size={32} color="#555555" />
        </TouchableOpacity>
      </View>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Captured Documents</Text>
            {images.length === 0 ? (
              <Text style={styles.noMediaText}>No media to show</Text>
            ) : (
              <FlatList
                data={images}
                renderItem={renderMediaItem}
                keyExtractor={(item) => `img-${item.imgId}`}
                numColumns={2}
                contentContainerStyle={styles.mediaList}
              />
            )}
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close-circle" size={30} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <SettingsModal
        visible={settingModalVisible}
        onCancel={handleCancelSettings}
        onApply={handleApplySettings}
      />

      <CustomAlert
        visible={showAlert}
        onClose={handleAlertClose}
        message={alertMessage}
        type={alertType}
        showCancelButton={false}
      />

      {/* Document Preview Modal */}
      <Modal visible={previewVisible} animationType="slide" transparent={true}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, styles.previewModalContent]}>
            <DocumentPreview
              documents={images}
              onDelete={handleDeleteDocument}
              onCrop={handleCropDocument}
            />
            <TouchableOpacity
              onPress={() => setPreviewVisible(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close-circle" size={30} color="#7b0202" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default DocumentCapture;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderLeftWidth: 3,
    borderRightWidth: 3,
    borderTopWidth: 40,
    borderColor: "#f9f2d8",
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: "#000",
  },
  cameraPreview: {
    flex: 1,
  },
    focusDotContainer: {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: [{ translateX: -6 }, { translateY: -6 }],
  zIndex: 10,
},

focusDot: {
  width: 8,
  height: 8,
  borderRadius: 6,
  backgroundColor: "red", // will be overridden
  //borderWidth: 1,
 // borderColor: "white",
},
  controlBar: {
    height: 100,
    backgroundColor: "#f9f2d8",
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    paddingHorizontal: 30,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  controlBar2: {
    height: 70,
    backgroundColor: "#f9f2d8",
    flexDirection: "row",
    justifyContent: "space-evenly",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  counterContainer: {
    width: 50,
    height: 50,
    backgroundColor: "#F5C45E",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    marginLeft: "-20%",
  },
  counterText: {
    fontSize: 24,
    fontWeight: "700",
    color: "#333333",
  },
  captureButton: {
    justifyContent: "center",
    alignItems: "center",
  },
  outerCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: "#0f2b5b",
    justifyContent: "center",
    alignItems: "center",
  },
  innerCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#0f2b5b",
  },
  settingsButton: {
    width: 50,
    height: 50,
    backgroundColor: "#F5C45E",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    marginRight: "-20%",
  },
  submitButton: {
    backgroundColor: "#7b0202",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 20,
    marginVertical: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#f1f1f1",
  },
  previewButton: {
    backgroundColor: "#0f2b5b",
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 10,
    marginVertical: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  previewButtonText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#f1f1f1",
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    backgroundColor: "#fafafa",
    padding: 20,
    borderRadius: 12,
    width: "90%",
    maxHeight: "80%",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8,
    overflow: "hidden",
  },
  previewModalContent: {
    width: "95%",
    height: "90%",
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 14,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#444",
    marginBottom: 15,
    textAlign: "center",
  },
  mediaList: {
    alignItems: "center",
  },
  mediaItem: {
    margin: 10,
  },
  mediaThumbnail: {
    width: 100,
    height: 140,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#eee",
    resizeMode: "cover",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 10,
  },
  noMediaText: {
    color: "#666",
    fontSize: 18,
    textAlign: "center",
    marginTop: 20,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  permissionText: {
    color: "#333333",
    fontSize: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
});
