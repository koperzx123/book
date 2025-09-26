// pages/Home.js
import React, { useEffect, useState, useMemo } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "../supabase";

export default function Home() {
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(true);
  const [books, setBooks] = useState([]); // [{id, category}, ...]
  const [reservationsCount, setReservationsCount] = useState(null); // number | null

  // ดึงข้อมูลจริงจาก Supabase
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);

        // ดึงหนังสือทั้งหมด (เอาเฉพาะ field ที่ต้องใช้)
        const { data: booksData, error: booksErr } = await supabase
          .from("books")
          .select("id, category")
          .order("created_at", { ascending: false });

        if (booksErr) throw booksErr;
        setBooks(booksData || []);

        // พยายามดึงจำนวนการจองสำเร็จ (ถ้ามีตาราง reservations)
        // ถ้าไม่มีตารางนี้ จะจับ error แล้วเซ็ตเป็น null
        const { count: resCount, error: resErr } = await supabase
          .from("reservations")
          .select("*", { count: "exact", head: true })
          .eq("status", "confirmed"); // ปรับตามสคีมาของคุณได้

        if (!resErr) setReservationsCount(resCount ?? 0);
        else setReservationsCount(null);
      } catch (e) {
        // ถ้า error ก็ยังแสดงข้อมูลหนังสือได้ตามปกติ
        setReservationsCount(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // สรุปจำนวนจริงของแต่ละหมวด
  const counts = useMemo(() => {
    const byCat = { "นิยาย": 0, "การศึกษา": 0, "ธุรกิจ": 0 };
    for (const b of books) {
      if (byCat[b.category] !== undefined) byCat[b.category]++;
    }
    const total = books.length;
    return { ...byCat, ทั้งหมด: total, total };
  }, [books]);

  return (
    <SafeAreaView style={[styles.safe, { paddingTop: insets.top }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* ฟีเจอร์การใช้งาน */}
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <Ionicons name="checkmark-circle" size={28} color="#22c55e" />
            <Text style={styles.cardTitle}>จองง่าย</Text>
            <Text style={styles.cardDesc}>จองหนังสือได้ทันทีพร้อมรหัสยืนยัน</Text>
          </View>
          <View style={styles.card}>
            <Ionicons name="search" size={28} color="#3b82f6" />
            <Text style={styles.cardTitle}>ค้นหาเร็ว</Text>
            <Text style={styles.cardDesc}>ค้นหาหนังสือจากชื่อหรือหมวดหมู่</Text>
          </View>
          <View style={styles.card}>
            <MaterialIcons name="event-note" size={28} color="#a855f7" />
            <Text style={styles.cardTitle}>จัดการง่าย</Text>
            <Text style={styles.cardDesc}>ติดตามการจองและคืนหนังสือ</Text>
          </View>
        </View>

        {/* หมวดหมู่ยอดนิยม (จำนวนจริง) */}
        <Text style={styles.sectionTitle}>หมวดหมู่ยอดนิยม</Text>
        <View style={styles.categoryRow}>
          <LinearGradient colors={["#f472b6", "#ec4899"]} style={styles.category}>
            <Text style={styles.categoryText}>นิยาย</Text>
            <Text style={styles.categoryCount}>
              {loading ? "…" : `${counts["นิยาย"]} เล่ม`}
            </Text>
          </LinearGradient>
          <LinearGradient colors={["#34d399", "#10b981"]} style={styles.category}>
            <Text style={styles.categoryText}>การศึกษา</Text>
            <Text style={styles.categoryCount}>
              {loading ? "…" : `${counts["การศึกษา"]} เล่ม`}
            </Text>
          </LinearGradient>
          <LinearGradient colors={["#facc15", "#f59e0b"]} style={styles.category}>
            <Text style={styles.categoryText}>ธุรกิจ</Text>
            <Text style={styles.categoryCount}>
              {loading ? "…" : `${counts["ธุรกิจ"]} เล่ม`}
            </Text>
          </LinearGradient>
          <LinearGradient colors={["#a78bfa", "#8b5cf6"]} style={styles.category}>
            <Text style={styles.categoryText}>ทั้งหมด</Text>
            <Text style={styles.categoryCount}>
              {loading ? "…" : `${counts["ทั้งหมด"]} เล่ม`}
            </Text>
          </LinearGradient>
        </View>

        {/* สถิติการใช้งาน (จำนวนจริง) */}
        <Text style={styles.sectionTitle}>สถิติการใช้งาน</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={[styles.statNumber, { color: "#2563eb" }]}>
              {loading ? "…" : counts.total}
            </Text>
            <Text>หนังสือทั้งหมด</Text>
          </View>

          {/* แสดงการจองสำเร็จ เฉพาะถ้าดึงได้จริง */}
          {reservationsCount !== null && (
            <View style={styles.statBox}>
              <Text style={[styles.statNumber, { color: "#16a34a" }]}>
                {loading ? "…" : reservationsCount}
              </Text>
              <Text>การจองสำเร็จ</Text>
            </View>
          )}

          {/* กล่องที่สาม: แสดงหมวดที่มีมากที่สุดจากข้อมูลจริง */}
          <View style={styles.statBox}>
            <Text style={[styles.statNumber, { color: "#9333ea" }]}>
              {loading
                ? "…"
                : Math.max(counts["นิยาย"], counts["การศึกษา"], counts["ธุรกิจ"]) || 0}
            </Text>
            <Text>
              {loading
                ? "หมวดที่มากสุด"
                : (() => {
                    const entries = [
                      ["นิยาย", counts["นิยาย"]],
                      ["การศึกษา", counts["การศึกษา"]],
                      ["ธุรกิจ", counts["ธุรกิจ"]],
                    ];
                    entries.sort((a, b) => b[1] - a[1]);
                    return entries[0][1] > 0 ? `มากสุด: ${entries[0][1]} เล่ม` : "ยังไม่มีข้อมูล";
                  })()}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f9fafb" },
  container: { flex: 1 },
  sectionTitle: { fontSize: 18, fontWeight: "600", margin: 16 },

  // ฟีเจอร์บนสุด
  cardRow: { flexDirection: "row", justifyContent: "space-around", marginVertical: 16 },
  card: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    width: 100,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  cardTitle: { fontWeight: "bold", marginTop: 6 },
  cardDesc: { fontSize: 12, textAlign: "center", color: "#555" },

  // หมวดหมู่
  categoryRow: { flexDirection: "row", justifyContent: "space-around", marginBottom: 16 },
  category: { borderRadius: 12, padding: 12, alignItems: "center", width: 80 },
  categoryText: { color: "white", fontWeight: "bold" },
  categoryCount: { color: "white", fontSize: 12 },

  // สถิติ
  statsRow: { flexDirection: "row", justifyContent: "space-around", marginBottom: 20 },
  statBox: { alignItems: "center", width: 110 },
  statNumber: { fontSize: 20, fontWeight: "bold" },
});
