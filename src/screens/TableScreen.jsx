import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  StatusBar,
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
      <Text style={[styles.cell, styles.id]}>
        {item.id}
      </Text>

      <Text
        style={[styles.cell, styles.plant]}
        numberOfLines={1}
      >
        {item.plant}
      </Text>

      <Text
        style={[styles.cell, styles.city]}
        numberOfLines={1}
      >
        {item.city}
      </Text>

      <Text style={[styles.cell, styles.energy]}>
        {item.energy}
      </Text>

      <Text style={[styles.cell, styles.efficiency]}>
        {item.efficiency}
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
        <View style={styles.header}>
          <Text style={[styles.headerCell, styles.id]}>
            ID
          </Text>

          <Text style={[styles.headerCell, styles.plant]}>
            Plant
          </Text>

          <Text style={[styles.headerCell, styles.city]}>
            City
          </Text>

          <Text style={[styles.headerCell, styles.energy]}>
            Energy
          </Text>

          <Text
            style={[styles.headerCell, styles.efficiency]}
          >
            Eff.
          </Text>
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
  },

  id: {
    flex: 1,
    fontWeight: "600",
  },

  plant: {
    flex: 2.3,
  },

  city: {
    flex: 1.8,
  },

  energy: {
    flex: 1.2,
    fontWeight: "600",
    color: "#F57C00",
  },

  efficiency: {
    flex: 1,
    fontWeight: "700",
    color: "#2E7D32",
  },
});