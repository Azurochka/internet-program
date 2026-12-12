// src/components/ScreenMessage.jsx
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import { colors } from '../theme.js'
import Button from './Button.jsx'

function ScreenMessage({ loading = false, text, actionTitle, onAction }) {
  return (
    <View style={styles.box}>
      {loading && <ActivityIndicator size="large" color={colors.primary} />}
      {text && <Text style={styles.text}>{text}</Text>}
      {actionTitle && <Button title={actionTitle} onPress={onAction} />}
    </View>
  )
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  text: { fontSize: 16, color: colors.muted, textAlign: 'center' },
})

export default ScreenMessage
