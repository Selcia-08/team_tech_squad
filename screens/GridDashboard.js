import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Linking } from 'react-native';
import TopBar from '../components/TopBar';
import FairnessPill from '../components/FairnessPill';

export default function GridDashboard({ 
  currentUser, 
  fairnessIndex = 1.0, 
  language = 'en', 
  verifiedByDispatcher = false, 
  onLanguageToggle = () => {},
  onNavigate = () => {},
  onOpenSupportChat = () => {}
}) {
  
  const firstDeliveryLocation = { 
    lat: 28.7041, 
    lng: 77.1025, 
    address: '123 Main St, New Delhi' 
  };

  const openGoogleMaps = () => {
    const url = `https://www.google.com/maps?q=${firstDeliveryLocation.lat},${firstDeliveryLocation.lng}`;
    Linking.openURL(url).catch(err => alert('Error opening Google Maps'));
  };

  const tiles = [
    {
      icon: '📋',
      name: "Today's Assignment",
      preview: ['Effort: 85/100', 'Fairness: 1.18x'],
      screen: 'home',
      hasButton: true,
      buttonText: '📍 Direction',
      onButtonPress: openGoogleMaps,
    },
    { 
      icon: '🗺️', 
      name: 'Live Route', 
      preview: ['3 stops', '1 done'], 
      screen: 'route' 
    },
    { 
      icon: '📊', 
      name: 'Fairness Effort', 
      preview: ['7-day trend', '120% avg ✓'], 
      screen: 'history' 
    },
    { 
      icon: '👤', 
      name: 'Driver Details', 
      preview: ['3 yrs exp', 'Bike'], 
      screen: 'profile' 
    },
    { 
      icon: '💬', 
      name: 'Support Chat', 
      preview: ['AI + Manager', 'Live help'], 
      screen: 'supportchat' 
    },
    { 
      icon: '🔔', 
      name: 'Notifications', 
      preview: ['New routes', 'Payments'], 
      screen: 'notifications' 
    },
  ];

  return (
    <View style={styles.container}>
      <TopBar
        currentUser={currentUser}
        language={language}
        onToggleLanguage={onLanguageToggle}
      />
      
      <FairnessPill value={fairnessIndex} />

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {verifiedByDispatcher && (
          <View style={styles.dispatcherBadge}>
            <Text style={styles.dispatcherText}>✅ Verified by Dispatcher</Text>
          </View>
        )}

        <View style={styles.grid}>
          {tiles.map((tile, index) => (
            <TouchableOpacity 
              key={index}
              style={[
                styles.tile,
                { width: index < 3 ? '48%' : '48%' }  // ✅ FIXED width logic
              ]}
              onPress={() => {
                console.log(`🔍 Navigating to: ${tile.screen}`);  // ✅ DEBUG LOG
                onNavigate(tile.screen);
              }}
              activeOpacity={0.7}  // ✅ Better touch feedback
            >
              <Text style={styles.tileIcon}>{tile.icon}</Text>
              <Text style={styles.tileName}>{tile.name}</Text>
              
              <View style={styles.tilePreview}>
                {tile.preview.map((line, i) => (
                  <Text key={i} style={styles.tilePreviewText}>{line}</Text>
                ))}
              </View>

              {tile.hasButton && (
                <TouchableOpacity 
                  style={styles.directionButton}
                  onPress={(e) => {
                    e.stopPropagation();
                    tile.onButtonPress();
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.directionButtonText}>{tile.buttonText}</Text>
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f6fa' 
  },
  scrollContainer: { 
    flex: 1 
  },
  dispatcherBadge: { 
    backgroundColor: '#e8f4fd', 
    paddingVertical: 6, 
    paddingHorizontal: 16, 
    marginHorizontal: 16, 
    marginVertical: 8, 
    borderRadius: 10,
    alignItems: 'center'  // ✅ Better centering
  },
  dispatcherText: { 
    fontSize: 12, 
    color: '#2980b9', 
    fontWeight: 'bold' 
  },
  grid: { 
    padding: 12, 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between' 
  },
  tile: { 
    backgroundColor: 'white', 
    borderRadius: 14, 
    padding: 16,  // ✅ Slightly more padding
    marginBottom: 12, 
    elevation: 3,  // ✅ Better shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    alignItems: 'center',
    minHeight: 120  // ✅ Consistent height
  },
  tileIcon: { 
    fontSize: 36, 
    marginBottom: 8 
  },
  tileName: { 
    fontSize: 13, 
    fontWeight: 'bold', 
    textAlign: 'center', 
    marginBottom: 8, 
    color: '#2c3e50',
    lineHeight: 16  // ✅ Better text spacing
  },
  tilePreview: { 
    width: '100%', 
    alignItems: 'center' 
  },
  tilePreviewText: { 
    fontSize: 11, 
    color: '#7f8c8d', 
    marginVertical: 1,
    textAlign: 'center'
  },
  directionButton: { 
    backgroundColor: '#e74c3c', 
    paddingVertical: 8, 
    paddingHorizontal: 12, 
    borderRadius: 8, 
    marginTop: 10, 
    width: '90%', 
    alignItems: 'center' 
  },
  directionButtonText: { 
    fontSize: 12, 
    fontWeight: 'bold', 
    color: 'white' 
  },
});
