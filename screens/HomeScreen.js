import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
} from 'react-native';

// Helper function for fairness calculation
const calculateFairnessIndex = (stops, deliveryTimes) => {
  if (!Array.isArray(stops) || stops.length === 0) return 1.0;
  let totalExpectedTime = 0;
  let totalActualTime = 0;
  let effortMultiplier = 1.0;
  let completedCount = 0;

  stops.forEach((stop) => {
    if (stop && stop.status === 'completed') {
      const expectedTime = 300; // 5 min in seconds
      totalExpectedTime += expectedTime;
      const raw = deliveryTimes?.[stop.id];
      const actualTime = Number.isFinite(Number(raw)) ? Number(raw) : expectedTime;
      totalActualTime += actualTime;
      completedCount++;
      if (Array.isArray(stop.selectedEfforts) && stop.selectedEfforts.length > 0) {
        stop.selectedEfforts.forEach((effort) => {
          if (effort === 'Stairs') effortMultiplier *= 0.95;
          if (effort === 'Weight') effortMultiplier *= 0.93;
          if (effort === 'Waiting') effortMultiplier *= 0.9;
          if (effort === 'Address') effortMultiplier *= 0.92;
        });
      }
    }
  });

  if (completedCount === 0) return 1.0;
  const adjustedActualTime = totalActualTime * effortMultiplier;
  if (!Number.isFinite(adjustedActualTime) || adjustedActualTime <= 0) return 1.0;
  const fairnessIndex = totalExpectedTime / adjustedActualTime;
  if (!Number.isFinite(fairnessIndex) || fairnessIndex <= 0) return 1.0;
  return Math.min(fairnessIndex, 2.0);
};

const calculateTodayEffortScore = (stops) => {
  if (!Array.isArray(stops) || stops.length === 0) return 0;
  let score = 50;
  let completedCount = 0;

  stops.forEach((stop) => {
    if (stop && stop.status === 'completed') {
      completedCount++;
      score += 20;
      if (Array.isArray(stop.selectedEfforts) && stop.selectedEfforts.length > 0) {
        score += stop.selectedEfforts.length * 5;
      }
    }
  });

  if (completedCount > 0 && stops.length > 0) {
    score += (completedCount / stops.length) * 10;
  }
  return Math.min(score, 100);
};

export default function HomeScreen({
  stops = [],
  deliveryTimes = {},
  selectedEfforts = {},
  fairnessIndex = 1.0,
  todayEffortScore = 0,
  nextShift = 'Normal route',
  distanceKm = 0,
  trafficMinutes = 0,
  language = 'en',
  onBack = () => {},
  onStartDeliveries = () => {},
  onOpenDeliveryProof = () => {},
}) {
  const t = (en, hi) => (language === 'hi' ? hi : en);

  const calculatedFairnessIndex = useMemo(() => {
    try {
      if (Array.isArray(stops) && stops.length > 0) {
        const stopsWithEfforts = stops.map((stop) => {
          if (!stop) return stop;
          return {
            ...stop,
            selectedEfforts: selectedEfforts?.[stop.id] || [],
          };
        });
        const hasCompleted = stopsWithEfforts.some(
          (s) => s && s.status === 'completed',
        );
        if (hasCompleted) {
          return calculateFairnessIndex(stopsWithEfforts, deliveryTimes);
        }
      }
      return Number.isFinite(Number(fairnessIndex)) ? Number(fairnessIndex) : 1.0;
    } catch (e) {
      return 1.0;
    }
  }, [stops, deliveryTimes, selectedEfforts, fairnessIndex]);

  const calculatedEffortScore = useMemo(() => {
    try {
      if (Array.isArray(stops) && stops.length > 0) {
        const stopsWithEfforts = stops.map((stop) => {
          if (!stop) return stop;
          return {
            ...stop,
            selectedEfforts: selectedEfforts?.[stop.id] || [],
          };
        });
        return calculateTodayEffortScore(stopsWithEfforts);
      }
      return Number.isFinite(Number(todayEffortScore))
        ? Number(todayEffortScore)
        : 0;
    } catch (e) {
      return 0;
    }
  }, [stops, selectedEfforts, todayEffortScore]);

  const displayFairnessIndex = Number.isFinite(Number(calculatedFairnessIndex))
    ? Number(calculatedFairnessIndex)
    : 1.0;
  const displayEffortScore = Number.isFinite(Number(calculatedEffortScore))
    ? Number(calculatedEffortScore)
    : 0;

  const firstDeliveryLocation = {
    lat: 28.7041,
    lng: 77.1025,
    address: '123 Main St, New Delhi',
  };
  const openGoogleMaps = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${firstDeliveryLocation.lat},${firstDeliveryLocation.lng}`;
    Linking.openURL(url).catch(() => alert('Error opening Google Maps'));
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Text style={styles.backButtonText}>{t('← Back', '← वापस')}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {t("Today's Assignment", 'आज का असाइनमेंट')}
        </Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {/* Fairness Index Card */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>
            {t('Fairness Index', 'निष्पक्षता सूचकांक')}
          </Text>
          <Text style={styles.cardValue}>{displayFairnessIndex.toFixed(2)}x</Text>
          <Text style={styles.cardDescription}>
            {displayFairnessIndex > 1.1
              ? t('Good - You earned bonus', 'अच्छा - आपने बोनस अर्जित किया')
              : displayFairnessIndex < 0.9
              ? t('Low - Work more stops', 'कम - अधिक स्टॉप पर काम करें')
              : t('Balanced', 'संतुलित')}
          </Text>
        </View>

        {/* Today's Effort Card */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t("Today's Effort", 'आज का प्रयास')}</Text>
          <Text style={styles.cardValue}>{Math.round(displayEffortScore)}%</Text>
          <Text style={styles.cardDescription}>
            {t('Effort points earned today', 'आज अर्जित प्रयास अंक')}
          </Text>
        </View>

        {/* Distance Card */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t('Distance', 'दूरी')}</Text>
          <Text style={styles.cardValue}>{distanceKm} km</Text>
          <Text style={styles.cardDescription}>
            {t('To first delivery', 'पहली डिलीवरी तक')}
          </Text>
        </View>

        {/* Traffic Card */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t('Traffic Time', 'ट्रैफिक समय')}</Text>
          <Text style={styles.cardValue}>{trafficMinutes} min</Text>
          <Text style={styles.cardDescription}>
            {t('Estimated wait time', 'अनुमानित प्रतीक्षा समय')}
          </Text>
        </View>

        {/* Tomorrow's Route Card */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>{t("Tomorrow's Route", 'कल का मार्ग')}</Text>
          <Text style={styles.cardValue}>{nextShift}</Text>
          <Text style={styles.cardDescription}>
            {nextShift === 'Light route'
              ? t('Easy day', 'आसान दिन')
              : nextShift === 'Heavy route'
              ? t('Busy day', 'व्यस्त दिन')
              : t('Normal day', 'सामान्य दिन')}
          </Text>
        </View>

        {/* NEW: Destinations + parcels */}
        {Array.isArray(stops) && stops.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardLabel}>
              {t("Today's Destinations", 'आज के गंतव्य')}
            </Text>
            {stops.map((stop) => (
              <View key={stop.id} style={{ marginBottom: 8 }}>
                <Text style={styles.stopAddress}>{stop.address}</Text>
                {Array.isArray(stop.orders) && stop.orders.length > 0 && (
                  <View style={{ marginTop: 4, marginLeft: 12 }}>
                    {stop.orders.map((order, idx) => (
                      <Text key={order.id || idx} style={styles.orderText}>
                        {order.label || `Parcel ${idx + 1}`}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Info Box */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            {t(
              'Complete all deliveries to see your performance score.',
              'अपने प्रदर्शन स्कोर को देखने के लिए सभी डिलीवरी पूरी करें।',
            )}
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Buttons */}
      <View style={styles.bottomButton}>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.gpsButton} onPress={openGoogleMaps}>
            <Text style={styles.gpsButtonText}>{t('GPS', 'GPS')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.startButton}
            onPress={onStartDeliveries}
          >
            <Text style={styles.startButtonText}>
              {t('Start Deliveries', 'डिलीवरी शुरू करें')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.startButton}
            onPress={onOpenDeliveryProof}
          >
            <Text style={styles.startButtonText}>
              {t('Complete', 'पूर्ण')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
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
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    flex: 1,
    textAlign: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    paddingBottom: 120,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#7f8c8d',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  cardValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 12,
    color: '#95a5a6',
    fontWeight: '500',
  },
  stopAddress: {
    fontSize: 13,
    fontWeight: '600',
    color: '#34495E',
  },
  orderText: {
    fontSize: 12,
    color: '#7F8C8D',
  },
  infoBox: {
    backgroundColor: '#e8f4fd',
    borderRadius: 10,
    padding: 14,
    marginTop: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#2980b9',
    lineHeight: 18,
    fontWeight: '500',
  },
  bottomButton: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#ecf0f1',
    elevation: 5,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
  },
  gpsButton: {
    flex: 0.35,
    backgroundColor: '#e74c3c',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  gpsButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  startButton: {
    flex: 0.65,
    backgroundColor: '#2ecc71',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  startButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
