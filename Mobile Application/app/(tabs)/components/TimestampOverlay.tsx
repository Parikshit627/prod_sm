
import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";

const TimestampOverlay = React.forwardRef(
  (
    {
      timestamp,
      location,
    }: {
      timestamp: string;
      location: string;
    },
    ref
  ) => {
    return (
      <View ref={ref} collapsable={false} style={styles.container}>
      
        <Text style={styles.text}>{timestamp}</Text>
        <Text style={styles.text}>{location}</Text>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: "transparent",
    width: 300,
    height: 150,
    justifyContent: "flex-end",
    alignItems: "flex-end", // ⬅️ Align children (texts) to the right
    padding: 4,
  },
  text: {
    fontSize: 16,
    color: "white",
    textAlign: "right", // ⬅️ Align text inside the Text component
    textShadowColor: "black",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});

export default TimestampOverlay;

