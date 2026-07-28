import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Platform,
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
const CHART_HEIGHT = 380;
const Y_AXIS_WIDTH = 48;
const BASE_CHART_WIDTH = SCREEN_WIDTH - 48 - Y_AXIS_WIDTH;

const PRIMARY = '#F59E0B';
const PRIMARY_LIGHT = '#FFFBEB';
const PRIMARY_SOFT_BG = 'rgba(245, 158, 11, 0.08)';
const TEXT_DARK = '#0F172A';
const TEXT_MUTED = '#64748B';
const BORDER_COLOR = '#F1F5F9';

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const PREVIEW_HEIGHT = 44;
const HANDLE_SIZE = 22;
const MIN_WINDOW_FRACTION = 0.2;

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

export default function PremiumChartScreen() {
  const [selectedRange, setSelectedRange] = useState('7D');
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const translateX = useSharedValue(0);
  const savedTranslateX = useSharedValue(0);

  const leftX = useSharedValue(0);
  const rightX = useSharedValue(BASE_CHART_WIDTH);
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

  const maxVal = Math.max(...dataset.values);
  const yAxisTicks = useMemo(() => {
    return [
      Math.round(maxVal),
      Math.round(maxVal * 0.75),
      Math.round(maxVal * 0.5),
      Math.round(maxVal * 0.25),
      0,
    ];
  }, [maxVal]);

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
    leftX.value = withTiming(0);
    rightX.value = withTiming(BASE_CHART_WIDTH);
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
    .onStart(() => {
      savedTranslateX.value = translateX.value;
    })
    .onUpdate(e => {
      const maxOffset = (BASE_CHART_WIDTH * (scale.value - 1)) / 2 + 50;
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
    transform: [{ translateX: translateX.value }, { scaleX: scale.value }],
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
      <StatusBar backgroundColor="#F8FAFC" barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.company}>SuryaLogix</Text>
          <Text style={styles.subtitle}>Solar Monitoring Dashboard</Text>
          <View style={styles.liveBadgeRow}>
            <View style={styles.liveDot} />
            <Text style={styles.lastUpdated}>Updated 2 mins ago</Text>
          </View>
        </View>

        <View style={styles.logoCircle}>
          <MaterialIcons name="solar-power" size={28} color={PRIMARY} />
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

          <View style={styles.controlsRow}>
            <TouchableOpacity style={styles.iconButton} onPress={zoomIn}>
              <MaterialIcons name="add" size={18} color={TEXT_DARK} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={zoomOut}>
              <MaterialIcons name="remove" size={18} color={TEXT_DARK} />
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
                  size={16}
                  color={TEXT_DARK}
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
                        <MaterialIcons name="check" size={14} color={PRIMARY} />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          </View>
        </View>

        <Text style={styles.kwhLabel}>kWh</Text>

        <View style={styles.graphWrapper}>
          <View style={styles.yAxisContainer}>
            {yAxisTicks.map((tick, i) => (
              <Text key={i} style={styles.yAxisLabel}>
                {tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick}
              </Text>
            ))}
          </View>

          <View style={styles.chartClip}>
            <GestureDetector gesture={composedChartGesture}>
              <Animated.View style={animatedChartStyle}>
                <LineChart
                  data={chartData}
                  width={BASE_CHART_WIDTH + Y_AXIS_WIDTH}
                  height={CHART_HEIGHT}
                  withInnerLines
                  withOuterLines={false}
                  withVerticalLabels={false}
                  withHorizontalLabels={false}
                  withShadow={true}
                  bezier
                  fromZero
                  onDataPointClick={({ index, value, x, y }) =>
                    setSelectedPoint({ index, value, x, y })
                  }
                  chartConfig={{
                    backgroundColor: '#FFFFFF',
                    backgroundGradientFrom: '#FFFFFF',
                    backgroundGradientTo: '#FFFFFF',
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(245, 158, 11, ${opacity})`,
                    labelColor: () => TEXT_MUTED,
                    style: { borderRadius: 16 },
                    propsForDots: {
                      r: '5',
                      strokeWidth: '2.5',
                      stroke: '#FFFFFF',
                      fill: PRIMARY,
                    },
                    propsForBackgroundLines: {
                      stroke: '#F1F5F9',
                      strokeDasharray: '0',
                    },
                    fillShadowGradientFrom: PRIMARY,
                    fillShadowGradientFromOpacity: 0.35,
                    fillShadowGradientTo: PRIMARY,
                    fillShadowGradientToOpacity: 0.0,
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
                          left: activePoint.x - 40,
                          top: activePoint.y,
                          height: CHART_HEIGHT - activePoint.y - 20,
                        },
                      ]}
                    />

                    <View
                      pointerEvents="none"
                      style={[
                        styles.activePointGlow,
                        {
                          left: activePoint.x - 46,
                          top: activePoint.y - 6,
                        },
                      ]}
                    />

                    <View
                      pointerEvents="none"
                      style={[
                        styles.tooltip,
                        {
                          left: Math.max(0, activePoint.x - 90),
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
        </View>

        <View style={styles.xAxisContainer}>
          {dataset.labels.map((lbl, idx) => (
            <Text key={idx} style={styles.xAxisLabel}>
              {lbl}
            </Text>
          ))}
        </View>

        <View style={styles.miniPreview}>
          <LineChart
            data={{ labels: [], datasets: [{ data: dataset.values }] }}
            width={BASE_CHART_WIDTH + Y_AXIS_WIDTH}
            height={PREVIEW_HEIGHT}
            withDots={false}
            withInnerLines={false}
            withOuterLines={false}
            withHorizontalLabels={false}
            withVerticalLabels={false}
            bezier
            chartConfig={{
              backgroundGradientFrom: '#F8FAFC',
              backgroundGradientTo: '#F8FAFC',
              color: (opacity = 1) => `rgba(245, 158, 11, ${opacity})`,
              fillShadowGradientFrom: PRIMARY,
              fillShadowGradientFromOpacity: 0.2,
              fillShadowGradientTo: PRIMARY,
              fillShadowGradientToOpacity: 0.02,
            }}
            style={styles.miniChart}
          />

          <Animated.View
            pointerEvents="none"
            style={[styles.selectionBand, selectionBandStyle]}
          />

          <GestureDetector gesture={leftHandleGesture}>
            <Animated.View style={[styles.miniHandle, leftHandleStyle]}>
              <View style={styles.handlePill} />
            </Animated.View>
          </GestureDetector>

          <GestureDetector gesture={rightHandleGesture}>
            <Animated.View style={[styles.miniHandle, rightHandleStyle]}>
              <View style={styles.handlePill} />
            </Animated.View>
          </GestureDetector>
        </View>

        <View style={styles.rangeRow}>
          {RANGES.map(r => (
            <TouchableOpacity
              key={r}
              onPress={() => handleRangeChange(r)}
              style={[
                styles.rangePill,
                selectedRange === r && styles.rangePillActive,
              ]}
            >
              <Text
                style={[
                  styles.rangeText,
                  selectedRange === r && styles.rangeTextActive,
                ]}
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
    backgroundColor: '#F8FAFC',
  },
  header: {
    marginTop: 8,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  company: {
    fontSize: 26,
    fontWeight: '800',
    color: TEXT_DARK,
    letterSpacing: -0.5,
  },
  subtitle: {
    marginTop: 1,
    fontSize: 13,
    color: TEXT_MUTED,
    fontWeight: '500',
  },
  liveBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    marginRight: 6,
  },
  lastUpdated: {
    fontSize: 11,
    color: TEXT_MUTED,
    fontWeight: '500',
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: PRIMARY_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.15)',
  },
  card: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: BORDER_COLOR,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.04,
        shadowRadius: 16,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chartHeading: {
    fontSize: 17,
    fontWeight: '700',
    color: TEXT_DARK,
    letterSpacing: -0.3,
  },
  chartSubHeading: {
    marginTop: 2,
    fontSize: 12,
    color: TEXT_MUTED,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginLeft: 6,
  },
  dropdownText: {
    fontSize: 12,
    fontWeight: '700',
    color: TEXT_DARK,
    marginRight: 2,
  },
  dropdownMenu: {
    position: 'absolute',
    top: 36,
    right: 0,
    width: 96,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 4,
    zIndex: 30,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  dropdownMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  dropdownMenuItemText: {
    fontSize: 12,
    color: TEXT_MUTED,
  },
  dropdownMenuItemTextActive: {
    color: PRIMARY,
    fontWeight: '700',
  },
  kwhLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: PRIMARY,
    marginTop: 10,
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  graphWrapper: {
    flexDirection: 'row',
    height: CHART_HEIGHT,
  },
  yAxisContainer: {
    width: Y_AXIS_WIDTH,
    height: CHART_HEIGHT - 35,
    justifyContent: 'space-between',
    paddingRight: 8,
  },
  yAxisLabel: {
    fontSize: 10,
    color: TEXT_MUTED,
    textAlign: 'right',
    fontWeight: '500',
  },
  chartClip: {
    flex: 1,
    height: CHART_HEIGHT,
    overflow: 'hidden',
  },
  chart: {
    paddingRight: 0,
    paddingLeft: 0,
    marginLeft: -40,
  },
  xAxisContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginLeft: Y_AXIS_WIDTH,
    marginTop: 2,
    paddingHorizontal: 6,
  },
  xAxisLabel: {
    fontSize: 11,
    color: TEXT_MUTED,
    fontWeight: '500',
  },
  dashedLine: {
    position: 'absolute',
    width: 1,
    borderLeftWidth: 1,
    borderLeftColor: PRIMARY,
    borderStyle: 'dashed',
  },
  activePointGlow: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: PRIMARY_LIGHT,
    borderWidth: 2,
    borderColor: PRIMARY,
  },
  tooltip: {
    position: 'absolute',
    backgroundColor: '#0F172A',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minWidth: 105,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 6,
  },
  tooltipDate: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '500',
  },
  tooltipValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  tooltipDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: PRIMARY,
    marginRight: 6,
  },
  tooltipValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  miniPreview: {
    marginTop: 14,
    height: PREVIEW_HEIGHT,
    width: '100%',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    overflow: 'hidden',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  miniChart: {
    marginLeft: -20,
  },
  selectionBand: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: PRIMARY_SOFT_BG,
    borderLeftWidth: 2,
    borderRightWidth: 2,
    borderColor: PRIMARY,
  },
  miniHandle: {
    position: 'absolute',
    top: '50%',
    marginTop: -(HANDLE_SIZE / 2),
    width: HANDLE_SIZE,
    height: HANDLE_SIZE,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  handlePill: {
    width: 3,
    height: 10,
    borderRadius: 1.5,
    backgroundColor: '#94A3B8',
  },
  rangeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  rangePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  rangePillActive: {
    backgroundColor: PRIMARY_LIGHT,
  },
  rangeText: {
    color: TEXT_MUTED,
    fontWeight: '600',
    fontSize: 12,
  },
  rangeTextActive: {
    color: PRIMARY,
    fontWeight: '800',
  },
});