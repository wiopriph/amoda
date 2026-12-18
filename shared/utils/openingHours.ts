export type OpeningHours = Record<string, [string, string][]>;

export const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;

export const WEEKDAY_LABELS: Record<(typeof WEEKDAY_KEYS)[number], string> = {
  mon: 'Seg',
  tue: 'Ter',
  wed: 'Qua',
  thu: 'Qui',
  fri: 'Sex',
  sat: 'Sáb',
  sun: 'Dom',
};

const WEEKDAY_FULL: Record<(typeof WEEKDAY_KEYS)[number], string> = {
  mon: 'segunda',
  tue: 'terça',
  wed: 'quarta',
  thu: 'quinta',
  fri: 'sexta',
  sat: 'sábado',
  sun: 'domingo',
};

const toMinutes = (time: string) => {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);

  return hours * 60 + minutes;
};

// Расписание задано по времени магазина, а не по часам покупательницы или сервера
const SHOP_TIME_ZONE = 'Africa/Luanda';

const SHORT_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const shopTimeAt = (date: Date) => {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: SHOP_TIME_ZONE,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const partValue = (type: string) => parts.find(part => part.type === type)?.value || '';

  return {
    dayIndex: Math.max(SHORT_WEEKDAYS.indexOf(partValue('weekday')), 0),
    minutes: Number(partValue('hour')) * 60 + Number(partValue('minute')),
  };
};

export type OpeningStatus =
  | { isOpen: true; until: string }
  | { isOpen: false; opensAt: string | null; opensDay: string | null };

// Статус "открыто до 22:00" / "открывается завтра в 06:00" по расписанию офиса
export const getOpeningStatus = (hours?: OpeningHours | null, now = new Date()): OpeningStatus => {
  const { dayIndex, minutes: currentTime } = shopTimeAt(now);
  const rangesAt = (index: number) => (hours?.[WEEKDAY_KEYS[index % 7]!] || []).filter(([start, end]) => start && end);
  const todayRanges = rangesAt(dayIndex);

  for (const [start, end] of todayRanges) {
    if (currentTime >= toMinutes(start) && currentTime <= toMinutes(end)) {
      return { isOpen: true, until: end };
    }
  }

  const laterToday = todayRanges.find(([start]) => toMinutes(start) > currentTime);

  if (laterToday) {
    return { isOpen: false, opensAt: laterToday[0], opensDay: 'hoje' };
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const key = WEEKDAY_KEYS[(dayIndex + offset) % 7]!;
    const first = rangesAt(dayIndex + offset)[0];

    if (first) {
      return { isOpen: false, opensAt: first[0], opensDay: offset === 1 ? 'amanhã' : WEEKDAY_FULL[key] };
    }
  }

  return { isOpen: false, opensAt: null, opensDay: null };
};

export const formatOpeningStatus = (status: OpeningStatus) => {
  if (status.isOpen) {
    return `Aberto agora · até ${status.until}`;
  }

  if (status.opensAt && status.opensDay) {
    return `Fechado · abre ${status.opensDay} às ${status.opensAt}`;
  }

  return 'Fechado';
};

export type ScheduleGroup = {
  label: string
  value: string
};

const CLOSED_LABEL = 'Fechado';

const formatTimeRanges = (timeRanges?: [string, string][]) => (timeRanges || [])
  .filter(([startTime, endTime]) => startTime && endTime)
  .map(([startTime, endTime]) => `${startTime}–${endTime}`)
  .join(', ');

// Расписание по группам подряд идущих дней с одинаковыми часами: "Seg–Sex 09:00–18:00"
export const getCompactSchedule = (hours?: OpeningHours | null) => WEEKDAY_KEYS.reduce<ScheduleGroup[]>((groups, day) => {
  const value = formatTimeRanges(hours?.[day]) || CLOSED_LABEL;
  const previousGroup = groups[groups.length - 1];

  if (previousGroup?.value === value) {
    previousGroup.label = `${previousGroup.label.split('–')[0]}–${WEEKDAY_LABELS[day]}`;
  } else {
    groups.push({ label: WEEKDAY_LABELS[day], value });
  }

  return groups;
}, []);

export const resolveOfficeMapUrl = (office: { map_url?: string | null; location_lat?: number | null; location_lng?: number | null }) => {
  if (office.map_url) {
    return office.map_url;
  }

  if (office.location_lat && office.location_lng) {
    return `https://www.google.com/maps?q=${office.location_lat},${office.location_lng}`;
  }

  return null;
};

export const toTelHref = (phone?: string | null) => {
  const digits = String(phone || '').replace(/[^\d+]/g, '');

  return digits ? `tel:${digits}` : null;
};
