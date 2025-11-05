import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useData } from '../context/DataContext';

export default function HomeScreen() {
  const { weightEntries, addWeightEntry, userProfile, calculateTrend } = useData();
  const [weight, setWeight] = useState('');

  const handleAddWeight = () => {
    if (!weight || isNaN(parseFloat(weight))) {
      Alert.alert('Invalid Input', 'Please enter a valid weight');
      return;
    }
    addWeightEntry(weight);
    setWeight('');
    Alert.alert('Success', 'Weight entry added!');
  };

  const getCurrentWeight = () => {
    if (weightEntries.length === 0) return null;
    return weightEntries[0].weight;
  };

  const getTrendWeight = () => {
    const trend = calculateTrend(weightEntries);
    if (trend.length === 0) return null;
    return trend[trend.length - 1].trend;
  };

  const getWeightChange = () => {
    if (weightEntries.length < 2) return null;
    return weightEntries[0].weight - weightEntries[weightEntries.length - 1].weight;
  };

  const getNextMilestone = () => {
    const currentWeight = getCurrentWeight();
    if (!currentWeight || !userProfile.milestones || userProfile.milestones.length === 0) return null;

    const nextMilestone = userProfile.milestones
      .filter(m => m < currentWeight)
      .sort((a, b) => b - a)[0];

    return nextMilestone;
  };

  const currentWeight = getCurrentWeight();
  const trendWeight = getTrendWeight();
  const weightChange = getWeightChange();
  const nextMilestone = getNextMilestone();

  return (
    <ScrollView style={styles.container}>
      <LinearGradient
        colors={['#6366f1', '#8b5cf6']}
        style={styles.headerGradient}
      >
        <Text style={styles.headerTitle}>Today's Weight</Text>
        <View style={styles.weightInputContainer}>
          <TextInput
            style={styles.weightInput}
            placeholder="Enter weight"
            placeholderTextColor="#9ca3af"
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={setWeight}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddWeight}>
            <Ionicons name="add-circle" size={40} color="#10b981" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <View style={styles.statsContainer}>
        {currentWeight && (
          <View style={styles.statCard}>
            <Ionicons name="fitness" size={32} color="#6366f1" />
            <Text style={styles.statValue}>{currentWeight.toFixed(1)} lbs</Text>
            <Text style={styles.statLabel}>Current Weight</Text>
          </View>
        )}

        {trendWeight && (
          <View style={styles.statCard}>
            <Ionicons name="trending-down" size={32} color="#10b981" />
            <Text style={styles.statValue}>{trendWeight.toFixed(1)} lbs</Text>
            <Text style={styles.statLabel}>Trend Weight</Text>
          </View>
        )}

        {weightChange !== null && (
          <View style={styles.statCard}>
            <Ionicons name={weightChange < 0 ? 'arrow-down' : 'arrow-up'} size={32} color={weightChange < 0 ? '#10b981' : '#ef4444'} />
            <Text style={[styles.statValue, { color: weightChange < 0 ? '#10b981' : '#ef4444' }]}>
              {Math.abs(weightChange).toFixed(1)} lbs
            </Text>
            <Text style={styles.statLabel}>Total Change</Text>
          </View>
        )}

        {userProfile.targetWeight && currentWeight && (
          <View style={styles.statCard}>
            <Ionicons name="flag" size={32} color="#f59e0b" />
            <Text style={styles.statValue}>{Math.abs(currentWeight - userProfile.targetWeight).toFixed(1)} lbs</Text>
            <Text style={styles.statLabel}>To Goal</Text>
          </View>
        )}
      </View>

      {nextMilestone && (
        <View style={styles.milestoneCard}>
          <View style={styles.milestoneHeader}>
            <Ionicons name="trophy" size={24} color="#f59e0b" />
            <Text style={styles.milestoneTitle}>Next Milestone</Text>
          </View>
          <Text style={styles.milestoneValue}>{nextMilestone} lbs</Text>
          <Text style={styles.milestoneDistance}>
            {(currentWeight - nextMilestone).toFixed(1)} lbs to go!
          </Text>
        </View>
      )}

      <View style={styles.recentEntriesContainer}>
        <Text style={styles.sectionTitle}>Recent Entries</Text>
        {weightEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="scale-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyStateText}>No entries yet</Text>
            <Text style={styles.emptyStateSubtext}>Add your first weight entry above</Text>
          </View>
        ) : (
          weightEntries.slice(0, 10).map((entry) => (
            <View key={entry.id} style={styles.entryCard}>
              <View style={styles.entryDateContainer}>
                <Ionicons name="calendar-outline" size={20} color="#6366f1" />
                <Text style={styles.entryDate}>
                  {new Date(entry.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </Text>
              </View>
              <Text style={styles.entryWeight}>{entry.weight.toFixed(1)} lbs</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  headerGradient: {
    padding: 24,
    paddingTop: 16,
    paddingBottom: 32,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
  },
  weightInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  weightInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    color: '#1f2937',
    paddingVertical: 8,
  },
  addButton: {
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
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
  milestoneCard: {
    backgroundColor: '#fffbeb',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#fbbf24',
  },
  milestoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  milestoneTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#92400e',
    marginLeft: 8,
  },
  milestoneValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#92400e',
    marginTop: 4,
  },
  milestoneDistance: {
    fontSize: 16,
    color: '#b45309',
    marginTop: 4,
  },
  recentEntriesContainer: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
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
  entryCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  entryDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  entryDate: {
    fontSize: 16,
    color: '#4b5563',
    marginLeft: 8,
  },
  entryWeight: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
});
