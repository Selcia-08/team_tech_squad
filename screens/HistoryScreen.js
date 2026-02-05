import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';

export default function HistoryScreen({
  fairnessHistory = [],
  language = 'en',
  effortHistory = [],
  onBack = () => {},
}) {
  const t = (en, hi) => (language === 'hi' ? hi : en);

  const [history] = useState(
    effortHistory.length > 0 ? effortHistory : [
      { date: '2026-01-22', day: 'Wed', effortScore: 65, type: 'light', efforts: ['Address'], stopsCount: 3, completedCount: 3 },
      { date: '2026-01-23', day: 'Thu', effortScore: 72, type: 'normal', efforts: ['Stairs', 'Address'], stopsCount: 3, completedCount: 3 },
      { date: '2026-01-24', day: 'Fri', effortScore: 85, type: 'heavy', efforts: ['Stairs', 'Weight', 'Waiting'], stopsCount: 3, completedCount: 3 },
      { date: '2026-01-25', day: 'Sat', effortScore: 78, type: 'normal', efforts: ['Weight', 'Waiting'], stopsCount: 3, completedCount: 2 },
      { date: '2026-01-26', day: 'Sun', effortScore: 60, type: 'light', efforts: ['Address'], stopsCount: 3, completedCount: 3 },
      { date: '2026-01-27', day: 'Mon', effortScore: 88, type: 'heavy', efforts: ['Stairs', 'Weight', 'Waiting', 'Address'], stopsCount: 3, completedCount: 3 },
      { date: '2026-01-28', day: 'Tue', effortScore: 85, type: 'heavy', efforts: ['Stairs', 'Weight'], stopsCount: 3, completedCount: 1 },
    ]
  );

  const stats = useMemo(() => {
    const totalDays = history.length;
    const avgScore = totalDays > 0 ? Math.round(history.reduce((sum, h) => sum + h.effortScore, 0) / totalDays) : 0;
    const heavyDays = history.filter(h => h.type === 'heavy').length;
    const normalDays = history.filter(h => h.type === 'normal').length;
    const lightDays = history.filter(h => h.type === 'light').length;
    const maxScore = totalDays > 0 ? Math.max(...history.map(h => h.effortScore)) : 0;
    const minScore = totalDays > 0 ? Math.min(...history.map(h => h.effortScore)) : 0;
    return { totalDays, avgScore, heavyDays, normalDays, lightDays, maxScore, minScore };
  }, [history]);

  const getTypeInfo = (type) => {
    switch (type) {
      case 'heavy':
        return { color: '#e74c3c', emoji: '🔴', label: t('Heavy', 'भारी') };
      case 'normal':
        return { color: '#f39c12', emoji: '🟡', label: t('Normal', 'सामान्य') };
      case 'light':
        return { color: '#2ecc71', emoji: '🟢', label: t('Light', 'हल्का') };
      default:
        return { color: '#95a5a6', emoji: '⚪', label: t('Unknown', 'अज्ञात') };
    }
  };

  const getEffortIcon = (effort) => {
    const icons = {
      'Stairs': '🪜',
      'Weight': '⚖️',
      'Waiting': '⏱️',
      'Address': '📍',
    };
    return icons[effort] || '📍';
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>← {t('Back', 'पीछे')}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('Work Analytics DEBUG', 'कार्य विश्लेषण DEBUG')}</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Statistics Section */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>{t('7-Day Summary', '7-दिन सारांश')}</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>{t('Avg Score', 'औसत स्कोर')}</Text>
              <Text style={styles.statValue}>{stats.avgScore}/100</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>{t('Heavy Days', 'भारी दिन')}</Text>
              <Text style={styles.statValue}>{stats.heavyDays}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>{t('Normal Days', 'सामान्य दिन')}</Text>
              <Text style={styles.statValue}>{stats.normalDays}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>{t('Light Days', 'हल्के दिन')}</Text>
              <Text style={styles.statValue}>{stats.lightDays}</Text>
            </View>
          </View>
        </View>

        {/* Daily Records Section */}
        <View style={styles.recordsContainer}>
          <Text style={styles.sectionTitle}>{t('Daily Records', 'दैनिक रिकॉर्ड')}</Text>
          {history.map((record, index) => {
            const typeInfo = getTypeInfo(record.type);
            return (
              <View key={index} style={styles.recordCard}>
                <View style={styles.recordHeader}>
                  <View style={styles.dayInfo}>
                    <Text style={styles.dayName}>{record.day}</Text>
                    <Text style={styles.dateText}>{record.date}</Text>
                  </View>
                  <View style={[styles.typeBadge, { backgroundColor: typeInfo.color }]}>
                    <Text style={styles.typeEmoji}>{typeInfo.emoji}</Text>
                    <Text style={styles.typeLabel}>{typeInfo.label}</Text>
                  </View>
                  <View style={styles.scoreBox}>
                    <Text style={styles.scoreValue}>{record.effortScore}</Text>
                    <Text style={styles.scoreLabel}>/100</Text>
                  </View>
                </View>

                <View style={styles.effortSection}>
                  <Text style={styles.effortTitle}>
                    {t('Efforts:', 'प्रयास:')} {record.completedCount}/{record.stopsCount} {t('stops', 'स्टॉप')}
                  </Text>
                  <View style={styles.effortChips}>
                    {record.efforts && record.efforts.length > 0 ? (
                      record.efforts.map((effort, i) => (
                        <View key={i} style={styles.effortChip}>
                          <Text style={styles.effortChipIcon}>{getEffortIcon(effort)}</Text>
                          <Text style={styles.effortChipText}>{effort}</Text>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.noEffortsText}>{t('No special efforts', 'कोई विशेष प्रयास नहीं')}</Text>
                    )}
                  </View>
                </View>

                <View style={styles.progressContainer}>
                  <View
                    style={[
                      styles.progressBar,
                      { width: `${record.effortScore}%`, backgroundColor: typeInfo.color }
                    ]}
                  />
                </View>
              </View>
            );
          })}
        </View>

        {/* Key Insights */}
        <View style={styles.insightsContainer}>
          <Text style={styles.sectionTitle}>{t('Key Insights', 'मुख्य अंतर्दृष्टि')}</Text>
          
          <View style={styles.insightCard}>
            <Text style={styles.insightIcon}>🏆</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>{t('Peak Performance', 'शिखर प्रदर्शन')}</Text>
              <Text style={styles.insightText}>
                {t('Your highest effort score was', 'आपका सर्वोच्च प्रयास स्कोर')} {stats.maxScore}/100 {t('on a heavy work day', 'एक भारी कार्य दिन पर')}
              </Text>
            </View>
          </View>

          <View style={styles.insightCard}>
            <Text style={styles.insightIcon}>📊</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>{t('Work Distribution', 'कार्य वितरण')}</Text>
              <Text style={styles.insightText}>
                {t('You worked', 'आपने')} {stats.heavyDays} {t('heavy days', 'भारी दिन')}, {stats.normalDays} {t('normal days', 'सामान्य दिन')}, {t('and', 'और')} {stats.lightDays} {t('light days', 'हल्के दिन')}
              </Text>
            </View>
          </View>

          <View style={styles.insightCard}>
            <Text style={styles.insightIcon}>💪</Text>
            <View style={styles.insightContent}>
              <Text style={styles.insightTitle}>{t('Average Performance', 'औसत प्रदर्शन')}</Text>
              <Text style={styles.insightText}>
                {stats.avgScore > 80
                  ? t('Excellent consistency! Keep it up.', 'उत्कृष्ट निरंतरता! इसे जारी रखें।')
                  : stats.avgScore > 65
                  ? t('Good effort. Try to be more consistent.', 'अच्छा प्रयास। अधिक सुसंगत होने का प्रयास करें।')
                  : t('You can improve. Focus on challenging deliveries.', 'आप सुधार कर सकते हैं। चुनौतीपूर्ण डिलीवरी पर ध्यान दें।')}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ecf0f1',
    borderBottomWidth: 1,
    borderBottomColor: '#bdc3c7',
  },
  backButton: { padding: 8 },
  backButtonText: { fontSize: 14, fontWeight: '600', color: '#2c3e50' },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    flex: 1,
    textAlign: 'center',
  },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 14, paddingVertical: 16, paddingBottom: 30 },
  statsContainer: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  statCard: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    elevation: 2,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 11,
    color: '#7f8c8d',
    fontWeight: '600',
    marginBottom: 6,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  recordsContainer: { marginBottom: 24 },
  recordCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    elevation: 2,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  dayInfo: { flex: 1 },
  dayName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  dateText: {
    fontSize: 11,
    color: '#95a5a6',
    marginTop: 2,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginHorizontal: 8,
  },
  typeEmoji: { fontSize: 14, marginRight: 4 },
  typeLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: 'white',
  },
  scoreBox: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  scoreValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  scoreLabel: {
    fontSize: 10,
    color: '#95a5a6',
  },
  effortSection: { marginBottom: 12 },
  effortTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7f8c8d',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  effortChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  effortChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  effortChipIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  effortChipText: {
    fontSize: 11,
    color: '#2c3e50',
    fontWeight: '500',
  },
  noEffortsText: {
    fontSize: 11,
    color: '#95a5a6',
    fontStyle: 'italic',
  },
  progressContainer: {
    height: 6,
    backgroundColor: '#ecf0f1',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  insightsContainer: { marginBottom: 20 },
  insightCard: {
    flexDirection: 'row',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2980b9',
  },
  insightIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  insightContent: { flex: 1 },
  insightTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
  },
  insightText: {
    fontSize: 11,
    color: '#7f8c8d',
    lineHeight: 16,
  },
});