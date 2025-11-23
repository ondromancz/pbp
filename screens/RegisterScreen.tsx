import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, 
  ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar, ScrollView
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { auth, createUserWithEmailAndPassword, updateProfile } from '../firebase';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState(''); 
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!username || !password || !confirmPassword) {
      Alert.alert("Validasi", "Semua kolom wajib diisi.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Validasi", "Password tidak cocok.");
      return;
    }
    const cleanUsername = username.trim().toLowerCase().replace(/\s/g, '');
    if (cleanUsername.length < 3) {
      Alert.alert("Validasi", "Username minimal 3 karakter.");
      return;
    }
    const fakeEmail = `${cleanUsername}@chat.app`;

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, fakeEmail, password);
      await updateProfile(userCredential.user, { displayName: username.trim() });
      Alert.alert("Sukses", "Akun berhasil dibuat.", [{ text: "Mulai Chat" }]);
    } catch (error: any) {
      let msg = error.message;
      if (error.code === 'auth/email-already-in-use') msg = "Username sudah dipakai.";
      Alert.alert("Gagal", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0f1419" />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.headerContainer}>
          <Text style={styles.brandName}>Join ChatGo</Text>
          <Text style={styles.subtitle}>Buat identitas barumu</Text>
        </View>

        <View style={styles.formCard}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>USERNAME</Text>
            <TextInput
              style={styles.input}
              placeholder="isi ajah mau pake username apa"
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
              placeholder="Minimal 6 karakter"
              placeholderTextColor="#536471"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>KONFIRMASI PASSWORD</Text>
            <TextInput
              style={styles.input}
              placeholder="Ulangi password"
              placeholderTextColor="#536471"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            style={[styles.button, loading && styles.buttonDisabled]} 
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#000" /> : <Text style={styles.buttonText}>BUAT AKUN</Text>}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Sudah punya akun? </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.linkText}>Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1419' },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  headerContainer: { marginBottom: 40 },
  brandName: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: '#71767b', marginTop: 8 },
  formCard: { width: '100%' },
  inputGroup: { marginBottom: 24 },
  label: { color: '#71767b', fontSize: 11, fontWeight: '800', marginBottom: 10, letterSpacing: 1 },
  input: { backgroundColor: '#15181c', color: '#fff', borderRadius: 16, padding: 18, fontSize: 16, borderWidth: 1, borderColor: '#2f3336' },
  button: { backgroundColor: '#ffffff', borderRadius: 16, paddingVertical: 18, alignItems: 'center', marginTop: 10, elevation: 8 },
  buttonDisabled: { backgroundColor: '#71767b' },
  buttonText: { color: '#000000', fontSize: 16, fontWeight: '900', letterSpacing: 1 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 40 },
  footerText: { color: '#71767b' },
  linkText: { color: '#ffffff', fontWeight: 'bold' },
});