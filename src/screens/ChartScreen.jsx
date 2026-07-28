import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { LineChart } from 'react-native-chart-kit';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_HEIGHT = 270;
const BASE_CHART_WIDTH = SCREEN_WIDTH - 56;
const ORANGE = '#F59E0B';
const MIN_SCALE = 1;
const MAX_SCALE = 4;

const PREVIEW_HEIGHT = 60;
const HANDLE_SIZE = 26;
const MIN_WINDOW_FRACTION = 0.15;

const RANGES = ['1D', '7D', '1M', '3M', '1Y', 'All'];

const DATASETS = {
  '1D': {
    labels: ['12AM', '4AM', '8AM', '12PM', '4PM', '8PM'],
    dates: ['12:00 AM', '4:00 AM', '8:00 AM', '12:00 PM', '4:00 PM', '8:00 PM'],
    values: [0, 15, 420, 980, 860, 120],
  },
  '7D': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    dates: [
      'Mon, May 19',
      'Tue, May 20',
      'Wed, May 21',
      'Thu, May 22',
      'Fri, May 23',
      'Sat, May 24',
      'Sun, May 25',
    ],
    values: [980, 1120, 1245, 1180, 1320, 1260, 1410],
  },
  '1M': {
    labels: ['W1', 'W2', 'W3', 'W4'],
    dates: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    values: [6800, 7350, 7100, 7600],
  },
  '3M': {
    labels: ['Mar', 'Apr', 'May'],
    dates: ['March', 'April', 'May'],
    values: [26500, 28900, 31200],
  },
  '1Y': {
    labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
    dates: [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ],
    values: [
      18200, 19800, 24500, 27100, 31200, 33400,
      34900, 33800, 29600, 25200, 20100, 17800,
    ],
  },
  All: {
    labels: ['2022', '2023', '2024', '2025', '2026'],
    dates: ['2022', '2023', '2024', '2025', '2026'],
    values: [248000, 271000, 295000, 312000, 158000],
  },
};

function clamp(val, min, max) {
  'worklet';
  return Math.min(Math.max(val, min), max);
}

export default function ChartScreen() {
  const [selectedRange, setSelectedRange] = useState('7D');
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);

  const leftX = useSharedValue(HANDLE_SIZE / 2);
  const rightX = useSharedValue(BASE_CHART_WIDTH - HANDLE_SIZE / 2);
  const startLeftX = useSharedValue(0);
  const startRightX = useSharedValue(0);

  const dataset = DATASETS[selectedRange];

  const chartData = useMemo(
    () => ({
      labels: dataset.labels,
      datasets: [{ data: dataset.values, strokeWidth: 3 }],
    }),
    [dataset],
  );

  const activePoint =
    selectedPoint ?? {
      index: dataset.values.length - 1,
      value: dataset.values[dataset.values.length - 1],
      x: null,
      y: null,
    };

  const resetTransform = () => {
    scale.value = withTiming(1);
    savedScale.value = 1;
    translateX.value = withTiming(0);
    savedTranslateX.value = 0;
    leftX.value = withTiming(HANDLE_SIZE / 2);
    rightX.value = withTiming(BASE_CHART_WIDTH - HANDLE_SIZE / 2);
  };

  useEffect(() => {
    resetTransform();
  }, [selectedRange]);

  const handleRangeChange = range => {
    setSelectedRange(range);
    setSelectedPoint(null);
  };

  const applyBrushToChart = () => {
    'worklet';
    const start = leftX.value / BASE_CHART_WIDTH;
    const end = rightX.value / BASE_CHART_WIDTH;
    const windowSize = Math.max(end - start, MIN_WINDOW_FRACTION);
    const newScale = clamp(1 / windowSize, MIN_SCALE, MAX_SCALE);
    const center = (start + end) / 2;
    const newTranslate = (0.5 - center) * BASE_CHART_WIDTH * newScale;
    scale.value = newScale;
    savedScale.value = newScale;
    translateX.value = newTranslate;
    savedTranslateX.value = newTranslate;
  };

  const pinchGesture = Gesture.Pinch()
    .onUpdate(e => {
      scale.value = clamp(savedScale.value * e.scale, MIN_SCALE, MAX_SCALE);
    })
    .onEnd(() => {
      savedScale.value = scale.value;
    });

  const panGesture = Gesture.Pan()
    .onUpdate(e => {
      const maxOffset = (BASE_CHART_WIDTH * (scale.value - 1)) / 2;
      translateX.value = clamp(
        savedTranslateX.value + e.translationX,
        -maxOffset,
        maxOffset,
      );
    })
    .onEnd(() => {
      savedTranslateX.value = translateX.value;
    });

  const composedChartGesture = Gesture.Simultaneous(pinchGesture, panGesture);

  const animatedChartStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { scale: scale.value }],
  }));

  const leftHandleGesture = Gesture.Pan()
    .onStart(() => {
      startLeftX.value = leftX.value;
    })
    .onUpdate(e => {
      const maxLeft = rightX.value - BASE_CHART_WIDTH * MIN_WINDOW_FRACTION;
      leftX.value = clamp(startLeftX.value + e.translationX, 0, maxLeft);
      applyBrushToChart();
    });

  const rightHandleGesture = Gesture.Pan()
    .onStart(() => {
      startRightX.value = rightX.value;
    })
    .onUpdate(e => {
      const minRight = leftX.value + BASE_CHART_WIDTH * MIN_WINDOW_FRACTION;
      rightX.value = clamp(
        startRightX.value + e.translationX,
        minRight,
        BASE_CHART_WIDTH,
      );
      applyBrushToChart();
    });

  const leftHandleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: leftX.value - HANDLE_SIZE / 2 }],
  }));

  const rightHandleStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: rightX.value - HANDLE_SIZE / 2 }],
  }));

  const selectionBandStyle = useAnimatedStyle(() => ({
    left: leftX.value,
    width: Math.max(rightX.value - leftX.value, 0),
  }));

  const zoomIn = () => {
    const next = clamp(scale.value + 0.5, MIN_SCALE, MAX_SCALE);
    scale.value = withTiming(next);
    savedScale.value = next;
  };

  const zoomOut = () => {
    const next = clamp(scale.value - 0.5, MIN_SCALE, MAX_SCALE);
    scale.value = withTiming(next);
    savedScale.value = next;
    if (next === MIN_SCALE) {
      translateX.value = withTiming(0);
      savedTranslateX.value = 0;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar backgroundColor="#F5F7FA" barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.company}>SuryaLogix</Text>
          <Text style={styles.subtitle}>Solar Monitoring Dashboard</Text>
          <Text style={styles.lastUpdated}>Updated 2 mins ago</Text>
        </View>

        <View style={styles.logoCircle}>
          <MaterialIcons name="solar-power" size={32} color={ORANGE} />
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardTopRow}>
          <View>
            <Text style={styles.chartHeading}>Daily Solar Generation</Text>
            <Text style={styles.chartSubHeading}>
              {selectedRange === '7D' ? 'Last 7 Days' : `Range: ${selectedRange}`}
            </Text>
          </View>
        </View>

        <View style={styles.controlsRow}>
          <TouchableOpacity style={styles.iconButton} onPress={zoomIn}>
            <MaterialIcons name="zoom-in" size={20} color="#444" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={zoomOut}>
            <MaterialIcons name="zoom-out" size={20} color="#444" />
          </TouchableOpacity>
          <View>
            <TouchableOpacity
              style={styles.dropdown}
              onPress={() => setDropdownOpen(open => !open)}
              activeOpacity={0.7}
            >
              <Text style={styles.dropdownText}>{selectedRange}</Text>
              <MaterialIcons
                name={dropdownOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                size={18}
                color="#444"
              />
            </TouchableOpacity>

            {dropdownOpen && (
              <View style={styles.dropdownMenu}>
                {RANGES.map(r => (
                  <TouchableOpacity
                    key={r}
                    style={styles.dropdownMenuItem}
                    onPress={() => {
                      handleRangeChange(r);
                      setDropdownOpen(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.dropdownMenuItemText,
                        selectedRange === r && styles.dropdownMenuItemTextActive,
                      ]}
                    >
                      {r}
                    </Text>
                    {selectedRange === r && (
                      <MaterialIcons name="check" size={16} color={ORANGE} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>

        <Text style={styles.kwhLabel}>kWh</Text>

        <View style={styles.chartClip}>
          <GestureDetector gesture={composedChartGesture}>
            <Animated.View style={animatedChartStyle}>
              <LineChart
                data={chartData}
                width={BASE_CHART_WIDTH}
                height={CHART_HEIGHT}
                withInnerLines
                withOuterLines={false}
                withShadow={false}
                bezier
                fromZero={false}
                onDataPointClick={({ index, value, x, y }) =>
                  setSelectedPoint({ index, value, x, y })
                }
                chartConfig={{
                  backgroundGradientFrom: '#fff',
                  backgroundGradientTo: '#fff',
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(245,158,11,${opacity})`,
                  labelColor: (opacity = 1) => `rgba(107,114,128,${opacity})`,
                  propsForDots: { r: '5', strokeWidth: '2', stroke: ORANGE },
                  propsForBackgroundLines: { stroke: '#EEE', strokeDasharray: '4' },
                  fillShadowGradient: ORANGE,
                  fillShadowGradientOpacity: 0.25,
                }}
                style={styles.chart}
              />

              {activePoint.x != null && (
                <>
                  <View
                    pointerEvents="none"
                    style={[
                      styles.dashedLine,
                      {
                        left: activePoint.x,
                        top: activePoint.y,
                        height: CHART_HEIGHT - activePoint.y - 30,
                      },
                    ]}
                  />
                  <View
                    pointerEvents="none"
                    style={[
                      styles.tooltip,
                      {
                        left: Math.max(8, activePoint.x - 65),
                        top: Math.max(0, activePoint.y - 60),
                      },
                    ]}
                  >
                    <Text style={styles.tooltipDate}>
                      {dataset.dates[activePoint.index]}
                    </Text>
                    <View style={styles.tooltipValueRow}>
                      <View style={styles.tooltipDot} />
                      <Text style={styles.tooltipValue}>
                        {activePoint.value.toLocaleString()} kWh
                      </Text>
                    </View>
                  </View>
                </>
              )}
            </Animated.View>
          </GestureDetector>
        </View>

        <View style={styles.miniPreview}>
          <LineChart
            data={{ labels: [], datasets: [{ data: dataset.values }] }}
            width={BASE_CHART_WIDTH}
            height={PREVIEW_HEIGHT}
            withDots={false}
            withInnerLines={false}
            withOuterLines={false}
            withHorizontalLabels={false}
            withVerticalLabels={false}
            bezier
            chartConfig={{
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              color: (opacity = 1) => `rgba(245,158,11,${opacity})`,
              fillShadowGradient: ORANGE,
              fillShadowGradientOpacity: 0.15,
            }}
            style={styles.miniChart}
          />

          <Animated.View
            pointerEvents="none"
            style={[styles.selectionBand, selectionBandStyle]}
          />

          <GestureDetector gesture={leftHandleGesture}>
            <Animated.View style={[styles.miniHandle, leftHandleStyle]}>
              <MaterialIcons name="drag-indicator" size={16} color="#999" />
            </Animated.View>
          </GestureDetector>

          <GestureDetector gesture={rightHandleGesture}>
            <Animated.View style={[styles.miniHandle, rightHandleStyle]}>
              <MaterialIcons name="drag-indicator" size={16} color="#999" />
            </Animated.View>
          </GestureDetector>
        </View>

        <View style={styles.rangeRow}>
          {RANGES.map(r => (
            <TouchableOpacity
              key={r}
              onPress={() => handleRangeChange(r)}
              style={[styles.rangePill, selectedRange === r && styles.rangePillActive]}
            >
              <Text
                style={[styles.rangeText, selectedRange === r && styles.rangeTextActive]}
              >
                {r}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },

  header: {
    marginTop: 10,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  company: {
    fontSize: 28,
    fontWeight: '800',
    color: ORANGE,
  },

  subtitle: {
    marginTop: 6,
    fontSize: 16,
    color: '#374151',
    fontWeight: '600',
  },

  lastUpdated: {
    marginTop: 6,
    fontSize: 13,
    color: '#9CA3AF',
  },

  logoCircle: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
  },

  card: {
    marginHorizontal: 14,
    marginTop: 20,
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,

    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 6,
  },

  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  chartHeading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },

  chartSubHeading: {
    marginTop: 4,
    fontSize: 14,
    color: '#9CA3AF',
  },

  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 6,
  },

  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },

  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginLeft: 8,
  },

  dropdownText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
    marginRight: 2,
  },

  dropdownMenu: {
    position: 'absolute',
    top: 42,
    right: 0,
    width: 110,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 4,
    zIndex: 20,

    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },

  dropdownMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },

  dropdownMenuItemText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },

  dropdownMenuItemTextActive: {
    color: ORANGE,
    fontWeight: '700',
  },

  kwhLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: ORANGE,
    marginBottom: 4,
  },

  chartClip: {
    width: BASE_CHART_WIDTH,
    height: CHART_HEIGHT,
    overflow: 'hidden',
    borderRadius: 12,
  },

  chart: {
    borderRadius: 12,
  },

  dashedLine: {
    position: 'absolute',
    width: 1,
    borderLeftWidth: 1,
    borderLeftColor: ORANGE,
    borderStyle: 'dashed',
  },

  tooltip: {
    position: 'absolute',
    backgroundColor: '#111827',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 130,
  },

  tooltipDate: {
    color: '#F9FAFB',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },

  tooltipValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  tooltipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: ORANGE,
    marginRight: 6,
  },

  tooltipValue: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },

  miniPreview: {
    marginTop: 16,
    height: PREVIEW_HEIGHT,
    width: BASE_CHART_WIDTH,
    borderRadius: 14,
    backgroundColor: '#FAFAFA',
    overflow: 'hidden',
    justifyContent: 'center',
  },

  miniChart: {
    borderRadius: 14,
  },

  selectionBand: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(245,158,11,0.12)',
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: ORANGE,
  },

  miniHandle: {
    position: 'absolute',
    top: '50%',
    marginTop: -(HANDLE_SIZE / 2),
    width: HANDLE_SIZE,
    height: HANDLE_SIZE,
    borderRadius: HANDLE_SIZE / 2,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },

  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },

  rangePill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },

  rangePillActive: {
    backgroundColor: '#FFF3E0',
  },

  rangeText: {
    color: '#6B7280',
    fontWeight: '600',
    fontSize: 13,
  },

  rangeTextActive: {
    color: ORANGE,
    fontWeight: '800',
  },
});
