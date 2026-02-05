import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Modal, Alert, Animated } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function NotificationCenter({
  isVisible = false,
  language = 'en',
  currentUser = 'driver1',
  onClose = () => {},
}) {
  const t = (en, hi) => (language === 'hi' ? hi : en);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      type: 'job',
      priority: 'high',
      title: t('New Job Assigned', 'नई नौकरी निर्दिष्ट'),
      message: t('You have 3 new deliveries in sector 5', 'आपके पास सेक्टर 5 में 3 नई डिलीवरी हैं'),
      icon: '📦',
      timestamp: new Date(Date.now() - 5 * 60000).toLocaleTimeString(),
      read: false,
    },
    {
      id: 2,
      type: 'route',
      priority: 'medium',
      title: t('Route Updated', 'मार्ग अपडेट किया गया'),
      message: t('Your route has been optimized. 2km shorter now', 'आपका मार्ग अनुकूलित किया गया है। अब 2 किमी छोटा है'),
      icon: '🗺️',
      timestamp: new Date(Date.now() - 15 * 60000).toLocaleTimeString(),
      read: false,
    },
    {
      id: 3,
      type: 'alert',
      priority: 'high',
      title: t('Customer Not Reachable', 'ग्राहक पहुंचने योग्य नहीं'),
      message: t('Stop #5 - No answer. Attempting again..', 'स्टॉप #5 - कोई उत्तर नहीं। फिर से प्रयास किया जा रहा है..'),
      icon: '⚠️',
      timestamp: new Date(Date.now() - 10 * 60000).toLocaleTimeString(),
      read: false,
    },
    {
      id: 4,
      type: 'fairness',
      priority: 'low',
      title: t('Bonus Earned', 'बोनस अर्जित'),
      message: t('Great work! You earned +₹50 fairness bonus', 'शानदार काम! आपने +₹50 निष्पक्षता बोनस अर्जित किया'),
      icon: '🎉',
      timestamp: new Date(Date.now() - 30 * 60000).toLocaleTimeString(),
      read: true,
    },
  ]);

  const [filter, setFilter] = useState('all');
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [isPushEnabled, setIsPushEnabled] = useState(true);

  // Auto-remove notifications after some time
  useEffect(() => {
    const timer = setInterval(() => {
      setNotifications(prev => {
        const now = Date.now();
        return prev.filter(notif => {
          const notifTime = new Date(notif.timestamp).getTime();
          const ageInMinutes = (now - notifTime) / (1000 * 60);
          // Keep notifications for 24 hours
          return ageInMinutes < 1440;
        });
      });
    }, 60000); // Check every minute

    return () => clearInterval(timer);
  }, []);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#e74c3c';
      case 'medium':
        return '#f39c12';
      case 'low':
        return '#3498db';
      default:
        return '#95a5a6';
    }
  };

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 'high':
        return t('Urgent', 'आपातकालीन');
      case 'medium':
        return t('Important', 'महत्वपूर्ण');
      case 'low':
        return t('Info', 'जानकारी');
      default:
        return t('Other', 'अन्य');
    }
  };

  const handleMarkAsRead = (id) => {
    setNotifications(prev =>
      prev.map(n => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      t('Clear All', 'सभी साफ़ करें'),
      t('Remove all notifications?', 'सभी सूचनाएं हटाएं?'),
      [
        { text: t('Cancel', 'रद्द करें'), style: 'cancel' },
        {
          text: t('Clear', 'साफ़ करें'),
          style: 'destructive',
          onPress: () => setNotifications([]),
        },
      ]
    );
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const filteredNotifications = filter === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === filter);

  const unreadCount = notifications.filter(n => !n.read).length;

  const renderNotification = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.notificationCard,
        !item.read && styles.unreadCard,
        { borderLeftColor: getPriorityColor(item.priority) },
      ]}
      onPress={() => handleMarkAsRead(item.id)}
    >
      <View style={styles.notificationContent}>
        <View style={styles.notificationHeader}>
          <Text style={styles.notificationIcon}>{item.icon}</Text>
          <View style={styles.notificationMeta}>
            <Text style={styles.notificationTitle}>{item.title}</Text>
            <Text style={styles.notificationTime}>{item.timestamp}</Text>
          </View>
        </View>

        <Text style={styles.notificationMessage}>{item.message}</Text>

        <View style={styles.notificationFooter}>
          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: getPriorityColor(item.priority) },
            ]}
          >
            <Text style={styles.priorityLabel}>{getPriorityLabel(item.priority)}</Text>
          </View>

          {!item.read && <View style={styles.unreadDot} />}
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <Modal visible={isVisible} animationType="slide" transparent={true}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeBtn}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('Notifications', 'सूचनाएं')}</Text>
          {unreadCount > 0 && (
            <View style={styles.unreadBadge}>
              <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>

        {/* Quick Stats */}
        <View style={styles.statsBar}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{notifications.length}</Text>
            <Text style={styles.statLabel}>{t('Total', 'कुल')}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: '#e74c3c' }]}>
              {notifications.filter(n => n.priority === 'high').length}
            </Text>
            <Text style={styles.statLabel}>{t('Urgent', 'आपातकालीन')}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, { color: '#f39c12' }]}>
              {unreadCount}
            </Text>
            <Text style={styles.statLabel}>{t('Unread', 'अपढ़')}</Text>
          </View>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterBar}>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'all' && styles.activeFilter]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterText, filter === 'all' && styles.activeFilterText]}>
              {t('All', 'सभी')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterTab, filter === 'job' && styles.activeFilter]}
            onPress={() => setFilter('job')}
          >
            <Text style={[styles.filterText, filter === 'job' && styles.activeFilterText]}>
              📦 {t('Jobs', 'नौकरियां')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterTab, filter === 'alert' && styles.activeFilter]}
            onPress={() => setFilter('alert')}
          >
            <Text style={[styles.filterText, filter === 'alert' && styles.activeFilterText]}>
              ⚠️ {t('Alerts', 'सचेतन')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Notifications List */}
        {filteredNotifications.length > 0 ? (
          <FlatList
            data={filteredNotifications}
            renderItem={renderNotification}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.notificationsList}
          />
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={styles.emptyTitle}>
              {filter === 'all'
                ? t('No notifications yet', 'अभी तक कोई सूचना नहीं')
                : t('No notifications in this category', 'इस श्रेणी में कोई सूचना नहीं')}
            </Text>
            <Text style={styles.emptyText}>
              {t('Your notifications will appear here', 'आपकी सूचनाएं यहाँ दिखाई देंगी')}
            </Text>
          </View>
        )}

        {/* Settings Section */}
        <View style={styles.settingsSection}>
          <Text style={styles.settingsTitle}>{t('Notification Settings', 'सूचना सेटिंग्स')}</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>🔊 {t('Sound', 'ध्वनि')}</Text>
              <Text style={styles.settingSubtext}>{t('Play notification sound', 'सूचना ध्वनि चलाएं')}</Text>
            </View>
            <TouchableOpacity
              style={[styles.toggleSwitch, isSoundEnabled && styles.toggleSwitchOn]}
              onPress={() => setIsSoundEnabled(!isSoundEnabled)}
            >
              <View style={[styles.toggleSlider, isSoundEnabled && styles.toggleSliderOn]} />
            </TouchableOpacity>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>📲 {t('Push Notifications', 'पुश सूचनाएं')}</Text>
              <Text style={styles.settingSubtext}>{t('Allow notifications', 'सूचनाओं की अनुमति दें')}</Text>
            </View>
            <TouchableOpacity
              style={[styles.toggleSwitch, isPushEnabled && styles.toggleSwitchOn]}
              onPress={() => setIsPushEnabled(!isPushEnabled)}
            >
              <View style={[styles.toggleSlider, isPushEnabled && styles.toggleSliderOn]} />
            </TouchableOpacity>
          </View>

          {/* Action Buttons */}
          {unreadCount > 0 && (
            <TouchableOpacity style={styles.actionBtn} onPress={handleMarkAllAsRead}>
              <Text style={styles.actionBtnText}>✓ {t('Mark All As Read', 'सभी को पढ़ा गया चिह्नित करें')}</Text>
            </TouchableOpacity>
          )}

          {notifications.length > 0 && (
            <TouchableOpacity
              style={[styles.actionBtn, styles.clearBtn]}
              onPress={handleClearAll}
            >
              <Text style={styles.clearBtnText}>🗑️ {t('Clear All', 'सभी साफ़ करें')}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Help Text */}
        <View style={styles.helpBox}>
          <Text style={styles.helpText}>
            💡 {t('Tap a notification to mark as read. Urgent alerts require immediate attention.', 'सूचना को पढ़े जाने के रूप में चिह्नित करने के लिए टैप करें। आपातकालीन सचेतन को तत्काल ध्यान देने की आवश्यकता है।')}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
    paddingTop: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#2c3e50',
    borderBottomWidth: 1,
    borderBottomColor: '#34495e',
  },
  closeBtn: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  unreadBadge: {
    backgroundColor: '#e74c3c',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    minWidth: 24,
    alignItems: 'center',
  },
  unreadBadgeText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  statLabel: {
    fontSize: 10,
    color: '#95a5a6',
    marginTop: 2,
  },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#fff',
    gap: 8,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: '#f5f6fa',
    alignItems: 'center',
  },
  activeFilter: {
    backgroundColor: '#3498db',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#95a5a6',
  },
  activeFilterText: {
    color: '#fff',
  },
  notificationsList: {
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  notificationCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginVertical: 8,
    borderLeftWidth: 4,
    elevation: 1,
  },
  unreadCard: {
    backgroundColor: '#f9f9f9',
  },
  notificationContent: { flex: 1 },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  notificationIcon: {
    fontSize: 20,
    marginRight: 10,
    marginTop: 2,
  },
  notificationMeta: { flex: 1 },
  notificationTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  notificationTime: {
    fontSize: 10,
    color: '#95a5a6',
    marginTop: 2,
  },
  notificationMessage: {
    fontSize: 12,
    color: '#7f8c8d',
    marginVertical: 8,
    lineHeight: 16,
    marginLeft: 30,
  },
  notificationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginLeft: 30,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  priorityLabel: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e74c3c',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 12,
    color: '#95a5a6',
  },
  settingsSection: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#fff',
    marginVertical: 10,
    borderRadius: 10,
  },
  settingsTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ecf0f1',
  },
  settingContent: { flex: 1 },
  settingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2c3e50',
  },
  settingSubtext: {
    fontSize: 11,
    color: '#95a5a6',
    marginTop: 2,
  },
  toggleSwitch: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#ecf0f1',
    padding: 2,
    justifyContent: 'center',
  },
  toggleSwitchOn: {
    backgroundColor: '#2ecc71',
  },
  toggleSlider: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
  },
  toggleSliderOn: {
    alignSelf: 'flex-end',
  },
  actionBtn: {
    marginVertical: 8,
    paddingVertical: 12,
    backgroundColor: '#3498db',
    borderRadius: 8,
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  clearBtn: {
    backgroundColor: '#e74c3c',
  },
  clearBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  helpBox: {
    marginHorizontal: 14,
    marginVertical: 10,
    marginBottom: 20,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#e8f4fd',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#2980b9',
  },
  helpText: {
    fontSize: 11,
    color: '#2980b9',
    lineHeight: 16,
  },
});