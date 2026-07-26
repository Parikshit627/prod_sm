import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import { useLocalSearchParams } from 'expo-router';

type GroupedImages = {
  [vehicleNumber: string]: string[];
};

export default function GroupedGalleryScreen() {
  const [groupedData, setGroupedData] = useState<GroupedImages>({});
  const [visible, setVisible] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const { email, vehicleNumber } = useLocalSearchParams<{
    email?: string;
    vehicleNumber?: string;
  }>();

  useEffect(() => {
    if (email && vehicleNumber) {
      loadGroupedImages();
    }
  }, [email, vehicleNumber]);

  const loadGroupedImages = async () => {
    try {
      const rootDir = `${FileSystem.documentDirectory}surveymaster/`;
      const vehicleFolders = await FileSystem.readDirectoryAsync(rootDir);
      const result: GroupedImages = {};

      for (const folder of vehicleFolders) {
        if (folder === vehicleNumber) {
          const imageDir = `${rootDir}${folder}/images/`;
          const dirInfo = await FileSystem.getInfoAsync(imageDir);
          if (dirInfo.exists && dirInfo.isDirectory) {
            const files = await FileSystem.readDirectoryAsync(imageDir);
            result[folder] = files.map((file) => `${imageDir}${file}`);
          }
        }
      }

      setGroupedData(result);
    } catch (error) {
      console.error('❌ Error loading images:', error);
    } finally {
      setLoading(false); // ✅ Make sure loading stops
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#333" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={() => setVisible(!visible)}>
        <Text style={styles.buttonText}>{visible ? 'Hide Gallery' : 'Show Gallery'}</Text>
      </TouchableOpacity>

      {visible ? (
        Object.entries(groupedData).length === 0 ? (
          <View style={styles.centered}>
            <Text>No images found for this vehicle.</Text>
          </View>
        ) : (
          <ScrollView>
            {Object.entries(groupedData).map(([vno, imageUris]) => (
              <View key={vno} style={styles.section}>
                <Text style={styles.heading}>🚗 {vno}</Text>
                <ScrollView horizontal>
                  {imageUris.map((uri, index) => (
                    <Image key={index} source={{ uri }} style={styles.image} />
                  ))}
                </ScrollView>
              </View>
            ))}
          </ScrollView>
        )
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  section: {
    marginBottom: 24,
  },
  heading: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  image: {
    width: 100,
    height: 100,
    marginRight: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
