// navigation/TabNavigation.js
import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import CustomTabBar from "./CustomTabBar";

import Home from "../pages/Home";
import ReserveScreen from "../pages/ReserveScreen";
import BookRegister from "../pages/BookRegister";
import BookingHistory from "../pages/BookingHistory";
import UserInfo from "../pages/UserInfo";

const Tab = createBottomTabNavigator();

export default function TabNavigation() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{ headerShown: false, tabBarStyle: { display: "none" } }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tab.Screen name="Reserve" component={ReserveScreen} />
      <Tab.Screen name="History" component={BookingHistory} />
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="BookRegister" component={BookRegister} />
      <Tab.Screen name="Profile" component={UserInfo} />
    </Tab.Navigator>
  );
}
