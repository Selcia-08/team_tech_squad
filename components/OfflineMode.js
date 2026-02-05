import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';

export default function OfflineMode({ visible, sensorStatus, onClose }) {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>📶 Offline Mode Status</Text>
          
          <View style={styles.statusContainer}>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>GPS:</Text>
              <Text style={[styles.statusValue, sensorStatus?.gps ? styles.active : styles.inactive]}>
                {sensorStatus?.gps ? '✅ Active' : '❌ Inactive'}
              </Text>
            </View>
            
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>GSM:</Text>
              <Text style={[styles.statusValue, sensorStatus?.gsm ? styles.active : styles.inactive]}>
                {sensorStatus?.gsm ? '✅ Active' : '❌ Inactive'}
              </Text>
            </View>
            
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Accelerometer:</Text>
              <Text style={[styles.statusValue, sensorStatus?.accelerometer ? styles.active : styles.inactive]}>
                {sensorStatus?.accelerometer ? '✅ Active' : '❌ Inactive'}
              </Text>
            </View>
            
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Internet:</Text>
              <Text style={[styles.statusValue, sensorStatus?.internet ? styles.active : styles.inactive]}>
                {sensorStatus?.internet ? '✅ Connected' : '❌ Disconnected'}
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
    textAlign: 'center',
  },
  statusContainer: {
    marginBottom: 24,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  statusLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#34495e',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  active: {
    color: '#27ae60',
  },
  inactive: {
    color: '#e74c3c',
  },
  closeButton: {
    backgroundColor: '#3498db',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
