// AuthContext.js
import React, { createContext, useEffect, useState } from "react";
import { supabase } from "./supabase";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // โหลด session ตอนเปิดแอป
    (async () => {
      const { data } = await supabase.auth.getSession();
      setUser(data?.session?.user ?? null);
      setLoading(false);
    })();

    // ติดตามการเปลี่ยนสถานะ login/logout
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = {
    user,
    loading,
    // เข้าสู่ระบบ
    signIn: async ({ email, password }) => {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    // สมัครสมาชิก
    signUp: async ({ email, password }) => {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
    },
    // ออกจากระบบ
    signOut: async () => {
      await supabase.auth.signOut();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
