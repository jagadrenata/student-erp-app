
import React, { useState, useEffect } from 'react';
import { View, ScrollView, Text, Alert, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { NoteColors } from '../../constants/Colors';

const STORAGE_KEY = '@notes_storage';

const NoteDetailScreen = () => {
  const router = useRouter();
  const { noteId } = useLocalSearchParams();
  
  const [note, setNote] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedColor, setSelectedColor] = useState(NoteColors[0]);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    loadNote();
  }, [noteId]);
  
  const loadNote = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const notes = JSON.parse(stored);
        const foundNote = notes.find(n => n.id === noteId);
        
        if (foundNote) {
          setNote(foundNote);
          setTitle(foundNote.title);
          setContent(foundNote.content);
          setSelectedColor(foundNote.color);
        } else {
          Alert.alert("Error", "Catatan tidak ditemukan");
          handleGoBack();
        }
      }
    } catch (error) {
      console.log("Error loading note: ", error);
      Alert.alert("Error", "Gagal memuat catatan");
    } finally {
      setLoading(false);
    }
  };
  
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };
  
  const handleUpdateNote = async () => {
    if (!note) return;
    
    if (!title.trim()) {
      Alert.alert('Error', 'Judul tidak boleh kosong');
      return;
    }
    
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        const notes = JSON.parse(stored);
        const updatedNotes = notes.map(n => n.id === note.id ? {
          ...n,
          title: title.trim(),
          content: content.trim(),
          color: selectedColor,
          updatedAt: new Date().toISOString()
        } : n);
        
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
        setIsEditing(false);
        loadNote();
        Alert.alert('Berhasil', 'Catatan berhasil diperbarui');
      }
    } catch (error) {
      console.log('Error updating note: ', error);
      Alert.alert('Error', 'Gagal memperbarui catatan');
    }
  };
  
  const handleDeleteNote = () => {
    Alert.alert(
      'Hapus Catatan',
      'Yakin ingin menghapus catatan ini?',
      [
        { text: "Batal", style: 'cancel' },
        {
          text: 'Hapus',
          style: "destructive",
          onPress: async () => {
            try {
              const stored = await AsyncStorage.getItem(STORAGE_KEY);
              if (stored) {
                const notes = JSON.parse(stored);
                const updatedNotes = notes.filter(n => n.id !== noteId);
                await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
                handleGoBack();
              }
            } catch (error) {
              console.log('Error saat menghapus data: ', error);
              Alert.alert('Error', 'Gagal menghapus catatan');
            }
          }
        }
      ]
    );
  };
  
  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Memuat catatan...</Text>
      </SafeAreaView>
    );
  }
  
  if (!note) {
    return (
      <SafeAreaView style={styles.notFoundContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#9ca3af" />
        <Text style={styles.notFoundText}>Catatan tidak ditemukan</Text>
        <TouchableOpacity 
          onPress={handleGoBack}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>Kembali</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack}>
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>
          {isEditing ? 'Edit Catatan' : 'Detail Catatan'}
        </Text>
        
        <View style={styles.headerActions}>
          {!isEditing && (
            <TouchableOpacity onPress={handleDeleteNote}>
              <Ionicons name="trash-outline" size={24} color="#ef4444" />
            </TouchableOpacity>
          )}
          
          <TouchableOpacity onPress={() => {
            if (isEditing) {
              handleUpdateNote();
            } else {
              setIsEditing(true);
            }
          }}>
            <Ionicons 
              name={isEditing ? 'checkmark' : 'create-outline'} 
              size={24} 
              color="#6366f1" 
            />
          </TouchableOpacity>
        </View>
      </View>
      
      <ScrollView style={styles.scrollView}>
        <View style={styles.contentContainer}>
          {/* Color Picker - Only in Edit Mode */}
          {isEditing && (
            <View style={styles.colorPickerContainer}>
              <Text style={styles.label}>Warna</Text>
              <View style={styles.colorPickerRow}>
                {NoteColors.map((color) => (
                  <TouchableOpacity
                    key={color}
                    onPress={() => setSelectedColor(color)}
                    style={[
                      styles.colorCircle,
                      {
                        backgroundColor: color,
                        borderWidth: selectedColor === color ? 3 : 0,
                        borderColor: '#4f46e5',
                      }
                    ]}
                  />
                ))}
              </View>
            </View>
          )}
          
          {/* Title Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Judul</Text>
            {isEditing ? (
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="Masukkan judul catatan"
                style={[
                  styles.titleInput,
                  { 
                    borderColor: selectedColor,
                    borderWidth: 2 
                  }
                ]}
              />
            ) : (
              <View 
                style={[
                  styles.titleDisplay,
                  { backgroundColor: selectedColor + '20' }
                ]}
              >
                <Text style={styles.titleDisplayText}>
                  {title}
                </Text>
              </View>
            )}
          </View>
          
          {/* Content Input */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Isi Catatan</Text>
            {isEditing ? (
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder="Tulis isi catatan di sini..."
                multiline
                numberOfLines={10}
                textAlignVertical="top"
                style={[
                  styles.contentInput,
                  { 
                    borderColor: selectedColor,
                    borderWidth: 2 
                  }
                ]}
              />
            ) : (
              <View 
                style={[
                  styles.contentDisplay,
                  { backgroundColor: selectedColor + '20' }
                ]}
              >
                <Text style={styles.contentDisplayText}>
                  {content || 'Tidak ada isi catatan'}
                </Text>
              </View>
            )}
          </View>
          
          {/* Metadata */}
          {!isEditing && (
            <View style={styles.metadata}>
              <Text style={styles.metadataText}>
                Terakhir diubah: {new Date(note.updatedAt).toLocaleString('id-ID')}
              </Text>
              <Text style={[styles.metadataText, styles.metadataTextMargin]}>
                Dibuat: {new Date(note.createdAt).toLocaleString('id-ID')}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      
      {/* Cancel Button - Only in Edit Mode */}
      {isEditing && (
        <View style={styles.footer}>
          <TouchableOpacity
            onPress={() => {
              setIsEditing(false);
              setTitle(note.title);
              setContent(note.content);
              setSelectedColor(note.color);
            }}
            style={styles.cancelButton}
          >
            <Text style={styles.cancelButtonText}>
              Batal
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#6b7280',
  },
  notFoundContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    fontSize: 18,
    color: '#374151',
    marginTop: 16,
  },
  backButton: {
    marginTop: 16,
    backgroundColor: '#ea580c',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  colorPickerContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  colorPickerRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  colorCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  inputGroup: {
    marginBottom: 16,
  },
  titleInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  titleDisplay: {
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  titleDisplayText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
  },
  contentInput: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 200,
  },
  contentDisplay: {
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 200,
  },
  contentDisplayText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  metadata: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  metadataText: {
    fontSize: 12,
    color: '#6b7280',
  },
  metadataTextMargin: {
    marginTop: 4,
  },
  footer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  cancelButton: {
    backgroundColor: '#e5e7eb',
    paddingVertical: 12,
    borderRadius: 8,
  },
  cancelButtonText: {
    textAlign: 'center',
    color: '#374151',
    fontWeight: '600',
  },
});

export default NoteDetailScreen;