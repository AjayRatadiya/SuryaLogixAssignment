import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

import ChartScreen from "../screens/ChartScreen";
import TableScreen from "../screens/TableScreen";

const Tab = createBottomTabNavigator();

export default function BottomTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarActiveTintColor: "#FF9800",
        tabBarInactiveTintColor: "#757575",

        tabBarStyle: {
          height: 65,
          paddingTop: 8,
          paddingBottom: 8,
        },

        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: "600",
        },

        tabBarIcon: ({ color, size }) => {
          let iconName;

          if (route.name === "Chart") {
            iconName = "show-chart";
          } else if (route.name === "Table") {
            iconName = "table-chart";
          }

          return (
            <MaterialIcons
              name={iconName}
              size={size}
              color={color}
            />
          );
        },
      })}
    >
      <Tab.Screen
        name="Chart"
        component={ChartScreen}
      />

      <Tab.Screen
        name="Table"
        component={TableScreen}
      />
    </Tab.Navigator>
  );
}