import React from "react";
import { View, Image, Button, ScrollView, StyleSheet } from "react-native";

const DocumentPreview = ({ documents, onDelete, onCrop }) => {
  return (
    <ScrollView style={styles.container}>
      {documents.map((doc, index) => (
        <View key={index} style={styles.documentContainer}>
          <Image source={{ uri: doc.uri }} style={styles.image} />
          {/* <Button title="Crop" onPress={() => onCrop(doc)} /> */}
          <Button title="Delete" onPress={() => onDelete(index)}  color="#7b0202"  />
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 10,
  },
  documentContainer: {
    marginBottom: 20,
    gap: 10,
  },
  image: {
    width: "100%",
    height: 300,
    resizeMode: "contain",
  },
});

export default DocumentPreview;
