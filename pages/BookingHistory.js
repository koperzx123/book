// pages/BookingHistory.js
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../supabase";

export default function BookingHistory() {
  const insets = useSafeAreaInsets();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);

    // ดึง user ปัจจุบัน
    const { data: { user } = {} } = await supabase.auth.getUser();
    if (!user) {
      setRows([]);
      setLoading(false);
      return;
    }

    // ดึง reservations ของ user พร้อมข้อมูลหนังสือ (JOIN books ด้วย FK book_id)
    const { data, error } = await supabase
      .from("reservations")
      .select(
        `
        id,
        status,
        created_at,
        book:book_id (
          id, title, image_url, price, category
        )
      `
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error) setRows(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // รีโหลดเมื่อกลับเข้าหน้านี้
  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const renderItem = ({ item }) => {
    const b = item.book;
    return (
      <View style={styles.card}>
        <Image
          source={{
            uri:
              b?.image_url ||
              "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&auto=format&fit=crop",
          }}
          style={styles.cover}
        />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={styles.title}>
            {b?.title || "-"}
          </Text>
          <Text style={styles.meta}>
            {b?.category || "-"} • {Number(b?.price ?? 0).toLocaleString()} บาท
          </Text>
          <Text style={styles.status}>สถานะ: {item.status || "reserved"}</Text>
          <Text style={styles.time}>
            {item.created_at ? new Date(item.created_at).toLocaleString() : "-"}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { paddingTop: insets.top }]}>
        <View style={styles.center}>
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { paddingTop: insets.top }]}>
      <FlatList
        data={rows}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={{
          padding: 16,
          gap: 12,
          paddingBottom: insets.bottom + 100, // กันชนกับ custom tab bar ล่าง
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <Text style={styles.empty}>ยังไม่มีประวัติการจอง</Text>
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f7fb" },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  empty: { textAlign: "center", color: "#888", marginTop: 40 },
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
  meta: { color: "#6b64a0", marginTop: 2 },
  status: { color: "#0ea5e9", fontWeight: "700", marginTop: 6 },
  time: { color: "#999", marginTop: 4 },
});
