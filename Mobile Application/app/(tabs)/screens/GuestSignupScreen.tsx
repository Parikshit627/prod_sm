import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
} from "react-native";
import axios from "axios"; // Import Axios
import { URL } from "@/constants/URL"; // Adjust the import path as needed
import { router } from "expo-router";
import {Image} from "react-native";
const GuestSignupScreen = () => {
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const validatePhoneNumber = (phone: string) => {
    const regex = /^[0-9]{10}$/; // Adjust this regex based on your phone number format
    return regex.test(phone);
  };

  const handleSignup = async () => {

    // Check for empty fields
    if (!email || !phoneNumber || !password || !confirmPassword) {
      Alert.alert("Error", "All fields are mandatory.");
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert("Error", "Please enter a valid email address.");
      return;
    }

    if (!validatePhoneNumber(phoneNumber)) {
      Alert.alert("Error", "Please enter a valid phone number (10 digits).");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match.");
      return;
    }
     // API request
    try {
      const response = await axios.post(
        `${URL.BASE_URL}/registration/saveGuestUser`,
        {
          email: email.trim(),
          mobile: phoneNumber.trim(),
          password,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.status === 200 && response.data?.message === "User created successfully") {
        Alert.alert("Success", "Account created successfully");
        router.push("/screens/SurveyLoginScreen"); // update this path if needed
      } else {
        Alert.alert("Error", response.data?.message || "Signup failed.");
      }
    } catch (error) {
      console.error("Signup error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };


 

  return (
    <View style={styles.container}>
       <Image
                source={require("../../../assets/images/SurveymasterOne.png")} // adjust the path as needed
                style={styles.logo}
                resizeMode="contain"
                accessibilityLabel="App Logo"
              />
      <Text style={styles.title}>Signup</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        keyboardType="phone-pad"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
      />
      <TouchableOpacity style={styles.signupButton} onPress={handleSignup}>
        <Text style={styles.signupText}>SAVE</Text>
      </TouchableOpacity>
      
    </View>
  );
};

const { width } = Dimensions.get("window");
const containerMaxWidth = 1200;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#f1f1f1",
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
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#093a7d", // Navy blue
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
  signupButton: {
    backgroundColor: "#093a7d",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  signupText: {
    color: "#fff",
    fontWeight: "bold",
  },
});

export default GuestSignupScreen;
