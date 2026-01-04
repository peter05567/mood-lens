// RecordScreen.js — manual mood tagging with voice recording + mood-based Spotify playlists
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  useColorScheme,
  Linking,
} from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const moods = [
  {
    mood: 'Happy',
    emoji: '😊',
    tip: 'Keep smiling! 🌞',
    playlist: 'https://open.spotify.com/playlist/37i9dQZF1DXdPec7aLTmlC',
  },
  {
    mood: 'Calm',
    emoji: '😌',
    tip: 'Enjoy the peace. 🧘',
    playlist:  'https://open.spotify.com/playlist/37i9dQZF1DWUvZBXGjNCU4',
  },
  {
    mood: 'Stressed',
    emoji: '😰',
    tip: 'Take a deep breath. 💨',
    playlist: 'https://open.spotify.com/playlist/37i9dQZF1DX3rxVfibe1L0',
  },
];

export default function RecordScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [recording, setRecording] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const startRecording = async () => {
    try {
      setResult(null);
      setIsRecording(true);
      const permission = await Audio.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Denied', 'Microphone access is required.');
        return;
      }

      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
    } catch (err) {
      console.error('Failed to start recording:', err);
    }
  };

  const stopRecording = async () => {
    try {
      setIsRecording(false);
      setLoading(true);
      await recording.stopAndUnloadAsync();

      const random = moods[Math.floor(Math.random() * moods.length)];
      setResult(random);

      const logs = await AsyncStorage.getItem('moodLogs');
      const parsed = logs ? JSON.parse(logs) : [];
      parsed.unshift({
        mood: random.mood,
        emoji: random.emoji,
        date: new Date().toISOString(),
      });
      await AsyncStorage.setItem('moodLogs', JSON.stringify(parsed));
    } catch (e) {
      Alert.alert('Error', 'Failed to process the recording.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#000' : '#fff' }]}>      
      <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>Record Your Mood</Text>

      <TouchableOpacity
        style={styles.micButton}
        onPress={isRecording ? stopRecording : startRecording}
      >
        <Ionicons
          name={isRecording ? 'stop-circle' : 'mic-circle'}
          size={80}
          color="#007AFF"
        />
      </TouchableOpacity>

      <Text style={[styles.instructions, { color: isDark ? '#ccc' : '#555' }]}>        
        {isRecording ? 'Recording... Speak now.' : 'Tap the mic to record your voice'}
      </Text>

      {loading && <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 20 }} />}

      {result && (
        <View style={[styles.resultBox, { backgroundColor: isDark ? '#222' : '#f0f0f0' }]}>          
          <Text style={[styles.moodText, { color: isDark ? '#fff' : '#000' }]}>            
            Detected Mood: {result.emoji} {result.mood}
          </Text>
          <Text style={[styles.tipText, { color: isDark ? '#ccc' : '#333' }]}>Tip: {result.tip}</Text>

          <TouchableOpacity
            style={styles.playlistButton}
            onPress={() => Linking.openURL(result.playlist)}
          >
            <Text style={styles.playlistText}>🎧 Open Mood Playlist</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    paddingTop: 50,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  micButton: {
    marginVertical: 40,
  },
  instructions: {
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  resultBox: {
    marginTop: 30,
    padding: 20,
    borderRadius: 12,
    width: '85%',
    alignItems: 'center',
  },
  moodText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  tipText: {
    fontSize: 16,
    marginTop: 10,
  },
  playlistButton: {
    marginTop: 20,
    backgroundColor: '#1DB954',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  playlistText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
