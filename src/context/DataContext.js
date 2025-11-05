import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DataContext = createContext();

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

export const DataProvider = ({ children }) => {
  const [weightEntries, setWeightEntries] = useState([]);
  const [friends, setFriends] = useState([]);
  const [userProfile, setUserProfile] = useState({
    name: 'You',
    startWeight: null,
    targetWeight: null,
    height: null,
    milestones: [],
  });

  // Load data on mount
  useEffect(() => {
    loadData();
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    saveData();
  }, [weightEntries, friends, userProfile]);

  const loadData = async () => {
    try {
      const [entriesData, friendsData, profileData] = await Promise.all([
        AsyncStorage.getItem('weightEntries'),
        AsyncStorage.getItem('friends'),
        AsyncStorage.getItem('userProfile'),
      ]);

      if (entriesData) setWeightEntries(JSON.parse(entriesData));
      if (friendsData) setFriends(JSON.parse(friendsData));
      if (profileData) setUserProfile(JSON.parse(profileData));
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveData = async () => {
    try {
      await Promise.all([
        AsyncStorage.setItem('weightEntries', JSON.stringify(weightEntries)),
        AsyncStorage.setItem('friends', JSON.stringify(friends)),
        AsyncStorage.setItem('userProfile', JSON.stringify(userProfile)),
      ]);
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  const addWeightEntry = (weight, date = new Date()) => {
    const newEntry = {
      id: Date.now().toString(),
      weight: parseFloat(weight),
      date: date.toISOString(),
    };
    setWeightEntries([newEntry, ...weightEntries].sort((a, b) => new Date(b.date) - new Date(a.date)));
  };

  const deleteWeightEntry = (id) => {
    setWeightEntries(weightEntries.filter(entry => entry.id !== id));
  };

  const addFriend = (friendName) => {
    const newFriend = {
      id: Date.now().toString(),
      name: friendName,
      weightEntries: [],
      startWeight: null,
      targetWeight: null,
    };
    setFriends([...friends, newFriend]);
  };

  const addFriendWeightEntry = (friendId, weight, date = new Date()) => {
    setFriends(friends.map(friend => {
      if (friend.id === friendId) {
        const newEntry = {
          id: Date.now().toString(),
          weight: parseFloat(weight),
          date: date.toISOString(),
        };
        return {
          ...friend,
          weightEntries: [newEntry, ...friend.weightEntries].sort((a, b) => new Date(b.date) - new Date(a.date)),
        };
      }
      return friend;
    }));
  };

  const updateUserProfile = (updates) => {
    setUserProfile({ ...userProfile, ...updates });
  };

  const addMilestone = (weight) => {
    const milestones = [...(userProfile.milestones || []), parseFloat(weight)].sort((a, b) => b - a);
    setUserProfile({ ...userProfile, milestones });
  };

  const removeMilestone = (weight) => {
    const milestones = userProfile.milestones.filter(m => m !== weight);
    setUserProfile({ ...userProfile, milestones });
  };

  // Calculate moving average for trend line
  const calculateTrend = (entries, days = 7) => {
    if (entries.length === 0) return [];

    const sortedEntries = [...entries].sort((a, b) => new Date(a.date) - new Date(b.date));
    const trendData = [];

    for (let i = 0; i < sortedEntries.length; i++) {
      const start = Math.max(0, i - days + 1);
      const subset = sortedEntries.slice(start, i + 1);
      const average = subset.reduce((sum, entry) => sum + entry.weight, 0) / subset.length;

      trendData.push({
        date: sortedEntries[i].date,
        weight: sortedEntries[i].weight,
        trend: average,
      });
    }

    return trendData;
  };

  const value = {
    weightEntries,
    friends,
    userProfile,
    addWeightEntry,
    deleteWeightEntry,
    addFriend,
    addFriendWeightEntry,
    updateUserProfile,
    addMilestone,
    removeMilestone,
    calculateTrend,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};
