// Кнопка меню живёт в шапке, а само меню - отдельный компонент, поэтому состояние общее
export const useAppMenu = () => {
  const isMenuOpen = useState('app-menu-open', () => false);

  const openMenu = () => {
    isMenuOpen.value = true;
  };

  const closeMenu = () => {
    isMenuOpen.value = false;
  };

  return {
    isMenuOpen,
    openMenu,
    closeMenu,
  };
};
