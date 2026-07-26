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
  TouchableWithoutFeedback,
  BackHandler,
  Button,
  Dimensions,
} from "react-native";
import {
  CameraView,
  CameraType,
  useCameraPermissions,
  Camera,
} from "expo-camera";
import Ionicons from "react-native-vector-icons/Ionicons";
import HeaderComponent from "./HeaderComponent";
import { Feather } from "@expo/vector-icons";
import { captureRef } from 'react-native-view-shot';
import { Asset } from 'expo-asset';
import { useRouter, useLocalSearchParams } from "expo-router";
import * as ScreenOrientation from "expo-screen-orientation";
import * as Location from "expo-location";
import CustomAlert from "./CustomAlert";
import { api } from "@/constants/api";
import Torch from "react-native-torch";
import SettingsModal from "./SettingsModal";
import { URL } from "@/constants/URL";
import * as MediaLibrary from "expo-media-library";
import * as ImageManipulator from 'expo-image-manipulator';
import { FFmpegKit } from 'ffmpeg-kit-react-native';
import { PermissionsAndroid } from 'react-native';
import * as FileSystem from "expo-file-system";
import { LayoutAnimation, Platform, UIManager } from "react-native";
import { AuthContext } from "../Context/AuthContext";
import AsyncStorage from "@react-native-async-storage/async-storage";
import  TimestampOverlay  from "../components/TimestampOverlay";
import RNFS from 'react-native-fs';



const ImageComponent = () => {
  const router = useRouter();
  const cameraRef = useRef<CameraView>(null);
  const [cameraType, setCameraType] = useState<CameraType>("back");
 // const [modeswitch, setMode] = useState<"photo" | "video">("photo");
  const [isRecording, setIsRecording] = useState(false);
  const [images, setImages] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [latestUri, setLatestUri] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [modalVisible, setModalVisible] = useState(false);
  const [settingModalVisible, setSettingModalVisible] = useState(false);
  const [file, setFile] = useState([]);
  const [videoFile, setVideoFile] = useState([]);
  const [facing, setFacing] = useState<CameraType>("back");
  const [showAlert, setShowAlert] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [recordingInterval, setRecordingInterval] = useState(null);
  const [recordingTime, setRecordingTime] = useState(0);
  const [focusState, setFocusState] = useState("focusing"); // "focusing" | "locked"

    const { usermode} = useLocalSearchParams<{ usermode: "photo" | "video" }>();
const { email, flag } = useLocalSearchParams();
//const deepLinkFlag = isDeepLink === "true";
const [deepLinkFlag, setDeepLinkFlag] = useState(false);
let mediaPermissionsGranted = false;

//  const initMediaPermission = async () => {
//   const stored = await AsyncStorage.getItem("mediaPermissionGranted");
//   if (stored === "true") return true;

//   const { granted, canAskAgain } = await MediaLibrary.requestPermissionsAsync();

//   if (granted) {
//     await AsyncStorage.setItem("mediaPermissionGranted", "true");
//     return true;
//   }

//   if (!canAskAgain) {
//     Alert.alert("Permission Required", "Enable media permission from app settings.");
//     return false;
//   }

//   return false;
// };
// useEffect(() => {
//   initMediaPermission();
// }, []);

useEffect(() => {
  setFocusState("focusing");
  const timer = setTimeout(() => {
    setFocusState("locked");
  }, 1000); // fake 1 second focus

  return () => clearTimeout(timer);
}, []);


useEffect(() => {
  AsyncStorage.getItem("deepLinkFlag").then((value) => {
    setDeepLinkFlag(value === "true");
  });
}, []);
  // Optional: set it to state if needed
  const [modeswitch, setMode] = useState<"photo" | "video">(usermode || "photo");
const [cameraMode, setCameraMode] = useState<"photo" | "video">("photo");
  const canStopRef = useRef(false);
    const { user } = useContext(AuthContext);
      const overlayRef = useRef(null);

  const [overlayUri, setOverlayUri] = useState<string | null>(null);

  const timestamp = new Date().toLocaleString();

  const generateOverlay = async () => {
    if (!overlayRef.current) return;

    try {
      const uri = await captureRef(overlayRef, {
        format: "png",
        quality: 1,
      });

      const finalPath = `${FileSystem.documentDirectory}TimestampOverlay.png`;

      await FileSystem.copyAsync({
        from: uri,
        to: finalPath,
      });

      console.log("✅ Overlay saved to:", finalPath);
      return finalPath;
    } catch (err) {
      console.error("❌ Failed to capture overlay:", err);
    }
  };
  useEffect(() => {
    generateOverlay();
  }, []);
  
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const [hasMicPermission, setMicPermission] = useState<boolean | null>(null);
  const handleGoBack = () => {
    router.back();
  };
  
  const [alertType, setAlertType] = useState<
    "success" | "error" | "confirmation"
  >("confirmation");
  const [alertMessage, setAlertMessage] = useState("");

  const handleAlertClose = () => {
    setShowAlert(false);
  };
  const [isTorchOn, setIsTorchOn] = useState(false);
  useEffect(() => {
  const copyWatermark = async () => {
    try {
      const asset = Asset.fromModule(require('../../../assets/images/Watermark.png'));
      await asset.downloadAsync();
      const watermarkUri = `${FileSystem.documentDirectory}Watermark.png`;
      await FileSystem.copyAsync({
        from: asset.localUri || asset.uri,
        to: watermarkUri,
      });
      console.log("✅ Watermark copied to:", watermarkUri);
    } catch (error) {
      console.error("❌ Failed to copy watermark:", error);
    }
  };
  copyWatermark();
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
  const [currentDateTime, setCurrentDateTime] = useState<string>("");
  const [currentLocation, setCurrentLocation] = useState<{
    latitude: number;
    longitude: number;
  }>({ latitude: 0, longitude: 0 });
 // const timestamp = new Date().toLocaleString();
const latitude = currentLocation?.latitude?.toFixed(7) || "0.00000";
const longitude = currentLocation?.longitude?.toFixed(7) || "0.00000";
const location = ` ${latitude},  ${longitude}`;
  const handleOpenModal = () => {
    setSettingModalVisible(true);
  };
let mediaPermissionGranted = false;

useEffect(() => {
  MediaLibrary.getPermissionsAsync().then(({ status }) => {
    if (status === "granted") {
      mediaPermissionGranted = true;
    }
  });
}, []);
  const handleCancel = () => {
    setSettingModalVisible(false);
  };

  const handleApply = () => {
    // Apply settings logic here
    console.log("Settings applied");
    setSettingModalVisible(false);
  };


  // Function to update date and time every second
  useEffect(() => {
    const intervalId = setInterval(() => {
      const now = new Date();
      const formattedDate = `${String(now.getDate()).padStart(2, "0")}/${String(
        now.getMonth() + 1
      ).padStart(2, "0")}/${now.getFullYear()}`;
      const formattedTime = `${String(now.getHours()).padStart(
        2,
        "0"
      )}:${String(now.getMinutes()).padStart(2, "0")}`;
      setCurrentDateTime(`${formattedDate} ${formattedTime}`);
    }, 1000); // Update every second

    return () => clearInterval(intervalId); // Clear the interval on component unmount
  }, []);

  const photosRemaining = Math.max(0, 5 - images.length);
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
// async function requestStoragePermission() {
//   if (Platform.OS !== 'android') return true;

//   const granted = await PermissionsAndroid.request(
//     PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
//     {
//       title: 'Storage Permission',
//       message: 'App needs access to your storage to save files',
//       buttonPositive: 'OK',
//     }
//   );

//   return granted === PermissionsAndroid.RESULTS.GRANTED;
// }
const handleModeChange = (newMode: "photo" | "video") => {
  LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  setMode(newMode);

  // RESET flags when switching modes
  if (newMode === "photo") {
    setIsRecording(false);
   if (recordingTimerRef.current !== null) {
  clearInterval(recordingTimerRef.current);
  recordingTimerRef.current = null;
}

    setRecordingTime(0);
  }
};
// async function requestStoragePermission(): Promise<boolean> {
//   if (Platform.OS !== 'android') return true;

//   try {
//     const writeGranted = await PermissionsAndroid.request(
//       PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
//       {
//         title: 'Storage Permission',
//         message: 'App needs access to your storage to save files',
//         buttonPositive: 'OK',
//       }
//     );

//     const readGranted = await PermissionsAndroid.request(
//       PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
//       {
//         title: 'Read Storage Permission',
//         message: 'App needs to read storage to access files',
//         buttonPositive: 'OK',
//       }
//     );

//     return (
//       writeGranted === PermissionsAndroid.RESULTS.GRANTED &&
//       readGranted === PermissionsAndroid.RESULTS.GRANTED
//     );
//   } catch (err) {
//     console.warn('Permission error:', err);
//     return false;
//   }
// }
  const { name, vehicleNumber, insuranceGenId, companyGenId, referenceNo } =
    useLocalSearchParams();
    const {guestVehicleNumber} = useLocalSearchParams();
  const requestPermissions = async () => {
    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status !== "granted") {
      alert("Media permissions are required to save photos and videos!");
    } else {
      console.log("✅ Media permission granted");
    }
  };

  useEffect(() => {
    requestPermissions(); // ✅ Call once when screen loads
  }, []);

//  async function saveToExternalFolder(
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
    //  Base directory for the vehicle only
    const baseDir = `${RNFS.ExternalDirectoryPath}/SurveyMaster/${vehicleNumber}`;
    await RNFS.mkdir(baseDir); 

    const fileExtension = uri.split('.').pop() || 'jpg'; 
    const destPath = `${baseDir}/${uuid}.${fileExtension}`; 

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
  
  const fetchLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setAlertType("error");
        setAlertMessage(
          "Location permissions are required. Please enable location services in your device settings."
        );
        setShowAlert(true);
        return null;
      }

      // Use watchPositionAsync to continuously get updates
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
    } catch (error) {
      setAlertType("error");
      setAlertMessage(
        "There was an error fetching your location. Please try again."
      );
      setShowAlert(true);
    }
  };

  useEffect(() => {
    fetchLocation();
  }, []);

  useEffect(() => {
    // Lock to portrait
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);

    return () => {
      // Unlock orientation when leaving this screen (optional)
      ScreenOrientation.unlockAsync();
    };
  }, []);

  useEffect(() => {
    const requestMicPermission = async () => {
      if (!permission) return;

      if (!permission.granted) {
        await requestPermission();
      }

      const mic = await Camera.requestMicrophonePermissionsAsync();
      setMicPermission(mic.status === "granted");
    };

    requestMicPermission();
  }, [permission]);

 

  if (!permission || !permission.granted || !hasMicPermission) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.permissionText}>
          Camera and Mic permission is required to use this feature.
        </Text>
        <TouchableOpacity onPress={requestPermission}>
          <Text style={{ color: "#FFD700", marginTop: 10 }}>
            Grant Permission
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  /**
   * Save media file (image/video) to gallery under a custom album
   * @param {string} uri - Local URI of the media file
   * @param {string} type - 'image' or 'video'
   * @param {string} vehicleNumber - Vehicle number to name the album
   * @param {string} uuid - UUID to use as file identifier
   */
  
  const saveToNestedFolder = async (uri, type , vehicleNumber, uuid) => {
  try {
    const extension = type === "video" ? "mp4" : "jpg";
    const filename = `${type}s_${vehicleNumber}_${uuid}.${extension}`;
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


const showInGallery = async (fileUri, albumName) => {
  const hasPermission = await ensureMediaPermission();
  if (!hasPermission) return;
  try {
    const asset = await MediaLibrary.createAssetAsync(fileUri);
    const album = await MediaLibrary.getAlbumAsync(albumName);
    if (!album) {
      await MediaLibrary.createAlbumAsync(albumName, asset, true);
      //  await FileSystem.deleteAsync(fileUri);
         //  await FileSystem.deleteAsync(fileUri, { idempotent: true });
      console.log(`✅ Created album '${albumName}' and added asset`);
    } else {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, true);
     //   await FileSystem.deleteAsync(fileUri);
          //  await FileSystem.deleteAsync(fileUri, { idempotent: true });

      console.log(`✅ Added asset to existing album '${albumName}'`);
    }
  try {
      //await FileSystem.deleteAsync(fileUri, { idempotent: true });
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
   


const compressVideo = async (inputUri: string) => {
  const outputPath = FileSystem.cacheDirectory + `compressed_${Date.now()}.mp4`;
 //const command = `-y -i "${inputUri}" -an -vf scale=720:480 -c:v mpeg4 -b:v 500k "${outputPath}"`;

const command = `-y -i "${inputUri}" -an -vf scale=1440:1080 -c:v mpeg4 -qscale:v 10 "${outputPath}"`;


  console.log("Running FFmpeg:", command);
  const session = await FFmpegKit.execute(command);

  const returnCode = await session.getReturnCode();

  if (returnCode.isValueSuccess()) {
    console.log("✅ Compression successful");
    return outputPath;
  } else {
    console.error("❌ Compression failed. test again");
    return inputUri; // fallback to original
  }
};
const getFileSize = async (uri) => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (fileInfo.exists) {
      const sizeInBytes = fileInfo.size;
      const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);
      console.log(`File size: ${sizeInMB} MB`);
      return sizeInMB;
    } else {
      console.log("File does not exist.");
      return null;
    }
  } catch (error) {
    console.error("Error getting file size:", error);
  }
};

const overlayWatermark = async (inputUri: string, type: "image" | "video") => {
  if (type === "video") {
    console.log("⚠️ Skipping watermark for video to prevent crash");
    return inputUri;
  }

  try {
    const watermarkPath = `${FileSystem.documentDirectory}Watermark.png`;
    const outputPath = `${FileSystem.cacheDirectory}image_${Date.now()}.jpg`;

    // Check if input and watermark files exist
    const inputInfo = await FileSystem.getInfoAsync(inputUri);
    const watermarkInfo = await FileSystem.getInfoAsync(watermarkPath);
    if (!inputInfo.exists) {
      console.error(`❌ Input file not found at: ${inputUri}`);
      return inputUri;
    }
    if (!watermarkInfo.exists) {
      console.error(`❌ Watermark file not found at: ${watermarkPath}`);
      return inputUri;
    }


const command = `-y -i "${inputUri}" -i "${watermarkPath}" -filter_complex "[1:v]scale='if(gt(a,1),300,-1)':'if(gt(a,1),-1,300)'[wm];[0:v][wm]overlay=10:H-h-10" -c:v mjpeg "${outputPath}"`;

console.log("Running FFmpeg for image:", command);
    const session = await FFmpegKit.execute(command);
    const returnCode = await session.getReturnCode();
    const logs = await session.getAllLogsAsString();

    if (returnCode.isValueSuccess()) {
      const outputInfo = await FileSystem.getInfoAsync(outputPath);
      if (outputInfo.exists) {
        console.log(`✅ Image watermark applied at: ${outputPath}`);
        return outputPath;
      } else {
        console.error(`❌ Output file not found at: ${outputPath}`);
        return inputUri;
      }
    } else {
      console.error(`❌ FFmpeg failed for image. Logs:`, logs);
      return inputUri;
    }
  } catch (error) {
    console.error("❌ Error applying watermark to image:", error);
    return inputUri; // Fallback to original to prevent crash
  }
};

const overlayTimestamp = async (
  inputUri: string,
  overlayUri: string,
  type: "image" | "video"
): Promise<string> => {
  if (type === "video") {
    console.log("⚠️ Skipping watermark for video to prevent crash");
    return inputUri;
  }

  try {
    const outputPath = `${FileSystem.cacheDirectory}image_${Date.now()}.jpg`;

    // Check if input and overlay files exist
    const inputInfo = await FileSystem.getInfoAsync(inputUri);
    const overlayInfo = await FileSystem.getInfoAsync(overlayUri);
    if (!inputInfo.exists) {
      console.error(`❌ Input file not found at: ${inputUri}`);
      return inputUri;
    }
    if (!overlayInfo.exists) {
      console.error(`❌ Overlay file not found at: ${overlayUri}`);
      return inputUri;
    }

   
const command = `-y -i "${inputUri}" -i "${overlayUri}" -filter_complex "[1:v]scale='if(gt(a,1),750,-1)':'if(gt(a,1),-1,750)'[wm];[0:v][wm]overlay=W-w-10:H-h-10" -c:v mjpeg "${outputPath}"`;

    console.log("📸 Running FFmpeg command:", command);
    const session = await FFmpegKit.execute(command);
    const returnCode = await session.getReturnCode();
    const logs = await session.getAllLogsAsString();

    if (returnCode.isValueSuccess()) {
      const outputInfo = await FileSystem.getInfoAsync(outputPath);
      if (outputInfo.exists) {
        console.log(`✅ Watermarked image saved at: ${outputPath}`);
        return outputPath;
      } else {
        console.error(`❌ Output file not found at: ${outputPath}`);
        return inputUri;
      }
    } else {
      console.error(`❌ FFmpeg failed. Logs:\n`, logs);
      return inputUri;
    }
  } catch (error) {
    console.error("❌ Error applying overlay:", error);
    return inputUri;
  }
};


const handleCapture = async () => {
  if (!cameraRef.current) return;

  try {
    if (modeswitch === "photo") {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 1,
        base64: false,
        skipProcessing: true,
        mute: true,
      });

      const { uri, width, height } = photo;
      const fileType = uri.split(".").pop() || "jpg";
      const name = `IMG_${Date.now()}.${fileType}`;

      // Resize the photo
      const resizedPhoto = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1440, height: 1080 } }],
        {
          compress: 0.7,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      // Apply watermark
      const watermarkedUriR = await overlayWatermark(resizedPhoto.uri, "image");
    


      const overlayUri = await captureRef(overlayRef, {
      format: "png",
      quality: 1,
      result: "tmpfile", 
    });
    console.log("✅ Overlay captured at:", overlayUri);

const watermarkedUri = await overlayTimestamp(watermarkedUriR,  overlayUri!, "image");

      await getFileSize(watermarkedUri);
      const fileObject = {
        uri: watermarkedUri,
        name,
        type: `image/${fileType}`,
      };

      setFile(fileObject);

      const response = await api.getUUID(fileObject);
      console.log("Upload Response:", response);

      if (!response || !response.uuid) {
        console.error("❌ Failed to get docUUID");
        return;
      }

      const imgObj = {
        imgId: images.length + 1,
        imgName: name,
        imgType: fileType,
        imgUUID: response.uuid,
        imgTime: new Date().toISOString(),
        uri: watermarkedUri,
        width,
        height,
        location: {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
        },
      };

      const savedFileUri = await saveToNestedFolder(watermarkedUri, "image", vehicleNumber, response.uuid);
      await saveToExternalFolder(watermarkedUri, "image",  Array.isArray(vehicleNumber) ? vehicleNumber[0] : vehicleNumber, response.uuid)
      const albumName = user?.userType !== "guest" ? `smp_${vehicleNumber}` : `smp_${guestVehicleNumber}`;
      await showInGallery(savedFileUri, "Surveymaster");
        //saveToCustomFolder(savedFileUri, vehicleNumber, modeswitch );
      //  await saveFileToCustomFolder(response.uuid, vehicleNumber, modeswitch );
      setImages((prev) => [...prev, imgObj]);
      setLatestUri(watermarkedUri);
      setPreviewVisible(true);
    } else {
      // Video section remains unchanged
      if (isRecording && modeswitch === "video") {
        try {
          if (!canStopRef.current) {
            console.warn("Too early to stop recording");
            return;
          }

          await cameraRef.current?.stopRecording();
          setIsRecording(false);
          if (recordingTimerRef.current !== null) {
            clearInterval(recordingTimerRef.current);
            recordingTimerRef.current = null;
          }
          setRecordingTime(0);
        } catch (err) {
          console.error("Error stopping video recording:", err);
        }
      } else {
        const micPermission = await Camera.requestMicrophonePermissionsAsync();
        if (!micPermission.granted) {
          Alert.alert("Mic permission denied", "Enable mic to record video.");
          return;
        }

        if (!cameraRef.current) {
          console.warn("Camera not ready");
          return;
        }

        setIsRecording(true);
        setRecordingTime(0);
        canStopRef.current = false;
        setTimeout(() => (canStopRef.current = true), 1000);

        recordingTimerRef.current = setInterval(() => {
          setRecordingTime((prev) => {
            if (prev >= 59 && canStopRef.current) {
              if (cameraRef.current) {
                cameraRef.current.stopRecording();
              }
              if (recordingTimerRef.current != null) {
                clearInterval(recordingTimerRef.current);
                recordingTimerRef.current = null;
              }
              return 60;
            }
            return prev + 1;
          });
        }, 1000);

        try {
          if (!cameraRef.current) {
            console.warn("Camera reference is not available.");
            return;
          }

          console.log("Starting video recording...");
          const video = await cameraRef.current.recordAsync({
            maxDuration: 60,
          });

          if (recordingTimerRef.current !== null) {
            clearInterval(recordingTimerRef.current);
            recordingTimerRef.current = null;
          }

          setIsRecording(false);
          setRecordingTime(0);

          if (!video || !video.uri) {
            console.warn("Video recording failed or returned undefined.");
            return;
          }

          const compressedUri = await compressVideo(video.uri);

          const exists = await FileSystem.getInfoAsync(compressedUri);
          if (!exists.exists) {
            console.error("❌ Compressed video file not found!");
            Alert.alert(
              "Compression Failed",
              "The video could not be saved. Please try again or use the original video.",
              [{ text: "OK" }]
            );
            return;
          }

          const fileType = compressedUri.split(".").pop() || "mp4";
          const name = `VID_${Date.now()}.${fileType}`;

          await getFileSize(compressedUri);
          const fileObject2 = {
            uri: compressedUri,
            name,
            type: `video/${fileType}`,
          };

          setFile(fileObject2);

          const response = await api.getUUID(fileObject2);
          console.log(response);

          const vidObj = {
            videoId: videos.length + 1,
            videoName: name,
            videoType: fileType,
            videoUUID: response.uuid,
            videoTime: new Date().toISOString(),
            uri: compressedUri,
            location: {
              latitude: currentLocation.latitude,
              longitude: currentLocation.longitude,
            },
          };

          const savedFileUri = await saveToNestedFolder(compressedUri, "video", vehicleNumber, response.uuid);
                await saveToExternalFolder(savedFileUri!, "image",  Array.isArray(vehicleNumber) ? vehicleNumber[0] : vehicleNumber, response.uuid)

          const albumName = user?.userType !== "guest" ? `smv_${vehicleNumber}` : `smv_${guestVehicleNumber}`;
          await showInGallery(savedFileUri, "Surveymaster");

          setVideos((prev) => [...prev, vidObj]);
          setLatestUri(compressedUri);
          setPreviewVisible(true);

          console.log(vidObj);
          console.log("Video recorded successfully:", compressedUri);
        } catch (err) {
          console.error("Error during video recording:", err);
          if (recordingTimerRef.current !== null) {
            clearInterval(recordingTimerRef.current);
            recordingTimerRef.current = null;
          }
          setIsRecording(false);
          setRecordingTime(0);
        }
      }
    }
  } catch (error) {
    console.error("Error during capture:", error);
  }
};


  const handleDeleteMedia = (id: number, type: "image" | "video") => {
    if (type === "image") {
      setImages((prev) => prev.filter((item) => item.imgId !== id));
    } else {
      setVideos((prev) => prev.filter((item) => item.videoId !== id));
    }
  };
//   const goToGroupedGallery = () => {
//     router.push({
//   pathname: '/grouped-gallery',
//   params: {
//     email: email ? email : "deeplink" ,
//     vehicleNumber: vehicleNumber ? vehicleNumber : guestVehicleNumber ? guestVehicleNumber :"000" ,
//   },
// });
// // router.push(`/grouped-gallery?email=${email}&vehicleNumber=${vehicleNumber}`);

//   };
const handleNext = async () => {
  console.log("User Type:", user?.userType);
  console.log("Deep Link Flag:", deepLinkFlag);

  // Check if we should make the API call
  const shouldMakeApiCall = 
    (user?.userType && user.userType !== "guest") || // Non-guest user
    deepLinkFlag ||                                  // Came via deep link
    (user?.userType === "guest" && deepLinkFlag);    // Guest via deep link

  // Handle no media case
  if (images.length === 0 && videos.length === 0) {
    Alert.alert(`Capture at least 1 ${modeswitch} to submit`);
    return;
  }

  // if (shouldMakeApiCall) {
  if(flag!=="guest"){
    try {
      const payload = {
        vehicleNumber: vehicleNumber,
        companyGenId: companyGenId,
        referenceNo: referenceNo,
        insurenceGenId: insuranceGenId,
        action: "save",
    //uploadtype: modeswitch,
        images: images.map((img) => ({
          imgUuid: img.imgUUID,
          imgName: img.imgName || "default_image.jpg",
          imgType: img.imgType || "image/jpeg",
          imgTime: img.imgTime || new Date().toISOString(),
          imgUploadTime: img.imgUploadTime || new Date().toISOString(),
        })),
        video: videos.map((vid) => ({
          videoUUID: vid.videoUUID || `video-${Date.now()}`,
          videoName: vid.videoName || "default_video.mp4",
          videoType: vid.videoType || "video/mp4",
          videoUploadTime: vid.videoUploadTime || new Date().toISOString(),
        })),
      };

      console.log("API Payload:", payload);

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

      if (response.ok) {
        const jsonResponse = await response.json();
        console.log("API Success:", jsonResponse);
        Alert.alert("Photo or Video Saved Successfully");
        router.back();
      } else {
        throw new Error(`API Error: ${response.status}`);
      }
    } catch (error) {
      console.error("Submission Error:", error);
      Alert.alert("Upload failed. Please try again.");
    }
  } else {
    // Guest user (not from deep link) - local storage only
    console.log(`Saved Successfully in Gallery in folder Surveymaster and ${vehicleNumber}`);
    Alert.alert(
      `Saved Successfully in your Gallery in the folder surveymaster and ${vehicleNumber}`
    );
    router.back();
  }
};

  const renderMediaItem = ({ item }: { item: any }) => (
    <View style={styles.mediaItem}>
      <Image source={{ uri: item.uri }} style={styles.mediaThumbnail} />
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() =>
          handleDeleteMedia(
            item.imgId || item.videoId,
            item.imgId ? "image" : "video"
          )
        }
      >
        <Ionicons name="trash" size={20} color="#FF3B30" />
      </TouchableOpacity>
    </View>
  );

  const closeModal = () => {
    setModalVisible(false);
  };
  const toggleTorch = () => {
    Torch.switchState(!isTorchOn);
    setIsTorchOn(!isTorchOn);
  };
  return (
    <SafeAreaView style={styles.container}>
 
<View style={styles.torchcontainer}>
  <TouchableOpacity onPress={toggleTorch} style={styles.torchButton}>
    <Ionicons
      name={isTorchOn ? "flash" : "flash-off"}
      size={25}
      color="#0f2b5b"
    />
  </TouchableOpacity>
  <TouchableOpacity
    onPress={() => {
      setFacing((prev) => (prev === "back" ? "front" : "back"));
    }}
    style={styles.torchButton}
  >
    <Ionicons
      name="camera-reverse"
      size={25}
      color="#0f2b5b"
    />
  </TouchableOpacity>
</View>

      <HeaderComponent title="" />

      <View style={styles.body}>
        <CameraView
          ref={cameraRef}
          style={[styles.cameraPreview, { position: "relative" }]} // Add position relative
          type={cameraType}
          facing={facing}
          mode={modeswitch}
           autoFocus="on"
         
        >
            <Image
        source={require('../../../assets/images/Watermark.png')}
        style={styles.watermark}
        resizeMode="contain"
      />
         {/* <TouchableOpacity style={styles.nextButton} onPress={goToGroupedGallery}>
        <Text style={styles.buttonText}>📂 View Grouped Gallery</Text>
    
    >
      <Text style={{ color: '#fff', fontWeight: 'bold' }}>📂 View Saved Images</Text>
    </TouchableOpacity> */}
        
          <View style={styles.timestampOverlay}>
            <Text style={styles.timestampText}>{currentDateTime}</Text>
            <View style={styles.latlongOverlay}>
              <Text style={styles.locationText}>
                {currentLocation.latitude.toFixed(5)}
              </Text>
              <Text style={styles.locationText}>
                {currentLocation.longitude.toFixed(5)}
              </Text>
            </View>
        
      <View style={{ position: "absolute", top: -9999, left: -9999 }}>
  <TimestampOverlay
    ref={overlayRef}
    timestamp={currentDateTime}
    location={location}
  /></View>
          </View>
            {/* ✅ Center Focus Box */}
  {/* <View style={styles.focusBox} /> */}
   <View style={styles.focusDotContainer}>
    <View
      style={[
        styles.focusDot,
        { backgroundColor: focusState === "locked" ? "green" : "red" },
      ]}
    />
  </View>
        </CameraView>
        <View style={styles.controls}>
       
        <View style={styles.logocontainer}>
      {/* Your main content goes here */}

      <Image
        source={require('../../../assets/images/SurveymasterOne.png')} // replace with your logo path
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
 
        <View style={styles.container2}>
  <Text style={styles.counter}>
    {modeswitch === "photo" ? images.length : videos.length}
  </Text>
</View>


          <View style={styles.actionRow}>
            {isRecording && (
              <Text
                style={{
                  position: "absolute",
                  top: "110%", // 80% down from the top
                  left: "40%", // Center horizontally
                  transform: [
                    { translateX: -50 }, // Adjust for centering
                    { rotate: "180deg" }, // Rotate the text
                  ],
                  color: "red",
                  fontSize: 18,
                  textAlign: "center", // Center text alignment
                }}
              >
                Recording: {recordingTime}s
              </Text>
            )}

            <TouchableOpacity
              onPress={() => setModalVisible(true)}
              style={styles.thumbnailPlaceholder}
            >
              {latestUri ? (
                <Image
                  source={{ uri: latestUri }}
                  style={styles.thumbnailImage} // Add a style for the image
                />
              ) : (
                <Feather name="image" size={40} color="white" />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCapture}
              style={styles.glassButton}
            >
              <View
                style={[
                  styles.innerShutter,
                  isRecording && { backgroundColor: "#FF3B30" },
                ]}
              />
            </TouchableOpacity>
          </View>
        </View>  

        <TouchableOpacity style={[styles.nextButton]} onPress={handleNext}>
          <Text style={styles.buttonText}> SAVE </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.settingsIcon} onPress={handleOpenModal}>
        <Ionicons
          name="settings"
          size={38}
          color="#0f2b5b"
          style={{
          //  borderWidth: 2,
        //    borderColor: "#093a7d", // Blue border
         //   borderRadius: 9,
            padding: 2, // creates space inside the border
        //    backgroundColor: "#0f2b5b", // Optional: tech-blue background
          }}
        />
      </TouchableOpacity>
      <SettingsModal
        visible={settingModalVisible}
        onCancel={handleCancel}
        onApply={handleApply}
      />

      {/* Modal for displaying media */}
      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Photos</Text>

            {images.length === 0 && videos.length === 0 ? (
              <Text style={styles.noMediaText}>No media to show</Text>
            ) : (
              <FlatList
                data={[...images, ...videos]}
                renderItem={renderMediaItem}
                keyExtractor={(item) =>
                  item.imgId ? `img-${item.imgId}` : `vid-${item.videoId}`
                }
                numColumns={2}
                contentContainerStyle={styles.mediaList}
              />
            )}

            <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
              <Ionicons name="close-circle" size={30} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <CustomAlert
        visible={showAlert}
        onClose={handleAlertClose}
        message={alertMessage}
        type={alertType}
        showCancelButton={false}
      />
    </SafeAreaView>
  );
};

export default ImageComponent;
const { width, height } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9f2d8",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  permissionText: {
    color: "#FFFFFF",
    fontSize: 16,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  body: {
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: 20,
  },
  cameraPreview: {
    width: "100%",
    height: "75%",
    overflow: "hidden",
    marginTop: -30,
  },
    watermark: {
    position: 'absolute',
    top: 20,      // distance from top
    left: -25,     // distance from left
    width: 100,
    height: 100,
    opacity: 0.5, // faded look for watermark
    transform: [{ rotate: '90deg' }], // optional: rotate if needed
  },
  
  timestampOverlay: {
    position: "absolute",
    bottom: 55,
    left: -13,
    paddingHorizontal: 10,
    paddingVertical: 2,

    borderRadius: 5,
    transform: [{ rotate: "90deg" }],
    marginLeft: -40,
  },
  timestampText: {
    color: "#f1f1f1",
    fontSize: 16,
    fontWeight: "bold",
  },
  locationText: {
    color: "#f1f1f1",
    fontSize: 14,
    
  },
  latlongOverlay: {
    flex: 1,
    flexDirection: "row",
    gap: 15,
  },
  controls: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    transform: [{ rotate: "90deg" }],
    flexDirection: "column",
    marginLeft: "15%",
    marginTop: "5%",
    marginHorizontal: -90,
  },
  modeSwitcher: {
    flexDirection: "row",
    marginHorizontal: -10,
  },

  modeButton: {
    backgroundColor: "#0f2b5b", // deep tech blue
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#093a7d", // accent border
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 4, // Android shadow
    alignItems: "center",
  },

  modeButtonActive: {
    backgroundColor: "#093a7d", // darker variant for active state
    borderColor: "#1c4a95", // slightly lighter border to give depth
    shadowOpacity: 0.4,
    elevation: 6,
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

  // focusBox: {
  //   position: "absolute",
  //   top: height / 2 - 100, // vertically center
  //   left: width / 2 - 100, // horizontally center
  //   width: 200,
  //   height: 200,
  //   borderWidth: 2,
  //   borderColor: "red", // or white, green, etc.
  //   borderRadius: 10,
  //   backgroundColor: "rgba(255, 255, 255, 0.1)", // optional transparent fill
  //   zIndex: 10,
  // },
  modeText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 1,
  },

  modeTextActive: {
    color: "#ffd700", // tech-highlight gold
  },

  actionRow: {
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
    marginTop: 70,
    transform: [{ rotate: "90deg" }],
    gap: "15%",
    marginLeft: "-30%",
  },
  glassButton: {
    padding: 8,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 50,
    marginLeft: "20%",
    borderWidth: 2,
    borderColor: "#093a7d",
  },
  innerShutter: {
    width: 50,
    height: 50,
    backgroundColor: "rgba(15, 43, 91, 0.9)", // 0.8 = 80% opaque, 20% transparent,
    borderWidth: 2,
    borderColor: "#093a7d",
    borderRadius: 50,
    transform: [{ rotate: "90deg" }],
  },
  thumbnailPlaceholder: {
    width: 60,
    height: 60,
    backgroundColor: "#093a7d",
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
    transform: [{ rotate: "-90deg" }],
   // marginLeft: "20%",
  },
  thumbnailImage: {
    width: 100,
    height: 80,
    borderRadius: 5,
    marginLeft: 30,
    borderWidth: 2,
    borderColor: "#7b0202",
    // borderColor: '#FFD700', // gold color border
  },
  nextButton: {
    backgroundColor: "#7b0202", // Deep red tone
    paddingVertical: 5,
    paddingHorizontal: 8,
    marginLeft: "67%",
    borderRadius: 8,
    position: "absolute",
    bottom: "7%",
    transform: [{ rotate: "90deg" }],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.13,
    shadowRadius: 4,
    elevation: 5, // for Android shadow
    borderWidth: 1,
    borderColor: "#5a0000", // darker red border
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 23,
    fontWeight: "600",
    letterSpacing: 1,
    textAlign: "center",
    textTransform: "uppercase",
  },

  mediaItem: {
    margin: 10,
    position: "relative",
  },
  mediaThumbnail: {
    width: 100,
    height: 100,
    borderRadius: 5,
  },
  deleteButton: {
    position: "absolute",
    top: 5,
    right: 5,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 5,
    borderRadius: 15,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#999",
    marginBottom: 15,
  },
  modalContent: {
    backgroundColor: "#222",
    padding: 20,
    borderRadius: 10,
    width: "90%",
    maxHeight: "80%",
    position: "relative",
  },
  mediaList: {
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 10,
  },
  noMediaText: {
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
    marginTop: 20,
  },
  // torchcontainer: {
  //   position: "absolute",
  //   top: 35, // space from top of SafeAreaView (or device notch)
  //   left: 10, // align to right edge
  //   zIndex: 1000,
  //   flex: 1,
  //   borderRadius: 20,
  //   padding: 6,
  //   flexDirection: "row",
  //   gap: "82%",
  // },
  torchcontainer: {
 position: 'absolute',
  top: 40, // Adjusted from 35
  left: 20,
  right: 20,
  zIndex: 1000,
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
},

torchButton: {
//backgroundColor: '#0f2b5b',
  //borderWidth: 2,
 // borderColor: '#093a7d',
  //borderRadius: 9,
  padding: 0, // Reduced padding for smaller buttons
  width: 35, // Adjusted width for smaller size
  height: 35, // Adjusted height for smaller size
  justifyContent: 'center',
  alignItems: 'center',
      transform: [{ rotate: "90deg" }],
    marginTop: -7,
},

  container2: {
    marginTop: 30,
    marginRight: 120,
  },

  counter: {
    width: 45, // make it square
    height: 45, // make it square
    // backgroundColor: '#102E50', // cool teal-blue color
    backgroundColor: "#F5C45E",
    padding: 7,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#7b0202", // white border
    color: "#102E50",
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",

    // vertically center on Android
  },
  settingsIcon: {
    position: "absolute",
    bottom: 15,
    left: 15,
    marginLeft: 5,
  },
logocontainer: {
  position: 'absolute',
  bottom: 110, // Adjusted to give more space from the bottom
  right: 110, // Adjusted to give more space from the right
  zIndex: 100, // Ensure it's on top of other components
},

logo: {
  width: 180, // Increased size for better visibility
  height: 120, // Increased size for better visibility
  opacity: 1, // Set to fully opaque
// Keep the rotation if needed
},

});
