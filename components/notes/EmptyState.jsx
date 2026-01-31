import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons' 

const EmptyState = ({ icon, title, description }) => {
  return (
    <View className="flex-1 justify-center items-center px-8">
      <Ionicons name={icon} size={80} color='#d1d5db' /> 
      <Text className="text-xl font-bold text-gray-700 mt-4 text-center">{title}</Text>
      <Text className="text-gray-500 mt-2 text-center">{description}</Text>
    </View>
  );
};


export default EmptyState;