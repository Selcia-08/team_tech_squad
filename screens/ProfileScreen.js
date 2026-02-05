import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import TopBar from '../components/TopBar';

export default function ProfileScreen({ 
  currentUser, 
  fairnessIndex,
  language,
  onBack,
  onLogout,
  onRequestReview 
}) {
  const t = (en, hi) => (language === 'hi' ? hi : en);

  const getFairnessStatus = () => {
    if (fairnessIndex > 1.1) return t('Compensated', 'मुआवजा');
    if (fairnessIndex < 0.9) return t('Underworked', 'कम काम');
    return t('Balanced', 'संतुलित');
  };

  return (
    <View style={styles.container}>
      <TopBar
        leftText="← Back"
        title="Driver Profile"
        fairnessValue={fairnessIndex}
        language={language}
        onBack={onBack}
      />

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>
          {/* Profile card */}
          <View style={styles.profileCard}>
            <Text style={styles.profileName}>{currentUser?.name}</Text>
            <Text style={styles.profileLine}>Experience: {currentUser?.experience}</Text>
            <Text style={styles.profileLine}>Vehicle: {currentUser?.vehicle}</Text>
            <Text style={styles.profileLine}>Fairness: {getFairnessStatus()}</Text>
          </View>

          {/* Proof card */}
          <View style={styles.proofCard}>
            <Text style={styles.proofTitle}>🎯 {t('What This App Proves', 'यह ऐप साबित करता है')}</Text>
            <Text style={styles.proofItem}>✓ {t('Explainable AI', 'व्याख्या योग्य AI')}</Text>
            <Text style={styles.proofItem}>✓ {t('Fairness Memory', 'निष्पक्षता स्मृति')}</Text>
            <Text style={styles.proofItem}>✓ {t('Real Hardware Sensors', 'वास्तविक सेंसर')}</Text>
            <Text style={styles.proofItem}>✓ {t('Human Override', 'मानव नियंत्रण')}</Text>
          </View>

          {/* Actions */}
          <TouchableOpacity 
            style={styles.reviewButton}
            onPress={onRequestReview}
          >
            <Text style={styles.reviewButtonText}>⚖️ {t('Request Human Review', 'मानव समीक्षा')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
            <Text style={styles.logoutButtonText}>🚪 {t('Logout', 'लॉगआउट')}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  scroll: { flex: 1 },
  inner: { padding: 16 },
  
  profileCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 14,
    marginBottom: 16,
    elevation: 1,
  },
  profileName: { fontSize: 20, fontWeight: 'bold', marginBottom: 12, color: '#2c3e50' },
  profileLine: { fontSize: 13, color: '#34495e', marginBottom: 6 },
  
  proofCard: {
    backgroundColor: '#e8f4fd',
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
  },
  proofTitle: { fontSize: 14, fontWeight: 'bold', marginBottom: 10, color: '#2980b9' },
  proofItem: { fontSize: 12, color: '#2980b9', marginVertical: 4, lineHeight: 18 },
  
  reviewButton: {
    backgroundColor: '#f39c12',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  reviewButtonText: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  
  logoutButton: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutButtonText: { color: '#7f8c8d', fontWeight: '600', fontSize: 15 },
});
