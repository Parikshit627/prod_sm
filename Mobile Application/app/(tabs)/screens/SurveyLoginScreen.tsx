import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  Modal,
  Button,
} from "react-native";
import { useRouter } from "expo-router";
import CustomAlert from "../components/CustomAlert";
import * as ScreenOrientation from "expo-screen-orientation";
import axios from "axios"; // Import Axios
import AsyncStorage from "@react-native-async-storage/async-storage"; // Import AsyncStorage
import { URL } from "@/constants/URL";
import { Dimensions } from "react-native";
import { AuthContext } from "../Context/AuthContext";
import { api } from "@/constants/api";
import { Ionicons } from '@expo/vector-icons'; // Expo ke liye
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { ScrollView } from "react-native";
import ResetPasswordScreen from "../components/resetPassword";

import {
  GoogleSignin,
  GoogleSigninButton,
  isErrorWithCode,
  isNoSavedCredentialFoundResponse,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { Picker } from "@react-native-picker/picker";

GoogleSignin.configure(
{  webClientId: '206323673600-l373jrarhf7qf5sl5odfaif13fhuoqut.apps.googleusercontent.com',}
);
const SurveyLoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertType, setAlertType] = useState<
    "success" | "error" | "confirmation" | "waiting"
  >("error");
  const [isGuestMode, setIsGuestMode] = useState(false); // State to track mode
  const router = useRouter();
  const [showForgotModal, setShowForgotModal] = useState(false);
const [resetInput, setResetInput] = useState('');
console.log("email email",email);
  const { login } = useContext(AuthContext);
  const [showPassword, setShowPassword] = useState(false); // eye toggle ke liye
const [userInfo, setUserInfo] = useState<any>(null);
const [rememberMe, setRememberMe] = useState(false);
const [selectedRole, setSelectedRole] = useState('');
//const [email, setEmail] = useState('');
const [phoneNumber, setPhoneNumber] = useState('');
const [panCard, setPanCard] = useState('');
useEffect(() => {
  const loadCredentials = async () => {
    try {
      const emailKey = isGuestMode ? 'rememberedEmail_guest' : 'rememberedEmail_surveyor';
      const passwordKey = isGuestMode ? 'rememberedPassword_guest' : 'rememberedPassword_surveyor';

      const savedEmail = await SecureStore.getItemAsync(emailKey);
      const savedPassword = await SecureStore.getItemAsync(passwordKey);

      if (savedEmail && savedPassword) {
        setEmail(savedEmail);
        setPassword(savedPassword);
        setRememberMe(true);
      } else {
        setEmail("");
        setPassword("");
        setRememberMe(false);
      }
    } catch (error) {
      console.log("Error loading credentials:", error);
    }
  };

  loadCredentials();
}, [isGuestMode]); // Re-run when mode switches

// useEffect(() => {
//   const loadCredentials = async () => {
//     try {
//       const savedEmail = await SecureStore.getItemAsync('rememberedEmail');
//       const savedPassword = await SecureStore.getItemAsync('rememberedPassword');
//       if (savedEmail && savedPassword) {
//         setEmail(savedEmail);
//         setPassword(savedPassword);
//         setRememberMe(true); // Toggle checked if data exists
//       }
//     } catch (error) {
//       console.log('Error loading remembered credentials:', error);
//     }
//   };

//   loadCredentials();
// }, []);

  useEffect(() => {
    // Lock to portrait
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);

    return () => {
      // Unlock orientation when leaving this screen (optional)
      ScreenOrientation.unlockAsync();
    };
  }, []);

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };
// const handlePasswordReset = async () => {
//   if (!resetInput) {
//     Alert.alert('Please enter your registered email or phone');
//     return;
//   }

//   try {
//     const response = await fetch(`https://your-api.com/reset-password`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         userType: isGuestMode ? 'guest' : 'surveyor',
//         registerEmail: resetInput,
//       }),
//     });

//     const result = await response.json();

//     if (result.success) {
//       Alert.alert('Password reset link sent!', result.message);
//       setShowForgotModal(false);
//     } else {
//       Alert.alert('Error', result.message || 'Something went wrong');
//     }
//       router.replace('/(tabs)/components/resetPassword');
//   } catch (error) {
//    // Alert.alert('Error', 'Failed to reset password. Try again later.');
//     router.replace('/(tabs)/components/resetPassword');
//   }
// };
// const handlePasswordReset = async () => {
//   if (!email || !phoneNumber || !selectedRole) {
//     Alert.alert('Please fill all required fields');
//     return;
//   }

//   try {
//     const response = await fetch(`${URL.BASE_URL}/resetPassword/forgotPass`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         userName: email,
//         phoneNo: phoneNumber,
//         userType: selectedRole === 'guest' ? 'Guest' : 'Surveyor',
//       }),
//     });

//     const result = await response.json();

//     if (result.httpStatus === 200) {
//     //  Alert.alert('Password reset link sent!', result.message);
//       Alert.alert('Verification Successful', result.message);
//     router.push({
//   pathname: '../components/resetPassword',
//   params: {
//     userName: email,
//     phoneNo: phoneNumber,
//     userType: selectedRole === 'guest' ? 'Guest' : 'Surveyor',
//     panNumber : panCard,
//   },
// });


//       setShowForgotModal(false);

//     } else {
//       Alert.alert('Error', result.message || 'Something went wrong');
//     }

//   } catch (error) {
//    // router.replace('/(tabs)/components/resetPassword');
//   }
// };
// const handlePasswordReset = async () => {
//   if (!email || !phoneNumber || !selectedRole) {
//     Alert.alert('Please fill all required fields');
//     return;
//   }

//   try {
//     // Construct payload conditionally
//     const payload = {
//       userName: email,
//       phoneNo: phoneNumber,
//       userType: selectedRole === 'guest' ? 'Guest' : 'Surveyor',
//     };

//     if (selectedRole === 'Surveyor') {
//       if (!panCard) {
//         Alert.alert('Missing PAN', 'Please enter your PAN number');
//         return;
//       }
//       payload.panNumber = panCard.trim().toUpperCase();
//     }

//     const response = await fetch(`${URL.BASE_URL}/resetPassword/forgotPass`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(payload),
//     });

//     const result = await response.json();

//     if (result.httpStatus === 200) {
//       Alert.alert('Verification Successful', result.message);

//       router.push({
//         pathname: '../components/resetPassword',
//         params: {
//           userName: email,
//           phoneNo: phoneNumber,
//           userType: payload.userType,
//           panNumber: payload.panNumber || '',
//         },
//       });

//       setShowForgotModal(false);
//     } else {
//       Alert.alert('Error', result.message || 'Something went wrong');
//     }

//   } catch (error) {
//     console.error('❌ Password reset failed:', error);
//     Alert.alert('Network Error', 'Please try again later');
//   }
// };
const handlePasswordReset = async () => {
  if (!email || !phoneNumber || !selectedRole) {
    Alert.alert('Please fill all required fields');
    return;
  }

  const userType = selectedRole === 'guest' ? 'Guest' : 'Surveyor';

  const payload = {
    userName: email,
    phoneNo: Number(phoneNumber),
    userType,
    panNumber : '',
  };

  if (userType === 'Surveyor') {
    if (!panCard) {
      Alert.alert('Missing PAN', 'Please enter your PAN number');
      return;
    }
    payload.panNumber = panCard.trim().toUpperCase(); // ✅ FIXED
  }

  try {
    const response = await fetch(`${URL.BASE_URL}/resetPassword/forgotPass`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    console.log('✅ Step 1 Result:', result);

    if (result.httpStatus === 200) {
      Alert.alert('Verification Successful', result.message);
      router.push({
        pathname: '../components/resetPassword',
        params: {
          userName: email,
          phoneNo: phoneNumber,
          userType,
          panNumber: payload.panNumber || '',
        },
      });

      setShowForgotModal(false);
    } else {
      Alert.alert('Error', result.message || 'Something went wrong');
    }
  } catch (error) {
    console.error('❌ Password reset failed:', error);
    Alert.alert('Network Error', 'Please try again later');
  }
};




const handleGoogleSignIn = async () =>{
  try{
 await GoogleSignin.hasPlayServices();
     const response = await GoogleSignin.signIn();
   if (isSuccessResponse(response)) {
      //setState({ userInfo: response.data });

      setUserInfo(response.data);
      console.log("userinfo",JSON.stringify(userInfo, null,2));
        getCurrentUser();
        
     // console.log("getcurrentuser",getCurrentUser());
    //  router.replace("/(tabs)/screens/DashboardScreen");
    } else {
      // sign in was cancelled by user
      console.log("Signin cancelled by the user");
    }
  }catch(error){
     if (isErrorWithCode(error)) {
      switch (error.code) {
        case statusCodes.IN_PROGRESS:
          Alert.alert("sign in is in progress");
          // operation (eg. sign in) already in progress
          break;
        case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
                    Alert.alert("Play service not available");

          // Android only, play services not available or outdated
          break;
        default:
        // some other error happened
      }
    } else {
      Alert.alert("an error that's not related to google sign in occured");
      // an error that's not related to google sign in occurred
    }

  }
}
// const handleGoogleSignOut = async ()=>{
//   try{
//     await GoogleSignin.signOut();
//     setUserInfo(null);
//     Alert.alert("Logged Out","You have been signed out");
//   }catch(error){
//     console.error("Logout error",error);
//     Alert.alert("Error", "Failed to logout");
//   }
// }
const getCurrentUser = async()=>{
  try{
   const response = await GoogleSignin.signInSilently();
   if(isSuccessResponse(response)){
    console.log("Current user", response);
    setUserInfo(response.data.user);
    await AsyncStorage.setItem("isGoogleLogin", "true");

    console.log(response.data.user.email);
  const userdata = response.data.user;
  router.push({
    pathname: '/screens/DashboardScreen',
    params: {
      googleName: userdata.name,
      email: userdata.email,
      googlePhoto: userdata.photo,
      userType: "guest"
    },
  });

   }else if(isNoSavedCredentialFoundResponse(response)){
    Alert.alert("No user","No saved credential found");
   }
  }catch(error){
Alert.alert("Error","Failed to fetch current user");
  }
}
  const handleLogin = async () => {
    if (!validateEmail(email)) {
      setAlertTitle("Invalid Email");
      setAlertMessage("Please enter a valid email address.");
      setAlertType("error");
      setAlertVisible(true);
      return;
    }

    if (password === "") {
      setAlertTitle("Missing Password");
      setAlertMessage("Please enter your password.");
      setAlertType("error");
      setAlertVisible(true);
      return;
    }

    try {
      const response = await axios.post(
        `${URL.BASE_URL}/authenticate/authenticateCredentialSurveyor`,
        {
          userName: email,
          userPassword: password,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      console.log("Full response of the api:", JSON.stringify(response.data, null, 2));

      console.log("Response data from the api:", response.data);

      const authDetails = response.data?.data?.authDetails;
      const surveyorDashboard = response.data?.data?.SurveyorDashboard;
      const accessLogin =
        authDetails?.accessLogin === true ||
        authDetails?.accessLogin === "true";
      console.log(authDetails);
      console.log("surveyorDashboard", surveyorDashboard);
      if (response.status === 200 && accessLogin) {
//         if (rememberMe) {
//   await SecureStore.setItemAsync("rememberedEmail", email);
//   await SecureStore.setItemAsync("rememberedPassword", password);
// } else {
//   await SecureStore.deleteItemAsync("rememberedEmail");
//   await SecureStore.deleteItemAsync("rememberedPassword");
// }
if (rememberMe) {
  await SecureStore.setItemAsync("rememberedEmail_surveyor", email);
  await SecureStore.setItemAsync("rememberedPassword_surveyor", password);
} else {
  await SecureStore.deleteItemAsync("rememberedEmail_surveyor");
  await SecureStore.deleteItemAsync("rememberedPassword_surveyor");
}


        // Save auth details and dashboard data to AsyncStorage
        await AsyncStorage.setItem("authDetails", JSON.stringify(authDetails));
        await AsyncStorage.setItem(
          "surveyorDashboard",
          JSON.stringify(surveyorDashboard)
        );
        await AsyncStorage.setItem("userType", "surveyor"); // Set user type to surveyor
        console.log("Stored authDetails and surveyorDashboard in AsyncStorage");

        // Optional: Retrieve and log stored data to verify
        const storedDashboard = await AsyncStorage.getItem("surveyorDashboard");
        const storedAuth = await AsyncStorage.getItem("authDetails");
        if (storedDashboard && storedAuth) {
          console.log("Parsed Dashboard:", JSON.parse(storedDashboard));
          console.log("Parsed AuthDetails:", JSON.parse(storedAuth));
        }
    // login(authDetails);
    const userDetails = {
  userName: authDetails.fullName,
  useremail: authDetails.userName,
  userType: "surveyor",
};

//      login({

//   ...authDetails,
//   userType: "surveyor",
// });
login(userDetails);
        // Show success alert
        setAlertTitle("Login Successful");
        setAlertMessage("You have logged in successfully.");
        setAlertType("success");
        setAlertVisible(true);

        // Navigate to Dashboard screen
        // setTimeout(() => {
        //   router.push("/screens/DashboardScreen");
        // }, 2000);
        setTimeout(() => {
  router.push({
    pathname: "/screens/DashboardScreen",
    params: {
    
      email: email,
      userType: "surveyor",
    },
  });
}, 2000);

      } else {
        setAlertTitle("Login Failed");
        setAlertMessage(
          response.data?.message || "Invalid credentials. Please try again."
        );
        setAlertType("error");
        setAlertVisible(true);
      }
    } catch (error: any) {
      console.log("❌ Login error caught:", error.message);
      console.log("❌ Full error:", JSON.stringify(error));

      const errorMessage = error.message || "Unknown error";

      Alert.alert("Login Error", errorMessage); // Show on screen

      setAlertTitle("Network Error");
      setAlertMessage(errorMessage);
      setAlertType("error");
      setAlertVisible(true);
    }
  };

const handleGuestLogin = async () => {
  // ✅ 1. Frontend validation
  if (!validateEmail(email)) {
    setAlertTitle("Invalid Email");
    setAlertMessage("Please enter a valid email address.");
    setAlertType("error");
    setAlertVisible(true);
    return;
  }
  
  if (password === "") {
    setAlertTitle("Missing Password");
    setAlertMessage("Please enter your password.");
    setAlertType("error");
    setAlertVisible(true);
    return;
  }
  
  if (!email || !password) {
    Alert.alert("Error", "Please enter both email/mobile and password");
    return;
  }
  
  try {
    //  Call guest login API
    const response = await fetch(`${URL.BASE_URL}/authenticate/authenticateForGuestUser`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: email,
        password: password,
      }),
    });

    const result = await response.json();

    if ( result.httpStatus === "200") {
//       if (rememberMe) {
//   await SecureStore.setItemAsync("rememberedEmail", email);
//   await SecureStore.setItemAsync("rememberedPassword", password);
// } else {
//   await SecureStore.deleteItemAsync("rememberedEmail");
//   await SecureStore.deleteItemAsync("rememberedPassword");
// }
if (rememberMe) {
  await SecureStore.setItemAsync("rememberedEmail_guest", email);
  await SecureStore.setItemAsync("rememberedPassword_guest", password);
} else {
  await SecureStore.deleteItemAsync("rememberedEmail_guest");
  await SecureStore.deleteItemAsync("rememberedPassword_guest");
}

      await AsyncStorage.setItem("userType", "guest");
      // Extract user data
      const userData = {
        name: "Guest User",
        email: result.data.email,
        mobile: result.data.mobile,
        count: result.data.count,
        vehicleNo: result.data.vehicleNo,
        companyName: result.data.companyName,
        userType : "guest"
      };

      // Save in context or SecureStore (optional)
      login(userData);
    setAlertTitle("Login Successful");
  setAlertMessage(result.message || "You have logged in successfully.");
  setAlertType("success"); // Make sure your alert component handles 'success'
  setAlertVisible(true);
      // Navigate to dashboard with params
    setTimeout(() => {
    router.replace({
      pathname: "/screens/DashboardScreen",
      params: {
        email: userData.email,
        mobile: userData.mobile,
        userType: "guest",
      },
    });
  }, 1500); 
    } else {
      // API returned error
      setAlertTitle("Login Failed");
      setAlertMessage(result.message || "Invalid credentials.");
      setAlertType("error");
      setAlertVisible(true);
    }
  } catch (error) {
    console.error("Login API error:", error);
    setAlertTitle("Network Error");
    setAlertMessage("Unable to connect to the server. Please try again.");
    setAlertType("error");
    setAlertVisible(true);
  }
};



  return (
      // <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: 100 }]}>
          

    <View style={styles.container}>
      {/* <Modal visible={showForgotModal} transparent animationType="slide">
  <View style={styles.modalContainer}>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>Reset Password</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter your registered email"
        value={resetInput}
        onChangeText={setResetInput}
      />

      <TouchableOpacity onPress={handlePasswordReset}>
        <Text style={styles.submitText}>Submit</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setShowForgotModal(false)}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal> */}
<Modal visible={showForgotModal} transparent animationType="slide">
  <View style={styles.modalContainer}>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>Reset Password</Text>

      {/* Role Dropdown */}
      <Picker
        selectedValue={selectedRole}
        onValueChange={(itemValue) => setSelectedRole(itemValue)}
        style={styles.input}
      >
        <Picker.Item label="Select Role" value="" />
        <Picker.Item label="Guest" value="guest" />
        <Picker.Item label="Surveyor" value="surveyor" />
      </Picker>

      {/* Email Input - Shown for both roles */}
      {(selectedRole === 'guest' || selectedRole === 'surveyor') && (
       <TextInput
  style={styles.input}
  placeholder="Enter your registered email"
  autoCapitalize="none" // ✅ Prevents auto-capitalization on mobile keyboards
  keyboardType="email-address"
  value={email}
  onChangeText={(text) => setEmail(text.toLowerCase())}
/>

      )}

      {/* Phone Number Input - Shown for both roles */}
      {(selectedRole === 'guest' || selectedRole === 'surveyor') && (
        <TextInput
          style={styles.input}
          placeholder="Enter your phone number"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          keyboardType="phone-pad"
        />
      )}

      {/* PAN Card Input - Only for surveyor */}
      {selectedRole === 'surveyor' && (
        <TextInput
          style={styles.input}
          placeholder="Enter your PAN Card"
          value={panCard}
          onChangeText={setPanCard}
        />
      )}

      {/* Submit and Cancel Buttons */}
      <TouchableOpacity onPress={handlePasswordReset}>
        <Text style={styles.submitText}>Submit</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setShowForgotModal(false)}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  </View>
</Modal>

      <Image
        source={require("../../../assets/images/SurveymasterOne.png")} // adjust the path as needed
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="App Logo"
      />
      {/* <Text style={styles.title}>SurveyMaster Login</Text> */}
      
      {/* Toggle Button */}
  <View style={styles.toggleContainer}>
  <TouchableOpacity
    style={[styles.toggleButton, !isGuestMode && styles.activeToggle]}
    onPress={() => setIsGuestMode(false)}
  >
    <Text style={[styles.toggleText, !isGuestMode && styles.activeText]}>
      Surveyor Login
    </Text>
  </TouchableOpacity>
  <TouchableOpacity
    style={[styles.toggleButton, isGuestMode && styles.activeToggle]}
    onPress={() => setIsGuestMode(true)}
  >
    <Text style={[styles.toggleText, isGuestMode && styles.activeText]}>
      Guest Login
    </Text>
  </TouchableOpacity>
</View>  
      {/* <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#9FA4AA"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#9FA4AA"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
      </View> */}

 <View style={styles.inputContainer}>
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#9FA4AA"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder="Password"
          placeholderTextColor="#9FA4AA"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
          <Ionicons
            name={showPassword ? 'eye-off' : 'eye'}
            size={24}
            color="#9FA4AA"
          />
        </TouchableOpacity>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, marginHorizontal: 20 }}>
        
  <TouchableOpacity
    onPress={() => setRememberMe(!rememberMe)}
    style={{
      height: 20,
      width: 20,
      borderWidth: 1,
      borderColor: "#7b0202",
      backgroundColor: rememberMe ? "#7b0202" : "#fff",
      marginRight: 10,
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    {rememberMe && <Ionicons name="checkmark" size={14} color="#fff" />}
  </TouchableOpacity>
  <Text style={{ color: "white", fontWeight: "500" }}>Remember Me</Text>

   <TouchableOpacity onPress={() => setShowForgotModal(true)}>
  <Text style={styles.forgotText}>Forgot Password?</Text>
</TouchableOpacity>
</View>

    </View>

      {/* Render the appropriate button based on the mode */}
      {isGuestMode ? (
        <TouchableOpacity style={styles.guestloginButton} onPress={handleGuestLogin}>
          <Text style={styles.loginText}>Guest Login</Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginText}>Login</Text>
        </TouchableOpacity>
      )}

      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>Don't have an account? </Text>
        <TouchableOpacity onPress={() => router.push("/screens/GuestSignupScreen")}>
          <Text style={styles.signupLink}>Sign Up</Text>
        </TouchableOpacity>
   

      </View>

      {/* {userInfo?(
      <ScrollView>
      <Text>{JSON.stringify(userInfo, null,2)}</Text>
      <TouchableOpacity onPress={handleGoogleSignOut} ><Text>Sign Out</Text></TouchableOpacity>
      <TouchableOpacity onPress={getCurrentUser} ><Text>Get Cuuent User</Text></TouchableOpacity>
      </ScrollView>):( */}
    <GoogleSigninButton     style={{width: 212, height: 48,marginHorizontal: "auto", marginTop:10,}}
       size={GoogleSigninButton.Size.Wide}
       color={GoogleSigninButton.Color.Light}
       onPress={handleGoogleSignIn}/>
       {/* )} */}
      <CustomAlert
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        type={alertType}
        onClose={() => setAlertVisible(false)}
      />
    </View>
  
  );
};

const { width } = Dimensions.get("window");
const containerMaxWidth = 1200;//360 * 640      popup remove  getter set   

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f1f1",
    justifyContent: "center",
  },
    scroll: {
    padding: 20,
    paddingBottom: 40,
  },
  logo: {
    width: width * 0.9,
    height: 50,
    marginBottom: 40,
    marginLeft: 20,
    marginRight: 20,   
    marginTop: 45,
    padding: 8,
    backgroundColor: "#f9f2d8",
    borderWidth: 2,
    borderColor: "#7b0202",
    borderRadius: 10,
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
    marginHorizontal: 20,
  },
  inputContainer: {
    backgroundColor: "#0f2b5b",
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: "#7b0202",
    paddingVertical: 15,
    paddingHorizontal: 10,
  },
   passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
        backgroundColor: "#FFFFFF",
    borderColor: "#7b0202",
 borderWidth: 1.5,
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 16,
    color: "#000000",
    fontSize: 16,
    borderWidth: 1.5,
    borderColor: "#7b0202",
  },
 
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginVertical: 20,
    borderRadius: 8,
    overflow: "hidden", // Ensures the corners are rounded
    borderWidth: 1,
    borderColor: "#7b0202", // Border color
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    backgroundColor: "#f1f1f1", // Default background color
    borderRightWidth: 1,
    borderColor: "#7b0202", // Border color between buttons
  },
  activeToggle: {
    backgroundColor: "#7b0202", // Active background color
  },
  toggleText: {
    color: "#7b0202", // Default text color
    fontWeight: "bold",
  },
  activeText: {
    color: "#FFFFFF", // Text color when active
  },


  loginButton: {
    backgroundColor: "#093a7d",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    marginHorizontal: 20,
  },
  guestloginButton: {
    backgroundColor: "#093a7d",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
    marginHorizontal: 20,
  },
  loginText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  signupText: {
    fontSize: 14,
    color: "#666",
  },
  signupLink: {
    fontSize: 14,
    color: "#7b0202",
    fontWeight: "bold",
  },
   modalContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', // semi-transparent backdrop
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },

  submitText: {
    backgroundColor: '#093a7d',
    color: 'white',
    paddingVertical: 10,
    borderRadius: 6,
    textAlign: 'center',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  cancelText: {
    color: '#7b0202',
    textAlign: 'center',
    fontWeight: '500',
  },
  forgotText: {
  color: "#ffffff",
  fontWeight: "500",
  marginLeft: "30%"
}

});

export default SurveyLoginScreen;

export const options = {
  headerShown: false, // Disable header for this screen
};
