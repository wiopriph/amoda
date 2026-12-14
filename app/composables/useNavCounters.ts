// Корзина и избранное читаются из браузера до гидратации, а сервер рендерит нули:
// до монтирования отдаём нули, иначе бейджи ломают гидратацию шапки и таб-бара
export const useNavCounters = () => {
  const { count: cartItemsCount } = useCart();
  const { count: favoriteItemsCount } = useFavorites();
  const isHydrated = ref(false);

  onMounted(() => {
    isHydrated.value = true;
  });

  return {
    cartCount: computed(() => (isHydrated.value ? cartItemsCount.value : 0)),
    favoritesCount: computed(() => (isHydrated.value ? favoriteItemsCount.value : 0)),
  };
};
