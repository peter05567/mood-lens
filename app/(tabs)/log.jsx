// Updated LogScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  useColorScheme,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BarChart } from 'react-native-chart-kit';

export default function LogScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    const loadLogs = async () => {
      const stored = await AsyncStorage.getItem('moodLogs');
      setLogs(stored ? JSON.parse(stored) : []);
    };
    loadLogs();
  }, []);

  const clearLogs = async () => {
    Alert.alert('Clear All Logs?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem('moodLogs');
          setLogs([]);
        },
      },
    ]);
  };

  const getMoodStats = (logs) => {
    const moodCounts = { Happy: 0, Calm: 0, Stressed: 0 };
    logs.forEach((log) => {
      if (moodCounts[log.mood] !== undefined) {
        moodCounts[log.mood]++;
      }
    });
    return {
      labels: ['Happy', 'Calm', 'Stressed'],
      datasets: [{ data: [moodCounts.Happy, moodCounts.Calm, moodCounts.Stressed] }],
    };
  };

  const renderItem = ({ item }) => (
    <View style={[styles.item, { backgroundColor: isDark ? '#222' : '#f0f0f0' }]}>      
      <Text style={[styles.mood, { color: isDark ? '#fff' : '#000' }]}>
        {item.emoji} {item.mood}
      </Text>
      <Text style={[styles.date, { color: isDark ? '#ccc' : '#555' }]}>        
        {new Date(item.date).toLocaleString()}
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#000' : '#fff' }]}>      
      <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>Mood History</Text>

      {logs.length > 0 && (
        <BarChart
          data={getMoodStats(logs)}
          width={Dimensions.get('window').width - 40}
          height={220}
          yAxisLabel=""
          chartConfig={{
            backgroundColor: '#fff',
            backgroundGradientFrom: '#fff',
            backgroundGradientTo: '#fff',
            decimalPlaces: 0,
            color: () => '#007AFF',
            labelColor: () => isDark ? '#fff' : '#000',
          }}
          style={{ marginBottom: 20, borderRadius: 16 }}
        />
      )}

      <FlatList
        data={logs}
        keyExtractor={(_, i) => i.toString()}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={[styles.empty, { color: isDark ? '#ccc' : '#888' }]}>No mood logs yet.</Text>}
        contentContainerStyle={{ flexGrow: 1 }}
      />

      <TouchableOpacity onPress={clearLogs} style={[styles.clearButton, { backgroundColor: '#FF3B30' }]}>        
        <Text style={styles.clearText}>Clear Mood Log</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  item: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  mood: {
    fontSize: 18,
    fontWeight: '600',
  },
  date: {
    fontSize: 14,
    marginTop: 5,
  },
  empty: {
    textAlign: 'center',
    marginTop: 50,
  },
  clearButton: {
    marginTop: 10,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  clearText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
