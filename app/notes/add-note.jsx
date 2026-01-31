import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  StyleSheet
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { NoteColors } from "../../constants/Colors"

const STORAGE_KEY = "@notes_storage"

const AddNotes = () => {
  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [selectedColor, setSelectedColor] = useState(NoteColors[0])
  const [saving, setSaving] = useState(false)
  
  const router = useRouter()
  
  const handleSaveNote = async () => {
    //  validasi
    if(!title.trim() && !content.trim()) {
      Alert.alert("Error", "judul atau konten tidak boleh kosong")
      return
    }
    
    setSaving(true)
    
    try{
      const newNote = {
        id: `YW${new Date().getMonth()}D${new Date().getDate()}${Date.now()}`,
        title: title.trim(), 
        content: content.trim(),
        color: selectedColor,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    
      //load existing notes
      const stored = await AsyncStorage.getItem(STORAGE_KEY)
      const existingNotes = stored ? JSON.parse(stored) : []
      
      // add new notes 
      const updatedNotes = [...existingNotes, newNote] 
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes))
      
      // navigate back 
      Alert.alert('Berhasil', 'Catatan berhasil disimpan', [
        {text: 'Ok', onPress: () => router.back()}
      ])
    } catch (error) {
      console.error("Error saving note", error)
      Alert.alert('Error', 'Gagal menyimpan catatan')
    } finally {
      setSaving(false)
    }
  }
  
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#374151"/>
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Catatan baru</Text>
        
        <TouchableOpacity 
          onPress={handleSaveNote}
          disabled={saving}
          style={[styles.saveButton, saving && styles.saveButtonDisabled]}
        >
          <Text style={[styles.saveButtonText, saving && styles.saveButtonTextDisabled]}>
            {saving ? 'Menyimpan' : 'Simpan'}
          </Text>
        </TouchableOpacity>
      </View>
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          
          {/* Color Picker */}
          <View style={styles.section}>
            <Text style={styles.label}>Pilih warna</Text>
            <View style={styles.colorContainer}>
              {NoteColors.map((color) => (
                <TouchableOpacity 
                  key={color} 
                  onPress={() => setSelectedColor(color)}
                  style={[
                    styles.colorButton,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorButtonSelected
                  ]}
                />
              ))}
            </View>
          </View>
          
          {/* Title Input */}
          <View style={styles.section}>
            <Text style={styles.label}>Judul</Text>
            <TextInput 
              value={title} 
              onChangeText={setTitle} 
              placeholder="masukkan judul catatan..." 
              placeholderTextColor="#9CA3AF"
              style={styles.input}
            />
          </View>
          
          {/* Content Input */}
          <View style={styles.section}>
            <Text style={styles.label}>Konten</Text>
            <TextInput  
              value={content} 
              onChangeText={setContent}
              placeholder="tulis catatan disini"
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={10}
              textAlignVertical="top"
              style={[styles.input, styles.contentInput]}
            />
          </View>
          
          {/* Info Tips */}
          <View style={styles.tipContainer}>
            <Text style={styles.tipText}>
              💡 Tips: tekan lama pada catatan di halaman utama untuk menghapus
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F97316',
  },
  saveButtonDisabled: {
    backgroundColor: '#E5E7EB',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  saveButtonTextDisabled: {
    color: '#6B7280',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  colorContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  colorButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 0,
  },
  colorButtonSelected: {
    borderWidth: 3,
    borderColor: '#4F46E5',
  },
  input: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
  },
  contentInput: {
    minHeight: 200,
    textAlignVertical: 'top',
  },
  tipContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#FFF7ED',
    borderRadius: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#9A3412',
  },
});

export default AddNotes;
