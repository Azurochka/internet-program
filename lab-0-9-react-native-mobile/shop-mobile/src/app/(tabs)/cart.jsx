// src/app/(tabs)/cart.jsx
import { useRouter } from 'expo-router'
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import Button from '../../components/Button.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import ScreenMessage from '../../components/ScreenMessage.jsx'
import { useAuth } from '../../context/AuthContext.js'
import { useCart } from '../../context/CartContext.js'
import { colors, TOUCH_SIZE } from '../../theme.js'
import { formatPrice } from '../../utils/format.js'

export default function CartScreen() {
  const router = useRouter()
  const { user } = useAuth()
  const { lines, total, changeQuantity, removeFromCart, clearCart } = useCart()

  if (lines.length === 0) {
    return (
      <ScreenMessage
        text="Корзина пуста"
        actionTitle="Перейти в каталог"
        onAction={() => router.navigate('/')}
      />
    )
  }

  function confirmClear() {
    // Необратимое действие — спрашиваем системным диалогом
    Alert.alert('Очистить корзину?', 'Все товары будут удалены из корзины.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Очистить', style: 'destructive', onPress: clearCart },
    ])
  }

  function checkout() {
    if (user) {
      router.push('/checkout')
    } else {
      // после входа сразу перейдём к оформлению
      router.push({ pathname: '/login', params: { next: '/checkout' } })
    }
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={lines}
        keyExtractor={(line) => String(line.productId)}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <View style={styles.line}>
            <ProductImage uri={item.product.image} size={56} />
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={2}>
                {item.product.title}
              </Text>
              <Text style={styles.price}>
                {formatPrice(item.product.price)} × {item.quantity} ={' '}
                {formatPrice(item.product.price * item.quantity)}
              </Text>
              <View style={styles.controls}>
                <RoundButton icon="remove" label="Уменьшить" onPress={() => changeQuantity(item.productId, -1)} />
                <Text style={styles.quantity}>{item.quantity}</Text>
                <RoundButton
                  icon="add"
                  label="Увеличить"
                  disabled={item.quantity >= item.product.stock}
                  onPress={() => changeQuantity(item.productId, 1)}
                />
                <RoundButton icon="trash-outline" label="Удалить" onPress={() => removeFromCart(item.productId)} />
              </View>
            </View>
          </View>
        )}
        ListFooterComponent={
          <Pressable onPress={confirmClear} style={styles.clear}>
            <Text style={styles.clearText}>Очистить корзину</Text>
          </Pressable>
        }
      />
      <View style={styles.footer}>
        <Text style={styles.total}>Итого: {formatPrice(total)}</Text>
        <Button title={user ? 'Оформить заказ' : 'Войти и оформить'} onPress={checkout} />
      </View>
    </View>
  )
}

function RoundButton({ icon, label, onPress, disabled = false }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [styles.round, pressed && styles.roundPressed, disabled && styles.disabled]}
    >
      <Ionicons name={icon} size={20} color={colors.primary} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, gap: 12 },
  line: { flexDirection: 'row', gap: 12, padding: 12, backgroundColor: colors.card, borderRadius: 14 },
  info: { flex: 1, gap: 6 },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  price: { fontSize: 14, color: colors.muted },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  quantity: { fontSize: 16, fontWeight: '600', minWidth: 24, textAlign: 'center' },
  round: {
    width: TOUCH_SIZE - 8,
    height: TOUCH_SIZE - 8,
    borderRadius: TOUCH_SIZE,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roundPressed: { backgroundColor: colors.background },
  disabled: { opacity: 0.4 },
  clear: { alignSelf: 'center', padding: 12 },
  clearText: { color: colors.danger, fontSize: 15 },
  footer: {
    gap: 10,
    padding: 16,
    backgroundColor: colors.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  total: { fontSize: 18, fontWeight: '700', color: colors.text },
})
