// navigation/index.js
import React, { useContext } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityIndicator, View } from "react-native";
import { AuthContext } from "../AuthContext";

import LoginScreen from "../login/login";
import RegisterScreen from "../login/register";
import TabNavigation from "./TabNavigation";  // <-- ใช้แทน Home เดิม

const Stack = createNativeStackNavigator();

export default function RootNavigation() {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main" component={TabNavigation} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ title: "เข้าสู่ระบบ" }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: "สมัครสมาชิก" }}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}
