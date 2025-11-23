import React, { useEffect, useState, useLayoutEffect, useRef } from 'react';
import { 
  View, Text, TextInput, FlatList, StyleSheet, 
  KeyboardAvoidingView, Platform, TouchableOpacity, Image, ActivityIndicator, Alert
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { 
  auth, signOut, addDoc, messagesCollection, 
  serverTimestamp, query, orderBy, onSnapshot 
} from '../firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker'; 

type MessageType = {
  id: string;
  text: string;
  imageBase64?: string;
  user: string; 
  createdAt: { seconds: number; nanoseconds: number } | null; 
};

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

const getAvatarColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const c = (hash & 0x00ffffff).toString(16).toUpperCase();
  return '#' + '00000'.substring(0, 6 - c.length) + c;
};

const getInitials = (name: string) => {
  return name ? name.substring(0, 2).toUpperCase() : "??";
};

const formatTime = (timestamp: any) => {
  if (!timestamp) return '...';
  const date = new Date(timestamp.seconds * 1000);
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
};

const formatDateHeader = (timestamp: any) => {
  if (!timestamp) return '';
  const date = new Date(timestamp.seconds * 1000);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) return 'HARI INI';
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'KEMARIN';
  return date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
};

export default function ChatScreen({ navigation }: Props) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [tempImage, setTempImage] = useState<string | null>(null); 
  const [loadingImg, setLoadingImg] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  
  const currentUser = auth.currentUser;
  const myUsername = currentUser?.displayName || currentUser?.email?.split('@')[0] || "Anonymous";

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <View>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>ChatGo</Text>
          <Text style={{ color: '#00ba7c', fontSize: 12, fontWeight: '600' }}>• Online</Text>
        </View>
      ),
      headerRight: () => (
        <TouchableOpacity onPress={() => signOut(auth)} style={styles.logoutBtn}>
          <Text style={styles.logoutText}>Keluar</Text>
        </TouchableOpacity>
      ),
    });
  }, [navigation, myUsername]);

  useEffect(() => {
    const CACHE_KEY = 'chatgo_base64_cache';
    const loadCache = async () => {
      try {
        const cachedData = await AsyncStorage.getItem(CACHE_KEY);
        if (cachedData !== null) setMessages(JSON.parse(cachedData));
      } catch (e) { console.error(e); }
    };
    loadCache();

    const q = query(messagesCollection, orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot: any) => {
      const list: MessageType[] = [];
      snapshot.forEach((doc: any) => {
        list.push({ id: doc.id, ...(doc.data() as Omit<MessageType, 'id'>) });
      });
      setMessages(list);
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(list)).catch(console.error);
    });

    return () => unsubscribe();
  }, []);

  const handleSend = async () => {
    if (!message.trim() && !tempImage) return;
    const textToSend = message;
    const imgToSend = tempImage;
    setMessage('');
    setTempImage(null);

    try {
      await addDoc(messagesCollection, {
        text: textToSend,
        imageBase64: imgToSend,
        user: myUsername, 
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handlePickImage = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.5,
      maxWidth: 500,
      maxHeight: 500,
      includeBase64: true,
    });
    if (result.didCancel || !result.assets?.[0]?.base64) return;
    setLoadingImg(true);
    try {
      setTempImage(`data:${result.assets[0].type};base64,${result.assets[0].base64}`);
    } catch (err) {
      Alert.alert("Error", "Gagal proses gambar");
    } finally {
      setLoadingImg(false);
    }
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>👋</Text>
      <Text style={styles.emptyTitle}>Belum ada pesan</Text>
      <Text style={styles.emptySubtitle}>Jadilah yang pertama menyapa!</Text>
    </View>
  );

  const renderItem = ({ item, index }: { item: MessageType, index: number }) => {
    const isMyMessage = item.user === myUsername;
    
    let showDateHeader = false;
    if (index === 0) {
      showDateHeader = true;
    } else {
      const prevItem = messages[index - 1];
      const prevDate = prevItem.createdAt ? new Date(prevItem.createdAt.seconds * 1000).toDateString() : null;
      const currDate = item.createdAt ? new Date(item.createdAt.seconds * 1000).toDateString() : null;
      if (prevDate !== currDate) showDateHeader = true;
    }

    return (
      <View>
        {showDateHeader && item.createdAt && (
          <View style={styles.dateHeaderContainer}>
            <View style={styles.dateHeaderBadge}>
              <Text style={styles.dateHeaderText}>{formatDateHeader(item.createdAt)}</Text>
            </View>
          </View>
        )}

        <View style={[styles.row, isMyMessage ? styles.rowEnd : styles.rowStart]}>
          {!isMyMessage && (
            <View style={[styles.avatar, { backgroundColor: getAvatarColor(item.user) }]}>
              <Text style={styles.avatarText}>{getInitials(item.user)}</Text>
            </View>
          )}

          <View style={[styles.msgBox, isMyMessage ? styles.myMsg : styles.otherMsg]}>
            {!isMyMessage && <Text style={[styles.senderName, { color: getAvatarColor(item.user) }]}>{item.user}</Text>}
            
            {item.imageBase64 && (
              <Image source={{ uri: item.imageBase64 }} style={styles.chatImage} resizeMode="cover"/>
            )}

            {item.text ? <Text style={[styles.msgText, isMyMessage ? styles.textWhite : styles.textBlack]}>{item.text}</Text> : null}
            
            <View style={styles.timeContainer}>
               <Text style={[styles.timeText, isMyMessage ? styles.timeWhite : styles.timeGrey]}>
                  {formatTime(item.createdAt)}
                  {isMyMessage && item.createdAt && " ✓"} 
               </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: '#0f1419' }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={renderEmptyState}
      />
      
      <View style={styles.bottomContainer}>
        {tempImage && (
          <View style={styles.previewContainer}>
            <Image source={{ uri: tempImage }} style={styles.previewImage} />
            <TouchableOpacity onPress={() => setTempImage(null)} style={styles.removePreviewBtn}>
              <Text style={styles.removePreviewText}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.previewLabel}>Siap dikirim</Text>
          </View>
        )}

        <View style={styles.inputArea}>
          <TouchableOpacity onPress={handlePickImage} disabled={loadingImg} style={styles.attachBtn}>
            {loadingImg ? (
              <ActivityIndicator color="#6C63FF" size="small" />
            ) : (
              <View style={styles.iconCircle}>
                 <Text style={styles.plusText}>+</Text>
              </View>
            )}
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Tulis pesan..."
            placeholderTextColor="#6e767d"
            value={message}
            onChangeText={setMessage}
            multiline
          />
          
          <TouchableOpacity 
            onPress={handleSend} 
            style={[styles.sendBtn, (!message.trim() && !tempImage) ? styles.sendBtnDisabled : styles.sendBtnActive]}
            disabled={!message.trim() && !tempImage}
          >
            <Text style={styles.sendText}>➤</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  logoutBtn: { backgroundColor: 'rgba(255, 50, 50, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  logoutText: { color: '#f4212e', fontWeight: 'bold', fontSize: 12 },
  dateHeaderContainer: { alignItems: 'center', marginVertical: 20 },
  dateHeaderBadge: { backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 },
  dateHeaderText: { color: '#aab8c2', fontSize: 11, fontWeight: '600' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 100, opacity: 0.7 },
  emptyEmoji: { fontSize: 50, marginBottom: 10 },
  emptyTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  emptySubtitle: { color: '#6e767d', fontSize: 14, marginTop: 5 },
  row: { flexDirection: 'row', marginVertical: 4, alignItems: 'flex-end' },
  rowEnd: { justifyContent: 'flex-end' },
  rowStart: { justifyContent: 'flex-start' },
  avatar: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 8, marginBottom: 2 },
  avatarText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
  msgBox: { padding: 12, borderRadius: 18, maxWidth: '75%', minWidth: 80, paddingBottom: 22, elevation: 1 },
  myMsg: { backgroundColor: '#6C63FF', borderBottomRightRadius: 2 },
  otherMsg: { backgroundColor: '#202327', borderBottomLeftRadius: 2 },
  senderName: { fontSize: 11, marginBottom: 4, fontWeight: 'bold', opacity: 0.9 },
  chatImage: { width: 200, height: 150, borderRadius: 12, marginBottom: 5, backgroundColor: '#000' },
  msgText: { fontSize: 15, lineHeight: 22 },
  textWhite: { color: '#fff' },
  textBlack: { color: '#eff3f4' },
  timeContainer: { position: 'absolute', right: 10, bottom: 4 },
  timeText: { fontSize: 10 },
  timeWhite: { color: 'rgba(255,255,255,0.7)' },
  timeGrey: { color: 'rgba(255,255,255,0.4)' },
  bottomContainer: { backgroundColor: '#0f1419', borderTopWidth: 1, borderColor: '#2f3336' },
  previewContainer: { padding: 10, flexDirection: 'row', alignItems: 'center', backgroundColor: '#15181c', borderBottomWidth: 1, borderBottomColor: '#2f3336' },
  previewImage: { width: 50, height: 50, borderRadius: 8, marginRight: 10 },
  previewLabel: { color: '#6C63FF', fontStyle: 'italic', fontSize: 12, flex: 1 },
  removePreviewBtn: { position: 'absolute', top: 5, left: 45, backgroundColor: '#000', borderRadius: 10, width: 18, height: 18, justifyContent: 'center', alignItems: 'center' },
  removePreviewText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  inputArea: { flexDirection: 'row', padding: 10, alignItems: 'center' },
  attachBtn: { marginRight: 8 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#1E1E1E', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#333' },
  plusText: { color: '#6C63FF', fontSize: 24, marginTop: -2 },
  input: { flex: 1, backgroundColor: '#191919', color: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, maxHeight: 100, borderWidth: 1, borderColor: '#333', fontSize: 15 },
  sendBtn: { marginLeft: 8, width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  sendBtnActive: { backgroundColor: '#6C63FF' },
  sendBtnDisabled: { backgroundColor: '#2f3336' },
  sendText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});