// login/login.js
import React, { useContext, useState } from "react";
import { View, Text, TextInput, Button, Alert, TouchableOpacity } from "react-native";
import { AuthContext } from "../AuthContext";

export default function LoginScreen({ navigation }) {
  const { signIn } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    try {
      setSubmitting(true);
      await signIn({ email: email.trim(), password });
      Alert.alert("สำเร็จ", "เข้าสู่ระบบแล้ว ✅");
    } catch (e) {
      Alert.alert("เข้าสู่ระบบไม่สำเร็จ", e.message ?? "เกิดข้อผิดพลาด");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex:1, justifyContent:"center", padding:20 }}>
      <Text style={{ fontSize:22, fontWeight:"600", marginBottom:16 }}>เข้าสู่ระบบ</Text>

      <TextInput
        placeholder="อีเมล"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={{ borderWidth:1, borderColor:"#ccc", borderRadius:8, padding:12, marginBottom:12 }}
      />
      <TextInput
        placeholder="รหัสผ่าน"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{ borderWidth:1, borderColor:"#ccc", borderRadius:8, padding:12, marginBottom:16 }}
      />

      <Button
        title={submitting ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
        onPress={onSubmit}
        disabled={submitting}
      />

      <TouchableOpacity onPress={() => navigation.navigate("Register")} style={{ marginTop:16 }}>
        <Text style={{ color:"#2563eb" }}>ยังไม่มีบัญชี? สมัครสมาชิก</Text>
      </TouchableOpacity>
    </View>
  );
}
