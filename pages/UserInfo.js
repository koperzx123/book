// pages/UserInfo.js
import React, { useContext } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { AuthContext } from "../AuthContext";

export default function UserInfo() {
  const insets = useSafeAreaInsets();
  const { user, signOut } = useContext(AuthContext);

  return (
    <SafeAreaView style={[styles.safe, { paddingTop: insets.top }]}>
      <View style={styles.card}>
        <Text style={styles.title}>ข้อมูลผู้ใช้</Text>
        <Text style={styles.row}>User ID: {user?.id ?? "-"}</Text>
        <Text style={styles.row}>Email: {user?.email ?? "-"}</Text>
        <Text style={styles.row}>
          สร้างเมื่อ: {user?.created_at ? new Date(user.created_at).toLocaleString() : "-"}
        </Text>

        <TouchableOpacity style={styles.btn} onPress={signOut}>
          <Text style={styles.btnText}>ออกจากระบบ</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f7fb" },
  card: {
    backgroundColor: "#fff",
    margin: 16,
    borderRadius: 16,
    padding: 16,
    gap: 8,
    elevation: 2,
  },
  title: { fontSize: 20, fontWeight: "800", marginBottom: 8 },
  row: { color: "#333" },
  btn: {
    marginTop: 18,
    backgroundColor: "#ef4444",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "800" },
});
