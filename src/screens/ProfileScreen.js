import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useData } from '../context/DataContext';

export default function ProfileScreen() {
  const { userProfile, updateUserProfile, addMilestone, removeMilestone, weightEntries } = useData();
  const [name, setName] = useState(userProfile.name || '');
  const [startWeight, setStartWeight] = useState(userProfile.startWeight?.toString() || '');
  const [targetWeight, setTargetWeight] = useState(userProfile.targetWeight?.toString() || '');
  const [height, setHeight] = useState(userProfile.height?.toString() || '');
  const [newMilestone, setNewMilestone] = useState('');

  useEffect(() => {
    setName(userProfile.name || '');
    setStartWeight(userProfile.startWeight?.toString() || '');
    setTargetWeight(userProfile.targetWeight?.toString() || '');
    setHeight(userProfile.height?.toString() || '');
  }, [userProfile]);

  const handleSaveProfile = () => {
    const updates = {
      name: name.trim() || 'You',
      startWeight: startWeight ? parseFloat(startWeight) : null,
      targetWeight: targetWeight ? parseFloat(targetWeight) : null,
      height: height ? parseFloat(height) : null,
    };

    updateUserProfile(updates);
    Alert.alert('Success', 'Profile updated!');
  };

  const handleAddMilestone = () => {
    if (!newMilestone || isNaN(parseFloat(newMilestone))) {
      Alert.alert('Invalid Input', 'Please enter a valid milestone weight');
      return;
    }
    addMilestone(newMilestone);
    setNewMilestone('');
    Alert.alert('Success', 'Milestone added!');
  };

  const handleRemoveMilestone = (milestone) => {
    Alert.alert(
      'Remove Milestone',
      `Remove ${milestone} lbs milestone?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeMilestone(milestone),
        },
      ]
    );
  };

  const calculateBMI = () => {
    if (!height || weightEntries.length === 0) return null;

    const heightInMeters = parseFloat(height) * 0.0254; // inches to meters
    const weightInKg = weightEntries[0].weight * 0.453592; // lbs to kg
    const bmi = weightInKg / (heightInMeters * heightInMeters);

    let category = '';
    let color = '';

    if (bmi < 18.5) {
      category = 'Underweight';
      color = '#3b82f6';
    } else if (bmi < 25) {
      category = 'Normal';
      color = '#10b981';
    } else if (bmi < 30) {
      category = 'Overweight';
      color = '#f59e0b';
    } else {
      category = 'Obese';
      color = '#ef4444';
    }

    return { value: bmi, category, color };
  };

  const bmi = calculateBMI();

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.headerGradient}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="#fff" />
          </View>
          <Text style={styles.headerTitle}>{userProfile.name || 'Your Profile'}</Text>
        </View>
      </LinearGradient>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Your name"
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Height (inches)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 70"
            keyboardType="decimal-pad"
            value={height}
            onChangeText={setHeight}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Starting Weight (lbs)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 200"
            keyboardType="decimal-pad"
            value={startWeight}
            onChangeText={setStartWeight}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Target Weight (lbs)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 180"
            keyboardType="decimal-pad"
            value={targetWeight}
            onChangeText={setTargetWeight}
          />
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
          <Ionicons name="checkmark-circle" size={20} color="#fff" />
          <Text style={styles.saveButtonText}>Save Profile</Text>
        </TouchableOpacity>
      </View>

      {bmi && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>BMI Calculator</Text>
          <View style={[styles.bmiCard, { borderColor: bmi.color }]}>
            <Text style={styles.bmiValue}>{bmi.value.toFixed(1)}</Text>
            <Text style={[styles.bmiCategory, { color: bmi.color }]}>{bmi.category}</Text>
            <View style={styles.bmiRanges}>
              <Text style={styles.bmiRangeText}>Underweight: &lt; 18.5</Text>
              <Text style={styles.bmiRangeText}>Normal: 18.5 - 24.9</Text>
              <Text style={styles.bmiRangeText}>Overweight: 25 - 29.9</Text>
              <Text style={styles.bmiRangeText}>Obese: ≥ 30</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Milestones</Text>
        <Text style={styles.sectionSubtitle}>
          Set smaller goals to stay motivated on your journey
        </Text>

        <View style={styles.addMilestoneContainer}>
          <TextInput
            style={styles.milestoneInput}
            placeholder="Add milestone weight"
            keyboardType="decimal-pad"
            value={newMilestone}
            onChangeText={setNewMilestone}
          />
          <TouchableOpacity style={styles.addMilestoneButton} onPress={handleAddMilestone}>
            <Ionicons name="add-circle" size={32} color="#6366f1" />
          </TouchableOpacity>
        </View>

        {userProfile.milestones && userProfile.milestones.length > 0 ? (
          <View style={styles.milestonesGrid}>
            {userProfile.milestones.map((milestone) => (
              <TouchableOpacity
                key={milestone}
                style={styles.milestoneChip}
                onLongPress={() => handleRemoveMilestone(milestone)}
              >
                <Ionicons name="trophy" size={16} color="#f59e0b" />
                <Text style={styles.milestoneChipText}>{milestone} lbs</Text>
                <Ionicons name="close-circle" size={16} color="#9ca3af" />
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyMilestones}>
            <Text style={styles.emptyMilestonesText}>No milestones set</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Statistics</Text>
        <View style={styles.statsCard}>
          <View style={styles.statRow}>
            <Text style={styles.statRowLabel}>Total Entries</Text>
            <Text style={styles.statRowValue}>{weightEntries.length}</Text>
          </View>
          {weightEntries.length > 0 && (
            <>
              <View style={styles.statRow}>
                <Text style={styles.statRowLabel}>Latest Entry</Text>
                <Text style={styles.statRowValue}>
                  {new Date(weightEntries[0].date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statRowLabel}>Current Weight</Text>
                <Text style={styles.statRowValue}>{weightEntries[0].weight.toFixed(1)} lbs</Text>
              </View>
            </>
          )}
          {userProfile.startWeight && weightEntries.length > 0 && (
            <View style={styles.statRow}>
              <Text style={styles.statRowLabel}>Progress</Text>
              <Text
                style={[
                  styles.statRowValue,
                  {
                    color:
                      userProfile.startWeight - weightEntries[0].weight > 0 ? '#10b981' : '#ef4444',
                  },
                ]}
              >
                {(userProfile.startWeight - weightEntries[0].weight > 0 ? '-' : '+')}
                {Math.abs(userProfile.startWeight - weightEntries[0].weight).toFixed(1)} lbs
              </Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Weight Tracker v1.0</Text>
        <Text style={styles.footerSubtext}>Keep tracking, keep achieving!</Text>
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
    paddingTop: 16,
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  profileHeader: {
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  section: {
    padding: 16,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4b5563',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  saveButton: {
    backgroundColor: '#6366f1',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    marginTop: 8,
    gap: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bmiCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bmiValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  bmiCategory: {
    fontSize: 24,
    fontWeight: '600',
    marginTop: 8,
  },
  bmiRanges: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    width: '100%',
  },
  bmiRangeText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4,
  },
  addMilestoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  milestoneInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginRight: 8,
  },
  addMilestoneButton: {
    padding: 4,
  },
  milestonesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  milestoneChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  milestoneChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  emptyMilestones: {
    padding: 20,
    alignItems: 'center',
  },
  emptyMilestonesText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  statRowLabel: {
    fontSize: 16,
    color: '#6b7280',
  },
  statRowValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  footer: {
    alignItems: 'center',
    padding: 32,
  },
  footerText: {
    fontSize: 14,
    color: '#9ca3af',
    fontWeight: '600',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#d1d5db',
    marginTop: 4,
  },
});
