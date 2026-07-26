// import { useLocalSearchParams, useRouter } from 'expo-router';
// import { View, TextInput, Text, Alert, Pressable, StyleSheet, BackHandler, Dimensions } from 'react-native';
// import { useEffect, useState } from 'react';
// import {Image} from "react-native";

// export default function ResetPasswordScreen() {
//   const { token } = useLocalSearchParams();
//   const router = useRouter();
//   const [newPassword, setNewPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   useEffect(() => {
//     const backAction = () => {
//       router.replace('../screens/SurveyLoginScreen');
//       return true; // prevent default behavior
//     };

//     const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

//     return () => backHandler.remove();
//   }, []);

//   const handleReset = async () => {
//     if (!newPassword || !confirmPassword) {
//       return Alert.alert('Please fill all fields');
//     }

//     if (newPassword !== confirmPassword) {
//       return Alert.alert('Passwords do not match');
//     }

//     try {
//       const res = await fetch('https://your-api.com/update-password', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ token, newPassword }),
//       });

//       const result = await res.json();

//       if (result.success) {
//         Alert.alert('Success', 'Password reset successfully!', [
//           {
//             text: 'OK',
//             onPress: () => router.replace('../screens/SurveyLoginScreen'),
//           },
//         ]);
//       } else {
//         Alert.alert('Error', result.message || 'Reset failed');
//       }
//        router.replace('../screens/SurveyLoginScreen');

//     } catch (err) {
//     //  Alert.alert('Network Error', 'Failed to connect to server');
//  router.replace('../screens/SurveyLoginScreen');

//     }
//   };

//   return (
//     <View style={styles.container}>
//     <Image
//                    source={require("../../../assets/images/SurveymasterOne.png")} // adjust the path as needed
//                    style={styles.logo}
//                    resizeMode="contain"
//                    accessibilityLabel="App Logo"
//                  />
//       <Text style={styles.title}>Reset Password</Text>

//       <TextInput
//         placeholder="Enter New Password"
//         placeholderTextColor="#aaa"
//         secureTextEntry
//         style={styles.input}
//         onChangeText={setNewPassword}
//       />

//       <TextInput
//         placeholder="Confirm New Password"
//         placeholderTextColor="#aaa"
//         secureTextEntry
//         style={styles.input}
//         onChangeText={setConfirmPassword}
//       />

//       <Pressable style={styles.button} onPress={handleReset}>
//         <Text style={styles.buttonText}>SAVE</Text>
//       </Pressable>
//     </View>
//   );
// }
// const { width } = Dimensions.get("window");
// const containerMaxWidth = 1200;
// const styles = StyleSheet.create({
//   container: {
//     backgroundColor: "#f1f1f1",
//     flex: 1,
//     padding: 24,
//     justifyContent: 'center',
//   },
//    logo: {
//     width: width * 0.9,
//     height: 50,
//     marginBottom: 40,  
//     marginTop: 45,
//     padding: 8,
//     backgroundColor: "#f9f2d8",
//     borderWidth: 2,
//     borderColor: "#7b0202",
//     borderRadius: 10,
//   },
//   title: {
//     color: "#093a7d",
//     fontSize: 24,
//     fontWeight: 'bold',
//     marginBottom: 32,
//     textAlign: 'center',
//   },
 
//  input: {
//     backgroundColor: "#FFFFFF",
//     borderRadius: 10,
//     paddingVertical: 10,
//     paddingHorizontal: 14,
//     marginBottom: 16,
//     color: "#000000",
//     fontSize: 16,
//     borderWidth: 1.5,
//     borderColor: "#7b0202",
//   },
//   button: {
//     backgroundColor: '#093a7d',
//     paddingVertical: 14,
//     borderRadius: 10,
//     alignItems: 'center',
//     marginTop: 10,
//     shadowColor: '#000',
//     shadowOpacity: 0.2,
//     shadowOffset: { width: 0, height: 2 },
//     shadowRadius: 4,
//     elevation: 3,
//   },
//   buttonText: {
//     color: '#ffffff',
//     fontSize: 16,
//     fontWeight: '600',
//   },
// });
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View, TextInput, Text, Alert, Pressable, StyleSheet, BackHandler, Dimensions, Image } from 'react-native';
import { useEffect, useState } from 'react';
import {URL} from '../../../constants/URL';
export default function ResetPasswordScreen() {
  const { userName, phoneNo, userType, panNumber } = useLocalSearchParams();
  const router = useRouter();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
//const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
   console.log("pancard", panNumber);

  useEffect(() => {
    const backAction = () => {
      router.replace('../screens/SurveyLoginScreen');
      return true;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, []);

  // const handleReset = async () => {
  //   if (!newPassword || !confirmPassword) {
  //     return Alert.alert('Please fill all fields');
  //   }

  //   if (newPassword !== confirmPassword) {
  //     return Alert.alert('Passwords do not match');
  //   }

  //   if (!userName || !phoneNo || !userType) {
  //     return Alert.alert('Error', 'Missing user information');
  //   }

  //   try {
  //     const res = await fetch(`${URL.BASE_URL}/resetPassword/forgotPass`, {
  //       method: 'POST',
  //       headers: { 'Content-Type': 'application/json' },
  //       body: JSON.stringify({
  //         userName: userName,
  //         phoneNo: Number(phoneNo),
  //         newPassword: newPassword,
  //         userType: userType === 'guest' ? 'Guest' : 'Surveyor',
  //       }),
  //     });

  //     const result = await res.json();

  //     if (result.httpStatus=== 200 || result.success) {
  //       Alert.alert('Success', 'Password reset successfully!', [
  //         {
  //           text: 'OK',
  //           onPress: () => router.replace('../screens/SurveyLoginScreen'),
  //         },
  //       ]);
  //     } else {
  //       Alert.alert('Error', result.message || 'Reset failed');
  //     }
  //   } catch (err) {
  //     Alert.alert('Error', 'Network error');
  //   }
  // };
// const handleReset = async () => {
//   if (!newPassword || !confirmPassword) {
//     return Alert.alert('Please fill all fields');
//   }

//   if (newPassword !== confirmPassword) {
//     return Alert.alert('Passwords do not match');
//   }

//   if (!userName || !phoneNo || !userType) {
//     return Alert.alert('Error', 'Missing user information');
//   }

//   // If userType is Surveyor, validate PAN
//   if (userType !== 'Guest' && !panNumber) {
//     return Alert.alert('Error', 'PAN card is required for Surveyors');
//   }

//   // // Optional format validation
//   // if (userType !== 'guest' && panCard ) {
//   //   return Alert.alert('Error', 'Invalid PAN format');
//   // }

//   const payload = {
//     userName: userName,
//     phoneNo: Number(phoneNo),
//     newPassword: newPassword,
//     userType: userType === 'guest' ? 'Guest' : 'Surveyor',
//     ...(userType !== 'Guest' && panNumber ? { panNumber: panNumber } : {}), // conditionally include
//   };
//   try {
//     const res = await fetch(`${URL.BASE_URL}/resetPassword/forgotPass`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify(payload),
//     });

//     const result = await res.json();

//     if (result.httpStatus === 200 || result.success) {
//       Alert.alert('Success', 'Password reset successfully!', [
//         {
//           text: 'OK',
//           onPress: () => router.replace('../screens/SurveyLoginScreen'),
//         },
//       ]);
//     } else {
//       Alert.alert('Error', result.message || 'Reset failed');
//     }
//   } catch (err) {
//     Alert.alert('Error', 'Network error');
//   }
// };
const handleReset = async () => {
  if (!newPassword || !confirmPassword) {
    return Alert.alert('Please fill all fields');
  }

  if (newPassword !== confirmPassword) {
    return Alert.alert('Passwords do not match');
  }

  if (!userName || !phoneNo || !userType) {
    return Alert.alert('Error', 'Missing user information');
  }

  const normalizedUserType = userType.toLowerCase() === 'guest' ? 'Guest' : 'Surveyor';

  if (normalizedUserType === 'Surveyor' && !panNumber) {
    return Alert.alert('Error', 'PAN card is required for Surveyors');
  }

  const payload = {
    userName: userName.trim(),
    phoneNo: Number(phoneNo),
    userType: normalizedUserType,
    newPassword: newPassword,
    ...(normalizedUserType === 'Surveyor' ? { panNumber: panNumber.trim().toUpperCase() } : {}),
  };

  console.log('🔍 Reset Payload:', payload);

  try {
    const res = await fetch(`${URL.BASE_URL}/resetPassword/forgotPass`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await res.json();
    console.log('📥 API Result:', result);

    if (result.httpStatus === 200 || result.success) {
      Alert.alert('Success', 'Password reset successfully!', [
        {
          text: 'OK',
          onPress: () => router.replace('../screens/SurveyLoginScreen'),
        },
      ]);
    } else {
      Alert.alert('Error', result.message || 'Reset failed');
    }
  } catch (err) {
    console.error('❌ Network Error:', err);
    Alert.alert('Error', 'Network error');
  }
};

  return (
    <View style={styles.container}>
      <Image
        source={require("../../../assets/images/SurveymasterOne.png")}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="App Logo"
      />
      <Text style={styles.title}>Reset Password</Text>

      <TextInput
        placeholder="Enter New Password"
        placeholderTextColor="#aaa"
        secureTextEntry
        style={styles.input}
        onChangeText={setNewPassword}
        value={newPassword}
      />

      <TextInput
        placeholder="Confirm New Password"
        placeholderTextColor="#aaa"
        secureTextEntry
        style={styles.input}
        onChangeText={setConfirmPassword}
        value={confirmPassword}
      />

      <Pressable style={styles.button} onPress={handleReset}>
        <Text style={styles.buttonText}>SAVE</Text>
      </Pressable>
    </View>
  );
}

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#f1f1f1",
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  logo: {
    width: width * 0.9,
    height: 50,
    marginBottom: 40,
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
    fontWeight: 'bold',
    marginBottom: 32,
    textAlign: 'center',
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
  button: {
    backgroundColor: '#093a7d',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
