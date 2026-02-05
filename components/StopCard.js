import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking,
} from 'react-native';

export default function StopCard({
  stop,
  stopNumber,
  language,
  onStartStop,
  onDisputeWeight,
  onCompleteDelivery,
  onAddFeedback,
  formatTime,
}) {
  const t = (en, hi) => (language === 'hi' ? hi : en);
  const isCompleted = stop.status === 'completed';
  const isActive = stop.status === 'in-progress';
  const [elapsedTime, setElapsedTime] = useState(stop.elapsedSeconds || 0);

  // Timer for active deliveries - increments every second
  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setElapsedTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive]);

  // Handle complete delivery - save the elapsed time
  const handleCompleteDelivery = () => {
    onCompleteDelivery(stop.id, elapsedTime); // Pass elapsed time
  };

  // Open Google Maps for this specific stop
  const openGoogleMaps = () => {
    const stopLat = stop.latitude || 28.7041;
    const stopLng = stop.longitude || 77.1025;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${stopLat},${stopLng}`;
    Linking.openURL(url).catch(err => alert('Error opening Google Maps'));
  };

  const extraEffortOptions = [
    { label: 'Stairs', emoji: '🪜' },
    { label: 'Extra weight', emoji: '📦' },
    { label: 'Waiting time', emoji: '⏱️' },
    { label: 'Wrong address', emoji: '❌' },
  ];

  const quickFeedback = [
    { label: 'Elevator broken', emoji: '🔧' },
    { label: 'No parking', emoji: '🚫' },
    { label: 'Heavy traffic', emoji: '🚦' },
  ];

  return (
    <View style={[
      styles.card,
      isActive && styles.activeCard,
      isCompleted && styles.completedCard,
    ]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.stopNumber}>
            <Text style={styles.stopNumberText}>{stopNumber}</Text>
          </View>
          <View>
            <Text style={styles.code}>{stop.code}</Text>
            <Text style={styles.difficulty}>⭐ {stop.difficulty}/10</Text>
          </View>
        </View>
        {isActive && (
          <View style={styles.timerBadge}>
            <Text style={styles.timerText}>⏱️ {formatTime(elapsedTime)}</Text>
          </View>
        )}
      </View>

      {/* Address & Meta */}
      <Text style={styles.address}>{stop.address}</Text>
      <Text style={styles.meta}>Weight: {stop.listedWeight} kg</Text>
      
      {stop.measuredWeight && (
        <Text style={styles.corrected}>✓ Measured: {stop.measuredWeight} kg</Text>
      )}

      {isCompleted && elapsedTime > 0 && (
        <View style={styles.completedTimeBox}>
          <Text style={styles.completedTimeLabel}>⏱️ Time taken:</Text>
          <Text style={styles.completedTimeValue}>
            {formatTime(elapsedTime)}
          </Text>
        </View>
      )}

      {/* Tags */}
      {stop.tags && stop.tags.length > 0 && (
        <View style={styles.tagRow}>
          {stop.tags.map((tag, idx) => (
            <View key={idx} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Feedback */}
      {stop.feedback && stop.feedback.length > 0 && (
        <View style={styles.feedbackRow}>
          {stop.feedback.map((fb, idx) => (
            <View key={idx} style={styles.feedbackTag}>
              <Text style={styles.feedbackText}>{fb}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Actions */}
      {!isActive && !isCompleted ? (
        <View style={styles.actionRow}>
          {/* Start Delivery Button */}
          <TouchableOpacity 
            style={[styles.startBtn, { flex: 0.65 }]}
            onPress={() => onStartStop(stop.id)}
          >
            <Text style={styles.startBtnText}>▶️ {t('Start Delivery', 'शुरू करें')}</Text>
          </TouchableOpacity>

          {/* GPS Direction Button */}
          <TouchableOpacity 
            style={[styles.directionBtn, { flex: 0.35 }]}
            onPress={openGoogleMaps}
          >
            <Text style={styles.directionBtnText}>📍 GPS</Text>
          </TouchableOpacity>
        </View>
      ) : isActive ? (
        <>
          {/* Action Buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={[styles.disputeBtn, { flex: 0.32 }]}
              onPress={() => onDisputeWeight(stop.id)}
            >
              <Text style={styles.disputeText}>⚖️ Dispute</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.completeBtn, { flex: 0.32 }]}
              onPress={handleCompleteDelivery}
            >
              <Text style={styles.completeText}>✅ Complete</Text>
            </TouchableOpacity>

            {/* GPS Direction Button */}
            <TouchableOpacity 
              style={[styles.directionBtn, { flex: 0.36 }]}
              onPress={openGoogleMaps}
            >
              <Text style={styles.directionBtnText}>📍 GPS</Text>
            </TouchableOpacity>
          </View>

          {/* Extra Effort Options */}
          <Text style={styles.optionLabel}>Extra effort:</Text>
          <View style={styles.optionGrid}>
            {extraEffortOptions.map((opt) => (
              <TouchableOpacity
                key={opt.label}
                style={styles.optionBtn}
                onPress={() => onAddFeedback(stop.id, opt.label)}
              >
                <Text style={styles.optionEmoji}>{opt.emoji}</Text>
                <Text style={styles.optionLabel2}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Quick Feedback */}
          <Text style={styles.optionLabel}>Quick feedback:</Text>
          <View style={styles.feedbackGrid}>
            {quickFeedback.map((fb) => (
              <TouchableOpacity
                key={fb.label}
                style={styles.feedbackBtn}
                onPress={() => onAddFeedback(stop.id, fb.label)}
              >
                <Text style={styles.feedbackBtnText}>{fb.emoji} {fb.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      ) : (
        <View style={styles.completedBox}>
          <Text style={styles.completedText}>✅ {t('Completed', 'पूर्ण')}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginBottom: 12,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#95a5a6',
  },
  activeCard: {
    backgroundColor: '#e8f4fd',
    borderLeftColor: '#3498db',
  },
  completedCard: {
    backgroundColor: '#f8f9fa',
    borderLeftColor: '#2ecc71',
    opacity: 0.85,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  stopNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3498db',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  stopNumberText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  code: { fontSize: 13, fontWeight: 'bold', color: '#2c3e50' },
  difficulty: { fontSize: 11, color: '#7f8c8d', marginTop: 2 },
  timerBadge: {
    backgroundColor: '#f39c12',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  timerText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  address: { fontSize: 13, color: '#34495e', marginBottom: 4, fontWeight: '600' },
  meta: { fontSize: 12, color: '#7f8c8d', marginBottom: 6 },
  corrected: { fontSize: 12, color: '#27ae60', fontWeight: '600' },
  completedTimeBox: {
    backgroundColor: '#d5f4e6',
    borderRadius: 8,
    padding: 8,
    marginVertical: 8,
  },
  completedTimeLabel: { fontSize: 11, color: '#16a085', fontWeight: '600' },
  completedTimeValue: { fontSize: 14, fontWeight: 'bold', color: '#16a085', marginTop: 2 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  tag: {
    backgroundColor: '#ecf0f1',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: { fontSize: 11, color: '#7f8c8d' },
  feedbackRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 },
  feedbackTag: {
    backgroundColor: '#e8f4fd',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginRight: 6,
    marginBottom: 4,
  },
  feedbackText: { fontSize: 10, color: '#2980b9', fontWeight: '600' },
  startBtn: {
    backgroundColor: '#f39c12',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  startBtnText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  directionBtn: {
    backgroundColor: '#e74c3c',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  directionBtnText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
  actionRow: { 
    flexDirection: 'row', 
    marginTop: 10, 
    gap: 8 
  },
  disputeBtn: {
    backgroundColor: '#e74c3c',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  disputeText: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  completeBtn: {
    backgroundColor: '#2ecc71',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  completeText: { color: 'white', fontSize: 11, fontWeight: 'bold' },
  optionLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: 12,
    marginBottom: 8,
  },
  optionLabel2: { fontSize: 9, color: '#2c3e50', textAlign: 'center', marginTop: 2 },
  optionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  optionBtn: {
    width: '48%',
    backgroundColor: '#fff3cd',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  optionBtnActive: { backgroundColor: '#ffc107' },
  optionEmoji: { fontSize: 20, marginBottom: 4 },
  feedbackGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  feedbackBtn: {
    flex: 1,
    backgroundColor: '#e8f4fd',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  feedbackBtnText: { fontSize: 10, color: '#2980b9', textAlign: 'center', fontWeight: '600' },
  completedBox: {
    backgroundColor: '#d5f4e6',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  completedText: { fontSize: 14, fontWeight: 'bold', color: '#27ae60' },
});