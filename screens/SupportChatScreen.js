import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';

export default function SupportChatScreen({ currentUser, language, onBack }) {
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      user: 'FairBot AI', 
      message: 'Hi! 👋 What can I help you with?\n\n• Route issues?\n• Payment problems?\n• Vehicle support?', 
      timestamp: 'Now', 
      isBot: true 
    },
  ]);
  
  const [newMessage, setNewMessage] = useState('');
  const [chatStage, setChatStage] = useState('bot'); // 'bot' | 'pending' | 'manager'

  // 🔥 MOCK AI + Manager connection (no Firebase)
  useEffect(() => {
    if (!newMessage.trim() || chatStage !== 'bot') return;

    const timer = setTimeout(() => {
      const lowerMsg = newMessage.toLowerCase();
      let reply = '';
      
      if (lowerMsg.includes('route') || lowerMsg.includes('delivery')) {
        reply = '🔄 Route issue detected. Your route ID is DEL-2026-001. Sending request to manager...';
      } else if (lowerMsg.includes('payment') || lowerMsg.includes('money')) {
        reply = '💰 Payment query detected. Last payout: ₹2500 on Jan 28. Connecting to manager...';
      } else if (lowerMsg.includes('vehicle') || lowerMsg.includes('bike')) {
        reply = '🚗 Vehicle support needed. Nearest garage: 2km away. Requesting manager...';
      } else {
        reply = '🤖 Understood! Sending your query to live manager...';
      }

      setMessages(prev => [...prev, {
        id: Date.now(),
        user: 'FairBot AI',
        message: reply,
        timestamp: 'AI Bot',
        isBot: true
      }]);

      // Mock manager connection (3 seconds delay)
      setTimeout(() => {
        setChatStage('manager');
        setMessages(prev => [...prev, {
          id: Date.now() + 1,
          user: 'Manager Anil',
          message: `Hi ${currentUser?.name || 'Driver'}! I've been notified about your ${lowerMsg.includes('route') ? 'route' : lowerMsg.includes('payment') ? 'payment' : 'vehicle'} issue. How can I help?`,
          timestamp: 'Live Manager',
          isBot: true
        }]);
      }, 3000);

    }, 1500);

    return () => clearTimeout(timer);
  }, [newMessage]);

  const sendMessage = () => {
  if (!newMessage.trim()) return;

  // Add USER message first
  const userMsg = {
    id: Date.now(),
    user: currentUser?.name || currentUser || 'You',
    message: newMessage.trim(),
    timestamp: 'You',
    isBot: false
  };
  
  setMessages(prev => [...prev, userMsg]);
  const inputText = newMessage.trim();
  setNewMessage('');

  // 🔥 TRIGGER AI RESPONSE after user sends message
  if (chatStage === 'bot') {
    setTimeout(() => {
      const lowerMsg = inputText.toLowerCase();
      let reply = '';

      if (lowerMsg.includes('route') || lowerMsg.includes('delivery')) {
        reply = '🔄 Route issue detected! Your route ID: DEL-2026-001. Escalate to manager?';
      } else if (lowerMsg.includes('payment') || lowerMsg.includes('money')) {
        reply = '💰 Payment query found. Last payout: ₹2500 (Jan 28). Need manager review?';
      } else if (lowerMsg.includes('vehicle') || lowerMsg.includes('bike')) {
        reply = '🚗 Vehicle issue detected. Nearest garage: 2km. Connect to manager?';
      } else {
        reply = '🤖 Got it! Let me connect you to live manager for this...';
      }

      // AI Reply
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        user: 'FairBot AI',
        message: reply,
        timestamp: 'AI Bot',
        isBot: true
      }]);

      // Auto-connect to manager after 2s
      setTimeout(() => {
        setChatStage('manager');
        setMessages(prev => [...prev, {
          id: Date.now() + 2,
          user: 'Manager Anil',
          message: `Hi ${currentUser?.name || 'Driver'}! I'm here. What's the issue?`,
          timestamp: 'Live Manager',
          isBot: true
        }]);
      }, 2000);
    }, 1000); // 1 second delay for AI response
  }
};


  const getStatusIndicator = () => {
    switch (chatStage) {
      case 'bot': return '🤖 FairBot AI';
      case 'pending': return '⏳ Connecting...';
      case 'manager': return '👨‍💼 Live Manager';
      default: return 'Support Chat';
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{getStatusIndicator()}</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Messages */}
      <FlatList
        data={messages}
        renderItem={({ item }) => (
          <View style={[
            styles.message,
            item.isBot ? styles.otherMessage : styles.myMessage
          ]}>
            <Text style={[
              styles.userName,
              { color: item.isBot ? '#666' : '#fff' }
            ]}>
              {item.user}
            </Text>
            <Text style={[
              styles.messageText,
              { color: item.isBot ? '#333' : '#fff' }
            ]}>
              {item.message}
            </Text>
            <Text style={[
              styles.timestamp,
              { color: item.isBot ? '#999' : 'rgba(255,255,255,0.7)' }
            ]}>
              {item.timestamp}
            </Text>
          </View>
        )}
        keyExtractor={item => item.id.toString()}
        inverted
      />

      {/* Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Type message..."
          value={newMessage}
          onChangeText={setNewMessage}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity 
          style={styles.sendBtn} 
          onPress={sendMessage}
        >
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Styles (same as before)
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F8' },
  topBar: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 15,
    paddingTop: 50,
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2
  },
  backBtn: { padding: 10 },
  backText: { color: '#1976D2', fontWeight: 'bold', fontSize: 16 },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: 'bold' },
  message: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 18,
    marginVertical: 4
  },
  myMessage: {
    backgroundColor: '#1976D2',
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4
  },
  otherMessage: {
    backgroundColor: '#F5F5F5',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    elevation: 1
  },
  userName: {
    fontWeight: 'bold',
    fontSize: 12,
    marginBottom: 4
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22
  },
  timestamp: {
    fontSize: 10,
    marginTop: 4
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: 'white',
    elevation: 2
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginRight: 10,
    color: '#333'
  },
  sendBtn: {
    backgroundColor: '#1976D2',
    borderRadius: 25,
    paddingHorizontal: 25,
    paddingVertical: 12,
    justifyContent: 'center'
  },
  sendText: {
    color: 'white',
    fontWeight: 'bold'
  }
});
