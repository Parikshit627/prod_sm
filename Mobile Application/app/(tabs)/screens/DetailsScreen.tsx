
import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  BackHandler,
  Image,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import CustomAlert from "../components/CustomAlert";
import * as ScreenOrientation from "expo-screen-orientation";
import { Dimensions } from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../Context/AuthContext";
import { URL } from "@/constants/URL";
import ModeSelectionModal from "../components/ModeSelectionModel";

import { Picker } from '@react-native-picker/picker';

const DetailsScreen = () => {
  const [name, setName] = useState("");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [contactInfo, setContactInfo] = useState(""); // New state for WhatsApp number or email
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertTitle, setAlertTitle] = useState("");
    const [selectedCompany, setSelectedCompany] = useState('');
  const [alertType, setAlertType] = useState<
    "success" | "error" | "confirmation" | "waiting"
  >("error");
 
  const [isFrozen, setIsFrozen] = useState(false); // New state to manage freezing of fields
const [documentActionsEnabled, setDocumentActionsEnabled] = useState(false);
const [modeModalVisible, setModeModalVisible] = useState(false);
const companyOptions = [
    'Others',
    'Agriculture Ins. Co. of India Ltd.',
    'NIC-National Ins. Co. Ltd.',
    'NIA-New India Assurance Co. Ltd.',
    'OIC-Oriental Ins. Co. Ltd.',
    'UII-United India Ins. Co. Ltd.',
    'Acko Gen. Ins. Co. Ltd.',
    'Bajaj Allianz Gen. Ins. Co. Ltd.',
    'Cholamandalam MS Gen. Ins. Co. Ltd.',
    'Navi Gen. Ins. Co. Ltd.',
    'Go Digit Gen. Ins. Co. Ltd.',
    'Zuno Gen. Ins. Co. Ltd.',
    'ECGC Ltd.',
    'Future Generali Gen. Ins. Co. Ltd.',
    'HDFC ERGO Gen. Ins. Co. Ltd.',
    'ICICI Lombard Gen. Ins. Co. Ltd.',
    'IFFCO TOKIO Gen. Ins. Co. Ltd.',
    'Zurich Kotak Gen. Ins. Co. Ltd.',
    'Liberty Gen. Ins. Co. Ltd.',
    'Magma Gen. Ins. Co. Ltd.',
    'Raheja QBE Gen. Ins. Co. Ltd.',
    'Reliance Gen. Ins. Co. Ltd.',
    'Royal Sundaram Gen. Ins. Co. Ltd.',
    'SBI Gen. Ins. Co. Ltd.',
    'Shriram Gen. Ins. Co. Ltd.',
    'Tata AIG Gen. Ins. Co. Ltd.',
    'Universal Sompo Gen. Ins. Co. Ltd.',
    'Kshema Gen. Ins. Co. Ltd.'
  ];

const handleSelectMode = () => {
  setModeModalVisible(true);
};

const handleModeSelect = (mode: "photo" | "video") => {
  setModeModalVisible(false);
  handleCapturePhoto(mode);
};
  const router = useRouter();
    const { user } = useContext(AuthContext);
 const { email,  userType } = useLocalSearchParams();
  const isGuest = user?.userType === "guest"; 
 
const { mobile: paramMobile } = useLocalSearchParams();
const [mobile, setMobile] = useState('');
useEffect(() => {
  if (paramMobile && typeof paramMobile === 'string') {
    setMobile(paramMobile);
  } else {
    setMobile(''); // default blank
  }
}, []);

useEffect(() => {
  if (isGuest) {
    setContactInfo(user?.mobile || user?.email || "");
  }
}, [user]);

  useEffect(() => {
    // Lock to portrait
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);

    return () => {
      // Unlock orientation when leaving this screen (optional)
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const validateFields = () => {
    if (  !vehicleNumber || !companyName ) {
      setAlertTitle("Missing Information");
      setAlertMessage("Please fill in all fields.");
      setAlertType("error");
      setAlertVisible(true);
      return false;
    }
    return true;
  };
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
  const handleGoBack = () => {
    router.back();
  };

const handleSend = async () => {
  if (validateFields()) {
    setIsFrozen(true);
const guestEmail = user?.email || email || "";
const guestMobile = user?.mobile || paramMobile || "";

    try {
      const response = await fetch(`${URL.BASE_URL}/registration/saveGuestUser`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email : guestEmail,
          mobile : guestMobile,
          vehicleNo: vehicleNumber,
          companyName: companyName,
        }),
      });

      const result = await response.json();
      
      if (response.ok && result.httpStatus === 200) {
        setAlertTitle("Success");
        setAlertMessage(result.message || "User saved successfully");
        setAlertType("success");
        setAlertVisible(true);
        setIsFrozen(true);
        setDocumentActionsEnabled(true);
      } else {
        setAlertTitle("Error");
        setAlertMessage(result.message || "Something went wrong.");
        setAlertType("error");
        setAlertVisible(true);
      }
    } catch (error) {
      console.error("API Error:", error);
      setAlertTitle("Network Error");
      setAlertMessage("Unable to save data. Please try again.");
      setAlertType("error");
      setAlertVisible(true);
    }
  }
};


  const handleCapturePhoto = (usermode: "photo" | "video") => {
    router.push({
      pathname: "/(tabs)/components/ImageComponent",
      params: {
         vehicleNumber : vehicleNumber,
       guestCompanyName : companyName,
        userType: "guest",
      //  guestEmail:   email,
     //  guestmobile:  user.mobile,
         usermode, 
         flag: "guest"
        
      },
    });
  };
  const handleUploadDocument = () => {
    router.push({
      pathname: "/(tabs)/components/DocumentComponent",
      params: {
           vehicleNumber : vehicleNumber,
       guestCompanyName : companyName,
        userType: "guest",
        flag: "guest"
      //  guestEmail:   user.email,
      //  guestmobile: user.mobile
      },
    });
  };

  const handleOnlineDocument = () => {
    Alert.alert("Coming Soon...");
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
          resizeMode="cover"
          accessibilityLabel="App Logo"
        />

        <View style={styles.inputContainer}>
          <Text style={styles.title}>Vehicle Details</Text>
              <TextInput
            style={[styles.input, isFrozen && styles.frozenInput]} // Change style if frozen
            placeholder="Vehicle Number"
            placeholderTextColor="#093a7d"
            value={vehicleNumber}
            onChangeText={setVehicleNumber}
            editable={!isFrozen} // Make input editable based on isFrozen state
          />
          {/* <TextInput
            style={[styles.input, isFrozen && styles.frozenInput]} // Change style if frozen
            placeholder="Owner Name"
            placeholderTextColor="#093a7d"
            value={name}
            onChangeText={setName}
            editable={!isFrozen} // Make input editable based on isFrozen state
          /> */}
          {mobile ? (
  <TextInput
    style={[styles.input, isFrozen && styles.frozenInput]}
    placeholder="Owner Name"
    placeholderTextColor="#093a7d"
    value={name}
    onChangeText={setName}
    editable={!isFrozen}
  />
) : null}

          {/* <TextInput
            style={[styles.input, isFrozen && styles.frozenInput]} // Change style if frozen
            placeholder="Company Name"
            placeholderTextColor="#093a7d"
            value={companyName}
            onChangeText={setCompanyName}
            editable={!isFrozen} // Make input editable based on isFrozen state
          /> */}
      
       <View style={styles.pickerContainer}>
        <Picker
          selectedValue={selectedCompany}
          onValueChange={(itemValue) => {
            setSelectedCompany(itemValue);
            if (itemValue === 'Others') {
              setCompanyName(companyName);
            } else {
              setCompanyName(itemValue);
            }
          }}
          enabled={!isFrozen}
            style={styles.picker}
    dropdownIconColor="#800000"
        >
          <Picker.Item label="-- Select Company --" value="" />
          {companyOptions.map((company, index) => (
            <Picker.Item key={index} label={company} value={company} />
          ))}
        </Picker>
      </View>

      {selectedCompany === 'Others' && (
        <TextInput
          style={[styles.input, isFrozen && styles.frozenInput]}
          placeholder="Enter Company Name"
          placeholderTextColor="#093a7d"
          value={companyName}
          onChangeText={setCompanyName}
          editable={!isFrozen}
        />)}

{/* {isGuest ? (
  // <TextInput
  //   style={[styles.input, styles.frozenInput]}
  //   value={`Email: ${user?.email || ""}\nMobile: ${user?.mobile || ""}`}
  //   editable={false}
  //   multiline
  // />
  <View></View>
) : (
  <TextInput
    style={styles.input}
    placeholder="Enter WhatsApp Number or Email"
    value={contactInfo}
    onChangeText={setContactInfo}
    editable
  />
)} */}
{!mobile ? (
  <TextInput
    style={[styles.input, isFrozen && styles.frozenInput]}
    placeholder="Owner Name"
    placeholderTextColor="#093a7d"
    value={name}
    onChangeText={setName}
    editable={!isFrozen}
  />
) : null}




          <View style={styles.buttonContainer}>
           <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
          <Text style={styles.sendText}>SAVE</Text>
        </TouchableOpacity>
        </View>
        </View>
      
<TouchableOpacity
  style={[
    styles.captureButton,
  
  ]}
  onPress={handleSelectMode}
   // ✅ Disable initially
>
  <Feather name="camera" size={22} color="#fff" />
  <Text style={styles.captureButtonText}>Capture Photo/Video</Text>
</TouchableOpacity>

<TouchableOpacity
  style={[
    styles.uploadButton,
  
  ]}
  onPress={handleUploadDocument}
 // disabled={!documentActionsEnabled}
>
  <Feather name="upload-cloud" size={22} color="#fff" />
  <Text style={styles.uploadButtonText}>Upload Document</Text>
</TouchableOpacity>

<TouchableOpacity
  style={[
    styles.onlineDocButton,

  ]}
  onPress={handleOnlineDocument}
  disabled={!documentActionsEnabled}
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
    justifyContent: "center",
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
    fontSize: 14,
    fontWeight: "500",
    marginLeft: 3,
  },    
  logo: {
    width: width * 0.9,
    height: 40,
    marginBottom: 20,
    marginLeft: 20,
    marginRight: 20,
    marginTop: 0,
    padding: 20,
    backgroundColor: "#f9f2d8",
    borderWidth: 2,
    borderColor: "#7b0202",
    borderRadius: 10,
  },
  title: {
    color: "#093a7d",
    fontSize: 20,
    fontWeight: "600",
    marginTop: 5,
    marginBottom: 20,
    backgroundColor: "#f9f2d8",
    borderWidth: 2,
    borderColor: "#7b0202",
    alignItems: "center",
    paddingVertical: 3,
    textAlign: "center",
    borderRadius: 30,
  },
  inputContainer: {
    backgroundColor: "#0f2b5b",
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: "#7b0202",
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 5,
    marginBottom : 15,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 16,
    color: "#0f2b5b",
    fontSize: 16,
    borderWidth: 1.5,
    borderColor: "#7b0202",
  },
    pickerContainer: {
    borderWidth: 1,
 borderColor: "#7b0202",
    borderRadius: 5,
    marginBottom: 10,
    overflow: 'hidden',
     backgroundColor: "#FFFFFF",
     color: "#0f2b5b",
     
  },
   picker: {
    color: '#093a7d', // Text color: Blue
    backgroundColor: '#FFFFFF', // Light maroon/pinkish background
    height: 50,
    width: '100%',
  },
  frozenInput: {
    backgroundColor: "#d3d3d3", 
      opacity: 0.8,  
  },
  
  buttonContainer: {
    alignItems: 'flex-end', // This will align children to the right
    marginTop: 5,
    marginHorizontal: 10,
  },
  sendButton: {
    backgroundColor: "#7b0202",
    paddingVertical: 5,
    paddingHorizontal: 5, // Added horizontal padding for better appearance
    borderRadius: 10,
    alignItems: "center",
  },
  sendText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "600",
  },
  //   captureButton: {
  //   backgroundColor: "#093a7d",
  //   paddingVertical: 20,
  //   borderRadius: 10,
  //   flexDirection: "row",
  //   justifyContent: "center",
  //   alignItems: "center",
  //   marginBottom: 16,
  //   marginHorizontal: 10,
  // },
  captureButton: {
  backgroundColor: "#093a7d",
  paddingVertical: 20,
  borderRadius: 10,
  flexDirection: "row",
  justifyContent: "center",
  alignItems: "center",
  marginBottom: 18,
  marginHorizontal: 10,

  // Visible red border
  borderWidth: 3,
  borderColor: "#7b0202",
},

  captureButtonText: {
    color: "#FFFFFF",
    fontSize: 20,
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
      borderWidth: 3,
  borderColor: "#7b0202",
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
    marginVertical: 18,
      borderWidth: 3,
  borderColor: "#7b0202",
  },
  onlineDocText: {
    color: "#FFFFFF",
    fontSize: 16,
    marginLeft: 10,
    fontWeight: "500",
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
    fontSize: 17,
    textAlign: "center",
  },
});

export default DetailsScreen;

export const options = {
  headerShown: false,
};
