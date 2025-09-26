import React, { useContext, useState } from "react";
import { View, Text, TextInput, Button, Alert } from "react-native";
import { AuthContext } from "../AuthContext";

export default function RegisterScreen() {
  const { signUp } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async () => {
    try {
      setSubmitting(true);
      await signUp({ email: email.trim(), password });
      Alert.alert("สำเร็จ", "สมัครสมาชิกเรียบร้อย ✅ กรุณายืนยันอีเมล");
    } catch (e) {
      Alert.alert("สมัครไม่สำเร็จ", e.message ?? "เกิดข้อผิดพลาด");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex:1, justifyContent:"center", padding:20 }}>
      <Text style={{ fontSize:22, fontWeight:"600", marginBottom:16 }}>สมัครสมาชิก</Text>

      <TextInput
        placeholder="อีเมล"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
        style={{ borderWidth:1, borderColor:"#ccc", borderRadius:8, padding:12, marginBottom:12 }}
      />
      <TextInput
        placeholder="รหัสผ่าน (อย่างน้อย 6 ตัว)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={{ borderWidth:1, borderColor:"#ccc", borderRadius:8, padding:12, marginBottom:16 }}
      />

      <Button
        title={submitting ? "กำลังสมัคร..." : "สมัครสมาชิก"}
        onPress={onSubmit}
        disabled={submitting}
      />
    </View>
  );
}
