import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useData } from '../context/DataContext';

export default function FriendsScreen() {
  const { friends, addFriend, addFriendWeightEntry } = useData();
  const [modalVisible, setModalVisible] = useState(false);
  const [weightModalVisible, setWeightModalVisible] = useState(false);
  const [newFriendName, setNewFriendName] = useState('');
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [friendWeight, setFriendWeight] = useState('');

  const handleAddFriend = () => {
    if (!newFriendName.trim()) {
      Alert.alert('Invalid Input', 'Please enter a friend name');
      return;
    }
    addFriend(newFriendName.trim());
    setNewFriendName('');
    setModalVisible(false);
    Alert.alert('Success', 'Friend added!');
  };

  const handleAddFriendWeight = () => {
    if (!friendWeight || isNaN(parseFloat(friendWeight))) {
      Alert.alert('Invalid Input', 'Please enter a valid weight');
      return;
    }
    addFriendWeightEntry(selectedFriend.id, friendWeight);
    setFriendWeight('');
    setWeightModalVisible(false);
    setSelectedFriend(null);
    Alert.alert('Success', 'Weight entry added for friend!');
  };

  const getCurrentWeight = (friendEntries) => {
    if (friendEntries.length === 0) return null;
    return friendEntries[0].weight;
  };

  const getWeightChange = (friendEntries) => {
    if (friendEntries.length < 2) return null;
    return friendEntries[0].weight - friendEntries[friendEntries.length - 1].weight;
  };

  const openWeightModal = (friend) => {
    setSelectedFriend(friend);
    setWeightModalVisible(true);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#6366f1', '#8b5cf6']} style={styles.headerGradient}>
        <Text style={styles.headerTitle}>Track Friends' Progress</Text>
        <TouchableOpacity style={styles.addFriendButton} onPress={() => setModalVisible(true)}>
          <Ionicons name="person-add" size={20} color="#fff" />
          <Text style={styles.addFriendButtonText}>Add Friend</Text>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.scrollContainer}>
        {friends.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyStateText}>No friends added yet</Text>
            <Text style={styles.emptyStateSubtext}>Add friends to track their weight loss journey</Text>
          </View>
        ) : (
          friends.map((friend) => {
            const currentWeight = getCurrentWeight(friend.weightEntries);
            const weightChange = getWeightChange(friend.weightEntries);

            return (
              <View key={friend.id} style={styles.friendCard}>
                <View style={styles.friendHeader}>
                  <View style={styles.friendAvatar}>
                    <Ionicons name="person" size={32} color="#6366f1" />
                  </View>
                  <View style={styles.friendInfo}>
                    <Text style={styles.friendName}>{friend.name}</Text>
                    <Text style={styles.friendEntries}>
                      {friend.weightEntries.length} {friend.weightEntries.length === 1 ? 'entry' : 'entries'}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.addWeightButton}
                    onPress={() => openWeightModal(friend)}
                  >
                    <Ionicons name="add-circle" size={32} color="#10b981" />
                  </TouchableOpacity>
                </View>

                {currentWeight ? (
                  <View style={styles.friendStats}>
                    <View style={styles.statItem}>
                      <Ionicons name="fitness" size={20} color="#6366f1" />
                      <View style={styles.statTextContainer}>
                        <Text style={styles.statValue}>{currentWeight.toFixed(1)} lbs</Text>
                        <Text style={styles.statLabel}>Current</Text>
                      </View>
                    </View>

                    {weightChange !== null && (
                      <View style={styles.statItem}>
                        <Ionicons
                          name={weightChange < 0 ? 'arrow-down' : 'arrow-up'}
                          size={20}
                          color={weightChange < 0 ? '#10b981' : '#ef4444'}
                        />
                        <View style={styles.statTextContainer}>
                          <Text
                            style={[
                              styles.statValue,
                              { color: weightChange < 0 ? '#10b981' : '#ef4444' },
                            ]}
                          >
                            {Math.abs(weightChange).toFixed(1)} lbs
                          </Text>
                          <Text style={styles.statLabel}>Change</Text>
                        </View>
                      </View>
                    )}

                    {friend.targetWeight && (
                      <View style={styles.statItem}>
                        <Ionicons name="flag" size={20} color="#f59e0b" />
                        <View style={styles.statTextContainer}>
                          <Text style={styles.statValue}>
                            {Math.abs(currentWeight - friend.targetWeight).toFixed(1)} lbs
                          </Text>
                          <Text style={styles.statLabel}>To Goal</Text>
                        </View>
                      </View>
                    )}
                  </View>
                ) : (
                  <View style={styles.noDataContainer}>
                    <Text style={styles.noDataText}>No weight data yet</Text>
                  </View>
                )}

                {friend.weightEntries.length > 0 && (
                  <View style={styles.recentEntries}>
                    <Text style={styles.recentEntriesTitle}>Recent Entries</Text>
                    {friend.weightEntries.slice(0, 3).map((entry) => (
                      <View key={entry.id} style={styles.miniEntry}>
                        <Text style={styles.miniEntryDate}>
                          {new Date(entry.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Text>
                        <Text style={styles.miniEntryWeight}>{entry.weight.toFixed(1)} lbs</Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Add Friend Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Friend</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Friend's name"
              value={newFriendName}
              onChangeText={setNewFriendName}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setModalVisible(false);
                  setNewFriendName('');
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAddFriend}
              >
                <Text style={styles.confirmButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Weight Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={weightModalVisible}
        onRequestClose={() => setWeightModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              Add Weight for {selectedFriend?.name}
            </Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Weight (lbs)"
              keyboardType="decimal-pad"
              value={friendWeight}
              onChangeText={setFriendWeight}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setWeightModalVisible(false);
                  setFriendWeight('');
                  setSelectedFriend(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAddFriendWeight}
              >
                <Text style={styles.confirmButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
    paddingBottom: 24,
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
  addFriendButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  addFriendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContainer: {
    flex: 1,
    padding: 16,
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
    textAlign: 'center',
  },
  friendCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  friendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  friendAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#ede9fe',
    alignItems: 'center',
    justifyContent: 'center',
  },
  friendInfo: {
    flex: 1,
    marginLeft: 12,
  },
  friendName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  friendEntries: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  addWeightButton: {
    padding: 4,
  },
  friendStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e5e7eb',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statTextContainer: {
    alignItems: 'flex-start',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  noDataContainer: {
    padding: 16,
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  recentEntries: {
    marginTop: 12,
  },
  recentEntriesTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  miniEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 4,
  },
  miniEntryDate: {
    fontSize: 13,
    color: '#6b7280',
  },
  miniEntryWeight: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '80%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#6366f1',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
