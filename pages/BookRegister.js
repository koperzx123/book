// pages/BookRegister.js
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy"; // << ใช้ legacy เพื่อตัด warning
import { decode } from "base64-arraybuffer";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../supabase";

// หมวดหมู่
const CATEGORIES = ["นิยาย", "การศึกษา", "ธุรกิจ"];

// map นามสกุล → content-type (เผื่อ HEIC/WEBP)
const extToContentType = (ext) => {
  const e = (ext || "").toLowerCase();
  if (e === "jpg" || e === "jpeg") return "image/jpeg";
  if (e === "png") return "image/png";
  if (e === "gif") return "image/gif";
  if (e === "webp") return "image/webp";
  if (e === "heic" || e === "heif") return "image/heic";
  return "application/octet-stream";
};

export default function BookRegister({ navigation }) {
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [imageUri, setImageUri] = useState(null);
  const [saving, setSaving] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      return Alert.alert("ต้องการสิทธิ์เข้าถึงรูปภาพในเครื่อง");
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      quality: 0.85,
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });
    if (!res.canceled) setImageUri(res.assets[0].uri);
  };

  // อัปโหลดรูปไป Supabase Storage (bucket: book-images)
  const uploadImage = async () => {
    if (!imageUri) return { publicUrl: null, path: null };

    // 1) อ่านไฟล์เป็น base64
    const base64 = await FileSystem.readAsStringAsync(imageUri, { encoding: "base64" });

    // 2) สร้างชื่อ + content-type
    const ext =
      imageUri.split(".").pop()?.toLowerCase() ||
      // บาง uri ไม่มีนามสกุล ให้ fallback เป็น jpg
      "jpg";
    const contentType = extToContentType(ext);
    const filename = `img_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;

    // 3) อัปโหลด
    const { error: upErr } = await supabase.storage
      .from("book-images")
      .upload(filename, decode(base64), {
        contentType,
        upsert: true,
      });

    if (upErr) throw upErr;

    // 4) คืน public URL
    const { data } = supabase.storage.from("book-images").getPublicUrl(filename);
    return { publicUrl: data.publicUrl, path: filename };
  };

  const onSave = async () => {
    try {
      if (!title.trim() || !price.trim()) {
        return Alert.alert("กรอกชื่อหนังสือและราคา");
      }
      if (!category) return Alert.alert("กรุณาเลือกหมวดหมู่");

      const priceNum = Number(price);
      if (Number.isNaN(priceNum) || priceNum < 0) {
        return Alert.alert("กรอกราคาเป็นตัวเลขให้ถูกต้อง");
      }

      setSaving(true);

      const { publicUrl } = await uploadImage();

      const { error } = await supabase.from("books").insert({
        title: title.trim(),
        description: detail.trim(),
        price: priceNum,
        category,
        image_url: publicUrl ?? null,
      });
      if (error) throw error;

      Alert.alert("บันทึกสำเร็จ");
      navigation.navigate("Reserve");
    } catch (e) {
      console.log("Save error:", e);
      Alert.alert("บันทึกล้มเหลว", e.message ?? "เกิดข้อผิดพลาด");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 100 }}
          showsVerticalScrollIndicator={false}
        >
          {/* ชื่อ */}
          <View style={styles.inputBox}>
            <TextInput
              placeholder="ชื่อหนังสือ *"
              placeholderTextColor="#7b6aa8"
              value={title}
              onChangeText={setTitle}
              style={styles.input}
            />
          </View>

          {/* รายละเอียด */}
          <View style={styles.inputBox}>
            <TextInput
              placeholder="รายละเอียด"
              placeholderTextColor="#7b6aa8"
              value={detail}
              onChangeText={setDetail}
              style={[styles.input, { height: 110, textAlignVertical: "top" }]}
              multiline
            />
          </View>

          {/* ราคา */}
          <View style={styles.inputBox}>
            <TextInput
              placeholder="ราคา (บาท) *"
              placeholderTextColor="#7b6aa8"
              keyboardType="decimal-pad"
              value={price}
              onChangeText={setPrice}
              style={styles.input}
            />
          </View>

          {/* เลือกรูป */}
          <View style={{ alignItems: "center", marginTop: 8 }}>
            <TouchableOpacity onPress={pickImage} style={styles.photoBtn}>
              <Text style={styles.photoBtnText}>เลือกรูปหนังสือ</Text>
            </TouchableOpacity>
            {imageUri ? <Image source={{ uri: imageUri }} style={styles.preview} /> : null}
          </View>

          {/* หมวดหมู่ */}
          <View style={{ marginTop: 18 }}>
            <View style={styles.chipRow}>
              {CATEGORIES.map((c) => {
                const active = c === category;
                return (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setCategory(active ? "" : c)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {c}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* ปุ่มบันทึก */}
          <TouchableOpacity
            onPress={onSave}
            disabled={saving}
            style={[styles.saveBtn, saving && { opacity: 0.7 }]}
          >
            <Text style={styles.saveText}>{saving ? "กำลังบันทึก..." : "บันทึก"}</Text>
          </TouchableOpacity>

          {/* ยกเลิก */}
          <TouchableOpacity
            onPress={() => navigation.goBack?.()}
            style={{ alignSelf: "center", marginTop: 16 }}
          >
            <Text style={{ color: "#6f42c1", fontWeight: "700", fontSize: 16 }}>ยกเลิก</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#faf7ff" },
  inputBox: {
    backgroundColor: "#efe4ff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  input: { fontSize: 16, color: "#2d1b5a" },
  photoBtn: {
    borderWidth: 2,
    borderColor: "#6f42c1",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 28,
    backgroundColor: "#fff",
  },
  photoBtnText: { color: "#6f42c1", fontSize: 16, fontWeight: "700" },
  preview: {
    width: "100%",
    height: 220,
    borderRadius: 16,
    resizeMode: "cover",
    backgroundColor: "#eee",
    marginTop: 12,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#efe4ff",
  },
  chipActive: {
    backgroundColor: "#e2d4ff",
    borderWidth: 1.5,
    borderColor: "#6f42c1",
  },
  chipText: { color: "#5a478e", fontWeight: "700" },
  chipTextActive: { color: "#4b2ca6" },
  saveBtn: {
    marginTop: 24,
    backgroundColor: "#6f42c1",
    paddingVertical: 16,
    borderRadius: 28,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontWeight: "800", fontSize: 18 },
});
