export default defineNuxtPlugin(async () => {
  const sid = useCookie('sid', { maxAge: 60 * 60 * 24 * 180, sameSite: 'lax' });

  const isNewSession = !sid.value;

  if (isNewSession) {
    sid.value = crypto.randomUUID();
  }

  const { initCart } = useCart();

  await initCart(sid.value, { isNewSession });
});
