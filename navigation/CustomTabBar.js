// navigation/CustomTabBar.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CustomTabBar({ state, navigation }) {
  const isFocused = (name) => state.routes[state.index]?.name === name;

  const Item = ({ name, icon, label }) => (
    <TouchableOpacity style={styles.item} onPress={() => navigation.navigate(name)}>
      <Ionicons
        name={icon}
        size={22}
        color={isFocused(name) ? "#2743ff" : "#6a7bd6"}
      />
      <Text style={[styles.label, isFocused(name) && styles.labelActive]} numberOfLines={1}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <View style={styles.wrap}>
        {/* สองปุ่มฝั่งซ้าย */}
        <Item name="Reserve" icon="calendar-outline" label="เริ่มจองหนังสือ" />
        <Item name="History" icon="time-outline" label="ประวัติการจอง" />

        {/* ปุ่มกลาง */}
        <TouchableOpacity
          onPress={() => navigation.navigate("Home")}
          activeOpacity={0.9}
          style={[styles.centerBtn, isFocused("Home") && styles.centerActive]}
        >
          <Ionicons name="home" size={28} color="#2743ff" />
        </TouchableOpacity>

        {/* สองปุ่มฝั่งขวา */}
        <Item name="BookRegister" icon="book-outline" label="ลงทะเบียนหนังสือ" />
        <Item name="Profile" icon="person-circle-outline" label="ข้อมูลผู้ใช้" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { position: "absolute", left: 0, right: 0, bottom: 0 },
  wrap: {
    marginHorizontal: 14,
    marginBottom: 8,
    height: 72,
    backgroundColor: "#fff",
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  item: {
    width: "20%",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 11,
    color: "#6a7bd6",
    marginTop: 4,
    textAlign: "center",
  },
  labelActive: { color: "#2743ff", fontWeight: "700" },
  centerBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    marginTop: -34,
    borderWidth: 4,
    borderColor: "#e7ebff",
    elevation: 12,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
  },
  centerActive: { borderColor: "#d9dfff" },
});
