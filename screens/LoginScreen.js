import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

export default function LoginScreen({ users, onLogin, onAddUser }) {
  // keep state, but signup is blocked
  const [showSignup, setShowSignup] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicle, setVehicle] = useState('Bike');
  const [experience, setExperience] = useState('1 yr');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  const handleBiometricLogin = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();

      if (!hasHardware || !isEnrolled) {
        Alert.alert(
          'Not Available',
          'Face ID/Fingerprint is not set up on this device.',
        );
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Login with Face ID / Fingerprint',
        fallbackLabel: 'Enter Password',
      });

      if (result.success) {
        const savedUser = users.driver1;
        if (savedUser) {
          onLogin(savedUser);
        } else {
          Alert.alert('Error', 'No saved user found for biometric login.');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Biometric authentication failed.');
    }
  };

  const handleLogin = () => {
    const user = users[username];
    if (!user || user.password !== password) {
      Alert.alert('Login failed', 'Username or password incorrect');
      return;
    }
    onLogin(user);
  };

  // keep function but it will never be called now
  const handleSignup = () => {
    if (!onAddUser) return; // extra safety
    if (!fullName || !phone || !signupUsername || !signupPassword) {
      Alert.alert('Error', 'Fill all fields');
      return;
    }
    onAddUser(signupUsername, {
      password: signupPassword,
      name: fullName,
      phone,
      vehicle,
      experience,
    });
    Alert.alert('Signup success!', 'Now sign in with your username');
    setShowSignup(false);
    setSignupUsername('');
    setSignupPassword('');
    setFullName('');
    setPhone('');
  };

  // 🔒 FORCE: never show signup screen
  // if (showSignup) { ... } is removed completely

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Text style={styles.appTitle}>FairDispatch</Text>
        <Text style={styles.appSubtitle}>Fair workload, transparent AI</Text>

        <View style={styles.box}>
          <Text style={styles.heading}>Sign In</Text>

          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="driver1"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="1234"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.button} onPress={handleLogin}>
            <Text style={styles.buttonText}>Sign In</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.biometricBtn}
            onPress={handleBiometricLogin}
          >
            <Text style={styles.biometricText}>Login with Face ID</Text>
          </TouchableOpacity>

          {/* 🔒 SIGNUP LINK HIDDEN */}
          {/* No "New driver? Sign Up" button anymore */}

          <Text style={styles.demoHint}>Demo: driver1 / 1234</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  appTitle: {
    fontSize: 32,
    color: '#2c3e50',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  appSubtitle: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 32,
  },
  box: {
    width: '100%',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    elevation: 3,
  },
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#ecf0f1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 6,
    color: '#2c3e50',
  },
  buttonGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 6,
  },
  optionBtn: {
    flex: 1,
    backgroundColor: '#ecf0f1',
    borderRadius: 8,
    paddingVertical: 8,
  },
  optionBtnActive: {
    backgroundColor: '#3498db',
  },
  optionText: {
    textAlign: 'center',
    color: '#2c3e50',
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#3498db',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  biometricBtn: {
    backgroundColor: '#8e44ad',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  biometricText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  signupLink: {
    alignItems: 'center',
    marginBottom: 12,
  },
  signupText: {
    color: '#3498db',
    fontWeight: '600',
  },
  demoHint: {
    fontSize: 11,
    color: '#7f8c8d',
    textAlign: 'center',
  },
});
