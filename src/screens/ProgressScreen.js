import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { useData } from '../context/DataContext';

const screenWidth = Dimensions.get('window').width;

export default function ProgressScreen() {
  const { weightEntries, userProfile, calculateTrend } = useData();
  const [timeRange, setTimeRange] = useState('30'); // 7, 30, 90, all

  const getFilteredEntries = () => {
    if (timeRange === 'all') return weightEntries;

    const days = parseInt(timeRange);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    return weightEntries.filter(entry => new Date(entry.date) >= cutoffDate);
  };

  const prepareChartData = () => {
    const filteredEntries = getFilteredEntries();
    if (filteredEntries.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [{ data: [0] }],
      };
    }

    const trendData = calculateTrend(filteredEntries);
    const sortedData = trendData.sort((a, b) => new Date(a.date) - new Date(b.date));

    // Limit to 10 data points for readability
    const step = Math.max(1, Math.floor(sortedData.length / 10));
    const sampledData = sortedData.filter((_, index) => index % step === 0 || index === sortedData.length - 1);

    return {
      labels: sampledData.map(entry =>
        new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      ),
      datasets: [
        {
          data: sampledData.map(entry => entry.weight),
          color: () => '#6366f1',
          strokeWidth: 2,
        },
        {
          data: sampledData.map(entry => entry.trend),
          color: () => '#10b981',
          strokeWidth: 3,
        },
      ],
      legend: ['Weight', 'Trend'],
    };
  };

  const calculateStats = () => {
    const entries = getFilteredEntries();
    if (entries.length === 0) return null;

    const weights = entries.map(e => e.weight);
    const highest = Math.max(...weights);
    const lowest = Math.min(...weights);
    const average = weights.reduce((sum, w) => sum + w, 0) / weights.length;
    const change = entries[0].weight - entries[entries.length - 1].weight;

    return { highest, lowest, average, change };
  };

  const predictFutureWeight = () => {
    const entries = getFilteredEntries();
    if (entries.length < 2) return null;

    const sortedEntries = [...entries].sort((a, b) => new Date(a.date) - new Date(b.date));
    const recentEntries = sortedEntries.slice(-7); // Last 7 entries

    if (recentEntries.length < 2) return null;

    const firstDate = new Date(recentEntries[0].date).getTime();
    const lastDate = new Date(recentEntries[recentEntries.length - 1].date).getTime();
    const weightChange = recentEntries[recentEntries.length - 1].weight - recentEntries[0].weight;
    const timeSpan = (lastDate - firstDate) / (1000 * 60 * 60 * 24); // days

    if (timeSpan === 0) return null;

    const ratePerDay = weightChange / timeSpan;
    const currentWeight = entries[0].weight;
    const prediction30Days = currentWeight + (ratePerDay * 30);

    return {
      prediction: prediction30Days,
      ratePerWeek: ratePerDay * 7,
    };
  };

  const chartData = prepareChartData();
  const stats = calculateStats();
  const prediction = predictFutureWeight();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.timeRangeContainer}>
        {['7', '30', '90', 'all'].map((range) => (
          <TouchableOpacity
            key={range}
            style={[styles.timeRangeButton, timeRange === range && styles.timeRangeButtonActive]}
            onPress={() => setTimeRange(range)}
          >
            <Text style={[styles.timeRangeText, timeRange === range && styles.timeRangeTextActive]}>
              {range === 'all' ? 'All' : `${range}d`}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {weightEntries.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="analytics-outline" size={64} color="#d1d5db" />
          <Text style={styles.emptyStateText}>No data to display</Text>
          <Text style={styles.emptyStateSubtext}>Add weight entries to see your progress</Text>
        </View>
      ) : (
        <>
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Weight Progress</Text>
            <LineChart
              data={chartData}
              width={screenWidth - 32}
              height={220}
              chartConfig={{
                backgroundColor: '#fff',
                backgroundGradientFrom: '#fff',
                backgroundGradientTo: '#fff',
                decimalPlaces: 1,
                color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(75, 85, 99, ${opacity})`,
                style: {
                  borderRadius: 16,
                },
                propsForDots: {
                  r: '4',
                  strokeWidth: '2',
                  stroke: '#6366f1',
                },
              }}
              bezier
              style={styles.chart}
            />
            <View style={styles.legendContainer}>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#6366f1' }]} />
                <Text style={styles.legendText}>Actual Weight</Text>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
                <Text style={styles.legendText}>Trend</Text>
              </View>
            </View>
          </View>

          {stats && (
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Ionicons name="arrow-up-circle" size={28} color="#ef4444" />
                <Text style={styles.statValue}>{stats.highest.toFixed(1)}</Text>
                <Text style={styles.statLabel}>Highest</Text>
              </View>

              <View style={styles.statCard}>
                <Ionicons name="arrow-down-circle" size={28} color="#10b981" />
                <Text style={styles.statValue}>{stats.lowest.toFixed(1)}</Text>
                <Text style={styles.statLabel}>Lowest</Text>
              </View>

              <View style={styles.statCard}>
                <Ionicons name="analytics" size={28} color="#6366f1" />
                <Text style={styles.statValue}>{stats.average.toFixed(1)}</Text>
                <Text style={styles.statLabel}>Average</Text>
              </View>

              <View style={styles.statCard}>
                <Ionicons name="swap-vertical" size={28} color={stats.change < 0 ? '#10b981' : '#ef4444'} />
                <Text style={[styles.statValue, { color: stats.change < 0 ? '#10b981' : '#ef4444' }]}>
                  {stats.change > 0 ? '+' : ''}{stats.change.toFixed(1)}
                </Text>
                <Text style={styles.statLabel}>Change</Text>
              </View>
            </View>
          )}

          {prediction && (
            <View style={styles.predictionCard}>
              <View style={styles.predictionHeader}>
                <Ionicons name="telescope" size={24} color="#8b5cf6" />
                <Text style={styles.predictionTitle}>30-Day Prediction</Text>
              </View>
              <Text style={styles.predictionValue}>{prediction.prediction.toFixed(1)} lbs</Text>
              <Text style={styles.predictionRate}>
                {prediction.ratePerWeek < 0 ? 'Losing' : 'Gaining'} {Math.abs(prediction.ratePerWeek).toFixed(1)} lbs/week
              </Text>
              {userProfile.targetWeight && (
                <Text style={styles.predictionGoal}>
                  {Math.abs(prediction.prediction - userProfile.targetWeight).toFixed(1)} lbs from goal
                </Text>
              )}
            </View>
          )}

          {userProfile.targetWeight && weightEntries.length > 0 && (
            <View style={styles.goalCard}>
              <Text style={styles.goalTitle}>Goal Progress</Text>
              <View style={styles.goalBarContainer}>
                <View
                  style={[
                    styles.goalBarFill,
                    {
                      width: `${Math.min(
                        100,
                        Math.max(
                          0,
                          ((userProfile.startWeight - weightEntries[0].weight) /
                            (userProfile.startWeight - userProfile.targetWeight)) *
                            100
                        )
                      )}%`,
                    },
                  ]}
                />
              </View>
              <View style={styles.goalLabels}>
                <Text style={styles.goalLabel}>Start: {userProfile.startWeight} lbs</Text>
                <Text style={styles.goalLabel}>Goal: {userProfile.targetWeight} lbs</Text>
              </View>
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  timeRangeContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  timeRangeButtonActive: {
    backgroundColor: '#6366f1',
    borderColor: '#6366f1',
  },
  timeRangeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  timeRangeTextActive: {
    color: '#fff',
  },
  emptyState: {
    alignItems: 'center',
    padding: 60,
    marginTop: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6b7280',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
  },
  chartContainer: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  chart: {
    borderRadius: 16,
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
    gap: 24,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#6b7280',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 4,
  },
  predictionCard: {
    backgroundColor: '#faf5ff',
    borderRadius: 16,
    padding: 20,
    margin: 16,
    borderWidth: 2,
    borderColor: '#c084fc',
  },
  predictionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  predictionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6b21a8',
    marginLeft: 8,
  },
  predictionValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#6b21a8',
    marginTop: 4,
  },
  predictionRate: {
    fontSize: 16,
    color: '#7c3aed',
    marginTop: 4,
  },
  predictionGoal: {
    fontSize: 14,
    color: '#9333ea',
    marginTop: 8,
  },
  goalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    margin: 16,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  goalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  goalBarContainer: {
    height: 24,
    backgroundColor: '#e5e7eb',
    borderRadius: 12,
    overflow: 'hidden',
  },
  goalBarFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 12,
  },
  goalLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  goalLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
});
