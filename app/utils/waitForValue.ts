import { watch, type Ref } from 'vue';


// Ждёт, пока в ref появится непустое значение; по истечении времени отдаёт null
export const waitForValue = <Value>(source: Ref<Value>, timeoutMs: number): Promise<NonNullable<Value> | null> => {
  if (source.value) {
    return Promise.resolve(source.value as NonNullable<Value>);
  }

  return new Promise((resolve) => {
    const finish = (result: NonNullable<Value> | null) => {
      clearTimeout(timer);
      stop();
      resolve(result);
    };

    const stop = watch(source, (value) => {
      if (value) {
        finish(value as NonNullable<Value>);
      }
    }, { flush: 'sync' });

    const timer = setTimeout(() => finish(null), timeoutMs);
  });
};
