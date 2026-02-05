import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export default function TopBar({
  leftText = '',
  title = '',
  rightText = '',
  language,
  onLanguageToggle,
  onRightPress,
  onBack,
}) {
  return (
    <View style={styles.topBar}>
      {/* Left */}
      <TouchableOpacity
        onPress={onBack || onLanguageToggle}
        style={styles.button}
      >
        <Text style={styles.buttonText}>{leftText}</Text>
      </TouchableOpacity>

      {/* Center - Title */}
      <Text style={styles.title}>{title}</Text>

      {/* Right */}
      <TouchableOpacity
        onPress={onRightPress}
        style={styles.button}
      >
        <Text style={styles.buttonText}>{rightText}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    backgroundColor: '#ecf0f1',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    flex: 1,
    textAlign: 'center',
  },
  button: { paddingHorizontal: 12, paddingVertical: 8 },
  buttonText: { fontSize: 14, color: '#2c3e50', fontWeight: '600' },
});
