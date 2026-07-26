import { useLocalSearchParams, useRouter } from 'expo-router';
import { View, TextInput, Button, Alert } from 'react-native';
import { useState } from 'react';

export default function ResetPasswordScreen() {
  const { token } = useLocalSearchParams();
  const router = useRouter();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleReset = async () => {
    if (newPassword !== confirmPassword) {
      return Alert.alert('Error', 'Passwords do not match');
    }

    try {
      const res = await fetch('https://your-api.com/update-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });

      const result = await res.json();

      if (result.success) {
        Alert.alert('Success', 'Password reset successfully!', [
          {
            text: 'OK',
            onPress: () => router.replace('/screens/SurveyLoginScreen'),
          },
        ]);
      } else {
        Alert.alert('Error', result.message || 'Reset failed');
      }
    } catch (err) {
      Alert.alert('Error', 'Network error');
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <TextInput
        placeholder="New Password"
        secureTextEntry
        onChangeText={setNewPassword}
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          padding: 10,
          marginBottom: 10,
        }}
      />
      <TextInput
        placeholder="Confirm Password"
        secureTextEntry
        onChangeText={setConfirmPassword}
        style={{
          borderWidth: 1,
          borderColor: '#ccc',
          padding: 10,
          marginBottom: 20,
        }}
      />
      <Button title="Reset Password" onPress={handleReset} />
    </View>
  );
}
