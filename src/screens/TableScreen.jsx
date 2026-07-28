import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  StatusBar,
  ScrollView,
} from "react-native";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import solarData from "../services/solarData";

export default function TableScreen() {
  const renderItem = ({ item, index }) => (
    <View
      style={[
        styles.row,
        index % 2 === 0 ? styles.evenRow : styles.oddRow,
      ]}
    >
      <Text style={[styles.cell, styles.id]}>{item.id}</Text>
      <Text style={[styles.cell, styles.plant]} numberOfLines={1}>
        {item.plant}
      </Text>
      <Text style={[styles.cell, styles.city]} numberOfLines={1}>
        {item.city}
      </Text>
      <Text style={[styles.cell, styles.energy]}>
        {item.energy}
      </Text>
      <Text style={[styles.cell, styles.efficiency]}>
        {item.efficiency}
      </Text>
      <Text style={[styles.cell, styles.capacity]}>
        {item.capacity}
      </Text>
      <Text style={[styles.cell, styles.voltage]}>
        {item.voltage}
      </Text>
      <Text style={[styles.cell, styles.current]}>
        {item.current}
      </Text>
      <Text style={[styles.cell, styles.temperature]}>
        {item.temperature}
      </Text>
      <Text style={[styles.cell, styles.irradiance]}>
        {item.irradiance}
      </Text>
      <Text style={[styles.cell, styles.inverter]}>
        {item.inverter}
      </Text>
      <Text style={[styles.cell, styles.status]}>
        {item.status}
      </Text>
      <Text style={[styles.cell, styles.operator]} numberOfLines={1}>
        {item.operator}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar
        backgroundColor="#F5F7FA"
        barStyle="dark-content"
      />

      <View style={styles.titleContainer}>
        <MaterialIcons
          name="table-chart"
          size={32}
          color="#F9A825"
        />

        <View style={{ marginLeft: 10 }}>
          <Text style={styles.title}>
            Solar Plant Performance
          </Text>

          <Text style={styles.subtitle}>
            {solarData.length} Records
          </Text>
        </View>
      </View>

      <View style={styles.tableContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View style={{ minWidth: 1500 }}>
            <View style={styles.header}>
              <Text style={[styles.headerCell, styles.id]}>ID</Text>
              <Text style={[styles.headerCell, styles.plant]}>Plant</Text>
              <Text style={[styles.headerCell, styles.city]}>City</Text>
              <Text style={[styles.headerCell, styles.energy]}>Energy</Text>
              <Text style={[styles.headerCell, styles.efficiency]}>Eff.</Text>
              <Text style={[styles.headerCell, styles.capacity]}>Capacity</Text>
              <Text style={[styles.headerCell, styles.voltage]}>Voltage</Text>
              <Text style={[styles.headerCell, styles.current]}>Current</Text>
              <Text style={[styles.headerCell, styles.temperature]}>Temp</Text>
              <Text style={[styles.headerCell, styles.irradiance]}>Irradiance</Text>
              <Text style={[styles.headerCell, styles.inverter]}>Inverter</Text>
              <Text style={[styles.headerCell, styles.status]}>Status</Text>
              <Text style={[styles.headerCell, styles.operator]}>Operator</Text>
            </View>

            <FlatList
              data={solarData}
              renderItem={renderItem}
              keyExtractor={(item) => item.id}
              initialNumToRender={15}
              maxToRenderPerBatch={15}
              windowSize={10}
              removeClippedSubviews
              showsVerticalScrollIndicator={false}
            />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    paddingHorizontal: 16,
    paddingTop: (StatusBar.currentHeight || 0) + 12,
    paddingBottom: 12,
  },

  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#F9A825",
  },

  subtitle: {
    marginTop: 2,
    fontSize: 14,
    color: "#777",
  },

  tableContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },

  header: {
    flexDirection: "row",
    backgroundColor: "#F9A825",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },

  headerCell: {
    color: "#FFF",
    fontWeight: "700",
    textAlign: "center",
    fontSize: 13,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 52,
    borderBottomWidth: 1,
    borderBottomColor: "#ECECEC",
    paddingVertical: 6,
  },

  evenRow: {
    backgroundColor: "#FFFFFF",
  },

  oddRow: {
    backgroundColor: "#FAFAFA",
  },

  cell: {
    textAlign: "center",
    color: "#333",
    fontSize: 13,
    paddingHorizontal: 8,
  },

  id: {
    width: 70,
    fontWeight: "600",
  },

  plant: {
    width: 170,
  },

  city: {
    width: 120,
  },

  energy: {
    width: 110,
    fontWeight: "600",
    color: "#F57C00",
  },

  efficiency: {
    width: 90,
    fontWeight: "700",
    color: "#2E7D32",
  },

  capacity: {
    width: 110,
  },

  voltage: {
    width: 100,
  },

  current: {
    width: 100,
  },

  temperature: {
    width: 110,
  },

  irradiance: {
    width: 130,
  },

  inverter: {
    width: 120,
  },

  status: {
    width: 120,
    fontWeight: "600",
  },

  operator: {
    width: 170,
  },
});