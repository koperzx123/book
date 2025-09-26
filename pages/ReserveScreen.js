// pages/ReserveScreen.js
import React, { useEffect, useState, useCallback } from "react";
import {
  View, Text, TextInput, TouchableOpacity, FlatList, Image, StyleSheet,
  RefreshControl, ActivityIndicator, Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../supabase";

const CATEGORIES = ["ทั้งหมด", "นิยาย", "การศึกษา", "ธุรกิจ"];

export default function ReserveScreen() {
  const insets = useSafeAreaInsets();
  const [books, setBooks] = useState([]);
  const [reservedSet, setReservedSet] = useState(new Set()); // << book_id ที่ถูกจองอยู่
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("ทั้งหมด");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchReserved = useCallback(async () => {
    // ดึง book_id ที่กำลังถูกจองอยู่ทั้งหมด
    const { data, error } = await supabase
      .from("reservations")
      .select("book_id")
      .eq("status", "reserved");

    if (error) {
      console.log("fetchReserved error:", error);
      setReservedSet(new Set());
      return;
    }
    setReservedSet(new Set((data || []).map((r) => r.book_id)));
  }, []);

  const fetchBooks = useCallback(async () => {
    let query = supabase
      .from("books")
      .select("*")
      .order("created_at", { ascending: false });

    if (q.trim()) query = query.ilike("title", `%${q.trim()}%`);
    if (cat !== "ทั้งหมด") query = query.eq("category", cat);

    const { data, error } = await query;
    if (error) {
      Alert.alert("ดึงข้อมูลไม่สำเร็จ", error.message);
      setBooks([]);
    } else {
      setBooks(data || []);
    }
  }, [q, cat]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchBooks(), fetchReserved()]);
    setLoading(false);
  }, [fetchBooks, fetchReserved]);

  useEffect(() => { loadAll(); }, [loadAll]);

  useFocusEffect(
    useCallback(() => {
      loadAll();
    }, [loadAll])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  // จองหนังสือ
  const reserveBook = async (book) => {
    try {
      // กันใน UI ก่อน
      if (reservedSet.has(book.id)) {
        return Alert.alert("เล่มนี้ถูกจองแล้ว", "กรุณาเลือกรายการอื่น");
      }

      const { data: { user }, error: userErr } = await supabase.auth.getUser();
      if (userErr || !user) return Alert.alert("กรุณาเข้าสู่ระบบก่อนจอง");

      // กันจองซ้ำของคนเดิม (ยังค้าง reserved)
      const { data: dup, error: dupErr } = await supabase
        .from("reservations")
        .select("id")
        .eq("user_id", user.id)
        .eq("book_id", book.id)
        .eq("status", "reserved")
        .maybeSingle();

      if (!dupErr && dup) {
        return Alert.alert("คุณได้จองเล่มนี้อยู่แล้ว");
      }

      // พยายามจอง (ถ้าชน unique index จะได้ error กลับมา)
      const { error: insErr } = await supabase.from("reservations").insert({
        user_id: user.id,
        book_id: book.id,
        status: "reserved",
      });
      if (insErr) {
        // ถ้า error เกิดจาก unique index ก็บอกผู้ใช้ว่าเพิ่งมีคนจองไปแล้ว
        if (String(insErr.message).toLowerCase().includes("duplicate") ||
            String(insErr.message).toLowerCase().includes("unique")) {
          return Alert.alert("เล่มนี้ถูกจองแล้ว", "เพิ่งมีผู้ใช้คนอื่นจองไปก่อนหน้า");
        }
        throw insErr;
      }

      Alert.alert("สำเร็จ", `จอง: ${book.title}`);
      await fetchReserved(); // อัปเดตสถานะให้ UI ทันที
    } catch (e) {
      Alert.alert("จองไม่สำเร็จ", e.message ?? "เกิดข้อผิดพลาด");
    }
  };

  const renderItem = ({ item }) => {
    const isReserved = reservedSet.has(item.id);

    return (
      <View style={styles.card}>
        <Image
          source={{
            uri:
              item.image_url ||
              "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop",
          }}
          style={styles.cover}
        />
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text numberOfLines={1} style={styles.title}>{item.title}</Text>

            {/* สถานะ */}
            <View style={[styles.badge, isReserved ? styles.badgeRed : styles.badgeGreen]}>
              <Text style={[styles.badgeText, isReserved ? styles.badgeTextRed : styles.badgeTextGreen]}>
                {isReserved ? "ถูกจองแล้ว" : "ว่าง"}
              </Text>
            </View>
          </View>

          {!!item.category && <Text style={styles.category}>{item.category}</Text>}
          <Text style={styles.price}>{Number(item.price).toLocaleString()} บาท</Text>

          <TouchableOpacity
            style={[styles.reserveBtn, isReserved && { backgroundColor: "#c7c7cc" }]}
            disabled={isReserved}
            onPress={() => reserveBook(item)}
          >
            <Text style={styles.reserveText}>{isReserved ? "ไม่พร้อมจอง" : "จอง"}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { paddingTop: insets.top }]}>
      {/* ค้นหา */}
      <View style={styles.searchRow}>
        <TextInput
          placeholder="ค้นหาชื่อหนังสือ…"
          value={q}
          onChangeText={setQ}
          onSubmitEditing={loadAll}
          style={styles.search}
          returnKeyType="search"
        />
      </View>

      {/* หมวดหมู่ */}
      <View style={styles.catRow}>
        {CATEGORIES.map((c) => {
          const active = c === cat;
          return (
            <TouchableOpacity
              key={c}
              onPress={() => setCat(c)}
              style={[styles.catChip, active && styles.catChipActive]}
            >
              <Text style={[styles.catText, active && styles.catTextActive]}>{c}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* รายการ */}
      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={books}
          keyExtractor={(it) => String(it.id)}
          renderItem={renderItem}
          contentContainerStyle={{
            padding: 16,
            gap: 12,
            paddingBottom: insets.bottom + 100, // กันชนกับ custom tab bar ล่าง
          }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <Text style={{ textAlign: "center", color: "#999", marginTop: 40 }}>
              ไม่พบหนังสือตามเงื่อนไข
            </Text>
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f7fb" },

  searchRow: { paddingHorizontal: 16, paddingTop: 8 },
  search: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ececf4",
  },

  catRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#ece8ff",
    borderRadius: 16,
  },
  catChipActive: {
    backgroundColor: "#dad2ff",
    borderWidth: 1,
    borderColor: "#6f42c1",
  },
  catText: { color: "#5f5b8a", fontWeight: "600" },
  catTextActive: { color: "#4b2ca6" },

  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    gap: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  cover: { width: 90, height: 120, borderRadius: 10, backgroundColor: "#eee" },
  title: { fontSize: 16, fontWeight: "700", color: "#1f1d2b" },
  category: { color: "#6b64a0", marginTop: 2 },
  price: { color: "#0ea5e9", fontWeight: "800", marginTop: 6 },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeGreen: { backgroundColor: "#e8fbe8", borderColor: "#a7e3a7" },
  badgeRed: { backgroundColor: "#fde8e8", borderColor: "#f5b5b5" },
  badgeText: { fontSize: 12, fontWeight: "700" },
  badgeTextGreen: { color: "#15803d" },
  badgeTextRed: { color: "#b91c1c" },

  reserveBtn: {
    marginTop: "auto",
    alignSelf: "flex-start",
    backgroundColor: "#6f42c1",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  reserveText: { color: "#fff", fontWeight: "700" },
});
