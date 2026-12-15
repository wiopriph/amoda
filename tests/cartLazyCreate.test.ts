/* eslint-disable camelcase */
import { beforeEach, describe, expect, it, vi } from 'vitest';


const SESSION_ID = '3f2b8c1e-4a5d-4e6f-8a7b-9c0d1e2f3a4b';

type FakeCart = { id: number; session_id: string; public_code: string; status: string };

const createFakeClient = (existingCart: FakeCart | null) => {
  const state = { cart: existingCart, insertCount: 0 };

  const client = {
    from: (table: string) => {
      if (table === 'cart_items') {
        return {
          select: () => ({
            eq: () => ({ order: async () => ({ data: [], error: null }) }),
          }),
        };
      }

      const lookup = {
        select: () => lookup,
        eq: () => lookup,
        in: () => lookup,
        order: () => lookup,
        limit: () => lookup,
        maybeSingle: async () => ({ data: state.cart, error: null }),
        insert: (row: Omit<FakeCart, 'id'>) => {
          state.insertCount += 1;
          state.cart = { id: 1, ...row };

          return { select: () => ({ single: async () => ({ data: state.cart, error: null }) }) };
        },
      };

      return lookup;
    },
  };

  return { client, state };
};

let fakeClient: ReturnType<typeof createFakeClient>;

vi.mock('#supabase/server', () => ({
  serverSupabaseServiceRole: async () => fakeClient.client,
}));

vi.stubGlobal('createError', (input: { statusMessage?: string }) => new Error(input.statusMessage));

const { findCartApiContext, getCartApiContext, serializeCart } = await import('../server/utils/cart');

const event = {} as Parameters<typeof findCartApiContext>[0];

describe('корзина заводится только при добавлении вещи', () => {
  beforeEach(() => {
    fakeClient = createFakeClient(null);
  });

  it('чтение без корзины ничего не создаёт и отдаёт пустой ответ', async () => {
    const { client, cart } = await findCartApiContext(event, SESSION_ID);

    expect(cart).toBeNull();
    expect(fakeClient.state.insertCount).toBe(0);
    expect(await serializeCart(client, cart)).toEqual({ cart: null, publicCode: null, items: [] });
  });

  it('добавление вещи создаёт корзину один раз', async () => {
    const first = await getCartApiContext(event, SESSION_ID);
    const second = await getCartApiContext(event, SESSION_ID);

    expect(first.cart.session_id).toBe(SESSION_ID);
    expect(second.cart.id).toBe(first.cart.id);
    expect(fakeClient.state.insertCount).toBe(1);
  });

  it('чтение находит уже созданную корзину', async () => {
    fakeClient = createFakeClient({ id: 7, session_id: SESSION_ID, public_code: 'ABC234', status: 'DRAFT' });

    const { client, cart } = await findCartApiContext(event, SESSION_ID);
    const serialized = await serializeCart(client, cart);

    expect(serialized.publicCode).toBe('ABC234');
    expect(fakeClient.state.insertCount).toBe(0);
  });

  it('неверный идентификатор сессии отклоняется', async () => {
    await expect(findCartApiContext(event, 'not-a-uuid')).rejects.toThrow();
  });
});
