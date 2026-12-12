// src/app/(tabs)/profile.jsx
import { useFocusEffect, useRouter } from 'expo-router'
import { useCallback, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import * as api from '../../api.js'
import Button from '../../components/Button.jsx'
import ScreenMessage from '../../components/ScreenMessage.jsx'
import { useAuth } from '../../context/AuthContext.js'
import { colors } from '../../theme.js'
import { formatDate, formatPrice } from '../../utils/format.js'

export default function ProfileScreen() {
  const router = useRouter()
  const { user, logout } = useAuth()

  if (!user) {
    return (
      <View style={styles.guest}>
        <Text style={styles.guestText}>Войдите, чтобы оформлять заказы и видеть их историю</Text>
        <Button title="Войти" onPress={() => router.push('/login')} />
        <Button title="Зарегистрироваться" variant="secondary" onPress={() => router.push('/register')} />
      </View>
    )
  }

  return <MyOrders user={user} onLogout={logout} />
}

function MyOrders({ user, onLogout }) {
  const router = useRouter()
  const [orders, setOrders] = useState([])
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState(null)

  // Вкладки не размонтируются при переключении, поэтому useEffect с [] сработал бы один раз.
  // useFocusEffect перезагружает список каждый раз, когда вкладка становится видимой.
  useFocusEffect(
    useCallback(() => {
      let ignore = false
      api
        .fetchOrders()
        .then((data) => {
          if (!ignore) {
            setOrders(data)
            setStatus('ready')
          }
        })
        .catch((err) => {
          if (!ignore) {
            setError(err.message)
            setStatus('error')
          }
        })
      return () => {
        ignore = true
      }
    }, []),
  )

  const header = (
    <View style={styles.userBox}>
      <Text style={styles.userName}>{user.first_name || user.username}</Text>
      <Text style={styles.userLogin}>
        Логин: {user.username}
        {user.email ? ` · ${user.email}` : ''}
      </Text>
      <Button title="Выйти" variant="secondary" onPress={onLogout} />
      <Text style={styles.section}>Мои заказы</Text>
    </View>
  )

  if (status === 'loading') {
    return <ScreenMessage loading />
  }
  if (status === 'error') {
    return <ScreenMessage text={error} />
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={orders}
      keyExtractor={(order) => String(order.id)}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={styles.empty}>Заказов пока нет</Text>}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => router.push(`/orders/${item.id}`)}
          style={({ pressed }) => [styles.order, pressed && styles.pressed]}
        >
          <View style={styles.orderRow}>
            <Text style={styles.orderTitle}>Заказ №{item.id}</Text>
            <Text style={styles.orderStatus}>{item.status_display}</Text>
          </View>
          <View style={styles.orderRow}>
            <Text style={styles.orderDate}>{formatDate(item.created_at)}</Text>
            <Text style={styles.orderTotal}>{formatPrice(item.total_price)}</Text>
          </View>
        </Pressable>
      )}
    />
  )
}

const styles = StyleSheet.create({
  guest: { flex: 1, justifyContent: 'center', gap: 12, padding: 24 },
  guestText: { fontSize: 16, color: colors.muted, textAlign: 'center', marginBottom: 8 },
  list: { backgroundColor: colors.background },
  content: { padding: 16, gap: 10 },
  userBox: { gap: 8, marginBottom: 4 },
  userName: { fontSize: 22, fontWeight: '700', color: colors.text },
  userLogin: { fontSize: 14, color: colors.muted },
  section: { fontSize: 18, fontWeight: '700', color: colors.text, marginTop: 16 },
  empty: { color: colors.muted, fontSize: 16 },
  order: { padding: 14, gap: 6, backgroundColor: colors.card, borderRadius: 14 },
  pressed: { opacity: 0.7 },
  orderRow: { flexDirection: 'row', justifyContent: 'space-between' },
  orderTitle: { fontSize: 16, fontWeight: '600', color: colors.text },
  orderStatus: { fontSize: 14, color: colors.primary },
  orderDate: { fontSize: 14, color: colors.muted },
  orderTotal: { fontSize: 16, fontWeight: '700', color: colors.text },
})
