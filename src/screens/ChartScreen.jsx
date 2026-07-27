import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  StatusBar,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

const screenWidth = Dimensions.get("window").width;

const chartData = {
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  datasets: [
    {
         data: [980, 1120, 1245, 1180, 1320, 1260, 1410],
      strokeWidth: 3,
    },
  ],
};

export default function ChartScreen() {
  return (
    <>
      <StatusBar
         backgroundColor="#F5F7FA"
        barStyle="dark-content"
      />

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}

        <View style={styles.header}>
          <View>
            <Text style={styles.company}>
              ☀️ SuryaLogix
            </Text>

            <Text style={styles.subtitle}>
              Solar Monitoring Dashboard
            </Text>

            <Text style={styles.lastUpdated}>
              Updated 2 mins ago
            </Text>
          </View>

          <View style={styles.logoCircle}>
            <MaterialIcons
              name="solar-power"
              size={34}
               color="#F9A825"
            />
          </View>
        </View>

        {/* Chart */}

        <View style={styles.chartContainer}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartHeading}>
                Daily Solar Generation
              </Text>

              <Text style={styles.chartSubHeading}>
                Last 7 Days
              </Text>
            </View>

            <MaterialIcons
              name="show-chart"
              size={26}
              color="#F9A825"
            />
          </View>

          <LineChart
            data={chartData}
            width={screenWidth - 56}
            height={205}
            yAxisSuffix=" kWh"
            bezier
            chartConfig={{
               backgroundGradientFrom: "#fff",
              backgroundGradientTo: "#fff",
              decimalPlaces: 0,

              color: (opacity = 1) =>
                `rgba(249,168,37,${opacity})`,

              labelColor: (opacity = 1) =>
                `rgba(80,80,80,${opacity})`,

              propsForDots: {
                r: "5",
                strokeWidth: "2",
                stroke: "#F9A825",
              },
            }}
            style={styles.chart}
          />
        </View>

        {/* Cards */}

        <View style={styles.summaryContainer}>
          <View style={styles.row}>
            <View style={styles.card}>
              <View style={styles.iconBoxOrange}>
                <MaterialIcons
                  name="bolt"
                  size={24}
                  color="#FF9800"
                />
              </View>

              <Text style={styles.cardTitle}>
                Today's Energy
              </Text>

              <Text style={styles.cardValue}>
                1,245 kWh
              </Text>

              <Text style={styles.cardTrendGreen}>
                ↑ 5% from yesterday
              </Text>
            </View>

            <View style={styles.card}>
              <View style={styles.iconBoxGreen}>
                <MaterialIcons
                  name="trending-up"
                  size={24}
                  color="#4CAF50"
                />
              </View>

              <Text style={styles.cardTitle}>
                Efficiency
              </Text>

              <Text style={styles.cardValue}>
                96.8%
              </Text>

              <Text style={styles.cardTrendGreen}>
                Excellent
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.card}>
              <View style={styles.iconBoxBlue}>
                <MaterialIcons
                  name="electrical-services"
                  size={24}
                  color="#1976D2"
                />
              </View>

              <Text style={styles.cardTitle}>
                Inverters
              </Text>

              <Text style={styles.cardValue}>
                18 Active
              </Text>

              <Text style={styles.cardTrendBlue}>
                Healthy Status
              </Text>
            </View>

            <View style={styles.card}>
              <View style={styles.iconBoxYellow}>
                <MaterialIcons
                  name="wb-sunny"
                  size={24}
                  color="#FFC107"
                />
              </View>

              <Text style={styles.cardTitle}>
                Weather
              </Text>

              <Text style={styles.cardValue}>
                Sunny
              </Text>

              <Text style={styles.cardTrendOrange}>
                31°C
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    paddingHorizontal: 16,
    paddingTop: (StatusBar.currentHeight || 0) + 12,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
  },

  company: {
    fontSize: 30,
    fontWeight: "800",
    color: "#F9A825",
    letterSpacing: 0.4,
  },

  subtitle: {
    marginTop: 4,
    fontSize: 17,
    color: "#555",
    fontWeight: "500",
  },

  lastUpdated: {
    marginTop: 10,
    fontSize: 13,
    color: "#9A9A9A",
  },

  logoCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#FFF8E1",
    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#F9A825",
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },

  chartContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 18,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },

  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  chartHeading: {
    fontSize: 21,
    fontWeight: "700",
    color: "#222",
  },

  chartSubHeading: {
    marginTop: 3,
    fontSize: 14,
    color: "#777",
  },

  chart: {
    borderRadius: 18,
  },

  summaryContainer: {
    marginTop: 24,
    marginBottom: 30,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },

  card: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,

    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },

  iconBoxOrange: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFF3E0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  iconBoxGreen: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E8F5E9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  iconBoxBlue: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E3F2FD",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  iconBoxYellow: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFF8E1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },

  cardTitle: {
    fontSize: 14,
    color: "#8A8A8A",
    fontWeight: "500",
  },

  cardValue: {
    marginTop: 8,
    fontSize: 25,
    fontWeight: "800",
    color: "#222",
  },

  cardTrendGreen: {
    marginTop: 8,
    color: "#43A047",
    fontSize: 13,
    fontWeight: "600",
  },

  cardTrendBlue: {
    marginTop: 8,
    color: "#1976D2",
    fontSize: 13,
    fontWeight: "600",
  },

  cardTrendOrange: {
    marginTop: 8,
    color: "#FB8C00",
    fontSize: 13,
    fontWeight: "600",
  },
});