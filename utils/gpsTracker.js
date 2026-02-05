import * as Location from 'expo-location';

export const startTracking = async (onLocationUpdate) => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      console.log('Location permission denied');
      return null;
    }

    const watcher = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 10,
      },
      (location) => {
        const { latitude, longitude, speed } = location.coords;
        onLocationUpdate({ latitude, longitude, speed: speed || 0 });
      }
    );

    return watcher;
  } catch (error) {
    console.log('GPS error:', error);
    return null;
  }
};

export const stopTracking = (watcher) => {
  if (watcher) watcher.remove();
};
