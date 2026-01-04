// DashboardScreen.js without AI integration — based on local mood logs
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  useColorScheme,
  Dimensions,
  Image,
  Linking,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';

export default function DashboardScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [logs, setLogs] = useState([]);
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const loadLogs = async () => {
      const stored = await AsyncStorage.getItem('moodLogs');
      const parsed = stored ? JSON.parse(stored) : [];
      setLogs(parsed);
    };
    loadLogs();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % quotes.length);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const quotes = [
    'Every day may not be good, but there is something good in every day.',
    'Your present circumstances don’t determine where you go; they merely determine where you start.',
    'Happiness is not by chance, but by choice.',
  ];

  const tips = {
    Neutral: 'Take a short walk to clear your mind.',
    Calm: 'Keep a gratitude journal to maintain peace.',
    Happy: 'Share your positivity with someone today!',
    Stressed: 'Try breathing exercises or meditation.',
  };

  const moodScoreMap = { Happy: 3, Neutral: 2, Calm: 2, Stressed: 1 };
  const moodScores = logs.map((log) => moodScoreMap[log.mood] || 2);
  const timeLabels = logs.map((log, index) => index + 1);

  const moodSwings = logs.reduce((count, _, i, arr) => {
    if (i === 0) return count;
    return arr[i].mood !== arr[i - 1].mood ? count + 1 : count;
  }, 0);

  const badgeIcon = moodSwings > 5 ? 'flame' : 'checkmark-circle';
  const badgeColor = moodSwings > 5 ? '#ff7675' : '#55efc4';
  const badgeText = moodSwings > 5 ? 'Mood Tracker Active!' : 'Great Consistency!';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: isDark ? '#0d0d0d' : '#fff' }]}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {logs.length > 0 && (
        <View style={{ marginBottom: 30 }}>
          <Text style={[styles.chartTitle, { color: isDark ? '#fff' : '#000' }]}>Mood Over Time</Text>
          <LineChart
            data={{
              labels: timeLabels.map(String),
              datasets: [{ data: moodScores }],
            }}
            width={Dimensions.get('window').width - 40}
            height={220}
            chartConfig={{
              backgroundGradientFrom: isDark ? '#0d0d0d' : '#fff',
              backgroundGradientTo: isDark ? '#0d0d0d' : '#fff',
              color: () => '#4dabf7',
              labelColor: () => (isDark ? '#ccc' : '#333'),
              strokeWidth: 2,
              propsForDots: { r: '4', strokeWidth: '2', stroke: '#4dabf7' },
            }}
            bezier
            style={{ borderRadius: 12 }}
          />
        </View>
      )}

      <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>Mood Summary</Text>
      <SummaryCard title="Latest Mood" value={logs[0]?.mood || 'N/A'} isDark={isDark} full />
      <SummaryCard title="Mood Swings" value={moodSwings.toString()} isDark={isDark} full />

      <View style={[styles.badgeContainer, { backgroundColor: badgeColor }]}>
        <Ionicons name={badgeIcon} size={24} color="#000" style={{ marginRight: 8 }} />
        <Text style={{ fontWeight: 'bold', color: '#000' }}>{badgeText}</Text>
      </View>

      <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000', marginTop: 30 }]}>Mood Tip</Text>
      <Text style={[styles.tipText, { color: isDark ? '#ccc' : '#555' }]}>
        {tips[logs[0]?.mood] || 'Stay mindful and balanced.'}
      </Text>

      <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000', marginTop: 30 }]}>Motivational Quote</Text>
      <Text style={[styles.tipText, { fontStyle: 'italic', color: isDark ? '#ccc' : '#333' }]}>{quotes[quoteIndex]}</Text>
    </ScrollView>
  );
}

const SummaryCard = ({ title, value, isDark, full }) => (
  <View
    style={[
      styles.card,
      {
        backgroundColor: isDark ? '#1e1e1e' : '#f1f1f1',
        width: full ? '100%' : '48%',
      },
    ]}
  >
    <Text style={[styles.cardTitle, { color: isDark ? '#ccc' : '#444' }]}>{title}</Text>
    <Text style={[styles.cardValue, { color: isDark ? '#fff' : '#000' }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 30,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  card: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 14,
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  tipText: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 20,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    marginBottom: 20,
  },
});