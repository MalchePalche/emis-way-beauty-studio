import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Paintbrush2, Sparkles, Eye, Droplets, Gem, Wand2, type LucideIcon } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface ServiceItem {
  id: string;
  name: string;
  price: string;
  duration: string;
  categoryName: string;
  categoryId: string;
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  permanent: Paintbrush2,
  face: Sparkles,
  lashes: Eye,
  body: Droplets,
  nails: Gem,
  makeup: Wand2,
};

function CategoryIcon({ id, size = 16, className = '' }: { id: string; size?: number; className?: string }) {
  const Icon = CATEGORY_ICONS[id];
  return Icon ? <Icon size={size} strokeWidth={1.5} className={className} /> : null;
}

interface BookingState {
  service: ServiceItem | null;
  date: Date | null;
  time: string | null;
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const CATEGORIES = [
  {
    id: 'permanent', name: 'Перманентен грим',
    items: [
      { id: 'powder-brows', name: 'Вежди Powder Brows', price: 'от €150', duration: '2 ч' },
      { id: 'nanophi', name: 'NanoPhiBrows', price: '€180', duration: '2 ч' },
      { id: 'eyeliner', name: 'Очна линия', price: '€120', duration: '90 мин' },
      { id: 'lips', name: 'Устни (Aquarelle)', price: '€160', duration: '2 ч' },
      { id: 'bb-glow', name: 'BB Glow', price: '€90', duration: '60 мин' },
    ],
  },
  {
    id: 'face', name: 'Лечения за лице',
    items: [
      { id: 'hydrafacial', name: 'HydraFacial', price: '€110', duration: '75 мин' },
      { id: 'microneedling', name: 'Микронидлинг', price: '€85', duration: '60 мин' },
      { id: 'mesotherapy', name: 'Мезотерапия', price: '€95', duration: '60 мин' },
      { id: 'prp', name: 'PRP Терапия', price: '€140', duration: '90 мин' },
      { id: 'peeling', name: 'Химичен пилинг', price: '€65', duration: '45 мин' },
    ],
  },
  {
    id: 'lashes', name: 'Мигли',
    items: [
      { id: 'classic-lashes', name: 'Класически', price: '€45', duration: '90 мин' },
      { id: '3d-volume', name: '3D Обем', price: '€60', duration: '2 ч' },
      { id: 'russian-volume', name: 'Руски обем', price: '€80', duration: '2.5 ч' },
      { id: 'lamination', name: 'Ламиниране на мигли', price: '€40', duration: '60 мин' },
    ],
  },
  {
    id: 'body', name: 'Тяло & Депилация',
    items: [
      { id: 'photoepilation', name: 'Фотоепилация (Зона)', price: 'от €30', duration: '30 мин' },
      { id: 'wax', name: 'Кола маска (цяло)', price: '€50', duration: '60 мин' },
      { id: 'massage', name: 'Релаксиращ масаж', price: '€55', duration: '60 мин' },
      { id: 'anticellulite', name: 'Антицелулитен масаж', price: '€45', duration: '60 мин' },
    ],
  },
  {
    id: 'nails', name: 'Маникюр & Педикюр',
    items: [
      { id: 'classic-manicure', name: 'Класически маникюр', price: '€25', duration: '45 мин' },
      { id: 'gel', name: 'Гел лак', price: '€35', duration: '60 мин' },
      { id: 'pedicure', name: 'Педикюр', price: '€45', duration: '60 мин' },
    ],
  },
  {
    id: 'makeup', name: 'Грим',
    items: [
      { id: 'event-makeup', name: 'Грим за повод', price: '€60', duration: '60 мин' },
      { id: 'bridal', name: 'Сватбен грим', price: '€120', duration: '90 мин' },
      { id: 'photo-makeup', name: 'Грим за фотосесия', price: '€80', duration: '60 мин' },
    ],
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const BG_MONTHS = ['Януари','Февруари','Март','Април','Май','Юни','Юли','Август','Септември','Октомври','Ноември','Декември'];
const BG_DAYS = ['Пн','Вт','Ср','Чт','Пт','Сб','Нд'];

function formatDate(date: Date): string {
  return `${date.getDate()} ${BG_MONTHS[date.getMonth()]} ${date.getFullYear()} г.`;
}

function isAvailable(date: Date): boolean {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return date >= today && date.getDay() !== 0;
}

function getTimeSlots(date: Date): string[] {
  const day = date.getDay();
  if (day === 0) return [];
  const isSat = day === 6;
  const start = isSat ? 10 : 9;
  const end = isSat ? 17 : 19;
  const slots: string[] = [];
  for (let h = start; h < end; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    if (h < end - 1) slots.push(`${String(h).padStart(2, '0')}:30`);
  }
  return slots;
}

// ─── Step Indicator ───────────────────────────────────────────────────────────
function StepIndicator({ step }: { step: number }) {
  const labels = ['Услуга', 'Дата и час', 'Потвърждение'];
  return (
    <div className="flex items-center justify-center mb-12">
      {labels.map((label, i) => {
        const n = i + 1;
        const done = step > n;
        const active = step === n;
        return (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center gap-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                done ? 'bg-rose text-white' : active ? 'bg-rose text-white shadow-lg shadow-rose/30 scale-110' : 'bg-white border-2 border-ink/10 text-ink/30'
              }`}>
                {done
                  ? <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>check</span>
                  : n}
              </div>
              <span className={`text-xs font-semibold tracking-wide whitespace-nowrap ${active ? 'text-rose' : done ? 'text-rose/60' : 'text-ink/30'}`}>
                {label}
              </span>
            </div>
            {i < labels.length - 1 && (
              <div className={`w-16 md:w-24 h-px mx-2 mb-5 transition-all duration-500 ${done ? 'bg-rose' : 'bg-ink/10'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Step 1 — Service ─────────────────────────────────────────────────────────
function Step1({ selected, onSelect }: { selected: ServiceItem | null; onSelect: (s: ServiceItem) => void }) {
  const [activeCat, setActiveCat] = useState(CATEGORIES[0].id);
  const cat = CATEGORIES.find(c => c.id === activeCat)!;

  return (
    <div>
      <h2 className="text-3xl md:text-4xl font-serif italic mb-2">Избери услуга</h2>
      <p className="text-ink/50 mb-8 text-sm">Изберете желаната процедура от нашето меню.</p>

      {/* Category tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map(c => (
          <button key={c.id} onClick={() => setActiveCat(c.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeCat === c.id
                ? 'bg-rose text-white shadow-md shadow-rose/20'
                : 'bg-white border border-ink/10 text-ink/60 hover:border-rose/30 hover:text-rose'
            }`}>
            <CategoryIcon id={c.id} size={15} />
            <span className="hidden sm:inline">{c.name}</span>
          </button>
        ))}
      </div>

      {/* Service cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cat.items.map(item => {
          const full: ServiceItem = { ...item, categoryName: cat.name, categoryId: cat.id };
          const sel = selected?.id === item.id;
          return (
            <button key={item.id} onClick={() => onSelect(full)}
              className={`text-left p-5 rounded-2xl border-2 transition-all duration-200 ${
                sel ? 'border-rose bg-rose/5 shadow-md shadow-rose/10' : 'border-transparent bg-bg hover:border-rose/20 hover:bg-white hover:shadow-sm'
              }`}>
              <div className="flex justify-between items-start gap-3">
                <div className="min-w-0">
                  <p className={`font-semibold truncate ${sel ? 'text-rose' : 'text-ink'}`}>{item.name}</p>
                  <p className="text-xs text-ink/40 flex items-center gap-1 mt-1">
                    <span className="material-symbols-outlined text-xs leading-none">schedule</span>
                    {item.duration}
                  </p>
                </div>
                <span className={`font-serif text-lg font-semibold whitespace-nowrap shrink-0 ${sel ? 'text-rose' : 'text-rose/70'}`}>
                  {item.price}
                </span>
              </div>
              {sel && (
                <div className="mt-2 flex items-center gap-1 text-rose text-xs font-semibold">
                  <span className="material-symbols-outlined text-sm leading-none">check_circle</span>
                  Избрано
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Step 2 — Date & Time ─────────────────────────────────────────────────────
function Step2({ selectedDate, selectedTime, onDateSelect, onTimeSelect }: {
  selectedDate: Date | null;
  selectedTime: string | null;
  onDateSelect: (d: Date) => void;
  onTimeSelect: (t: string) => void;
}) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  function prevMonth() {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0); }
    else setViewMonth(m => m + 1);
  }

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7; // Monday = 0
  const calCells: (Date | null)[] = [
    ...Array(firstDayOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(viewYear, viewMonth, i + 1)),
  ];

  const slots = selectedDate ? getTimeSlots(selectedDate) : [];
  const isPrevDisabled = viewYear === today.getFullYear() && viewMonth === today.getMonth();

  return (
    <div>
      <h2 className="text-3xl md:text-4xl font-serif italic mb-2">Избери дата и час</h2>
      <p className="text-ink/50 mb-8 text-sm">Пн–Пт: 09:00–19:00 &nbsp;·&nbsp; Сб: 10:00–17:00 &nbsp;·&nbsp; Нд: почивен ден</p>

      <div className="grid grid-cols-1 lg:grid-cols-[auto,1fr] gap-8 items-start">

        {/* Calendar */}
        <div className="bg-bg rounded-2xl p-5 w-full lg:w-80 shrink-0">
          <div className="flex items-center justify-between mb-5">
            <button onClick={prevMonth} disabled={isPrevDisabled}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white text-ink/50 hover:text-rose disabled:opacity-25 disabled:cursor-not-allowed transition-all">
              <span className="material-symbols-outlined text-xl">chevron_left</span>
            </button>
            <span className="font-serif font-semibold">{BG_MONTHS[viewMonth]} {viewYear}</span>
            <button onClick={nextMonth}
              className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white text-ink/50 hover:text-rose transition-all">
              <span className="material-symbols-outlined text-xl">chevron_right</span>
            </button>
          </div>

          <div className="grid grid-cols-7 mb-1">
            {BG_DAYS.map(d => (
              <div key={d} className="text-center text-xs font-bold text-ink/25 py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {calCells.map((day, i) => {
              if (!day) return <div key={`e-${i}`} />;
              const avail = isAvailable(day);
              const sel = selectedDate?.toDateString() === day.toDateString();
              const isToday = day.toDateString() === today.toDateString();
              return (
                <button key={i} disabled={!avail} onClick={() => { onDateSelect(day); onTimeSelect(''); }}
                  className={`h-9 rounded-lg text-sm font-medium transition-all duration-150
                    ${sel ? 'bg-rose text-white shadow-sm' : ''}
                    ${!sel && avail ? 'hover:bg-rose/10 hover:text-rose text-ink' : ''}
                    ${!avail ? 'text-ink/15 cursor-not-allowed' : ''}
                    ${isToday && !sel ? 'font-bold text-rose' : ''}
                  `}>
                  {day.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time slots */}
        <div className="min-h-[200px]">
          {!selectedDate ? (
            <div className="flex flex-col items-center justify-center h-full py-10 text-ink/25 gap-3">
              <span className="material-symbols-outlined text-5xl">event</span>
              <p className="text-sm text-center">Избери дата, за да видиш свободните часове</p>
            </div>
          ) : slots.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-10 text-ink/25 gap-3">
              <span className="material-symbols-outlined text-5xl">event_busy</span>
              <p className="text-sm">Неработен ден</p>
            </div>
          ) : (
            <>
              <h3 className="font-serif text-lg text-rose mb-4">{formatDate(selectedDate)}</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.map(slot => (
                  <button key={slot} onClick={() => onTimeSelect(slot)}
                    className={`py-3 rounded-xl text-sm font-medium transition-all ${
                      selectedTime === slot
                        ? 'bg-rose text-white shadow-md shadow-rose/20'
                        : 'bg-bg border border-ink/8 text-ink hover:border-rose/30 hover:text-rose hover:bg-white'
                    }`}>
                    {slot}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Step 3 — Personal Info ───────────────────────────────────────────────────
function Step3({ booking, onSubmit, submitting }: {
  booking: BookingState;
  onSubmit: (d: { name: string; phone: string; email: string; notes: string }) => void;
  submitting: boolean;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) { setError('Моля въведете вашето ime и телефонен номер.'); return; }
    setError('');
    onSubmit({ name, phone, email, notes });
  }

  return (
    <div>
      <h2 className="text-3xl md:text-4xl font-serif italic mb-2">Твоите данни</h2>
      <p className="text-ink/50 mb-8 text-sm">Последна стъпка — потвърди своя час.</p>

      {/* Booking summary */}
      <div className="bg-rose/5 border border-rose/15 rounded-2xl p-5 mb-8 space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-rose/60 mb-3">Резюме на записа</p>
        <div className="flex items-center gap-3">
          <CategoryIcon id={booking.service?.categoryId ?? ''} size={20} className="text-rose shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold truncate">{booking.service?.name}</p>
            <p className="text-xs text-ink/40">{booking.service?.categoryName} · {booking.service?.duration}</p>
          </div>
          <span className="font-serif text-rose font-semibold shrink-0">{booking.service?.price}</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="material-symbols-outlined text-rose text-xl">calendar_month</span>
          <span className="font-medium">{booking.date ? formatDate(booking.date) : ''}</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="material-symbols-outlined text-rose text-xl">schedule</span>
          <span className="font-medium">{booking.time}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-ink/40">Ime *</label>
            <input value={name} onChange={e => setName(e.target.value)} type="text" required
              placeholder="Вашето пълно ime"
              className="w-full bg-bg border-none rounded-xl p-4 focus:ring-2 focus:ring-rose/20 outline-none transition-all" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-ink/40">Телефон *</label>
            <input value={phone} onChange={e => setPhone(e.target.value)} type="tel" required
              placeholder="0888 000 000"
              className="w-full bg-bg border-none rounded-xl p-4 focus:ring-2 focus:ring-rose/20 outline-none transition-all" />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-ink/40">Имейл</label>
          <input value={email} onChange={e => setEmail(e.target.value)} type="email"
            placeholder="вашият@имейл.bg (незадължително)"
            className="w-full bg-bg border-none rounded-xl p-4 focus:ring-2 focus:ring-rose/20 outline-none transition-all" />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-ink/40">Бележка</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Допълнителна информация или въпроси..."
            className="w-full bg-bg border-none rounded-xl p-4 h-28 focus:ring-2 focus:ring-rose/20 outline-none transition-all resize-none" />
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <button type="submit" disabled={submitting}
          className="w-full btn-primary py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
          {submitting
            ? <><span className="material-symbols-outlined animate-spin text-xl">progress_activity</span> Изпраща...</>
            : <>Потвърди записа <span className="material-symbols-outlined">arrow_forward</span></>}
        </button>
      </form>
    </div>
  );
}

// ─── Success ──────────────────────────────────────────────────────────────────
function SuccessScreen({ booking, name }: { booking: BookingState; name: string }) {
  return (
    <div className="text-center py-8">
      <div className="w-24 h-24 bg-rose/10 rounded-full flex items-center justify-center mx-auto mb-6">
        <span className="material-symbols-outlined text-rose" style={{ fontSize: '3.5rem' }}>check_circle</span>
      </div>
      <h2 className="text-3xl md:text-4xl font-serif italic mb-3">Записът е потвърден!</h2>
      <p className="text-ink/50 mb-10 max-w-sm mx-auto">
        Ще се свържем с теб скоро на предоставения телефонен номер. До скоро, {name}!
      </p>
      <div className="bg-rose/5 border border-rose/15 rounded-2xl p-6 max-w-xs mx-auto mb-10 text-left space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <CategoryIcon id={booking.service?.categoryId ?? ''} size={18} className="text-rose shrink-0" />
          <span className="font-semibold">{booking.service?.name}</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="material-symbols-outlined text-rose">calendar_month</span>
          <span>{booking.date ? formatDate(booking.date) : ''}</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="material-symbols-outlined text-rose">schedule</span>
          <span>{booking.time}</span>
        </div>
      </div>
      <a href="/" className="btn-primary">Към начало</a>
    </div>
  );
}

// ─── Animation variants ───────────────────────────────────────────────────────
const variants = {
  enter: (d: number) => ({ x: d > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } },
  exit: (d: number) => ({ x: d > 0 ? -60 : 60, opacity: 0, transition: { duration: 0.2 } }),
};

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function BookingApp() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [dir, setDir] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submittedName, setSubmittedName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [booking, setBooking] = useState<BookingState>({ service: null, date: null, time: null });

  function next() { setDir(1); setStep(s => (s + 1) as 1 | 2 | 3); }
  function back() { setDir(-1); setStep(s => (s - 1) as 1 | 2 | 3); }

  async function handleSubmit(data: { name: string; phone: string; email: string; notes: string }) {
    setSubmitting(true);
    try {
      await fetch('/api/booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          service: booking.service?.name,
          category: booking.service?.categoryName,
          price: booking.service?.price,
          date: booking.date?.toLocaleDateString('bg-BG'),
          time: booking.time,
        }),
      });
    } catch { /* fail silently — still confirm */ }
    setSubmittedName(data.name);
    setSubmitted(true);
    setSubmitting(false);
  }

  const canNext =
    (step === 1 && booking.service !== null) ||
    (step === 2 && booking.date !== null && !!booking.time);

  if (submitted) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16">
        <div className="bg-white rounded-3xl shadow-xl border border-ink/5 p-8 md:p-12">
          <SuccessScreen booking={booking} name={submittedName} />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <StepIndicator step={step} />

      <div className="bg-white rounded-3xl shadow-xl border border-ink/5 p-8 md:p-12 overflow-hidden">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div key={step} custom={dir} variants={variants} initial="enter" animate="center" exit="exit">
            {step === 1 && (
              <Step1
                selected={booking.service}
                onSelect={s => setBooking(b => ({ ...b, service: s }))}
              />
            )}
            {step === 2 && (
              <Step2
                selectedDate={booking.date}
                selectedTime={booking.time}
                onDateSelect={d => setBooking(b => ({ ...b, date: d, time: null }))}
                onTimeSelect={t => setBooking(b => ({ ...b, time: t }))}
              />
            )}
            {step === 3 && (
              <Step3 booking={booking} onSubmit={handleSubmit} submitting={submitting} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer nav */}
        {step < 3 && (
          <div className={`flex mt-8 pt-6 border-t border-ink/5 ${step > 1 ? 'justify-between' : 'justify-end'}`}>
            {step > 1 && (
              <button onClick={back}
                className="flex items-center gap-2 text-ink/40 hover:text-ink transition-colors font-medium text-sm">
                <span className="material-symbols-outlined text-xl">arrow_back</span>
                Назад
              </button>
            )}
            <button onClick={next} disabled={!canNext}
              className="btn-primary flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed">
              Напред
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
