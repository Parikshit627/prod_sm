import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface CustomAlertProps {
  visible: boolean;
  onClose: () => void;
  onConfirm?: () => void; // onConfirm is optional for cases like success messages
  title: string;
  message: string;
  type?: "success" | "error" | "confirmation" | "waiting"; // Type of message (success, error, confirmation, or waiting)
  icon?: string; // Icon to display for success or error
  showCancelButton?: boolean; // Whether to show the cancel button (for confirmation type alerts)
}

const CustomAlert: React.FC<CustomAlertProps> = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  type = "confirmation", // Default type is confirmation
  icon,
  showCancelButton = true,
}) => {
  const scale = React.useRef(new Animated.Value(0)).current;

  // Animation to scale the modal in and out
  React.useEffect(() => {
    if (visible) {
      Animated.timing(scale, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(scale, {
        toValue: 0,
        duration: 300,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  // Render icon based on message type (if any)
  const renderIcon = () => {
    if (type === "success") {
      return <Ionicons name="checkmark-circle" size={60} color="#34C759" />;
    } else if (type === "error") {
      return <Ionicons name="close-circle" size={60} color="#FF3B30" />;
    } else if (type === "waiting") {
      return <Ionicons name="hourglass" size={60} color="#FFD700" />; // Golden Yellow for waiting
    } else if (icon) {
      return <Ionicons name={icon} size={60} color="#007AFF" />;
    }
    return null;
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[styles.modalContainer, { transform: [{ scale }] }]}
          pointerEvents="box-none"
        >
          {renderIcon()}

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <View style={styles.buttonContainer}>
            {/* Show cancel button only for confirmation alerts */}
            {showCancelButton && type === "confirmation" && (
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.cancelButton}
                onPress={onClose}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            )}
            {!(type === "waiting") && (
              <TouchableOpacity
                activeOpacity={0.8}
                style={
                  type === "success"
                    ? styles.successButton
                    : styles.confirmButton
                }
                onPress={onConfirm || onClose}
              >
                <Text style={styles.buttonText}>
                  {type === "success" ? "Close" : "OK"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    width: 300,
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
  },
  buttonContainer: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-around",
  },
  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#8E8E93",
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#8E8E93", // Light grey text color for the cancel button
    fontSize: 16,
    fontWeight: "600",
  },
  confirmButton: {
    padding: 12,
    backgroundColor: "#007AFF", // Blue for confirmation
    borderRadius: 12,
    width: "40%",
    alignItems: "center",
  },
  successButton: {
    padding: 12,
    backgroundColor: "#34C759", // Green for success
    borderRadius: 12,
    width: "40%",
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default CustomAlert;
