type CachedText = { text: string; builtAt: number };

// Кэш готовых строк в памяти процесса. Между запросами живёт только строка, а не промис сборки:
// на Cloudflare Workers промис чужого запроса дожидаться нельзя
export const createTextCache = (ttlMs: number, now: () => number = Date.now) => {
  const entries = new Map<string, CachedText>();

  return {
    get(name: string) {
      const entry = entries.get(name);

      return entry && now() - entry.builtAt < ttlMs ? entry.text : null;
    },
    set(name: string, text: string) {
      entries.set(name, { text, builtAt: now() });
    },
  };
};
