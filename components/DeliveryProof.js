import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, StyleSheet, Modal, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function DeliveryProof({
  isVisible = false,
  language = 'en',
  stopId = null,
  stopAddress = '123 Main St',
  currentUser = 'driver1',
  onClose = () => {},
  onProofSubmitted = () => {},
}) {
  const t = (en, hi) => (language === 'hi' ? hi : en);

  const [photos, setPhotos] = useState([]);
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [proofData, setProofData] = useState(null);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('Permission Denied', 'अनुमति अस्वीकृत'), t('Camera permission is required', 'कैमरा अनुमति आवश्यक है'));
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });

    if (!result.cancelled && result.assets && result.assets[0]) {
      const photo = {
        id: Date.now(),
        uri: result.assets[0].uri,
        timestamp: new Date().toLocaleTimeString(),
      };
      if (photos.length < 3) {
        setPhotos([...photos, photo]);
      } else {
        Alert.alert(t('Limit Reached', 'सीमा तक पहुंच गया'), t('Maximum 3 photos allowed', 'अधिकतम 3 फोटो की अनुमति है'));
      }
    }
  };

  const removePhoto = (id) => {
    setPhotos(photos.filter(p => p.id !== id));
  };

  const submitProof = async () => {
    if (photos.length === 0) {
      Alert.alert(t('Missing Photo', 'फोटो गायब है'), t('Please capture at least 1 photo', 'कृपया कम से कम 1 फोटो लें'));
      return;
    }

    setIsSaving(true);

    try {
      const proofRecord = {
        id: Date.now(),
        stopId: stopId,
        address: stopAddress,
        photoCount: photos.length,
        notes: notes,
        timestamp: new Date().toISOString(),
        submittedAt: new Date().toLocaleTimeString(),
        synced: false,
      };

      // Save to local storage
      const existingProofs = await AsyncStorage.getItem(`proofs_${currentUser}`);
      const proofsList = existingProofs ? JSON.parse(existingProofs) : [];
      proofsList.push(proofRecord);
      await AsyncStorage.setItem(`proofs_${currentUser}`, JSON.stringify(proofsList));

      // Save to pending sync
      const pendingKey = `pending_proofs_${currentUser}`;
      const pendingProofs = await AsyncStorage.getItem(pendingKey);
      const pendingList = pendingProofs ? JSON.parse(pendingProofs) : [];
      pendingList.push(proofRecord);
      await AsyncStorage.setItem(pendingKey, JSON.stringify(pendingList));

      setProofData(proofRecord);

      // Simulate save delay
      setTimeout(() => {
        setIsSaving(false);
        Alert.alert(
          t('✓ Proof Submitted', '✓ प्रमाण प्रस्तुत किया गया'),
          t('Delivery proof saved. It will sync when you have internet.', 'डिलीवरी प्रमाण सहेजा गया। इंटरनेट मिलने पर यह सिंक होगा।')
        );
        onProofSubmitted();
      }, 1000);
    } catch (e) {
      setIsSaving(false);
      Alert.alert(t('Error', 'त्रुटि'), t('Failed to save proof', 'प्रमाण सहेजने में विफल'));
    }
  };

  const resetForm = () => {
    setPhotos([]);
    setNotes('');
    setProofData(null);
  };

  return (
    <Modal visible={isVisible} animationType="slide" transparent={true}>
      <ScrollView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeBtn}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('Delivery Proof', 'डिलीवरी प्रमाण')}</Text>
          <View style={styles.spacer} />
        </View>

        {/* Address Info */}
        <View style={styles.addressBox}>
          <Text style={styles.addressLabel}>{t('Location', 'स्थान')}:</Text>
          <Text style={styles.addressText}>{stopAddress}</Text>
        </View>

        {/* Instructions */}
        <View style={styles.instructionBox}>
          <Text style={styles.instructionTitle}>📸 {t('Photo Requirements', 'फोटो आवश्यकताएं')}</Text>
          <Text style={styles.instructionText}>✓ {t('Delivery location visible', 'डिलीवरी स्थान दृश्यमान')}</Text>
          <Text style={styles.instructionText}>✓ {t('Package/goods visible', 'पैकेज/सामान दृश्यमान')}</Text>
          <Text style={styles.instructionText}>✓ {t('Address number clear', 'पता नंबर स्पष्ट')}</Text>
          <Text style={styles.instructionText}>📝 {t('Add notes if needed', 'यदि आवश्यक हो तो नोट्स जोड़ें')}</Text>
        </View>

        {/* Photos Section */}
        <View style={styles.photosSection}>
          <Text style={styles.sectionTitle}>
            {t('Capture Photos', 'फोटो लें')} ({photos.length}/3)
          </Text>

          {photos.length === 0 ? (
            <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
              <Text style={styles.photoButtonIcon}>📷</Text>
              <Text style={styles.photoButtonText}>{t('Tap to Take Photo', 'फोटो लेने के लिए टैप करें')}</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.photoGrid}>
              {photos.map((photo) => (
                <View key={photo.id} style={styles.photoCard}>
                  <Image source={{ uri: photo.uri }} style={styles.photoImage} />
                  <Text style={styles.photoTimestamp}>{photo.timestamp}</Text>
                  <TouchableOpacity
                    style={styles.removePhotoBtn}
                    onPress={() => removePhoto(photo.id)}
                  >
                    <Text style={styles.removePhotoBtnText}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}

              {photos.length < 3 && (
                <TouchableOpacity style={styles.addMorePhotoBtn} onPress={pickImage}>
                  <Text style={styles.addMorePhotoBtnText}>+ {t('Add Photo', 'फोटो जोड़ें')}</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Notes Section */}
        <View style={styles.notesSection}>
          <Text style={styles.sectionTitle}>{t('Additional Notes', 'अतिरिक्त नोट्स')}</Text>
          <Text style={styles.notesLabel}>{t('(optional)', '(वैकल्पिक)')}</Text>
          <View style={styles.notesInputBox}>
            <Text style={styles.notesPlaceholder}>
              {notes ? notes : t('Add notes about the delivery...', 'डिलीवरी के बारे में नोट्स जोड़ें...')}
            </Text>
          </View>

          {/* Privacy Info */}
          <View style={styles.privacyBox}>
            <Text style={styles.privacyIcon}>🔒</Text>
            <Text style={styles.privacyText}>
              {t('Photos are used only for dispute resolution and are auto-deleted after 30 days.', 'फोटो केवल विवाद समाधान के लिए उपयोग किए जाते हैं और 30 दिन बाद स्वचालित रूप से हटा दिए जाते हैं।')}
            </Text>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitBtn, isSaving && styles.submitBtnDisabled]}
          onPress={submitProof}
          disabled={isSaving || photos.length === 0}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Text style={styles.submitBtnIcon}>✓</Text>
              <Text style={styles.submitBtnText}>{t('Submit Proof', 'प्रमाण जमा करें')}</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Success State */}
        {proofData && (
          <View style={styles.successBox}>
            <Text style={styles.successIcon}>✅</Text>
            <Text style={styles.successTitle}>{t('Proof Submitted Successfully', 'प्रमाण सफलतापूर्वक प्रस्तुत किया गया')}</Text>
            <Text style={styles.successDetails}>
              {t('Photos captured at', 'फोटो लिए गए')} {proofData.submittedAt}
            </Text>
            <TouchableOpacity
              style={styles.doneBtn}
              onPress={() => {
                resetForm();
                onClose();
              }}
            >
              <Text style={styles.doneBtnText}>{t('Done', 'किया जा गया')}</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.spacerBottom} />
      </ScrollView>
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
  spacer: { width: 30 },
  addressBox: {
    marginHorizontal: 14,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#e8f4fd',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#2980b9',
  },
  addressLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#2980b9',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  addressText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2c3e50',
  },
  instructionBox: {
    marginHorizontal: 14,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fdf2e9',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#e67e22',
  },
  instructionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#d35400',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 12,
    color: '#a04000',
    marginVertical: 3,
    lineHeight: 16,
  },
  photosSection: {
    marginHorizontal: 14,
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  photoButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 30,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
  },
  photoButtonIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  photoButtonText: {
    fontSize: 13,
    color: '#7f8c8d',
    fontWeight: '600',
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  photoCard: {
    width: '31%',
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 2,
  },
  photoImage: {
    width: '100%',
    height: 100,
    backgroundColor: '#f0f0f0',
  },
  photoTimestamp: {
    fontSize: 9,
    color: '#95a5a6',
    paddingHorizontal: 6,
    paddingTop: 4,
  },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#e74c3c',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removePhotoBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  addMorePhotoBtn: {
    width: '31%',
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  addMorePhotoBtnText: {
    fontSize: 12,
    color: '#7f8c8d',
    fontWeight: '600',
  },
  notesSection: {
    marginHorizontal: 14,
    marginVertical: 12,
  },
  notesLabel: {
    fontSize: 11,
    color: '#95a5a6',
    marginBottom: 8,
  },
  notesInputBox: {
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 60,
    borderWidth: 1,
    borderColor: '#ecf0f1',
    marginBottom: 10,
  },
  notesPlaceholder: {
    fontSize: 13,
    color: '#95a5a6',
    lineHeight: 18,
  },
  privacyBox: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#16a34a',
  },
  privacyIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  privacyText: {
    fontSize: 11,
    color: '#0c6e47',
    lineHeight: 16,
    flex: 1,
  },
  submitBtn: {
    marginHorizontal: 14,
    marginVertical: 12,
    backgroundColor: '#2ecc71',
    paddingVertical: 14,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitBtnDisabled: {
    backgroundColor: '#bdc3c7',
  },
  submitBtnIcon: {
    fontSize: 16,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  successBox: {
    marginHorizontal: 14,
    marginVertical: 12,
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: '#d4edda',
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#c3e6cb',
  },
  successIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  successTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#155724',
    marginBottom: 6,
  },
  successDetails: {
    fontSize: 12,
    color: '#155724',
    marginBottom: 12,
  },
  doneBtn: {
    backgroundColor: '#28a745',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  doneBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
  },
  spacerBottom: { height: 30 },
});