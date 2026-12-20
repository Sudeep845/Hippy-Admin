import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'

const paths = {
  dashboard: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  calendar: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z',
  list: 'M8 4h12v16H4V4h4M8 4V2h8v4H8zM8 11h8M8 15h8',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-4M16 3a4 4 0 0 1 0 8M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  bed: 'M3 18v3m18-3v3M3 18h18v-4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2zm2-6V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5m-7-4v4M8 9h8',
  chart: 'M3 3v18h18M8 16v-5m5 5V7m5 9V4',
  settings: 'm10 3 4 0 1 3 3 1 3 2-1 4-2 2-1 3-3 3h-4l-2-3-3-1-2-3 1-4 2-2 1-3zm5 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  search: 'm21 21-4.5-4.5m2.5-5.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0',
  down: 'm6 9 6 6 6-6', right: 'm9 6 6 6-6 6', arrow: 'M4 12h15m-6-6 6 6-6 6',
  plus: 'M12 5v14M5 12h14', door: 'M3 21h18M6 21V4l11-2v19m-4-9h.01',
  key: 'm15 11-8 8H3v-4l8-8a5 5 0 1 1 4 4Z',
  login: 'M14 3h5v18h-5M3 12h12m-5-5 5 5-5 5', logout: 'M9 3H4v18h5m2-9h10m-4-5 5 5-5 5',
  more: 'M5 12h.01m7 0h.01m7 0h.01', clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  close: 'm6 6 12 12M18 6 6 18', menu: 'M4 6h16M4 12h16M4 18h16', check: 'm5 12 4 4L19 6',
  trash: 'M3 6h18M8 6V3h8v3m3 0-1 15H6L5 6m5 4v7m4-7v7',
  edit: 'm16 3 5 5M4 20l4-1L21 6l-3-3L5 16z',
} as const
type IconName = keyof typeof paths
function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === 'more' ? 3.5 : 1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0"><path d={paths[name]} /></svg>
}

const nav: { label: string; icon: IconName }[] = [
  { label: 'Dashboard', icon: 'dashboard' }, { label: 'Room Availability', icon: 'calendar' },
  { label: 'Reservations', icon: 'list' }, { label: 'Guests', icon: 'users' }, { label: 'Rooms', icon: 'bed' },
  { label: 'Reports', icon: 'chart' }, { label: 'Settings', icon: 'settings' },
]
const sources = ['Website', 'Booking.com', 'Phone', 'Walk-in'] as const
const statuses = ['Confirmed', 'Pending', 'Checked-in', 'Checked-out', 'Cancelled', 'Draft'] as const
type Status = typeof statuses[number]
type Booking = {
  id: string; guest: string; email: string; phone: string; guests: number; room: string; start: string; end: string;
  source: typeof sources[number]; status: Status; payment: string; method: string; extras: number; requests: string; time: string; history: string[];
}
const categories = ['Deluxe King', 'Garden Suite', 'Standard Queen', 'Twin Room']
const roomBeds = ['King bed', 'King bed + sofa bed', 'Queen bed', 'Two twin beds']
const initialRooms = Array.from({ length: 32 }, (_, i) => ({
  id: `${Math.floor(i / 8) + 1}0${i % 8 + 1}`, category: categories[i % 4], rate: [145, 220, 110, 125][i % 4],
  bed: roomBeds[i % 4], capacity: i % 4 === 1 ? 4 : 2, maintenance: i === 31,
}))
type Room = typeof initialRooms[number] & { retired?: boolean; image?: string }
type RoomPresentation = Pick<Room, 'image' | 'maintenance'>
function date(offset = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const fmt = (value: string, options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' }) =>
  value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-US', options) : '—'
const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: Number.isInteger(value) ? 0 : 2 }).format(value)
const nights = (start: string, end: string) => Math.max(0, (Date.parse(end) - Date.parse(start)) / 86400000 || 0)
const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(s => s[0]).join('').toUpperCase()
const tone = ['bg-[#e9f2e9] text-[#215a37]', 'bg-[#eeeaf7] text-[#5c4884]', 'bg-[#faf0df] text-[#795018]', 'bg-[#e7eef8] text-[#345481]', 'bg-[#f6e9e5] text-[#854936]']
const active = (b: Booking) => ['Confirmed', 'Pending', 'Checked-in'].includes(b.status)
const blank = (): Booking => ({ id: '', guest: '', email: '', phone: '', guests: 2, room: '', start: date(), end: date(1), source: 'Website', status: 'Confirmed', payment: 'Unpaid', method: 'Card', extras: 0, requests: '', time: '3:00 PM', history: [] })
function seed(): Booking[] {
  const names = ['Olivia Bennett', 'James Wilson', 'Sophia Chen', 'Noah Williams', 'Emma Davis', 'Isabella Patel', 'Liam Brooks', 'Mia Turner', 'Ethan Cooper', 'Amelia Hall', 'Lucas Green', 'Ava Miller', 'Mason Reed', 'Ella Morgan', 'Leo Parker', 'Grace Hill', 'Oscar Bell', 'Chloe Ward', 'Jack Stone', 'Zoe Scott', 'Henry Young', 'Ivy Baker', 'Finn Adams', 'Alice Moore', 'Theo Foster', 'Nora Clarke', 'Ruby Collins', 'Aria Wood']
  return names.map((guest, i) => {
    const status: Status = i === 2 ? 'Pending' : i === 4 ? 'Checked-out' : [0, 3, 5].includes(i) ? 'Confirmed' : 'Checked-in'
    const start = [0, -2, 0, 0, -3, 0][i] ?? -2
    const end = [3, 2, 2, 4, 0, 2][i] ?? (i < 8 ? 0 : 3 + i % 4)
    return { ...blank(), id: `HS-${1048 - i}`, guest, email: `${guest.toLowerCase().replace(' ', '.')}@example.com`, phone: `+1 (503) 555-${String(1010 + i)}`, guests: i % 4 === 3 ? 1 : 2, room: initialRooms[i].id, start: date(start), end: date(end), status, source: sources[[0, 1, 2, 3, 0][i] ?? i % 4], payment: i === 2 ? 'Unpaid' : 'Paid', time: i === 2 ? '3:30 PM' : i === 3 ? '4:00 PM' : i === 5 ? '5:30 PM' : '2:00 PM', history: status === 'Confirmed' ? ['Reservation created'] : ['Reservation created', status], requests: i === 0 ? 'Quiet room away from the elevator, if available.' : '' }
  })
}

const card = 'rounded-xl border border-line bg-white shadow-[0_2px_3px_#18352705]'
const field = 'h-11 w-full min-w-0 rounded-lg border border-line bg-white px-3 text-ink'
const label = 'grid min-w-0 gap-1.5 text-sm font-medium'
function Button({ children, onClick, icon, secondary = false, type = 'button', disabled = false }: { children: ReactNode; onClick?: () => void; icon?: IconName; secondary?: boolean; type?: 'button' | 'submit'; disabled?: boolean }) {
  return <button type={type} disabled={disabled} onClick={onClick} className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-55 ${secondary ? 'border border-line bg-white text-ink hover:bg-canvas' : 'bg-brand text-white hover:bg-forest'}`}>{icon && <Icon name={icon} size={18} />}{children}</button>
}
function IconButton({ icon, title, onClick, expanded }: { icon: IconName; title: string; onClick: () => void; expanded?: boolean }) {
  return <button type="button" aria-label={title} aria-expanded={expanded} onClick={onClick} className="grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-canvas"><Icon name={icon} size={19} /></button>
}
const badges: Record<string, string> = {
  Confirmed: 'bg-[#e9f5ec] text-[#17653a]', Available: 'bg-[#e9f5ec] text-[#17653a]', Paid: 'bg-[#e9f5ec] text-[#17653a]',
  Pending: 'bg-[#fff3dc] text-[#835310]', Maintenance: 'bg-[#fff3dc] text-[#835310]', Unpaid: 'bg-[#fff3dc] text-[#835310]',
  'Checked-in': 'bg-[#e8f0fb] text-[#28548b]', Occupied: 'bg-[#e8f0fb] text-[#28548b]',
  'Checked-out': 'bg-[#eef0f1] text-[#4c565e]', Cancelled: 'bg-[#fbe9e6] text-[#9c312d]', Draft: 'bg-[#eef0f1] text-[#4c565e]',
}
function Badge({ text }: { text: string }) { return <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${badges[text] ?? badges.Draft}`}><span className="size-1.5 rounded-full bg-current" />{text}</span> }
function Avatar({ name, index = 0, small = false }: { name: string; index?: number; small?: boolean }) {
  return <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full text-xs font-semibold ${small ? 'size-8' : 'size-9'} ${tone[index % tone.length]}`}>{initials(name)}</span>
}
function Section({ title, subtitle, aside }: { title: string; subtitle?: string; aside?: ReactNode }) {
  return <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1"><div><h2 className="text-lg font-semibold tracking-[-.025em]">{title}</h2>{subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}</div>{aside}</div>
}
function Select({ value, onChange, options, name }: { value: string; onChange: (s: string) => void; options: readonly string[]; name?: string }) {
  return <select aria-label={name} className={field} value={value} onChange={e => onChange(e.target.value)}>{options.map(o => <option key={o}>{o}</option>)}</select>
}
function Search({ value, onChange, placeholder }: { value: string; onChange: (val: string) => void; placeholder: string }) {
  return <div className="flex h-11 min-w-0 items-center gap-2.5 rounded-lg border border-line bg-canvas px-3 text-muted focus-within:border-brand"><Icon name="search" size={17} /><input className="h-full w-full min-w-0 bg-transparent text-ink placeholder:text-muted" aria-label={placeholder} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} /></div>
}
function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const el = ref.current; el?.showModal(); return () => el?.close() }, [])
  return <dialog ref={ref} aria-label={title} onCancel={e => { e.preventDefault(); close() }} className="fixed inset-0 m-auto max-h-[85vh] w-[min(92vw,480px)] overflow-auto rounded-xl border border-line bg-white p-6 text-ink shadow-xl backdrop:bg-[#10271c70]"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-xl font-semibold">{title}</h2><IconButton icon="close" title="Close dialog" onClick={close} /></div>{children}</dialog>
}
function Brand() {
  return <div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#f3e9d3] text-forest"><svg width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round"><path d="M4 18h20M7 22h14M9 17a5 5 0 0 1 10 0M14 5v3m-7-.5 2 2.5M21 7.5 19 10M4.5 13l3 1m16-1-3 1"/></svg></span><span><span className="block text-[21px] leading-tight font-semibold tracking-[-.055em] text-white">Hippie Stay</span><span className="mt-0.5 block text-xs font-medium tracking-[.12em] text-[#c5d9c9]">FRONT DESK</span></span></div>
}
const sampleRoomPhoto = `${import.meta.env.BASE_URL}hippie-room.jpg`
function RoomPhoto({ room, compact = false }: { room: Room; compact?: boolean }) {
  return <RoomPhotoImage key={room.image ?? sampleRoomPhoto} src={room.image || sampleRoomPhoto} alt={room.image ? `Photo of room ${room.id}` : 'Illustrative boutique hotel room'} compact={compact} />
}
function RoomPhotoImage({ src, alt, compact }: { src: string; alt: string; compact: boolean }) {
  const [failed, setFailed] = useState(false)
  return <div className={`relative grid place-items-center overflow-hidden bg-sand text-forest ${compact ? 'size-20 shrink-0 rounded-lg' : 'h-40'}`}>
    <Icon name="bed" size={compact ? 24 : 35} />
    {failed ? <span className="sr-only">Room photo unavailable</span> : <img src={src} onError={() => setFailed(true)} alt={alt} loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 size-full object-cover" />}
  </div>
}

export default function App() {
  const [page, setPage] = useState('Dashboard')
  const [bookings, setBookings] = useState(seed)
  const [selected, setSelected] = useState('')
  const [form, setForm] = useState<Booking>(blank)
  const [formError, setFormError] = useState<Record<string, string>>({})
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All statuses')
  const [source, setSource] = useState('All sources')
  const [resDate, setResDate] = useState('')
  const [global, setGlobal] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [rowAction, setRowAction] = useState<Booking | null>(null)
  const [cancel, setCancel] = useState<Booking | null>(null)
  const [dialog, setDialog] = useState('')
  const [readNotice, setReadNotice] = useState(false)
  const [notice, setNotice] = useState('')
  const [name, setName] = useState('Sarah Mitchell')
  const [nameDraft, setNameDraft] = useState(name)
  const [filters, setFilters] = useState({ start: date(), end: date(1), guests: '2', category: 'All categories' })
  const [applied, setApplied] = useState(filters)
  const [availabilityError, setAvailabilityError] = useState('')
  const [roomFilter, setRoomFilter] = useState('All rooms')
  const [inventory, setInventory] = useState<Room[]>(initialRooms)
  const [addingRoom, setAddingRoom] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)
  const [removingRoom, setRemovingRoom] = useState<Room | null>(null)
  const roomListRef = useRef<HTMLHeadingElement>(null)
  const rooms = inventory.filter(r => !r.retired)
  const findRoom = (id: string) => inventory.find(r => r.id === id)
  const price = (b: Booking) => ((findRoom(b.room)?.rate ?? 0) * nights(b.start, b.end) + b.extras) * 1.1
  const today = date()
  const current = bookings.find(b => b.id === selected)
  const arrivals = bookings.filter(b => b.start === today && ['Confirmed', 'Pending'].includes(b.status)).sort((a, b) => (a.time.localeCompare(b.time)))
  const checkIns = bookings.filter(b => b.start === today && active(b)).length
  const checkOuts = bookings.filter(b => b.end === today && ['Checked-in', 'Checked-out'].includes(b.status)).length
  const inHouse = new Set(bookings.filter(b => b.status === 'Checked-in').map(b => b.room))
  const maintenance = rooms.filter(r => r.maintenance).length
  const occupied = inHouse.size
  const free = rooms.length - maintenance - occupied
  const occupiedShare = occupied / (rooms.length || 1) * 100
  const rentableShare = (occupied + free) / (rooms.length || 1) * 100
  const occupancy = Math.round(occupiedShare)
  const go = (next: string) => { setPage(next); setMobile(false); setSearchOpen(false); window.scrollTo(0, 0) }
  const view = (b: Booking) => { setSelected(b.id); setRowAction(null); go('Reservation Details') }
  const create = (booking = blank()) => { setForm(booking); setRowAction(null); setFormError({}); go('Create Reservation') }
  const set = <K extends keyof Booking>(key: K, value: Booking[K]) => { setForm(old => ({ ...old, [key]: value })); setFormError(old => ({ ...old, [key]: '' })) }
  const conflict = (r: Room, start: string, end: string, id = '') => r.retired || r.maintenance || bookings.some(b => b.id !== id && b.room === r.id && active(b) && (start < b.end && end > b.start || b.status === 'Checked-in' && start <= today && end > today))
  const hasActiveBooking = (id: string) => bookings.some(b => b.room === id && active(b))
  function addRoom(room: Room) {
    if (findRoom(room.id)) return 'That room number is already in use or reserved for booking history.'
    setInventory(old => [room, ...old])
    setRoomFilter('All rooms')
    setAddingRoom(false)
    setNotice(`Room ${room.id} added.`)
  }
  function editRoom(room: Room, changes: RoomPresentation) {
    if (changes.maintenance && !room.maintenance && hasActiveBooking(room.id)) {
      return 'Move or resolve this room’s active reservations before marking it for maintenance.'
    }
    setInventory(old => old.map(r => r.id === room.id ? { ...r, ...changes } : r))
    setEditingRoom(null)
    setNotice(`Room ${room.id} updated.`)
    if (roomFilter !== 'All rooms' && changes.maintenance !== room.maintenance) requestAnimationFrame(() => roomListRef.current?.focus())
  }
  function removeRoom(room: Room) {
    if (hasActiveBooking(room.id)) return
    const hasHistory = bookings.some(b => b.room === room.id && b.status !== 'Draft')
    setInventory(old => hasHistory ? old.map(r => r.id === room.id ? { ...r, retired: true } : r) : old.filter(r => r.id !== room.id))
    setBookings(old => old.map(b => b.room === room.id && b.status === 'Draft' ? { ...b, room: '', history: [...b.history, `Room ${room.id} removed from inventory`] } : b))
    setRemovingRoom(null)
    setNotice(`Room ${room.id} removed.`)
    requestAnimationFrame(() => roomListRef.current?.focus())
  }
  function updateStatus(b: Booking, next: Status) {
    const room = findRoom(b.room)
    if (next === 'Checked-in' && (!room || room.retired || room.maintenance || bookings.some(other => other.id !== b.id && other.room === b.room && other.status === 'Checked-in'))) {
      setNotice('Check-in blocked: this room is unavailable.'); return
    }
    setBookings(old => old.map(item => item.id === b.id ? { ...item, status: next, history: [...item.history, `${next} · ${fmt(today)}`] } : item))
    setCancel(null); setRowAction(null); setNotice(`${b.id} · ${next}`)
  }
  function submit(event: FormEvent | null, draft = false) {
    event?.preventDefault()
    const errors: Record<string, string> = {}
    if (!form.guest.trim()) errors.guest = 'Enter the guest’s full name.'
    if (!draft) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.email = 'Enter a valid email address.'
      if (form.phone.replace(/\D/g, '').length < 7) errors.phone = 'Enter a valid phone number.'
      if (!form.start) errors.start = 'Choose a check-in date.'
      if (!(form.end && form.end > form.start)) errors.end = 'Check-out must be after check-in.'
      const room = findRoom(form.room)
      if (!room) errors.room = 'Select an available room.'
      else if (room.capacity < form.guests || conflict(room, form.start, form.end, form.id)) errors.room = 'This room is unavailable for the selected dates or guest count.'
      if (!Number.isFinite(form.extras) || form.extras < 0) errors.extras = 'Enter zero or a positive amount.'
    }
    setFormError(errors)
    if (Object.keys(errors).length) return
    const id = form.id || `HS-${Math.max(1048, ...bookings.map(b => Number(b.id.split('-')[1]))) + 1}`
    const booking: Booking = { ...form, id, guest: form.guest.trim(), status: draft ? 'Draft' : form.status === 'Draft' ? 'Confirmed' : form.status, history: [...form.history, `${draft ? 'Draft saved' : form.id ? 'Reservation updated' : 'Reservation created'} · ${fmt(today)}`] }
    setBookings(old => form.id ? old.map(b => b.id === id ? booking : b) : [booking, ...old])
    view(booking); setNotice(draft ? 'Reservation draft saved for this session.' : `${id} · Reservation ${form.id ? 'updated' : 'saved'}`)
  }
  const matches = (b: Booking, q: string) => `${b.guest} ${b.id}`.toLowerCase().includes(q.trim().toLowerCase())
  const visible = bookings.filter(b => matches(b, query) && (status === 'All statuses' || b.status === status) && (source === 'All sources' || b.source === source) && (!resDate || b.start === resDate))
  const stats: { title: string; value: number; icon: IconName; caption: string; style: string; action: () => void }[] = [
    { title: 'Total Rooms', value: rooms.length, icon: 'bed', caption: 'Across all categories', style: 'bg-[#eaf3ec] text-brand', action: () => { setRoomFilter('All rooms'); go('Rooms') } },
    { title: 'Available Rooms', value: free, icon: 'door', caption: 'Ready for guests', style: 'bg-[#e9f5ec] text-brand', action: () => { setRoomFilter('Available'); go('Rooms') } },
    { title: 'Occupied Rooms', value: occupied, icon: 'key', caption: 'Guests in house', style: 'bg-[#fbf0dd] text-[#8b5618]', action: () => { setRoomFilter('Occupied'); go('Rooms') } },
    { title: "Today's Check-ins", value: checkIns, icon: 'login', caption: `${arrivals.length} still expected`, style: 'bg-[#e9f0fa] text-[#315e91]', action: () => { setQuery(''); setStatus('All statuses'); setSource('All sources'); setResDate(today); go('Reservations') } },
    { title: "Today's Check-outs", value: checkOuts, icon: 'logout', caption: `${bookings.filter(b => b.end === today && b.status === 'Checked-out').length} completed`, style: 'bg-[#f0ebf8] text-[#684f8d]', action: () => setDialog('departures') },
  ]
  function table(items: Booking[], full = false) {
    const columns = ['Booking ID', 'Guest Name', 'Room', 'Check-in', 'Check-out', ...(full ? ['Guests'] : []), 'Booking Source', ...(full ? ['Payment'] : []), 'Status', 'Action']
    return <div className="overflow-x-auto"><table className={`w-full border-collapse text-left text-sm ${full ? 'min-w-[960px]' : 'min-w-[810px]'}`}><thead className="border-y border-line bg-[#f8faf7] text-muted"><tr>{columns.map((c, i) => <th key={c} scope="col" className={`whitespace-nowrap px-3 py-3 font-medium ${i === 0 ? 'pl-6' : ''} ${i === columns.length - 1 ? 'pr-6 text-center' : ''}`}>{c}</th>)}</tr></thead><tbody>{items.map((b, i) => <tr key={b.id} className="border-b border-line last:border-b-0 hover:bg-[#fbfcfa]"><td className="py-2 pl-6 pr-3"><button onClick={() => view(b)} className="min-h-11 whitespace-nowrap font-semibold text-brand hover:underline">#{b.id}</button></td><td className="px-3"><div className="flex items-center gap-2.5 whitespace-nowrap font-medium"><Avatar name={b.guest} index={i} small />{b.guest}</div></td><td className="px-3 whitespace-nowrap">{b.room || '—'}</td><td className="px-3 whitespace-nowrap text-muted">{fmt(b.start)}</td><td className="px-3 whitespace-nowrap text-muted">{fmt(b.end)}</td>{full && <td className="px-3">{b.guests}</td>}<td className="px-3 whitespace-nowrap text-muted">{b.source}</td>{full && <td className="px-3"><Badge text={b.payment} /></td>}<td className="px-3"><Badge text={b.status} /></td><td className="px-3 pr-6"><div className="flex justify-center"><IconButton icon="more" title={`Actions for ${b.id}`} onClick={() => setRowAction(b)} /></div></td></tr>)}</tbody></table>{!items.length && <p className="p-6 text-muted">No reservations match your filters.</p>}</div>
  }
  const formRoom = findRoom(form.room)
  const formNights = nights(form.start, form.end)
  const reservationNav = ['Create Reservation', 'Reservation Details'].includes(page)
  const roomStatus = (r: Room) => r.maintenance ? 'Maintenance' : inHouse.has(r.id) ? 'Occupied' : 'Available'
  const listedRooms = rooms.filter(r => roomFilter === 'All rooms' || roomFilter === roomStatus(r))
  const err = (key: string) => formError[key] && <span id={`error-${key}`} className="text-sm font-medium text-[#a22e2a]">{formError[key]}</span>
  const errorProps = (key: string) => ({ 'aria-invalid': !!formError[key], 'aria-describedby': formError[key] ? `error-${key}` : undefined })
  return <div className="min-h-screen lg:pl-[232px]">
    {mobile && <button className="fixed inset-0 z-30 bg-black/30 lg:hidden" aria-label="Close navigation" onClick={() => setMobile(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[232px] flex-col overflow-y-auto bg-forest px-4 py-6 text-white ${mobile ? 'flex' : 'hidden lg:flex'}`}>
      <div className="px-2"><Brand /></div>
      <div className="mt-11 px-3 text-xs font-semibold tracking-[.13em] text-[#bed2c1]">WORKSPACE</div>
      <nav aria-label="Main navigation" className="mt-3 grid gap-1">{nav.map(({ label: item, icon }) => {
        const isActive = page === item || item === 'Reservations' && reservationNav
        return <button key={item} aria-current={isActive ? 'page' : undefined} onClick={() => go(item)} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-left font-medium ${isActive ? 'bg-brand text-white' : 'text-[#e1ebe3] hover:bg-white/10'}`}><Icon name={icon} size={18} />{item}</button>
      })}</nav>
      <button onClick={() => setDialog('profile')} className="mt-auto flex w-full min-w-0 items-center gap-2.5 border-t border-white/20 px-1 pt-4 text-left"><Avatar name={name} /><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{name}</span><span className="block text-sm text-[#c5d9c9]">Receptionist</span></span><Icon name="down" size={15} /></button>
    </aside>
    <header className="relative z-20 flex min-h-[70px] flex-wrap items-center gap-2 border-b border-line bg-white px-4 py-2 sm:flex-nowrap lg:px-8">
      <div className="lg:hidden"><IconButton icon="menu" title="Open navigation" onClick={() => setMobile(true)} /></div>
      <div className="flex min-w-0 flex-1 items-center gap-2 font-medium"><span className="hidden text-muted md:inline">Workspace</span><span className="hidden text-muted md:inline"><Icon name="right" size={14} /></span><span>{page}</span></div>
      <div className="relative order-last w-full sm:order-none sm:w-60 xl:w-72" onFocus={() => { if (global) setSearchOpen(true) }} onKeyDown={e => { if (e.key === 'Escape') setSearchOpen(false) }}>
        <Search value={global} onChange={v => { setGlobal(v); setSearchOpen(true) }} placeholder="Search reservations..." />
        {searchOpen && global.trim() && <div className={`absolute top-12 right-0 left-0 z-30 p-2 ${card}`}>{bookings.filter(b => matches(b, global)).slice(0, 5).map(b => <button key={b.id} className="block min-h-11 w-full rounded-lg px-2 text-left hover:bg-canvas" onClick={() => { setGlobal(''); view(b) }}>{b.guest} <span className="text-muted">· {b.id}</span></button>)}{!bookings.some(b => matches(b, global)) && <p className="p-2 text-muted">No matching reservations.</p>}</div>}
      </div>
      <div className="relative sm:ml-2"><IconButton icon="bell" title="Notifications" onClick={() => { setDialog('notices'); setReadNotice(true) }} />{!readNotice && <span className="pointer-events-none absolute top-2 right-2 size-2.5 rounded-full border-2 border-white bg-gold" />}</div>
      <button onClick={() => setDialog('profile')} className="flex min-h-11 items-center gap-2.5 rounded-lg border-l border-line pl-3 text-left hover:bg-canvas"><Avatar name={name} /><span className="hidden xl:block"><span className="block text-sm font-semibold">{name}</span><span className="block text-sm text-muted">Receptionist</span></span><Icon name="down" size={14} /></button>
    </header>

    <main className="mx-auto max-w-[1640px] space-y-6 px-4 pt-7 pb-8 sm:px-6 lg:px-8">
      {page === 'Dashboard' && <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><div className="mb-2 flex items-center gap-2 text-sm font-medium text-muted"><Icon name="calendar" size={16} />{fmt(today, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div><h1 className="text-[29px] leading-tight font-semibold tracking-[-.045em]">Welcome back, {name.split(' ')[0]}!</h1><p className="mt-2 text-muted">Here’s what’s happening at Hippie Stay today.</p></div>
          <Button icon="plus" onClick={() => create()}>Create Reservation</Button>
        </div>
        <section aria-label="Property at a glance" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
          {stats.map(s => <button key={s.title} onClick={s.action} className={`${card} p-4 text-left hover:border-brand/50 sm:p-[17px]`}><div className={`mb-3 grid size-10 place-items-center rounded-[9px] ${s.style}`}><Icon name={s.icon} size={20} /></div><p className="font-medium text-muted">{s.title}</p><p className="mt-1 text-[29px] leading-tight font-semibold tracking-[-.045em] tabular-nums">{s.value}</p><p className="mt-1 text-sm text-muted">{s.caption}</p></button>)}
        </section>
        <div className="grid gap-5 xl:grid-cols-[1.1fr_1fr]">
          <section className={`${card} p-5 sm:px-6`}>
            <Section title="Room Occupancy" subtitle="Live overview of your room inventory" aside={<span className="rounded-md border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-muted">Today</span>} />
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 sm:justify-start xl:gap-x-7 2xl:gap-x-12">
              <div className="relative grid size-[158px] shrink-0 place-items-center rounded-full" role="img" aria-label={`${occupancy}% occupancy`} style={{ background: rooms.length ? `conic-gradient(#11743c 0 ${occupiedShare}%, #b9d7be ${occupiedShare}% ${rentableShare}%, #e9a23b ${rentableShare}% 100%)` : '#e6eae5' }}>
                <div className="absolute inset-[15px] grid place-content-center rounded-full bg-white text-center"><span className="text-[32px] leading-tight font-semibold tracking-[-.055em]">{occupancy}%</span><span className="font-medium text-muted">Occupied</span></div>
              </div>
              <div className="min-w-[170px] flex-1">{[{ label: 'Occupied', count: occupied, dot: 'bg-brand' }, { label: 'Available', count: free, dot: 'bg-[#b9d7be]' }, { label: 'Maintenance', count: maintenance, dot: 'bg-gold' }].map(x => <div key={x.label} className="flex items-center gap-2.5 border-b border-line py-3 last:border-0"><span className={`size-2.5 rounded-full ${x.dot}`} /><span className="flex-1 text-muted">{x.label}</span><span className="font-semibold tabular-nums">{x.count}</span></div>)}</div>
            </div>
          </section>
          <section className={`${card} px-5 pt-4 pb-2 sm:px-6`}>
            <Section title="Upcoming Check-ins" subtitle="Guests arriving today" aside={<button onClick={() => stats[3].action()} className="inline-flex min-h-11 items-center gap-1 font-semibold text-brand hover:underline">View all <Icon name="arrow" size={15} /></button>} />
            <div className="mt-2">{arrivals.slice(0, 3).map((b, i) => <button key={b.id} onClick={() => view(b)} className="flex min-h-[58px] w-full items-center gap-3 rounded-sm border-b border-line text-left last:border-0 hover:bg-canvas"><Avatar name={b.guest} index={i} /><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{b.guest}</span><span className="block text-muted">Room {b.room} · {findRoom(b.room)?.category}</span></span><span className="flex shrink-0 items-center gap-1.5 text-muted"><Icon name="clock" size={15} />{b.time}</span></button>)}{!arrivals.length && <p className="py-5 text-muted">No more arrivals expected today.</p>}</div>
          </section>
        </div>
        <section className={`${card} overflow-hidden`}><div className="px-6 py-4"><Section title="Recent Reservations" subtitle="A quick look at your latest bookings" aside={<Button secondary onClick={() => { setQuery(''); setStatus('All statuses'); setSource('All sources'); setResDate(''); go('Reservations') }}>View all reservations <Icon name="arrow" size={15} /></Button>} /></div>{table(bookings.slice(0, 5))}</section>
      </>}

      {page === 'Room Availability' && <>
        <PageTitle title="Room Availability" subtitle="Find the right room for your guests and travel dates." />
        <form className={`${card} grid items-end gap-4 p-5 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_.7fr_1fr_auto]`} onSubmit={e => { e.preventDefault(); if (!filters.start || !filters.end || filters.end <= filters.start) { setAvailabilityError('Choose a check-out date after check-in.'); return } setAvailabilityError(''); setApplied(filters) }}>
          <label className={label}>Check-in date<input required type="date" className={field} value={filters.start} onChange={e => setFilters({ ...filters, start: e.target.value })} /></label>
          <label className={label}>Check-out date<input required type="date" className={field} value={filters.end} onChange={e => setFilters({ ...filters, end: e.target.value })} /></label>
          <label className={label}>Guests<Select value={filters.guests} onChange={v => setFilters({ ...filters, guests: v })} options={['1', '2', '3', '4']} /></label>
          <label className={label}>Room category<Select value={filters.category} onChange={v => setFilters({ ...filters, category: v })} options={['All categories', ...categories]} /></label>
          <Button type="submit" icon="search">Search Availability</Button>{availabilityError && <p role="alert" className="text-[#a22e2a] sm:col-span-2">{availabilityError}</p>}
        </form>
        {(() => {
          const results = rooms.filter(r => r.capacity >= Number(applied.guests) && (applied.category === 'All categories' || applied.category === r.category)).sort((a, b) => Number(conflict(a, applied.start, applied.end)) - Number(conflict(b, applied.start, applied.end)))
          return <><Section title={`${results.filter(r => !conflict(r, applied.start, applied.end)).length} available rooms`} subtitle={`${fmt(applied.start)} – ${fmt(applied.end)} · ${applied.guests} guests`} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{results.map(r => {
            const state = r.maintenance ? 'Maintenance' : conflict(r, applied.start, applied.end) ? 'Occupied' : 'Available'
            return <article key={r.id} className={`${card} overflow-hidden`}><RoomPhoto room={r} /><div className="space-y-4 p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="text-base font-semibold">Room {r.id} · {r.category}</h3><p className="mt-1 text-muted">{r.capacity} guests · {r.bed}</p></div><Badge text={state} /></div><div className="flex flex-wrap items-center justify-between gap-2"><span><strong>{money(r.rate)}</strong> <span className="text-muted">/ night</span></span><Button disabled={state !== 'Available'} onClick={() => create({ ...blank(), start: applied.start, end: applied.end, guests: Number(applied.guests), room: r.id })}>Select Room</Button></div></div></article>
          })}</div>{!results.length && <p className={`${card} p-5 text-muted`}>No rooms match this category and guest count.</p>}</>
        })()}
      </>}

      {page === 'Reservations' && <>
        <PageTitle title="Reservations" subtitle="Search, manage, and track your guest bookings." action={<Button icon="plus" onClick={() => create()}>Create Reservation</Button>} />
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">{['All reservations', 'Confirmed', 'Pending', 'Checked-in'].map(s => <button key={s} onClick={() => setStatus(s === 'All reservations' || status === s ? 'All statuses' : s)} aria-pressed={status === (s === 'All reservations' ? 'All statuses' : s)} className={`${card} p-4 text-left aria-pressed:border-brand`}><span className="text-muted">{s}</span><strong className="mt-1 block text-2xl">{s === 'All reservations' ? bookings.length : bookings.filter(b => b.status === s).length}</strong></button>)}</div>
        <section className={`${card} overflow-hidden`}><div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-[1.3fr_1fr_1fr_1fr_auto]"><Search value={query} onChange={setQuery} placeholder="Guest name or booking ID" /><Select name="Booking status" value={status} onChange={setStatus} options={['All statuses', ...statuses]} /><Select name="Booking source" value={source} onChange={setSource} options={['All sources', ...sources]} /><input aria-label="Check-in date filter" className={field} type="date" value={resDate} onChange={e => setResDate(e.target.value)} /><Button secondary onClick={() => { setQuery(''); setStatus('All statuses'); setSource('All sources'); setResDate('') }}>Clear</Button></div>{table(visible, true)}<p className="border-t border-line px-6 py-3 text-muted">{visible.length} of {bookings.length} reservations</p></section>
      </>}

      {page === 'Create Reservation' && <>
        <PageTitle title={form.id ? 'Edit Reservation' : 'Create New Reservation'} subtitle="Enter the guest details, choose a room, and review the total." />
        <form noValidate onSubmit={e => submit(e)} className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="grid gap-5">
            <FormSection title="Guest Information"><label className={label}>Full name<input {...errorProps('guest')} required className={field} value={form.guest} onChange={e => set('guest', e.target.value)} placeholder="e.g. Olivia Bennett" />{err('guest')}</label><label className={label}>Email address<input {...errorProps('email')} required type="email" className={field} value={form.email} onChange={e => set('email', e.target.value)} placeholder="guest@example.com" />{err('email')}</label><label className={label}>Phone number<input {...errorProps('phone')} required type="tel" className={field} value={form.phone} onChange={e => set('phone', e.target.value)} />{err('phone')}</label><label className={label}>Number of guests<Select value={String(form.guests)} onChange={v => set('guests', Number(v))} options={['1', '2', '3', '4']} /></label></FormSection>
            <FormSection title="Booking Information"><label className={label}>Check-in date<input {...errorProps('start')} required type="date" className={field} value={form.start} onChange={e => set('start', e.target.value)} />{err('start')}</label><label className={label}>Check-out date<input {...errorProps('end')} required type="date" className={field} value={form.end} onChange={e => set('end', e.target.value)} />{err('end')}</label><label className={label}>Booking source<Select value={form.source} onChange={v => set('source', v as Booking['source'])} options={sources} /></label><label className={`${label} sm:col-span-2`}>Special requests<textarea className={`${field} min-h-20 py-2`} value={form.requests} onChange={e => set('requests', e.target.value)} placeholder="Optional requests or notes" /></label></FormSection>
            <FormSection title="Room Selection"><label className={`${label} sm:col-span-2`}>Select room<select required {...errorProps('room')} className={field} value={form.room} onChange={e => set('room', e.target.value)}><option value="">Choose an available room</option>{categories.map(cat => <optgroup key={cat} label={cat}>{rooms.filter(r => r.category === cat && (r.id === form.room || r.capacity >= form.guests && !!formNights && !conflict(r, form.start, form.end, form.id))).map(r => <option key={r.id} value={r.id}>Room {r.id} · {r.capacity} guests · {money(r.rate)}/night</option>)}</optgroup>)}</select>{err('room')}</label></FormSection>
            <FormSection title="Payment Details"><label className={label}>Payment method<Select value={form.method} onChange={v => set('method', v)} options={['Card', 'Cash', 'Bank transfer', 'Online']}/></label><label className={label}>Payment status<Select value={form.payment} onChange={v => set('payment', v)} options={['Unpaid', 'Paid']} /></label><label className={label}>Additional charges ($)<input {...errorProps('extras')} type="number" min="0" step=".01" className={field} value={form.extras} onChange={e => set('extras', Number(e.target.value))} />{err('extras')}</label></FormSection>
          </div>
          <aside className={`${card} space-y-4 p-5 xl:sticky xl:top-5`}><Section title="Booking Summary" /><div className="rounded-lg bg-sand p-3"><strong>{formRoom ? `Room ${formRoom.id} · ${formRoom.category}` : 'No room selected'}</strong><p className="mt-1 text-muted">{fmt(form.start)} – {fmt(form.end)} · {form.guests} guests</p></div><dl className="grid gap-3"><Line title="Room rate per night" value={money(formRoom?.rate ?? 0)} /><Line title="Number of nights" value={formNights} /><Line title="Additional charges" value={money(form.extras)} /><Line title="Taxes (10%)" value={money(price(form) / 11)} /></dl><div className="border-t border-line pt-3 font-semibold"><Line title="Total amount" value={money(price(form))} /></div>{Object.values(formError).some(Boolean) && <p role="alert" className="text-[#a22e2a]">Review the highlighted fields before saving.</p>}<div className="grid gap-2"><Button type="submit">{form.id && form.status !== 'Draft' ? 'Save Changes' : 'Confirm Reservation'}</Button>{(!form.id || form.status === 'Draft') && <Button secondary onClick={() => submit(null, true)}>Save as Draft</Button>}<Button secondary onClick={() => form.id && current?.id === form.id ? view(current) : go('Reservations')}>Cancel</Button></div></aside>
        </form>
      </>}

      {page === 'Reservation Details' && current && <>
        <button onClick={() => go('Reservations')} className="min-h-11 font-semibold text-brand hover:underline">← All reservations</button>
        <PageTitle title={`Reservation #${current.id}`} subtitle={`${current.guest} · ${current.source}`} action={<Badge text={current.status} />} />
        <div className="flex flex-wrap gap-2">{!['Cancelled', 'Checked-out'].includes(current.status) && <><Button secondary onClick={() => create(current)}>Edit Reservation</Button>{current.status !== 'Checked-in' && <Button secondary onClick={() => setCancel(current)}>Cancel Reservation</Button>}{current.status === 'Checked-in' ? <Button icon="logout" onClick={() => updateStatus(current, 'Checked-out')}>Check-out Guest</Button> : ['Confirmed', 'Pending'].includes(current.status) && <Button icon="login" disabled={current.start > today || current.end <= today} onClick={() => updateStatus(current, 'Checked-in')}>Check-in Guest</Button>}</>}</div>
        <div className="grid gap-5 xl:grid-cols-2">
          <DetailSection title="Guest Profile"><Line title="Name" value={current.guest} /><Line title="Email" value={current.email || '—'} /><Line title="Phone" value={current.phone || '—'} /><Line title="Party size" value={current.guests} /></DetailSection>
          <DetailSection title="Stay Information"><Line title="Room" value={current.room ? `${current.room} · ${findRoom(current.room)?.category}` : 'Not selected'} /><Line title="Check-in" value={`${fmt(current.start)} · ${current.time}`} /><Line title="Check-out" value={fmt(current.end)} /><Line title="Booking source" value={current.source} /></DetailSection>
          <DetailSection title="Payment Summary"><Line title="Stay subtotal" value={money((findRoom(current.room)?.rate ?? 0) * nights(current.start, current.end))} /><Line title="Additional charges" value={money(current.extras)} /><Line title="Taxes (10%)" value={money(price(current) / 11)} /><Line title="Total amount" value={money(price(current))} /><Line title="Payment status" value={<Badge text={current.payment} />} /><h3 className="mt-2 font-semibold">Transaction History</h3><p className="text-muted">{current.payment === 'Paid' ? `${current.method} payment recorded · ${money(price(current))}` : 'No payments recorded.'}</p></DetailSection>
          <DetailSection title="Activity Timeline">{current.history.map((h, i) => <div key={`${h}-${i}`} className="flex items-center gap-3"><span className="size-2 rounded-full bg-brand" />{h}</div>)}<h3 className="mt-3 font-semibold">Special Requests</h3><p className="text-muted">{current.requests || 'No special requests.'}</p></DetailSection>
        </div>
      </>}

      {page === 'Guests' && <><PageTitle title="Guests" subtitle="Find contacts and open a guest’s latest reservation." /><div className={`${card} divide-y divide-line px-5`}>{[...new Map([...bookings].reverse().map(b => [b.email || b.guest, b])).values()].reverse().map((b, i) => <button key={b.id} className="flex min-h-16 w-full flex-wrap items-center gap-3 py-2 text-left hover:bg-canvas" onClick={() => view(b)}><Avatar name={b.guest} index={i} /><span className="flex-1 font-semibold">{b.guest}</span><span className="break-all text-muted">{b.email}</span><Icon name="right" size={16} /></button>)}</div></>}
      {page === 'Rooms' && <>
        <PageTitle title="Rooms" subtitle="Add rooms and manage your property’s inventory." action={<div className="flex flex-wrap gap-2"><Button secondary icon="search" onClick={() => go('Room Availability')}>Find a Room</Button><Button icon="plus" onClick={() => setAddingRoom(true)}>Add Room</Button></div>} />
        <section aria-labelledby="room-inventory" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 id="room-inventory" ref={roomListRef} tabIndex={-1} className="text-lg font-semibold">Room Inventory</h2><p className="text-muted">{listedRooms.length} of {rooms.length} rooms</p></div>
            <div className="w-full max-w-xs sm:w-48"><Select name="Room status" value={roomFilter} onChange={setRoomFilter} options={['All rooms', 'Available', 'Occupied', 'Maintenance']} /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{listedRooms.map(r => (
            <article key={r.id} className={`${card} overflow-hidden`}>
              <div className="flex items-start gap-3 p-4">
                <RoomPhoto room={r} compact />
                <div className="min-w-0 flex-1 space-y-1"><div className="flex flex-wrap items-center justify-between gap-1.5"><h3 className="font-semibold">Room {r.id}</h3><Badge text={roomStatus(r)} /></div><p>{r.category}</p><p className="text-muted">{r.capacity} {r.capacity === 1 ? 'guest' : 'guests'} · {r.bed} · {money(r.rate)}/night</p></div>
              </div>
              <div className="flex flex-wrap justify-end gap-1 border-t border-line px-2">
                <button type="button" aria-label={`Edit room ${r.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-medium text-brand hover:bg-canvas" onClick={() => setEditingRoom(r)}><Icon name="edit" size={16} />Edit</button>
                <button type="button" aria-label={`Remove room ${r.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-medium text-[#a22e2a] hover:bg-[#fbe9e6]" onClick={() => setRemovingRoom(r)}><Icon name="trash" size={16} />Remove</button>
              </div>
            </article>
          ))}</div>
          {!listedRooms.length && <p className={`${card} p-5 text-muted`}>{rooms.length ? 'No rooms match this filter.' : 'No rooms yet. Add a room to start building your inventory.'}</p>}
        </section>
      </>}
      {page === 'Reports' && <><PageTitle title="Reports" subtitle="A live snapshot of occupancy and booking sources." /><div className="grid gap-5 xl:grid-cols-2"><DetailSection title="Room Inventory"><Line title="Occupancy" value={`${occupancy}%`} /><Line title="Occupied" value={occupied} /><Line title="Available" value={free} /><Line title="Maintenance" value={maintenance} /></DetailSection><DetailSection title="Reservations by Source">{sources.map(s => <Line key={s} title={s} value={bookings.filter(b => b.source === s && active(b)).length} />)}</DetailSection></div></>}
      {page === 'Settings' && <><PageTitle title="Settings" subtitle="Manage the receptionist profile used in this preview." /><form className={`${card} grid max-w-lg gap-4 p-5`} onSubmit={e => { e.preventDefault(); if (nameDraft.trim()) { setName(nameDraft.trim()); setNotice('Profile updated for this session.') } }}><label className={label}>Display name<input required className={field} value={nameDraft} onChange={e => setNameDraft(e.target.value)} /></label><div><Button type="submit">Save Profile</Button></div></form></>}
      <footer className="flex flex-wrap justify-between gap-2 border-t border-line pt-4 text-sm text-muted"><span>Hippie Stay · Front Desk</span><span>Sample data · Changes last for this session</span></footer>
    </main>
    {addingRoom && <AddRoomDialog save={addRoom} close={() => setAddingRoom(false)} />}
    {editingRoom && <EditRoomDialog room={editingRoom} save={changes => editRoom(editingRoom, changes)} close={() => setEditingRoom(null)} />}
    {removingRoom && (hasActiveBooking(removingRoom.id)
      ? <Modal title={`Room ${removingRoom.id} can’t be removed`} close={() => setRemovingRoom(null)}>
          <p className="text-muted">This room is assigned to an active reservation. Move or cancel the booking, or check out the guest, before removing the room.</p>
          <div className="mt-5 flex justify-end"><Button secondary onClick={() => setRemovingRoom(null)}>Close</Button></div>
        </Modal>
      : <Modal title={`Remove room ${removingRoom.id}?`} close={() => setRemovingRoom(null)}>
          <p className="text-muted">This room will no longer appear in inventory or be available for new bookings. Past reservations will keep their room details.</p>
          <div className="mt-5 flex flex-wrap justify-end gap-2"><Button secondary onClick={() => setRemovingRoom(null)}>Keep Room</Button><button type="button" className="min-h-11 rounded-lg bg-[#a8312c] px-4 font-semibold text-white hover:bg-[#8d2824]" onClick={() => removeRoom(removingRoom)}>Remove Room</button></div>
        </Modal>)}
    {notice && <div role="status" className="fixed right-4 bottom-4 z-30 flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-lg border border-line bg-white px-3 shadow-lg"><span>{notice}</span><IconButton icon="close" title="Dismiss message" onClick={() => setNotice('')} /></div>}
    {rowAction && !cancel && <Modal title={`Reservation #${rowAction.id}`} close={() => setRowAction(null)}><div className="grid gap-2"><Button secondary onClick={() => view(rowAction)}>View Reservation</Button>{!['Cancelled', 'Checked-out'].includes(rowAction.status) && <Button secondary onClick={() => create(rowAction)}>Edit Reservation</Button>}{!['Cancelled', 'Checked-out', 'Checked-in'].includes(rowAction.status) && <Button secondary onClick={() => { setCancel(rowAction); setRowAction(null) }}>Cancel Reservation</Button>}</div></Modal>}
    {cancel && <Modal title="Cancel reservation?" close={() => setCancel(null)}><p className="text-muted">Cancel {cancel.guest}’s reservation #{cancel.id}? This releases the room for those dates.</p><div className="mt-5 flex flex-wrap justify-end gap-2"><Button secondary onClick={() => setCancel(null)}>Keep Reservation</Button><button className="min-h-11 rounded-lg bg-[#a8312c] px-4 font-semibold text-white" onClick={() => updateStatus(cancel, 'Cancelled')}>Confirm Cancellation</button></div></Modal>}
    {dialog && <Modal title={dialog === 'profile' ? 'Receptionist Profile' : dialog === 'departures' ? "Today's Check-outs" : 'Notifications'} close={() => setDialog('')}>{dialog === 'profile' ? <div className="flex flex-wrap items-center gap-3"><Avatar name={name} /><div className="flex-1"><strong>{name}</strong><p className="text-muted">Receptionist</p></div><Button secondary onClick={() => { setDialog(''); go('Settings') }}>Settings</Button></div> : dialog === 'departures' ? <div className="grid gap-1">{bookings.filter(b => b.end === today && ['Checked-in', 'Checked-out'].includes(b.status)).map(b => <button key={b.id} className="flex min-h-11 items-center justify-between gap-2 border-b border-line text-left" onClick={() => { setDialog(''); view(b) }}>{b.guest} <Badge text={b.status} /></button>)}{!checkOuts && <p>No departures today.</p>}</div> : <p className="text-muted">{arrivals.length ? `${arrivals.length} guests are still expected to arrive today.` : 'You’re caught up on today’s arrivals.'}</p>}</Modal>}
  </div>
}

function parseRoomImage(data: FormData) {
  const url = String(data.get('image') ?? '').trim()
  if (!url) return ''
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password ? parsed.href : null
  } catch {
    return null
  }
}

function RoomImageField({ initial, clearError }: { initial?: string; clearError: () => void }) {
  return <label className={label}>Room image URL <input name="image" type="url" inputMode="url" defaultValue={initial} placeholder="https://example.com/room.jpg" className={field} aria-describedby="room-image-hint" onChange={clearError} /><span id="room-image-hint" className="font-normal text-muted">Use a direct HTTPS image link. Leave blank to use the sample image.</span></label>
}

function EditRoomDialog({ room, save, close }: { room: Room; save: (changes: RoomPresentation) => string | undefined; close: () => void }) {
  const [status, setStatus] = useState(room.maintenance ? 'Maintenance' : 'Available')
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const image = parseRoomImage(new FormData(event.currentTarget))
    if (image === null) { setError('Enter a valid HTTPS image URL.'); return }
    setError(save({ image, maintenance: status === 'Maintenance' }) ?? '')
  }
  return <Modal title={`Edit Room ${room.id}`} close={close}>
    <form className="grid gap-4" onSubmit={submit}>
      <p className="text-muted">The photo and status update in Room Availability when you save.</p>
      <RoomPhoto room={room} />
      <RoomImageField initial={room.image} clearError={() => setError('')} />
      <label className={label}>Room status<Select value={status} options={['Available', 'Maintenance']} onChange={value => { setStatus(value); setError('') }} /></label>
      <p className="text-muted">Maintenance rooms aren’t bookable. Existing reservations still determine occupancy for rooms marked Available.</p>
      {error && <p role="alert" className="text-[#a22e2a]">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2"><Button secondary onClick={close}>Cancel</Button><Button type="submit">Save Changes</Button></div>
    </form>
  </Modal>
}

function AddRoomDialog({ save, close }: { save: (room: Room) => string | undefined; close: () => void }) {
  const [category, setCategory] = useState(categories[0])
  const [bed, setBed] = useState(roomBeds[0])
  const [capacity, setCapacity] = useState('2')
  const [status, setStatus] = useState('Available')
  const [error, setError] = useState('')
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const id = String(data.get('number')).trim().toUpperCase()
    const rate = Number(data.get('rate'))
    if (!/^[A-Z0-9][A-Z0-9-]{0,11}$/.test(id)) { setError('Enter a room number using up to 12 letters, digits, or hyphens.'); return }
    if (!Number.isFinite(rate) || rate <= 0) { setError('Enter a nightly rate greater than zero.'); return }
    const image = parseRoomImage(data)
    if (image === null) { setError('Enter a valid HTTPS image URL.'); return }
    setError(save({ id, category, bed, rate, capacity: Number(capacity), maintenance: status === 'Maintenance', image }) ?? '')
  }
  return <Modal title="Add Room" close={close}>
    <form className="grid gap-4" onSubmit={submit}>
      <p className="text-muted">Enter the room details to add it to your inventory.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Room number<input autoFocus required name="number" maxLength={12} placeholder="e.g. 501" className={field} onChange={() => setError('')} /></label>
        <label className={label}>Category<Select value={category} options={categories} onChange={setCategory} /></label>
        <label className={label}>Capacity<Select value={capacity} options={['1', '2', '3', '4']} onChange={setCapacity} /></label>
        <label className={label}>Bed type<Select value={bed} options={roomBeds} onChange={setBed} /></label>
        <label className={label}>Nightly rate ($)<input required name="rate" type="number" min=".01" step=".01" placeholder="145.00" className={field} onChange={() => setError('')} /></label>
        <label className={label}>Room status<Select value={status} options={['Available', 'Maintenance']} onChange={setStatus} /></label>
        <div className="sm:col-span-2"><RoomImageField clearError={() => setError('')} /></div>
      </div>
      {error && <p role="alert" className="text-[#a22e2a]">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2"><Button secondary onClick={close}>Cancel</Button><Button type="submit">Add Room</Button></div>
    </form>
  </Modal>
}

function PageTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) { return <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-[29px] font-semibold tracking-[-.045em]">{title}</h1><p className="mt-1 text-muted">{subtitle}</p></div>{action}</div> }
function FormSection({ title, children }: { title: string; children: ReactNode }) { return <section className={`${card} p-5`}><Section title={title} /><div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div></section> }
function DetailSection({ title, children }: { title: string; children: ReactNode }) { return <section className={`${card} p-5`}><Section title={title} /><div className="mt-4 grid gap-3">{children}</div></section> }
function Line({ title, value }: { title: string; value: ReactNode }) { return <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><span className="text-muted">{title}</span><span className="break-all font-medium">{value}</span></div> }
