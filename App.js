import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

// 🔥 FIREBASE (app + db)
import app, { db, rtdb } from './firebase';
import { collection, addDoc } from 'firebase/firestore';
import { ref, push } from 'firebase/database';

// ============ IMPORT ALL SCREENS ============
import LoginScreen from './screens/LoginScreen';
import GridDashboard from './screens/GridDashboard';
import HomeScreen from './screens/HomeScreen';
import RouteScreen from './screens/RouteScreen';
import ProfileScreen from './screens/ProfileScreen';
import HistoryScreen from './screens/HistoryScreen';
import EndOfDayScreen from './screens/EndOfDayScreen';
import SupportChatScreen from './screens/SupportChatScreen';

// ============ IMPORT NEW 4 FEATURES (MODALS) ============
import SupportChat from './components/SupportChat';
import DeliveryProof from './components/DeliveryProof';
import OfflineMode from './components/OfflineMode';
import NotificationCenter from './components/NotificationCenter';

export default function App() {
  // CORE STATE
  const [currentUser, setCurrentUser] = useState(null);
  const [currentScreen, setCurrentScreen] = useState('login');
  const [language, setLanguage] = useState('en');
  const [fairnessIndex, setFairnessIndex] = useState(1.05);
  const [todayEffortScore, setTodayEffortScore] = useState(75);
  const [deliveryStartTime, setDeliveryStartTime] = useState(null);
  const [deliveryEndTime, setDeliveryEndTime] = useState(null);
  const [distanceKm, setDistanceKm] = useState(12.5);
  const [trafficMinutes, setTrafficMinutes] = useState(23);
  const [effortScore, setEffortScore] = useState(82);

  // Stops, times, efforts
  const [deliveryTimes, setDeliveryTimes] = useState({});
  const [selectedEfforts, setSelectedEfforts] = useState({});
  const [stops, setStops] = useState([
    {
      id: 1,
      code: 'DEL001',
      address: '123 Main St, New Delhi',
      latitude: 28.7041,
      longitude: 77.1025,
      difficulty: 5,
      listedWeight: 2.5,
      measuredWeight: 2.6,
      status: 'pending',
      tags: ['Standard'],
      feedback: [],
      elapsedSeconds: 0,
      timeTakenSeconds: 0,
      // NEW: multiple parcels at this destination
      orders: [
        { id: 'DEL001-1', label: 'Parcel 1' },
        { id: 'DEL001-2', label: 'Parcel 2' },
        { id: 'DEL001-3', label: 'Parcel 3' },
      ],
    },
    {
      id: 2,
      code: 'DEL002',
      address: '456 Park Ave, Gurgaon',
      latitude: 28.4595,
      longitude: 77.0266,
      difficulty: 7,
      listedWeight: 3.2,
      measuredWeight: null,
      status: 'pending',
      tags: ['Heavy'],
      feedback: [],
      elapsedSeconds: 0,
      timeTakenSeconds: 0,
      // single parcel by default, you can add more later
      // orders: [{ id: 'DEL002-1', label: 'Parcel 1' }],
    },
    {
      id: 3,
      code: 'DEL003',
      address: '789 Elm Rd, Noida',
      latitude: 28.5921,
      longitude: 77.006,
      difficulty: 3,
      listedWeight: 1.5,
      measuredWeight: null,
      status: 'pending',
      tags: ['Light'],
      feedback: [],
      elapsedSeconds: 0,
      timeTakenSeconds: 0,
    },
  ]);

  // Fairness history used by HistoryScreen if needed
  const [history, setHistory] = useState([
    { day: 'Mon', fairness: 0.95 },
    { day: 'Tue', fairness: 1.05 },
    { day: 'Wed', fairness: 1.1 },
    { day: 'Thu', fairness: 0.98 },
    { day: 'Fri', fairness: 1.2 },
    { day: 'Sat', fairness: 1.08 },
    { day: 'Sun', fairness: 0.92 },
  ]);

  const [sensorStatus, setSensorStatus] = useState({
    gps: true,
    gsm: true,
    accelerometer: true,
    internet: true,
  });

  // MODAL STATES
  const [showChatModal, setShowChatModal] = useState(false);
  const [showProofModal, setShowProofModal] = useState(false);
  const [showOfflineModal, setShowOfflineModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [currentStopForProof, setCurrentStopForProof] = useState(null);

  // AUTH
  const [users, setUsers] = useState({
    driver1: {
      password: '1234',
      name: 'Rajesh Kumar',
      phone: '9876543210',
      vehicle: 'Bike',
      experience: '3 yrs',
    },
    driver2: {
      password: '1234',
      name: 'Priya Sharma',
      phone: '9876543211',
      vehicle: 'Van',
      experience: '5+ yrs',
    },
  });

  // DEBUG: Monitor screen changes
  useEffect(() => {
    console.log('🔍 Current Screen Changed:', currentScreen);
  }, [currentScreen]);

  const handleLogin = (user) => {
    setCurrentUser(user);
    setCurrentScreen('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentScreen('login');
    setShowChatModal(false);
    setShowProofModal(false);
    setShowOfflineModal(false);
    setShowNotificationModal(false);
  };

  // CENTRAL NAVIGATION
  const handleNavigate = (screen) => {
    console.log('🚀 Navigation requested to:', screen);

    if (screen === 'notifications') {
      setShowNotificationModal(true);
      return;
    }
    if (screen === 'offline') {
      setShowOfflineModal(true);
      return;
    }
    setCurrentScreen(screen);
  };

  // Open DeliveryProof modal (used from RouteScreen and Home if needed)
  const handleOpenDeliveryProof = (stopData) => {
    setCurrentStopForProof(stopData);
    setShowProofModal(true);
  };

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins
      .toString()
      .padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // ============ SCREEN RENDERER ============
  const renderScreen = () => {
    // safety: block history without login
    if (currentScreen === 'history' && !currentUser) {
      console.warn('⚠️ Blocked history access without login');
      setCurrentScreen('login');
      return <Text>Redirecting to login...</Text>;
    }

    switch (currentScreen) {
      case 'login':
        return (
          <LoginScreen
            users={users}
            onLogin={handleLogin}
            onAddUser={null} // signup disabled
          />
        );

      case 'dashboard':
        return (
          <GridDashboard
            currentUser={currentUser}
            fairnessIndex={fairnessIndex}
            language={language}
            onLanguageToggle={() =>
              setLanguage((prev) => (prev === 'en' ? 'hi' : 'en'))
            }
            onNavigate={handleNavigate}
            onOpenSupportChat={() => setShowChatModal(true)}
          />
        );

      case 'home':
        return (
          <HomeScreen
            stops={stops}
            deliveryTimes={deliveryTimes}
            selectedEfforts={selectedEfforts}
            fairnessIndex={fairnessIndex}
            todayEffortScore={todayEffortScore}
            nextShift="Normal route"
            distanceKm={distanceKm}
            trafficMinutes={trafficMinutes}
            language={language}
            onBack={() => handleNavigate('dashboard')}
            onStartDeliveries={() => {
              setDeliveryStartTime(Date.now());
              handleNavigate('route');
            }}
            onOpenDeliveryProof={handleOpenDeliveryProof}
          />
        );

      case 'route':
        return (
          <RouteScreen
            stops={stops}
            deliveryTimes={deliveryTimes}
            language={language}
            onBack={() => handleNavigate('dashboard')}
            onStartStop={(stopId) => {
              if (!stopId) return;
              setStops((prev) =>
                Array.isArray(prev)
                  ? prev.map((s) =>
                      s && s.id === stopId
                        ? { ...s, status: 'in-progress', elapsedSeconds: 0 }
                        : s,
                    )
                  : prev,
              );
            }}
            onDisputeWeight={(stopId) => {
              const stop = stops.find((s) => s.id === stopId);
              if (stop) {
                alert(
                  `Weight Dispute for ${stop.code}\nListed: ${stop.listedWeight}kg\nMeasured: ${
                    stop.measuredWeight || 'Pending hardware scan'
                  }\n\nHardware scale will verify actual weight.`,
                );
              }
            }}
            onCompleteDelivery={async (stopId, elapsedTime) => {
              if (!stopId) return;
              const finalTime =
                typeof elapsedTime === 'number' ? elapsedTime : 0;

              // original state updates
              setDeliveryTimes((prev) => ({
                ...prev,
                [stopId]: finalTime,
              }));
              setStops((prev) =>
                Array.isArray(prev)
                  ? prev.map((s) =>
                      s && s.id === stopId
                        ? {
                            ...s,
                            status: 'completed',
                            timeTakenSeconds: finalTime,
                            elapsedSeconds: finalTime,
                          }
                        : s,
                    )
                  : prev,
              );

              const stop = stops.find((s) => s.id === stopId);

              // Firestore
              try {
                await addDoc(collection(db, 'completedDeliveries'), {
                  stopId,
                  code: stop?.code || '',
                  address: stop?.address || '',
                  timeTakenSeconds: finalTime,
                  driverName: currentUser?.name || 'driver1',
                  completedAt: new Date().toISOString(),
                });
                console.log('✅ Saved completed delivery to Firestore');
              } catch (e) {
                console.log('🔥 Error saving completion (Firestore):', e);
              }

              // Realtime Database
              try {
                const completedRef = ref(rtdb, 'tasks/completed');
                await push(completedRef, {
                  stopId,
                  code: stop?.code || '',
                  address: stop?.address || '',
                  timeTakenSeconds: finalTime,
                  driverName: currentUser?.name || 'driver1',
                  completedAt: new Date().toISOString(),
                });
                console.log('✅ Saved completed delivery to Realtime DB');
              } catch (e) {
                console.log('🔥 Error saving completion (RTDB):', e);
              }
            }}
            onAddFeedback={(stopId, feedback) => {
              if (!stopId || !feedback) return;
              const efforts = Array.isArray(feedback?.efforts)
                ? feedback.efforts
                : [];
              setSelectedEfforts((prev) => ({
                ...prev,
                [stopId]: efforts,
              }));
              setStops((prev) =>
                Array.isArray(prev)
                  ? prev.map((s) =>
                      s && s.id === stopId ? { ...s, feedback: efforts } : s,
                    )
                  : prev,
              );
            }}
            onOpenDeliveryProof={handleOpenDeliveryProof}
            formatTime={formatTime}
          />
        );

      case 'profile':
        return (
          <ProfileScreen
            currentUser={currentUser}
            language={language}
            onBack={() => handleNavigate('dashboard')}
            onLogout={handleLogout}
          />
        );

      case 'history':
        return (
          <HistoryScreen
            language={language}
            fairnessHistory={history}
            effortHistory={[]}
            onBack={() => handleNavigate('dashboard')}
          />
        );

      case 'endofday': {
        const completedStops = Array.isArray(stops)
          ? stops.filter((s) => s && s.status === 'completed')
          : [];
        const totalStops = Array.isArray(stops) ? stops.length : 0;
        const totalDistance = distanceKm;
        return (
          <EndOfDayScreen
            completedStops={completedStops}
            totalStops={totalStops}
            totalDistance={totalDistance}
            deliveryTimes={deliveryTimes}
            language={language}
            onSubmit={() => {
              console.log('📊 EndOfDay submitted - navigating to history');
              handleNavigate('history');
            }}
            onBackToGrid={() => {
              setDeliveryStartTime(null);
              setDeliveryEndTime(null);
              setDeliveryTimes({});
              setSelectedEfforts({});
              setStops((prev) =>
                Array.isArray(prev)
                  ? prev.map((s) => ({
                      ...s,
                      status: 'pending',
                      timeTakenSeconds: 0,
                      elapsedSeconds: 0,
                    }))
                  : prev,
              );
              handleNavigate('dashboard');
            }}
          />
        );
      }

      case 'supportchat':
        return (
          <SupportChatScreen
            currentUser={currentUser}
            language={language}
            onBack={() => handleNavigate('dashboard')}
          />
        );

      default:
        console.warn('⚠️ Unknown screen:', currentScreen);
        return <Text>Screen not found: {currentScreen}</Text>;
    }
  };

  // ============ MAIN RENDER ============
  return (
    <View style={{ flex: 1 }}>
      {/* DEBUG OVERLAY */}
      <Text
        style={{
          position: 'absolute',
          top: 40,
          left: 10,
          zIndex: 9999,
          backgroundColor: 'red',
          color: 'white',
          padding: 8,
          fontSize: 12,
          fontWeight: 'bold',
          borderRadius: 4,
        }}
      >
        SCREEN: {currentScreen}
      </Text>

      {renderScreen()}

      {/* GLOBAL BACK BUTTON */}
      {currentScreen !== 'login' &&
        currentScreen !== 'home' &&
        currentScreen !== 'supportchat' &&
        currentUser && (
          <TouchableOpacity
            style={styles.globalBackButton}
            onPress={() => {
              console.log('🔙 Global back pressed from:', currentScreen);
              if (currentScreen === 'dashboard') {
                handleLogout();
              } else {
                handleNavigate('dashboard');
              }
            }}
          >
            <Text style={styles.globalBackButtonText}>
              {currentScreen === 'dashboard'
                ? '🚪 Logout'
                : '← Back to Dashboard'}
            </Text>
          </TouchableOpacity>
        )}

      {/* MODALS */}
      <SupportChat
        visible={showChatModal}
        onClose={() => setShowChatModal(false)}
      />

      <DeliveryProof
        isVisible={showProofModal}
        language={language}
        stopId={currentStopForProof?.id || null}
        stopAddress={currentStopForProof?.address || '123 Main St'}
        currentUser={currentUser?.id || 'driver1'}
        onClose={() => {
          setShowProofModal(false);
          setCurrentStopForProof(null);
        }}
        onProofSubmitted={() => {
          setShowProofModal(false);
          if (currentStopForProof && currentStopForProof.id) {
            const finalTime = currentStopForProof.elapsedSeconds || 0;
            setDeliveryTimes((prev) => ({
              ...prev,
              [currentStopForProof.id]: finalTime,
            }));
            setStops((prev) =>
              Array.isArray(prev)
                ? prev.map((s) =>
                    s && s.id === currentStopForProof.id
                      ? {
                          ...s,
                          status: 'completed',
                          timeTakenSeconds: finalTime,
                          elapsedSeconds: finalTime,
                        }
                      : s,
                  )
                : prev,
            );
            setCurrentStopForProof(null);
          }
        }}
      />

      <OfflineMode
        visible={showOfflineModal}
        sensorStatus={sensorStatus}
        onClose={() => setShowOfflineModal(false)}
      />

      <NotificationCenter
        visible={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  globalBackButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#3498db',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  globalBackButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
