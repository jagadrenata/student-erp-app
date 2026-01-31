import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import NoteCard from '../../components/notes/NoteCard.jsx';
import EmptyState from '../../components/notes/EmptyState.jsx';

const STORAGE_KEY = '@notes_storage';

export default function HomeScreen() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const router = useRouter()
  
  useFocusEffect(
  useCallback(() => {
    loadNotes();
  }, [])
);


//Load notes dari AsyncStorage
  const loadNotes = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedNotes = JSON.parse(stored);
        // Sort by updatedAt descending
        const sortedNotes = parsedNotes.sort((a, b) => 
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
        setNotes(sortedNotes);
      }
    } catch (error) {
      console.error('Error loading notes:', error);
      Alert.alert('Error', 'Gagal memuat catatan');
    } finally {
      setLoading(false);
    }
  };

  // Delete note
  const handleDeleteNote = (noteId) => {
    Alert.alert(
      'Hapus Catatan',
      'Yakin ingin menghapus catatan ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const updatedNotes = notes.filter(note => note.id !== noteId);
            setNotes(updatedNotes);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
          }
        }
      ]
    );
  };

  //Render individual note item
  const renderNoteItem = ({ item }) => (
    <NoteCard
      note={item}
      onPress={() => router.push({
        pathname: '/notes/note-detail',
        params: { noteId: item.id }
      })}
      onLongPress={() => handleDeleteNote(item.id)}
    />
  );

  return (
    <SafeAreaView style={{flex: 1}} className="flex-1 bg-gray-100">
      {/* Header */}
      <View className="px-4 py-3 bg-white border-b border-gray-200">
        <Text className="text-2xl font-bold text-gray-800">My Notes</Text>
        <Text className="text-gray-500">{notes.length} catatan</Text>
      </View>

      {/*FLATLIST - Render list dengan performance optimization */}
      {notes.length > 0 ? (
        <FlatList
          data={notes}
          renderItem={renderNoteItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16 }}
          showsVerticalScrollIndicator={false}
          // Performance optimizations
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={10}
        />
      ) : (
        <EmptyState
          icon="document-text-outline"
          title="Belum Ada Catatan"
          description="Tap tombol + untuk membuat catatan pertama"
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        onPress={() => router.push('/notes/add-note')}
        className="absolute bottom-6 right-6 bg-indigo-600 rounded-full shadow-lg"
        style={{ width: 60, height: 60, justifyContent: 'center', alignItems: 'center' }}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={32} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}