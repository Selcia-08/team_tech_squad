import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function SensorStrip({ sensorStatus }) {
  const statusText = `GPS: ${sensorStatus.gps ? '✓' : '✗'} | Stairs: ${sensorStatus.stairs ? '✓' : '✗'} | Parking: ${sensorStatus.parking ? '✓' : '✗'} | IMU: ${sensorStatus.imu ? '✓' : '✗'} | GSM: ${sensorStatus.gsm ? '✓' : '✗'}`;

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{statusText}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#e8f4fd',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
  },
  text: {
    fontSize: 11,
    color: '#2980b9',
  },
});
