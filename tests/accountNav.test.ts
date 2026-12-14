import { describe, expect, it } from 'vitest';
import { findActiveAccountNavKey } from '../app/utils/accountNav';


describe('findActiveAccountNavKey', () => {
  it('корень кабинета и страница заказа - раздел заказов', () => {
    expect(findActiveAccountNavKey('/conta')).toBe('orders');
    expect(findActiveAccountNavKey('/conta/')).toBe('orders');
    expect(findActiveAccountNavKey('/conta/pedidos/261027-83248')).toBe('orders');
  });

  it('остальные разделы узнаются по пути', () => {
    expect(findActiveAccountNavKey('/favorites')).toBe('favorites');
    expect(findActiveAccountNavKey('/conta/cupoes')).toBe('coupons');
    expect(findActiveAccountNavKey('/conta/dados')).toBe('profile');
  });

  it('похожий путь не считается разделом', () => {
    expect(findActiveAccountNavKey('/conta/dados-antigos')).toBeNull();
    expect(findActiveAccountNavKey('/cart')).toBeNull();
  });
});
