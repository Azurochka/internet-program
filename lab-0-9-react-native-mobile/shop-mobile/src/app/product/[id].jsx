// src/app/product/[id].jsx
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../../components/Button.jsx'
import ProductImage from '../../components/ProductImage.jsx'
import ScreenMessage from '../../components/ScreenMessage.jsx'
import { useCart } from '../../context/CartContext.js'
import { useCatalog } from '../../context/CatalogContext.js'
import { colors } from '../../theme.js'
import { formatPrice } from '../../utils/format.js'

export default function ProductScreen() {
  const { id } = useLocalSearchParams() // параметры маршрута всегда строки
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const { products } = useCatalog()
  const { getQuantity, addToCart } = useCart()

  const product = products.find((item) => item.id === Number(id))
  if (!product) {
    return <ScreenMessage text="Товар не найден" />
  }
  const quantity = getQuantity(product.id)
  const canAdd = product.stock > quantity

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: product.title }} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.content}>
        <View style={styles.imageBox}>
          <ProductImage uri={product.image} size={240} />
        </View>
        <Text style={styles.title}>{product.title}</Text>
        <Text style={styles.category}>{product.category}</Text>
        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        <Text style={styles.stock}>
          {product.stock > 0 ? `В наличии: ${product.stock} шт.` : 'Нет в наличии'}
        </Text>
        {product.description ? <Text style={styles.description}>{product.description}</Text> : null}
      </ScrollView>

      {/* Главная кнопка внизу экрана — в зоне большого пальца; отступ от «полоски» iPhone */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <Button
          title={quantity > 0 ? `Добавить ещё (в корзине ${quantity})` : 'В корзину'}
          onPress={() => addToCart(product.id)}
          disabled={!canAdd}
        />
        {quantity > 0 && (
          <Button title="Перейти в корзину" variant="secondary" onPress={() => router.navigate('/cart')} />
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.card },
  content: { padding: 16, gap: 8 },
  imageBox: { alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  category: { fontSize: 14, color: colors.muted },
  price: { fontSize: 24, fontWeight: '700', color: colors.text, marginTop: 8 },
  stock: { fontSize: 14, color: colors.muted },
  description: { fontSize: 16, lineHeight: 22, color: colors.text, marginTop: 8 },
  footer: {
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
})
