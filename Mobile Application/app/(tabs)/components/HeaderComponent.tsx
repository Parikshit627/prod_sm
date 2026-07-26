import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface HeaderProps {
  title: string;
}

const HeaderComponent = ({ title }: HeaderProps) => {
  return (
    <View style={styles.headerContainer}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

export default HeaderComponent;

const styles = StyleSheet.create({
  headerContainer: {
    // backgroundColor: "#1A1E22",
    backgroundColor: "#f9f2d8",
    paddingTop: 60,
    paddingBottom: 0,//14
    paddingHorizontal: 20,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#2C2F34",
    zIndex: 0,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 25,
    fontWeight: "500",
  },
});
