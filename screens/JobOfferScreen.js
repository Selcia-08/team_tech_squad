import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Alert } from 'react-native';  // NO PICKER

export default function JobOfferScreen({ visible, job, onAccept, onReject }) {
  const [selectedReason, setSelectedReason] = useState('Too far');
  const reasons = ['Too far', 'Heavy load', 'Break time', 'Wrong vehicle', 'Other'];

  if (!visible || !job) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.container} activeOpacity={1}>
          <Text style={styles.title}>🎯 New Job Assigned!</Text>
          <Text style={styles.jobInfo}>ID: {job.id}</Text>
          <Text style={styles.jobInfo}>{job.distance}km • ₹{job.earnings}</Text>
          
          <Text style={styles.label}>Reject Reason:</Text>
          <View style={styles.reasonList}>
            {reasons.map((reason) => (
              <TouchableOpacity
                key={reason}
                style={[
                  styles.reasonBtn,
                  selectedReason === reason && styles.activeReasonBtn
                ]}
                onPress={() => setSelectedReason(reason)}
              >
                <Text style={[
                  styles.reasonText,
                  selectedReason === reason && styles.activeReasonText
                ]}>
                  {reason}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.acceptBtn} onPress={() => onAccept(job)}>
              <Text style={styles.acceptText}>✅ ACCEPT</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.rejectBtn} onPress={() => onReject(job, selectedReason)}>
              <Text style={styles.rejectText}>❌ REJECT ({selectedReason})</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 350,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: '#2c3e50',
  },
  jobInfo: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 8,
    color: '#555',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
    color: '#2c3e50',
  },
  reasonList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 20,
  },
  reasonBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  activeReasonBtn: {
    backgroundColor: '#ffebee',
    borderColor: '#f44336',
  },
  reasonText: {
    fontSize: 13,
    color: '#6c757d',
    fontWeight: '500',
  },
  activeReasonText: {
    color: '#dc3545',
    fontWeight: 'bold',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  acceptBtn: {
    flex: 1,
    backgroundColor: '#28a745',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  rejectBtn: {
    flex: 1,
    backgroundColor: '#dc3545',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  acceptText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  rejectText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
