// SettingsScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  useColorScheme,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';


  



  const clearLogs = async () => {
    Alert.alert('Clear Mood Log?', 'This will delete all saved moods.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem('moodLogs');
          Alert.alert('Cleared', 'Mood log cleared.');
        },
      },
    ]);
  };

  const openSpotifyLogin = () => {
    const CLIENT_ID = 'YOUR_SPOTIFY_CLIENT_ID';
    const REDIRECT_URI = 'exp://localhost:19000';
    const RESPONSE_TYPE = 'token';
    const SCOPES = ['user-read-private', 'playlist-read-private'];
    const AUTH_URL = `https://accounts.spotify.com/authorize?client_id=${CLIENT_ID}&response_type=${RESPONSE_TYPE}&redirect_uri=${encodeURIComponent(
      REDIRECT_URI
    )}&scope=${SCOPES.join('%20')}`;
    Linking.openURL(AUTH_URL);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: isDark ? '#000' : '#fff' }]}>
      <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>Preferences</Text>

      

      <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>Spotify</Text>

      <ActionLink
        icon="musical-notes-outline"
        text="Login to Spotify"
        onPress={openSpotifyLogin}
        isDark={isDark}
      />

      <Text style={[styles.sectionTitle, { color: isDark ? '#fff' : '#000' }]}>Logs</Text>

      <ActionLink
        icon="trash-outline"
        text="Clear Mood Log"
        onPress={clearLogs}
        danger
        isDark={isDark}
      />
    </ScrollView>
  );
}

const SettingSwitch = ({ icon, label, value, onToggle, isDark }) => (
  <View style={[styles.settingRow, { borderBottomColor: isDark ? '#444' : '#ccc' }]}>    
    <Ionicons name={icon} size={20} color={isDark ? '#4dabf7' : '#007AFF'} />
    <Text style={[styles.settingText, { color: isDark ? '#fff' : '#000' }]}>{label}</Text>
    <Switch value={value} onValueChange={onToggle} />
  </View>
);

const ActionLink = ({ icon, text, onPress, danger, isDark }) => (
  <TouchableOpacity
    style={[styles.actionButton, {
      backgroundColor: danger ? '#FF3B30' : isDark ? '#333' : '#007AFF'
    }]}
    onPress={onPress}
  >
    <Ionicons name={icon} size={18} color="#fff" />
    <Text style={styles.actionText}>{text}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 30,
    marginBottom: 10,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  settingText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 8,
    justifyContent: 'center',
    gap: 10,
    marginTop: 10,
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});
