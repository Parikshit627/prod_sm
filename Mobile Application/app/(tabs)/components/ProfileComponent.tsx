import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Image, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export const ProfileComponent = ({ googleName, googleEmail, googlePhoto, userType }) => {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileImage, setProfileImage] = useState(googlePhoto); // local state for photo

  const handleEditPhoto = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      const newPhoto = result.assets[0].uri;
      setProfileImage(newPhoto);
    }
  };

  return (
    <>
      {/* 👤 Profile Icon with Photo */}
      <TouchableOpacity onPress={() => setShowProfileModal(true)} style={styles.iconContainer}>
        {profileImage ? (
          <Image source={{ uri: profileImage }} style={styles.profileImageIcon} />
        ) : (
          <View style={styles.defaultIconBox}>
            <Text style={styles.defaultIcon}>👤</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* 📋 Profile Modal */}
      <Modal visible={showProfileModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity onPress={() => setShowProfileModal(false)} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleEditPhoto}>
              {profileImage ? (
                <Image source={{ uri: profileImage }} style={styles.largeImage} />
              ) : (
                <View style={styles.largeDefaultIconBox}>
                  <Text style={styles.largeDefaultIcon}>👤</Text>
                </View>
              )}
              <Text style={styles.editPhoto}>Edit Photo</Text>
            </TouchableOpacity>

           {googleName ? (
  <Text style={styles.name}>{googleName}</Text>
) : null}

            <Text style={styles.email}>{googleEmail}</Text>
            <Text style={styles.type}>{userType === 'guest' ? 'Guest User' : 'Surveyor'}</Text>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  iconContainer: {

    marginHorizontal: 8,
  },
  profileImageIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ccc',
  },
  largeDefaultIconBox: {
  width: 100,
  height: 100,
  borderRadius: 50,
  backgroundColor: '#ddd',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: 10,
  marginBottom: 6,
},
largeDefaultIcon: {
  fontSize: 40,
},

  defaultIconBox: {
  width: 36,
  height: 36,
  marginLeft: 8,
  borderRadius: 18,
  backgroundColor: '#ddd',
  alignItems: 'center',
  justifyContent: 'center',
},
defaultIcon: {
  fontSize: 18,
},

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    elevation: 6,
  },
  closeBtn: {
    position: 'absolute',
    top: 10,
    right: 14,
  },
  closeText: {
    fontSize: 18,
    color: '#7b0202',
  },
  largeImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginTop: 10,
    marginBottom: 6,
  },
 editPhoto: {
  fontSize: 12,
  color: '#007bff',
  marginVertical: 10,
  textAlign: 'center',     // 💡 This centers the text horizontally
  width: '100%', 
  marginHorizontal:  26,          // Ensures full width so textAlign works
},

  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#1e3b72',
  },
  type: {
    fontSize: 12,
    color: '#7b0202',
    marginTop: 4,
  },
});
