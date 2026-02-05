import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function FairnessPill({ value }) {
  // Fix: Handle undefined value to prevent toFixed crash
  const safeValue = value || 0;

  const getColor = () => {
    if (safeValue > 1.1) return '#27ae60'; // green
    if (safeValue < 0.9) return '#e74c3c'; // red
    return '#f1c40f'; // yellow
  };

  return (
    <View style={[styles.pill, { backgroundColor: getColor() }]}>
      <Text style={styles.text}>{safeValue.toFixed(2)}x</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    minWidth: 60,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    alignItems: 'center',
  },
  text: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
});