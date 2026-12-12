// src/components/Field.jsx
import { StyleSheet, Text, TextInput, View } from 'react-native'
import { colors, TOUCH_SIZE } from '../theme.js'

// Подпись + поле + ошибка. Все остальные свойства уходят прямо в TextInput.
function Field({ label, error, multiline = false, ...inputProps }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.multiline, error && styles.inputError]}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        {...inputProps}
      />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 14, color: colors.muted },
  input: {
    minHeight: TOUCH_SIZE,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.card,
    fontSize: 16,
    color: colors.text,
  },
  multiline: { minHeight: 96, paddingTop: 12, textAlignVertical: 'top' },
  inputError: { borderColor: colors.danger },
  error: { fontSize: 13, color: colors.danger },
})

export default Field
