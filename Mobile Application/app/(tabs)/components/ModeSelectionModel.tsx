import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";

type Props = {
  visible: boolean;
  onSelect: (mode: "photo" | "video") => void;
  onClose: () => void;
};
// ❌ 🎥 📷
const ModeSelectionModal: React.FC<Props> = ({ visible, onSelect, onClose }) => {
  return (
    <Modal transparent visible={visible} animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Choose Mode</Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.modeButton} onPress={() => onSelect("photo")}>
              <Text style={styles.buttonText}> Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modeButton} onPress={() => onSelect("video")}>
              <Text style={styles.buttonText}> Video</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelText}> Cancel</Text>   
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ModeSelectionModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    backgroundColor: "#fff",
    padding: 24,
    borderRadius: 16,
    width: "80%",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginBottom: 20,
  },
  modeButton: {
    backgroundColor: "#093a7d",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: 16,
  },
  cancelButton: {
    alignSelf: "flex-end",
  },
  cancelText: {
    color: "#ff3333",
    fontSize: 16,
    fontWeight: "600",
  },
});
