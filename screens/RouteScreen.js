import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Linking } from 'react-native';
import * as Location from 'expo-location';

export default function RouteScreen({
  stops = [],
  deliveryTimes = {},
  language = 'en',
  onBack = () => {},
  onStartStop = () => {},
  onDisputeWeight = () => {},
  onCompleteDelivery = () => {},
  onAddFeedback = () => {},
  onOpenDeliveryProof = () => {},
  formatTime = (s) => s,
}) {
  const [gpsLocation, setGpsLocation] = useState(null);
  const [activeStopId, setActiveStopId] = useState(null);
  const [completedCount, setCompletedCount] = useState(0);
  const [stopTimers, setStopTimers] = useState({});
  const [selectedEffortsState, setSelectedEffortsState] = useState({});
  const hasSyncedActive = useRef(false);
  const intervalRef = useRef(null);

  // Location effect
  useEffect(() => {
    const getLocation = async () => {
      try {
        const status = await Location.requestForegroundPermissionsAsync();
        if (status.granted) {
          const loc = await Location.getCurrentPositionAsync({});
          setGpsLocation(loc.coords);
        }
      } catch (e) {
        console.log('Location error', e);
      }
    };
    getLocation();
  }, []);

  // Sync with stops data
  useEffect(() => {
    if (!stops || !Array.isArray(stops)) return;
    const completed = stops.filter((s) => s && s.status === 'completed').length;
    setCompletedCount(completed);
    if (!hasSyncedActive.current && stops.length > 0) {
      const currentActive = stops.find((s) => s && s.status === 'in-progress');
      if (currentActive) {
        setActiveStopId(currentActive.id);
      }
      hasSyncedActive.current = true;
    }
  }, [stops]);

  // TIMER
  useEffect(() => {
    if (!activeStopId) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
      return;
    }
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      setStopTimers((prev) => ({
        ...prev,
        [activeStopId]: (prev[activeStopId] || 0) + 1,
      }));
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [activeStopId]);

  const handleStartStopLocal = (stop) => {
    setActiveStopId(stop.id);
    if (onStartStop) onStartStop(stop.id);
  };

  const toggleEffort = useCallback(
    (stopId, effort) => {
      setSelectedEffortsState((prev) => {
        const current = prev[stopId] || [];
        const updated = current.includes(effort)
          ? current.filter((e) => e !== effort)
          : [...current, effort];

        setTimeout(() => {
          if (onAddFeedback) {
            onAddFeedback(stopId, { efforts: updated });
          }
        }, 0);

        return {
          ...prev,
          [stopId]: updated,
        };
      });
    },
    [onAddFeedback],
  );

  const t = (en, hi) => (language === 'hi' ? hi : en);

  const renderStop = ({ item, index }) => {
    const isActive = activeStopId === item.id;
    const isCompleted = item.status === 'completed';
    const activeEfforts = selectedEffortsState[item.id] || [];

    return (
      <View
        style={[
          styles.stopCard,
          isActive && styles.activeCard,
          isCompleted && styles.completedCard,
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <View style={styles.indexCircle}>
              <Text style={styles.indexText}>{index + 1}</Text>
            </View>
            <View>
              <Text style={styles.stopCode}>{item.code}</Text>
              <Text style={styles.ratingText}>{item.rating ? `${item.rating}/10` : ''}</Text>
            </View>
          </View>
          {isActive && (
            <View style={styles.timerBadge}>
              <Text style={styles.timerText}>
                {formatTime(stopTimers[item.id] || 0)}
              </Text>
            </View>
          )}
        </View>

        <Text style={styles.addressText}>{item.address}</Text>

        {/* NEW: parcels for this stop */}
        {Array.isArray(item.orders) && item.orders.length > 0 && (
          <View style={{ marginTop: 6, marginLeft: 4 }}>
            {item.orders.map((order, idx) => (
              <Text key={order.id || idx} style={styles.parcelText}>
                {order.label || `Parcel ${idx + 1}`}
              </Text>
            ))}
          </View>
        )}

        <Text style={styles.weightLabel}>
          {t('Weight', 'वज़न')}: {item.listedWeight} kg
        </Text>
        <Text style={styles.measuredText}>
          {t('Measured', 'मापा गया')}: {item.measuredWeight ?? '-'} kg
        </Text>

        {/* Tag Row */}
        <View style={styles.tagContainer}>
          <View style={styles.standardTag}>
            <Text style={styles.tagText}>Standard</Text>
          </View>
          {activeEfforts.includes('Stairs') && (
            <View
              style={[
                styles.effortTag,
                { backgroundColor: '#FDF2E9', borderColor: '#F39C12' },
              ]}
            >
              <Text style={styles.effortTagText}>Stairs</Text>
            </View>
          )}
          {activeEfforts.includes('Weight') && (
            <View
              style={[
                styles.effortTag,
                { backgroundColor: '#FDF2E9', borderColor: '#E74C3C' },
              ]}
            >
              <Text style={styles.effortTagText}>Extra weight</Text>
            </View>
          )}
          {activeEfforts.includes('Waiting') && (
            <View
              style={[
                styles.effortTag,
                { backgroundColor: '#FDF2E9', borderColor: '#3498DB' },
              ]}
            >
              <Text style={styles.effortTagText}>Waiting time</Text>
            </View>
          )}
          {activeEfforts.includes('Address') && (
            <View
              style={[
                styles.effortTag,
                { backgroundColor: '#FDF2E9', borderColor: '#E74C3C' },
              ]}
            >
              <Text style={styles.effortTagText}>Wrong address</Text>
            </View>
          )}
        </View>

        {/* Buttons */}
        {!isActive && !isCompleted ? (
          <View style={styles.initialButtonRow}>
            <TouchableOpacity
              style={styles.startBtn}
              onPress={() => handleStartStopLocal(item)}
            >
              <Text style={styles.whiteBtnText}>{t('Start Delivery', 'डिलीवरी शुरू')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.gpsBtn}
              onPress={() =>
                Linking.openURL(`geo:${item.latitude},${item.longitude}`)
              }
            >
              <Text style={styles.whiteBtnText}>GPS</Text>
            </TouchableOpacity>
          </View>
        ) : isActive ? (
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.disputeBtn}
              onPress={() => {
                if (onDisputeWeight) onDisputeWeight(item.id);
              }}
            >
              <Text style={styles.whiteBtnText}>{t('Dispute', 'आपत्ति')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.completeBtn}
              onPress={() => {
                const stopWithTime = {
                  ...item,
                  elapsedSeconds: stopTimers[item.id] || 0,
                };
                if (onOpenDeliveryProof) onOpenDeliveryProof(stopWithTime);
                if (onCompleteDelivery)
                  onCompleteDelivery(item.id, stopTimers[item.id] || 0);
                setActiveStopId(null);
              }}
            >
              <Text style={styles.whiteBtnText}>{t('Complete', 'पूर्ण')}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.gpsBtnSmall}
              onPress={() =>
                Linking.openURL(`geo:${item.latitude},${item.longitude}`)
              }
            >
              <Text style={styles.whiteBtnText}>GPS</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {isActive && (
          <>
            <Text style={styles.sectionTitle}>{t('Extra effort', 'अतिरिक्त प्रयास')}</Text>
            <View style={styles.grid}>
              <TouchableOpacity
                style={[
                  styles.gridItem,
                  activeEfforts.includes('Stairs') && styles.gridItemActive,
                  styles.bgYellow,
                ]}
                onPress={() => toggleEffort(item.id, 'Stairs')}
              >
                <Text style={styles.gridEmoji}>🏃‍♂️</Text>
                <Text style={styles.gridLabel}>{t('Stairs', 'सीढ़ियाँ')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.gridItem,
                  activeEfforts.includes('Weight') && styles.gridItemActive,
                  styles.bgRed,
                ]}
                onPress={() => toggleEffort(item.id, 'Weight')}
              >
                <Text style={styles.gridEmoji}>⚖️</Text>
                <Text style={styles.gridLabel}>{t('Extra weight', 'अधिक वज़न')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.gridItem,
                  activeEfforts.includes('Waiting') && styles.gridItemActive,
                ]}
                onPress={() => toggleEffort(item.id, 'Waiting')}
              >
                <Text style={styles.gridEmoji}>⏰</Text>
                <Text style={styles.gridLabel}>{t('Waiting time', 'प्रतीक्षा समय')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.gridItem,
                  activeEfforts.includes('Address') && styles.gridItemActive,
                  styles.bgRed,
                ]}
                onPress={() => toggleEffort(item.id, 'Address')}
              >
                <Text style={styles.gridEmoji}>📍</Text>
                <Text style={styles.gridLabel}>{t('Wrong address', 'गलत पता')}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.topNav}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.navIcon}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>
          {t('Route', 'मार्ग')} {completedCount}/{stops?.length || 0}
        </Text>
        <Text style={styles.navIcon}> </Text>
      </View>
      <FlatList
        data={stops}
        renderItem={renderStop}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 100 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#E9F0F4',
  },
  topNav: {
    backgroundColor: '#34495E',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    paddingTop: 40,
    alignItems: 'center',
  },
  navTitle: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  navIcon: {
    color: 'white',
    fontSize: 24,
  },
  stopCard: {
    backgroundColor: 'white',
    margin: 10,
    borderRadius: 15,
    padding: 15,
    elevation: 3,
  },
  activeCard: {
    borderColor: '#3498DB',
    borderWidth: 1.5,
  },
  completedCard: {
    opacity: 0.6,
    backgroundColor: '#f8f9fa',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indexCircle: {
    backgroundColor: '#3498DB',
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  indexText: {
    color: 'white',
    fontWeight: 'bold',
  },
  stopCode: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#2C3E50',
  },
  ratingText: {
    fontSize: 12,
    color: '#BDC3C7',
  },
  timerBadge: {
    backgroundColor: '#F39C12',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  timerText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  addressText: {
    marginTop: 10,
    fontWeight: '600',
    color: '#34495E',
    fontSize: 14,
  },
  parcelText: {
    fontSize: 12,
    color: '#7F8C8D',
  },
  weightLabel: {
    color: '#7F8C8D',
    fontSize: 13,
    marginTop: 5,
  },
  measuredText: {
    color: '#27AE60',
    fontWeight: 'bold',
    fontSize: 13,
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    marginBottom: 5,
  },
  standardTag: {
    backgroundColor: '#ECF0F1',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 5,
  },
  tagText: {
    color: '#95A5A6',
    fontSize: 11,
    fontWeight: '700',
  },
  effortTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 5,
    borderWidth: 1,
  },
  effortTagText: {
    fontSize: 11,
    color: '#2C3E50',
    fontWeight: 'bold',
  },
  initialButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  startBtn: {
    backgroundColor: '#F39C12',
    flex: 1.5,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 10,
  },
  gpsBtn: {
    backgroundColor: '#E74C3C',
    flex: 1,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  disputeBtn: {
    backgroundColor: '#E74C3C',
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginRight: 5,
  },
  completeBtn: {
    backgroundColor: '#2ECC71',
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  gpsBtnSmall: {
    backgroundColor: '#E74C3C',
    flex: 1,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginLeft: 5,
  },
  whiteBtnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 13,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    color: '#34495E',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    backgroundColor: '#FDF2E9',
    padding: 15,
    alignItems: 'center',
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  gridItemActive: {
    borderColor: '#3498DB',
    borderWidth: 2,
    backgroundColor: '#EBF5FB',
  },
  bgYellow: {
    backgroundColor: '#FEF9E7',
  },
  bgRed: {
    backgroundColor: '#FDEDEC',
  },
  gridEmoji: {
    fontSize: 24,
  },
  gridLabel: {
    fontSize: 11,
    color: '#7F8C8D',
    marginTop: 5,
  },
});
