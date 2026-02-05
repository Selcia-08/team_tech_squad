import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList } from 'react-native';

export default function SupportChat({ visible, onClose }) {
  const [messages, setMessages] = useState([
    { id: 1, user: 'FairBot AI', message: 'Hi! 👋 How can I help?', isBot: true },
  ]);
  const [input, setInput] = useState('');

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { id: Date.now(), user: 'You', message: input, isBot: false }]);
    setInput('');
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now(), user: 'FairBot AI', message: 'Thanks for reaching out! 🙌', isBot: true }]);
    }, 500);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeBtn}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Support Chat</Text>
          <View style={{ width: 30 }} />
        </View>

        <FlatList
          data={messages}
          renderItem={({ item }) => (
            <View style={[styles.message, item.isBot ? styles.botMsg : styles.userMsg]}>
              <Text style={styles.msgText}>{item.message}</Text>
            </View>
          )}
          keyExtractor={item => item.id.toString()}
          inverted
          style={styles.messages}
        />

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type message..."
            value={input}
            onChangeText={setInput}
            placeholderTextColor="#999"
          />
          <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: { flexDirection: 'row', backgroundColor: '#1976D2', padding: 15, paddingTop: 50, alignItems: 'center', justifyContent: 'space-between' },
  closeBtn: { fontSize: 24, color: 'white', fontWeight: 'bold' },
  title: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  messages: { flex: 1, padding: 10 },
  message: { maxWidth: '80%', padding: 10, borderRadius: 10, marginVertical: 5 },
  botMsg: { backgroundColor: '#E0E0E0', alignSelf: 'flex-start' },
  userMsg: { backgroundColor: '#1976D2', alignSelf: 'flex-end' },
  msgText: { fontSize: 14, color: '#333' },
  inputContainer: { flexDirection: 'row', padding: 10, backgroundColor: 'white', borderTopWidth: 1, borderTopColor: '#E0E0E0' },
  input: { flex: 1, borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 20, paddingHorizontal: 15, paddingVertical: 10, marginRight: 10, color: '#333' },
  sendBtn: { backgroundColor: '#1976D2', borderRadius: 20, paddingHorizontal: 20, justifyContent: 'center' },
  sendText: { color: 'white', fontWeight: 'bold' },
});