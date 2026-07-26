import React, { useContext, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage"; // Import AsyncStorage
import { LinearGradient } from "expo-linear-gradient";
import { Animated, Easing } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { URL } from "@/constants/URL";
import { AuthContext } from "../Context/AuthContext";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { ProfileComponent } from "../components/ProfileComponent";

// Icon placeholders
const LoginIcon = () => (
  
  <View style={styles.iconBox}>
    <Text style={styles.icon} accessibilityLabel="Login Icon" accessible>
      👤
    </Text>
  </View>
);
             
const NotificationIcon = () => (
  <View style={styles.iconBox}>
    <Text style={styles.icon} accessibilityLabel="Notification Icon" accessible>
      🔔
    </Text>
  </View>
);

const CardItem = React.memo(
  ({
    item,
    isSelected,
    onSelect,
  }: {
    item: any;
    isSelected: boolean;
    onSelect: (item: any) => void;
  }) => {
    return (
      <TouchableOpacity onPress={() => onSelect(item)} activeOpacity={0.7}>
        <LinearGradient
          colors={isSelected ? ["#d9c77e", "#c7b863"] : ["#fdf9ec", "#e6cc80"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <Text style={styles.cardTitle} numberOfLines={2} ellipsizeMode="tail">
            Ref No: {item.referenceNo}
          </Text>
          <Text style={styles.cardSubtitle}>Asset: {item.asset}</Text>
          <Text style={styles.cardSubtitle}>Insured: {item.insuredName}</Text>
          <Text style={styles.cardSubtitle}>Insurer: {item.insurerName}</Text>
          <Text style={styles.cardSubtitle}>
            Location: {item.surveyLocationAddress}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    );
  }
);

const DashboardScreen = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const animatedValue = useRef(new Animated.Value(-width)).current;
  const [selectedId, setSelectedId] = useState<string | number | null>(null);
const { logout } = useContext(AuthContext);
const [loggingOut, setLoggingOut] = useState(false);
  const { email, mobile, userType } = useLocalSearchParams();  
  const { googleName,  googlePhoto} = useLocalSearchParams();
  useEffect(() => {
    const animate = () => {
      animatedValue.setValue(-width);
      Animated.timing(animatedValue, {
        toValue: width,
        duration: 5000,
        easing: Easing.linear,
        useNativeDriver: true,
      }).start(() => animate());
    };

    animate();
  }, []);

  const bounceValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bounceValue, {
          toValue: -6,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(bounceValue, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
            const userType = await AsyncStorage.getItem("userType");
        const storedData = await AsyncStorage.getItem("surveyorDashboard");
          if (userType === "surveyor") {
        if (storedData) {
          const formattedData = JSON.parse(storedData); // Parse the stored data
          setData(formattedData);
        } else {
          setData([]); // No data found
        }}else{
          setData([]);
        }
      } catch (error) {
        console.error(error);
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleSelect = (item: any) => {
    setSelectedId(item.insuranceClaimId ?? item.referenceNo ?? null);
    // Navigate to the InstructionsScreen after selection
    router.push({
      pathname: "/screens/InstructionsScreen",
      params: { item: JSON.stringify(item) }, // Pass the clicked item data as a string
    });
  };

  
// const handleLogout = async () => {
//   if (loggingOut) return; // prevent double-tap

//   setLoggingOut(true); // disable button during logout

//   try {
//     await AsyncStorage.removeItem("surveyorDashboard");
//     await AsyncStorage.removeItem("userToken");

//     logout(); // clears context
// setTimeout(() => {
//   router.replace("/");
// }, 100);
//  //   router.replace("/"); // auto redirect
//   } catch (error) {
//     console.error("Logout failed:", error);
//   } finally {
//     setLoggingOut(false); // re-enable if needed
//   }
// };



const handleLogout = async () => {
  if (loggingOut) return;

  setLoggingOut(true);

  try {
    const isGoogleLogin = await AsyncStorage.getItem("isGoogleLogin");

    if (isGoogleLogin === "true") {
      // Perform Google SignOut
      try {
        await GoogleSignin.signOut();
        console.log("Signed out from Google");
      } catch (googleError) {
        console.warn("Google sign out failed:", googleError);
      }

      // Clean up the flag
      await AsyncStorage.removeItem("isGoogleLogin");
    }

    await AsyncStorage.removeItem("surveyorDashboard");
    await AsyncStorage.removeItem("userToken");

    logout(); // Clear context or auth state

    setTimeout(() => {
      router.replace("/"); // Navigate to login/home
    }, 100);
  } catch (error) {
    console.error("Logout failed:", error);
  } finally {
    setLoggingOut(false);
  }
};

  // const renderContent = () => {
  //   if (loading) {
  //     return (
  //       <ActivityIndicator
  //         size="large"
  //         color="#111827"
  //         style={{ marginTop: 40 }}
  //       />
  //     );
  //   }

  //   if (data.length === 0) {
  //     return (
  //       <View style={styles.gifContainer}>
  //         <Image
  //           source={require("../../../assets/images/NoDataImg.png")}
  //           style={styles.gif}
  //           resizeMode="contain"
  //           accessibilityLabel="No data available image"
  //         />
  //         <Text style={styles.noDataText}>No Survey available</Text>
  //       </View>
  //     );
  //   }

  //   return (
  //     <FlatList
  //       data={data}
  //       keyExtractor={(item) => item.insuranceClaimId.toString()} // Use insuranceClaimId as key
  //       renderItem={({ item }) => (
  //         <CardItem
  //           item={item}
  //           isSelected={selectedId === item.insuranceClaimId}
  //           onSelect={handleSelect}
  //         />
  //       )}
  //       contentContainerStyle={styles.cardsContainer}
  //       showsVerticalScrollIndicator={false}
  //       maxToRenderPerBatch={5} // Adjust based on your needs
  //       windowSize={10} // Adjust based on your needs
  //       style={{ maxHeight: 440 }}
  //     />
  //   );
  // };
  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator
          size="large"
          color="#111827"
          style={{ marginTop: 40 }}
        />
      );
    }

    if (data.length === 0) {
      return (
        <View style={styles.gifContainer}>
          <Image
            source={require("../../../assets/images/NoDataImg.png")}
            style={styles.gif}
            resizeMode="contain"
            accessibilityLabel="No data available image"
          />
          <Text style={styles.noDataText}>No Survey available</Text>
        </View>
      );
    }

    // Filter data based on search query
    const filteredData = data.filter((item) => {
      const referenceNoMatch = item.referenceNo
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const vehicleNoMatch = item.asset
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()); // Assuming vehicleNo is a property in your data
      return referenceNoMatch || vehicleNoMatch;
    });
        

    return (
      <FlatList 
        data={filteredData} // Use filtered data
        keyExtractor={(item) => item.insuranceClaimId.toString()} // Use insuranceClaimId as key
        renderItem={({ item }) => (
          <CardItem
            item={item}
            isSelected={selectedId === item.insuranceClaimId}
            onSelect={handleSelect}
          />
        )}
        contentContainerStyle={styles.cardsContainer}
        showsVerticalScrollIndicator={false}
        maxToRenderPerBatch={5} // Adjust based on your needs
        windowSize={10} // Adjust based on your needs
        style={{ maxHeight: 440 }}
      />
    );
  };

  return (
    
    <View style={styles.container}>
      {/* Top Navigation Bar */}
      <View style={styles.topBar}>
        {/* <TouchableOpacity
          accessibilityLabel="Go to Login Screen"
          accessible
          style={styles.iconContainer}
        >
          <LoginIcon />
        </TouchableOpacity> */}
        <ProfileComponent
  googleName={googleName}
  googleEmail={email}
  googlePhoto={googlePhoto}
  userType={userType}
/>

        <TouchableOpacity
          accessibilityLabel="Logout"
          accessible
          onPress={handleLogout}
      
  disabled={loggingOut}
  style={[styles.iconContainer, loggingOut && { opacity: 0.5 }]}
        >
          <MaterialIcons name="logout" size={24} color="#7b0202" />
        </TouchableOpacity>

        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          placeholderTextColor="#6b7280"
          value={searchQuery}
          onChangeText={setSearchQuery} // This updates the searchQuery state
          accessible
          accessibilityLabel="Search input"
          returnKeyType="search"
        />

        <TouchableOpacity
          onPress={() => alert("Notifications")}
          accessibilityLabel="Notifications"
          accessible
          style={styles.iconContainer}
        >
          <NotificationIcon />
        </TouchableOpacity>
      </View>

      {/* Logo */}
      <Image
        source={require("../../../assets/images/SurveymasterOne.png")}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="App Logo"
      />

      {/* Heading with background color */}
      <LinearGradient
        colors={["#102a56", "#1e3b72"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[styles.cardSectionBackground, { minHeight: 180 }]}
      >
        <View>
          <Text style={styles.heading}>Survey List (Please Tap)</Text>
        </View>

        <View>{renderContent()}</View>
        {data.length > 0 && (
          <View style={styles.scrollHintContainer}>
            <Text style={styles.scrollHintText}>Scroll for more</Text>
            <Animated.View style={{ transform: [{ translateY: bounceValue }] }}>
              <MaterialIcons
                name="keyboard-arrow-up"
                size={28}
                color="#ffffff"
              />
            </Animated.View>
          </View>
        )}
      </LinearGradient>

      {/* Moving Car Animation */}
      <View style={{ height: 100, marginTop: 0, marginBottom: -38 }}>
        <Animated.Image
          source={require("../../../assets/images/car.png")} // Your strip image
          style={[
            styles.movingImage,
            { transform: [{ translateX: animatedValue }] },
          ]}
          resizeMode="contain"
        />
      </View>

      <View style={styles.buttonWrapper}>
        <TouchableOpacity
          style={styles.surveyButton}
         onPress={() =>
  router.push({
    pathname: "./DetailsScreen",
    params: {
      email,
      mobile,
      userType
    },
  })
}
          accessibilityRole="button"
          accessible
        >
          <Text style={styles.surveyButtonText}>Survey Your Own</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.sloganContainer}>
        <Text style={styles.sloganText}>The Surveyor's Application..!!</Text>
      </View>
    </View>
  );
};

const { width } = Dimensions.get("window");
const containerMaxWidth = 1200;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f1f1f1", // Cream Yellow background
    paddingHorizontal: 0,
    paddingTop: 40,
    alignItems: "center",
  },
  topBar: {
    width: "100%",
    maxWidth: containerMaxWidth,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 20,
    marginBottom: 16,
  },
  iconContainer: {
    padding: 8,
  },
  icon: {
    fontSize: 22,
    color: "#7b0202", // Maroon icon
  },
  iconBox: {
    width: 40,
    height: 40,
    backgroundColor: "#f5f5f5", // light background
    borderRadius: 10, // rounded corners
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4, // Android shadow
  },
  searchInput: {
    flex: 1,
    height: 40,
    marginHorizontal: 5,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingBottom: 8,
    fontSize: 17,
    color: "#0f2b5b", // Mattie Navy Blue text
    borderWidth: 1,
    borderColor: "#093a7d", // Mattie Navy Blue border
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  logo: {
    width: width * 0.95,
    height: 50,
    marginBottom: 10,
    marginTop: -30,
    padding: 8, // Optional: inner spacing if it holds content
    backgroundColor: "#f9f2d8", // Light gray background
    borderWidth: 2,
    borderColor: "#7b0202", // Maroon border
    borderRadius: 10, // Optional: rounded corners
  },

  headingContainer: {
    width: "100%",
    maxWidth: containerMaxWidth,
    backgroundColor: "#fff",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 4,
  },
  heading: {
    fontSize: 20,
    fontWeight: "900",
    color: "rgb(209, 177, 61)",
    letterSpacing: 0.5,
    paddingBottom: 10,
  },
  scrollHintContainer: {
    flexDirection: "row", // Puts children in a row
    justifyContent: "center", // Pushes content to the right
    alignItems: "center", // Vertically aligns items
    left: 20,
    marginBottom: -10,
  },

  scrollHintText: {
    fontSize: 12,
    color: "#ffffff",
    fontStyle: "italic",
  },

  bounceIcon: {
    marginBottom: -2,
  },

  cardSectionBackground: {
    width: "100%",
    maxWidth: containerMaxWidth,
    backgroundColor: "#093a7d", // Mattie Navy Blue
    paddingVertical: 15,
    paddingHorizontal: 18,
    shadowColor: "#1a4f9c",
    shadowOffset: { width: -8, height: -8 }, // shadow towards top-left
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 10, // for Android
    
  },

  cardsContainer: {
    paddingVertical: 0,
  },
  // card: {
  //   backgroundColor: "#ffffff",
  //   borderRadius: 20,
  //   padding: 15,
  //   marginBottom: 15,
  //   borderLeftWidth: 6,
  //   borderLeftColor: "#bfa73a", // Darker royal yellow
  //   shadowColor: "#bfa73a",
  //   shadowOffset: { width: -6, height: 0 }, // shadow shifted to left
  //   shadowOpacity: 0.3,
  //   shadowRadius: 8,
  //   elevation: 6, // for Android shadow (may not support offset)
  // },

  // cardTitle: {
  //   fontSize: 24,
  //   fontWeight: "700",
  //   color: "#093a7d", // Mattie Navy Blue
  //   marginBottom: 10,
  //   letterSpacing: 0.3,
  // },
  // cardSubtitle: {
  //   fontSize: 17,
  //   fontWeight: "500",
  //   color: "#0f2b5b", // Slightly darker navy
  //   marginBottom: 12,
  //   lineHeight: 22,
  // },
  card: {
  backgroundColor: "#ffffff",
  borderRadius: 16,          // slightly smaller corners
  padding: 8,   
  paddingVertical: 4,            // reduced padding
  marginBottom: 8,          // tighter spacing between cards
  borderLeftWidth: 5,
  borderLeftColor: "#bfa73a",
  shadowColor: "#bfa73a",
  shadowOffset: { width: -4, height: 0 }, // smaller shadow
  shadowOpacity: 0.2,
  shadowRadius: 6,
  elevation: 4,
  minHeight: 80,            // you can tweak this lower/higher as needed
  justifyContent: "center",
},

cardTitle: {
  fontSize: 18,              // smaller title
  fontWeight: "600",
  color: "#093a7d",
  marginBottom: 2,
  letterSpacing: 0.1,
},

cardSubtitle: {
  fontSize: 14,              // smaller subtitle
  fontWeight: "400",
  color: "#0f2b5b",
  lineHeight: 18,
  marginBottom: 3,
},

  gifContainer: {
    width: "100%",
    maxWidth: containerMaxWidth,
    alignItems: "center",
  },
  gif: {
    width: width * 0.9,
    height: 280,
  },
  noDataText: {
    marginTop: 0,
    fontSize: 14,
    fontWeight: "400",
    color: "#f1f1f1", // Navy blue muted
    fontStyle: "italic",
  },
  movingImage: {
    width: width * 7, // Wider for better motion
    height: 100,
  },
  surveyButton: {
    backgroundColor: "#7b0202", // Maroon
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    alignSelf: "stretch", // Make it stretch within wrapper
    marginHorizontal: 0, // No side spacing
    marginLeft: 20,
    marginRight: 20,
    marginBottom: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },

  surveyButtonText: {
    color: "#ffffff",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 1,
  },

  buttonWrapper: {
    backgroundColor: "#f9f2d8", // Light gray outer background
    paddingVertical: 30, // Padding around the button
    borderTopWidth: 1,
    width: "100%",
    borderBottomWidth: 1,
    borderColor: "#cccccc", // Light gray border
    marginBottom: 0,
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
    zIndex: 10, // Optional: keep it above other elements
  },

  sloganText: {
    color: "#ffffff", // White text
    fontStyle: "italic",
    fontSize: 20,
    textAlign: "center",
  },
});

export default DashboardScreen;
