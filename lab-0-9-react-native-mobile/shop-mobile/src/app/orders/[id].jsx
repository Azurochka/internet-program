// src/app/orders/[id].jsx
import { useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import * as api from '../../api.js'
import ScreenMessage from '../../components/ScreenMessage.jsx'
import { colors } from '../../theme.js'
import { formatDate, formatPrice } from '../../utils/format.js'

export default function OrderScreen() {
  const { id, placed } = useLocalSearchParams()
  const [order, setOrder] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let ignore = false
    api
      .fetchOrder(id)
      .then((data) => !ignore && setOrder(data))
      .catch((err) => !ignore && setError(err.message))
    return () => {
      ignore = true
    }
  }, [id])

  if (error) {
    return <ScreenMessage text={error} />
  }
  if (!order) {
    return <ScreenMessage loading />
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic"
    >
      {placed === '1' && (
        <View style={styles.success}>
          <Text style={styles.successText}>Спасибо! Заказ оформлен.</Text>
        </View>
      )}
      <Text style={styles.title}>Заказ №{order.id}</Text>
      <Text style={styles.status}>{order.status_display}</Text>
      <Text style={styles.muted}>{formatDate(order.created_at)}</Text>

      <View style={styles.card}>
        {order.items.map((item) => (
          <View key={item.product_id} style={styles.row}>
            <Text style={styles.itemTitle}>
              {item.title} × {item.quantity}
            </Text>
            <Text style={styles.itemPrice}>{formatPrice(item.price * item.quantity)}</Text>
          </View>
        ))}
        <View style={[styles.row, styles.totalRow]}>
          <Text style={styles.total}>Итого</Text>
          <Text style={styles.total}>{formatPrice(order.total_price)}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.muted}>Получатель</Text>
        <Text style={styles.value}>{order.full_name}, {order.phone}</Text>
        <Text style={styles.muted}>Адрес</Text>
        <Text style={styles.value}>{order.address}</Text>
        {order.comment ? (
          <>
            <Text style={styles.muted}>Комментарий</Text>
            <Text style={styles.value}>{order.comment}</Text>
          </>
        ) : null}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background },
  content: { padding: 16, gap: 8 },
  success: { padding: 14, borderRadius: 12, backgroundColor: '#dafbe1' },
  successText: { color: colors.success, fontSize: 16, fontWeight: '600' },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  status: { fontSize: 16, color: colors.primary },
  muted: { fontSize: 14, color: colors.muted },
  card: { padding: 14, gap: 8, backgroundColor: colors.card, borderRadius: 14, marginTop: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  itemTitle: { flex: 1, fontSize: 15, color: colors.text },
  itemPrice: { fontSize: 15, color: colors.text },
  totalRow: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: 8 },
  total: { fontSize: 17, fontWeight: '700', color: colors.text },
  value: { fontSize: 16, color: colors.text, marginBottom: 4 },
})
