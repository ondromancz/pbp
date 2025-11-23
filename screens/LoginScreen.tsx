import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, 
  ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { auth, signInWithEmailAndPassword } from '../firebase';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Perhatian", "Username dan Password wajib diisi.");
      return;
    }

    const cleanUsername = username.trim().toLowerCase().replace(/\s/g, '');
    const fakeEmail = `${cleanUsername}@chat.app`;

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, fakeEmail, password);
    } catch (error: any) {
      let msg = error.message;
      if (error.code === 'auth/invalid-credential') msg = "Username atau Password salah.";
      Alert.alert("Akses Ditolak", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f1419" />
      
      <View style={styles.content}>
        <View style={styles.headerContainer}>
          <Text style={styles.brandName}>ChatGo</Text>
          <Text style={styles.tagline}>TUGAS PBP</Text>
        </View>

        <View style={styles.formCard}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>USERNAME</Text>
            <TextInput
              style={styles.input}
              placeholder="isi ajah usernamenya"
              placeholderTextColor="#536471"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>PASSWORD</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="#536471"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>LOGIN</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Belum punya akun? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.linkText}>Daftar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1419' },
  content: { flex: 1, justifyContent: 'center', padding: 24 },
  headerContainer: { marginBottom: 50, alignItems: 'center' },
  brandName: { fontSize: 48, fontWeight: '900', color: '#6C63FF', letterSpacing: -1 },
  tagline: { fontSize: 16, color: '#71767b', marginTop: 5, letterSpacing: 2, textTransform: 'uppercase' },
  formCard: { width: '100%' },
  inputGroup: { marginBottom: 24 },
  label: { color: '#71767b', fontSize: 11, fontWeight: '800', marginBottom: 10, letterSpacing: 1 },
  input: { backgroundColor: '#15181c', color: '#fff', borderRadius: 16, padding: 18, fontSize: 16, borderWidth: 1, borderColor: '#2f3336' },
  button: { backgroundColor: '#6C63FF', borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginTop: 10, elevation: 8 },
  buttonDisabled: { backgroundColor: '#3a3a3a' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 40 },
  footerText: { color: '#71767b' },
  linkText: { color: '#6C63FF', fontWeight: 'bold' },
});