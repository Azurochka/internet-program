// src/components/FormScreen.jsx
import { useHeaderHeight } from 'expo-router/react-navigation'
import { KeyboardAvoidingView, ScrollView, StyleSheet } from 'react-native'
import { colors } from '../theme.js'

// Экран с формой: клавиатура не должна закрывать поле ввода и кнопку.
// behavior="padding" нужен на обеих платформах: на Android приложения Expo
// рисуются «от края до края» (edge-to-edge) и окно само не сжимается.
// contentInsetAdjustmentBehavior: на iOS 26 заголовок «стеклянный» и прозрачный,
// контент сам отступает под него и под «чёлку».
function FormScreen({ children }) {
  const headerHeight = useHeaderHeight()
  return (
    <KeyboardAvoidingView
      behavior="padding"
      keyboardVerticalOffset={headerHeight}
      style={styles.flex}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  screen: { flex: 1 },
  content: { padding: 16, gap: 14 },
})

export default FormScreen
