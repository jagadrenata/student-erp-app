import React from 'react' 
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'

export default function NoteCard({note, onPress, onLongPress}) {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }
  
  return (
    <TouchableOpacity
    onPress={onPress}
    onLongPress={onLongPress}
    activeOpacity={0.7}
    className="rounded-xl p-4 mb-3 shadow-sm"
    style={[styles.card, {backgroundColor: note.color}]}
    >
      <Text className="text-lg text-gray-800 mb-1" numberOfLines={1}>
        {note.title || 'Untitled'}
      </Text>
      <Text className="text-gray-600 mb-3">
        {note.content}
      </Text>
      <Text className="text-xs text-gray-500">
        {formatDate(note.updatedAt)}
      </Text>
    </TouchableOpacity>
  )
}

// Kombinasi StyleSheet untuk shadow di android
const styles = StyleSheet.create({
  card: {
    elevation:  2,
  }
})