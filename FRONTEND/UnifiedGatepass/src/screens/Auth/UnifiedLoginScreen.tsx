import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { requestPasswordReset } from '../../api/auth';
import { landingRoute, useSession } from '../../auth/session';
import instituteLogo from '../../roles/warden/assets/images/auth/institute-logo.png';

export default function UnifiedLoginScreen() {
  const { login } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const role = await login(email.trim().toLowerCase(), password);
      router.replace(landingRoute(role) as never);
    } catch (e: any) {
      const message = e?.response?.data?.message || e?.message || 'Login failed. Check your credentials.';
      setError(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      Alert.alert('Email Required', 'Enter your email address first.');
      return;
    }
    setLoading(true);
    try {
      await requestPasswordReset(email.trim().toLowerCase());
      Alert.alert('Success', 'A password reset link has been sent to your email.');
    } catch (e: any) {
      Alert.alert('Error', e?.response?.data?.message || e?.message || 'Failed to send reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, alignItems: 'center', backgroundColor: '#FFFFFF' }}>
      <View style={{ width: '100%', maxWidth: 392, paddingHorizontal: 48, paddingTop: 48, alignItems: 'center' }}>
        <Image source={instituteLogo} resizeMode="contain" style={{ width: 92, height: 92, marginBottom: 12 }} />
        <Text style={{ color: '#000A1E', fontSize: 24, fontWeight: '800' }}>Gatepass Login</Text>
        <Text style={{ color: '#4B5563', fontSize: 14, marginTop: 4 }}>IIIT Sri City Hostel Gatepass Portal</Text>

        <View style={{ width: '100%', marginTop: 32 }}>
          <Text style={labelStyle}>EMAIL ADDRESS</Text>
          <View style={inputBoxStyle}>
            <MaterialCommunityIcons name="badge-account" size={23} color="#7A7D85" />
            <TextInput
              accessibilityLabel="Email address"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              placeholder="name.b24@iiits.in"
              placeholderTextColor="#9DA1A8"
              value={email}
              editable={!loading}
              onChangeText={setEmail}
              style={inputStyle}
            />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
            <Text style={labelStyle}>PASSWORD</Text>
            <Pressable accessibilityRole="button" onPress={handleForgotPassword}><Text style={{ color: '#111827', fontSize: 12, fontWeight: '800' }}>Forgot Password?</Text></Pressable>
          </View>
          <View style={inputBoxStyle}>
            <MaterialCommunityIcons name="lock" size={23} color="#7A7D85" />
            <TextInput
              accessibilityLabel="Password"
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry={!passwordVisible}
              placeholder="Enter your password"
              placeholderTextColor="#9DA1A8"
              value={password}
              editable={!loading}
              onChangeText={setPassword}
              style={inputStyle}
            />
            <Pressable accessibilityRole="button" accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'} hitSlop={10} onPress={() => setPasswordVisible((visible) => !visible)}>
              <MaterialCommunityIcons name={passwordVisible ? 'eye-off-outline' : 'eye-outline'} size={23} color="#54647A" />
            </Pressable>
          </View>

          {error ? <Text style={{ color: '#BA1A1A', fontSize: 13, marginTop: 12, textAlign: 'center' }}>{error}</Text> : null}
          <Pressable accessibilityRole="button" disabled={loading} onPress={handleLogin} style={{ height: 44, borderRadius: 4, backgroundColor: '#002147', marginTop: 24, alignItems: 'center', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}>
            {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '800' }}>Sign In</Text>}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const labelStyle = { color: '#202124', fontSize: 12, fontWeight: '800' as const };
const inputBoxStyle = { height: 48, marginTop: 8, borderWidth: 1, borderColor: '#C0C6D0', borderRadius: 4, backgroundColor: '#F8FAFC', flexDirection: 'row' as const, alignItems: 'center' as const, paddingHorizontal: 12 };
const inputStyle = { flex: 1, height: '100%' as const, marginLeft: 8, color: '#111827', fontSize: 14, paddingVertical: 0 };
