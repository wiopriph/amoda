import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { waitForValue } from '../app/utils/waitForValue';


describe('waitForValue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('готовое значение отдаёт сразу', async () => {
    expect(await waitForValue(ref('token'), 1000)).toBe('token');
  });

  it('дожидается значения, которое пришло позже', async () => {
    const source = ref('');
    const pending = waitForValue(source, 1000);

    vi.advanceTimersByTime(500);
    source.value = 'late';

    expect(await pending).toBe('late');
  });

  it('по истечении времени отдаёт null и больше не следит', async () => {
    const source = ref('');
    const pending = waitForValue(source, 1000);

    vi.advanceTimersByTime(1000);

    expect(await pending).toBeNull();

    source.value = 'too-late';

    expect(await pending).toBeNull();
  });
});
