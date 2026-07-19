export type JobStatus =
  | "requested"
  | "confirmed"
  | "assigned"
  | "enroute"
  | "inprogress"
  | "completed"
  | "paid"
  | "cancelled";

export interface Job {
  id: string;
  customer: string;
  phone: string;
  address: string;
  service: string;
  techId: string | null;
  time: string;
  status: JobStatus;
  price: number;
  desc: string;
  photos: number;
}

export interface Tech {
  id: string;
  name: string;
  role: string;
  skills: string[];
  avail: "available" | "busy" | "off";
  rating: number;
  jobsMonth: number;
  onTime: number;
  zone: string;
  hue: number;
}

export const STATUS: Record<
  JobStatus,
  { label: string; stamp: boolean; dot: string; chip: string; stampCls: string }
> = {
  requested: { label: "Requested", stamp: false, dot: "bg-neutral-400", chip: "text-neutral-300 border-neutral-500/60", stampCls: "" },
  confirmed: { label: "Confirmed", stamp: false, dot: "bg-live", chip: "text-live border-live/50", stampCls: "" },
  assigned: { label: "Assigned", stamp: false, dot: "bg-live", chip: "text-live border-live/50", stampCls: "" },
  enroute: { label: "En Route", stamp: true, dot: "bg-warn", chip: "text-warn border-warn/50", stampCls: "border-warn text-warn" },
  inprogress: { label: "In Progress", stamp: true, dot: "bg-warn", chip: "text-warn border-warn/50", stampCls: "border-warn text-warn" },
  completed: { label: "Completed", stamp: true, dot: "bg-ok", chip: "text-ok border-ok/50", stampCls: "border-ok text-ok" },
  paid: { label: "Paid", stamp: true, dot: "bg-ok", chip: "text-ok border-ok/50", stampCls: "border-ok text-ok" },
  cancelled: { label: "Cancelled", stamp: true, dot: "bg-bad", chip: "text-bad border-bad/50", stampCls: "border-bad text-bad" },
};

export const AVAIL = {
  available: { label: "Available", dot: "#3DD68C" },
  busy: { label: "On a job", dot: "#F5A623" },
  off: { label: "Off duty", dot: "#F0475B" },
} as const;

export const TECHS: Tech[] = [
  { id: "t1", name: "Raj Menon", role: "Master Electrician", skills: ["EV Chargers", "Panels", "Wiring"], avail: "busy", rating: 4.9, jobsMonth: 34, onTime: 97, zone: "Indiranagar", hue: 16 },
  { id: "t2", name: "Priya Sharma", role: "HVAC Specialist", skills: ["AC Install", "Ducting", "AMC"], avail: "available", rating: 4.8, jobsMonth: 29, onTime: 94, zone: "Koramangala", hue: 174 },
  { id: "t3", name: "Arun Kumar", role: "Plumber", skills: ["Leak Repair", "Fittings", "Pumps"], avail: "available", rating: 4.7, jobsMonth: 26, onTime: 91, zone: "HSR Layout", hue: 210 },
  { id: "t4", name: "Sana Iqbal", role: "Cleaning Lead", skills: ["Deep Clean", "Sofa Care", "Move-out"], avail: "busy", rating: 4.9, jobsMonth: 41, onTime: 98, zone: "Whitefield", hue: 262 },
  { id: "t5", name: "Vikram Rao", role: "Electrician", skills: ["Wiring", "Smart Home", "CCTV"], avail: "off", rating: 4.6, jobsMonth: 21, onTime: 89, zone: "Jayanagar", hue: 330 },
];

export const JOBS: Job[] = [
  { id: "#FS-2291", customer: "Meera Nair", phone: "+91 98450 12234", address: "C-604, Sobha Iris, Bellandur", service: "AC not cooling — split unit", techId: "t2", time: "09:00", status: "inprogress", price: 1499, desc: "Daikin 1.5T split AC blows warm air after 10 min. Filter cleaned last month. Gas top-up likely; carry R32.", photos: 3 },
  { id: "#FS-2294", customer: "Karan Bhatt", phone: "+91 99801 44321", address: "22, 4th Cross, Indiranagar", service: "EV charger install — 7.4kW", techId: "t1", time: "09:30", status: "enroute", price: 4499, desc: "Wall-mount Ather Grid charger in basement parking, B-112. Meter room is 18m away; conduit in scope.", photos: 2 },
  { id: "#FS-2301", customer: "Lydia D'Souza", phone: "+91 97420 88901", address: "F-902, Prestige Ferns, Haralur", service: "Kitchen sink leak", techId: "t3", time: "10:00", status: "assigned", price: 799, desc: "Slow drip under sink near trap, worse when dishwasher runs. Client home after 10.", photos: 1 },
  { id: "#FS-2307", customer: "Om Prakash", phone: "+91 96320 77540", address: "Villa 14, Adarsh Palm, Doddakannelli", service: "Full home deep clean", techId: "t4", time: "08:00", status: "completed", price: 5499, desc: "3BHK deep clean + balcony glass. Two-person crew, 4 hrs. Keys with security.", photos: 4 },
  { id: "#FS-2310", customer: "Nitin Verma", phone: "+91 98864 20987", address: "B-37, Mantri Espana, Bellandur", service: "MCB trips on heater", techId: "t1", time: "11:00", status: "assigned", price: 599, desc: "Main MCB trips when geyser + microwave run together. Likely load balancing.", photos: 0 },
  { id: "#FS-2313", customer: "Asha Rao", phone: "+91 98456 63120", address: "D-101, Purva Riviera, Marathahalli", service: "Sofa shampoo — 5 seater", techId: "t4", time: "13:00", status: "confirmed", price: 1299, desc: "Fabric L-shaped sofa, pet stains. Bring wet vacuum.", photos: 2 },
  { id: "#FS-2315", customer: "Dev Mishra", phone: "+91 97890 34556", address: "17, 8th Main, HSR Sector 2", service: "Geyser not heating", techId: null, time: "12:00", status: "requested", price: 649, desc: "Racold 15L geyser, indicator on, no hot water since yesterday.", photos: 1 },
  { id: "#FS-2316", customer: "Ritu Kapoor", phone: "+91 90080 12387", address: "A-208, Brigade Cornerstone", service: "AC install — new split", techId: null, time: "12:30", status: "requested", price: 2499, desc: "New LG 1.5T, outdoor unit on balcony wall. Copper piping included in box.", photos: 0 },
  { id: "#FS-2318", customer: "Faisal Khan", phone: "+91 99005 67234", address: "C-11, Rohan Jharoka, Bellandur", service: "CCTV — 4 camera setup", techId: "t5", time: "15:00", status: "requested", price: 8999, desc: "Hikvision kit on site. Needs cable routing across two floors.", photos: 0 },
  { id: "#FS-2286", customer: "Geeta Pillai", phone: "+91 98450 90876", address: "9, Lavelle Road", service: "Panel upgrade — 3 phase", techId: "t1", time: "08:30", status: "paid", price: 7499, desc: "Old fuse box to MCB panel, load audit done.", photos: 5 },
  { id: "#FS-2280", customer: "Tarun Bedi", phone: "+91 98998 44512", address: "E-405, Godrej United, Whitefield", service: "Bathroom tap replace", techId: "t3", time: "18:00", status: "cancelled", price: 499, desc: "Customer rescheduled to next week.", photos: 0 },
  { id: "#FS-2275", customer: "Sneha Iyer", phone: "+91 97310 55432", address: "H-12, Sarjapur Road", service: "Move-out clean — 2BHK", techId: "t4", time: "07:30", status: "paid", price: 3999, desc: "Handover clean, landlord inspection at noon.", photos: 6 },
  { id: "#FS-2320", customer: "Joel Mathew", phone: "+91 98470 88765", address: "F-33, Esteem Enclave, Bilekahalli", service: "Water purifier service", techId: null, time: "16:00", status: "requested", price: 549, desc: "Kent RO beeping — filter change due.", photos: 1 },
  { id: "#FS-2322", customer: "Anita Desai", phone: "+91 99860 20971", address: "P-90, JP Nagar 6th Phase", service: "Fan regulator faulty", techId: null, time: "17:00", status: "confirmed", price: 449, desc: "Bedroom fan stuck on full speed. Regulator replacement.", photos: 0 },
];

export const SERVICES = [
  { id: "s1", name: "AC Repair & Gas Fill", cat: "HVAC", price: 1499, jobs: 128 },
  { id: "s2", name: "AC Install (Split)", cat: "HVAC", price: 2499, jobs: 64 },
  { id: "s3", name: "Electrical Repair", cat: "Electrical", price: 599, jobs: 186 },
  { id: "s4", name: "EV Charger Install", cat: "Electrical", price: 4499, jobs: 22 },
  { id: "s5", name: "Plumbing Repair", cat: "Plumbing", price: 799, jobs: 145 },
  { id: "s6", name: "Full Home Deep Clean", cat: "Cleaning", price: 5499, jobs: 73 },
  { id: "s7", name: "Sofa & Carpet Care", cat: "Cleaning", price: 1299, jobs: 92 },
  { id: "s8", name: "CCTV / Smart Home", cat: "Electrical", price: 8999, jobs: 18 },
];

export const CUSTOMERS = [
  { id: "c1", name: "Meera Nair", phone: "+91 98450 12234", jobs: 6, ltv: 14286, last: "Today, 09:00", addr: "Bellandur" },
  { id: "c2", name: "Karan Bhatt", phone: "+91 99801 44321", jobs: 2, ltv: 5198, last: "Today, 09:30", addr: "Indiranagar" },
  { id: "c3", name: "Lydia D'Souza", phone: "+91 97420 88901", jobs: 9, ltv: 21040, last: "Mar 12", addr: "Haralur" },
  { id: "c4", name: "Om Prakash", phone: "+91 96320 77540", jobs: 4, ltv: 16996, last: "Today, 08:00", addr: "Doddakannelli" },
  { id: "c5", name: "Nitin Verma", phone: "+91 98864 20987", jobs: 3, ltv: 4397, last: "Feb 28", addr: "Bellandur" },
  { id: "c6", name: "Geeta Pillai", phone: "+91 98450 90876", jobs: 11, ltv: 38210, last: "Today, 08:30", addr: "Lavelle Road" },
  { id: "c7", name: "Sneha Iyer", phone: "+91 97310 55432", jobs: 5, ltv: 12445, last: "Mar 9", addr: "Sarjapur Road" },
  { id: "c8", name: "Faisal Khan", phone: "+91 99005 67234", jobs: 1, ltv: 8999, last: "New customer", addr: "Bellandur" },
];

export const ACTIVITY = [
  { t: "09:41", m: "Raj Menon marked #FS-2294 en route", k: "live" },
  { t: "09:12", m: "Auto-assign placed #FS-2301 with Arun Kumar", k: "ai" },
  { t: "08:58", m: "Om Prakash paid ₹5,499 via Razorpay", k: "ok" },
  { t: "08:22", m: "New booking: AC install — Ritu Kapoor", k: "info" },
  { t: "07:45", m: "#FS-2284 cancelled by customer (no-show risk)", k: "bad" },
  { t: "07:30", m: "Sana Iqbal checked in — Whitefield zone", k: "info" },
  { t: "07:12", m: "Quote sent for panel upgrade — Geeta Pillai", k: "ai" },
] as const;

export const NOTIFS = [
  { t: "2m", m: "Quote approved for #FS-2310 — ₹599", unread: true },
  { t: "18m", m: "SLA risk: #FS-2315 unassigned for 40 min", unread: true },
  { t: "1h", m: "Payout of ₹48,220 settled to HDFC ••4821", unread: true },
  { t: "3h", m: "Priya Sharma completed 6 jobs this week", unread: false },
  { t: "5h", m: "New 5★ review from Om Prakash", unread: false },
];

export const REVENUE = [42, 48, 45, 61, 58, 72, 69, 84, 79, 92, 88, 104, 118, 126];
export const JOBS_BAR = [18, 24, 21, 29, 26, 34, 31, 38, 42, 39, 47, 44, 52, 58];
export const DEMAND = [
  { label: "Electrical", v: 34, c: "#FF6B35" },
  { label: "HVAC", v: 26, c: "#2DD4BF" },
  { label: "Plumbing", v: 21, c: "#3DD68C" },
  { label: "Cleaning", v: 19, c: "#F5A623" },
];

export const COMPANIES = [
  { id: "co1", name: "VoltEdge Services", city: "Bengaluru", plan: "Pro", techs: 9, jobs: 1284, payout: "Connected", status: "Active" },
  { id: "co2", name: "CoolAir HVAC Pro", city: "Hyderabad", plan: "Pro", techs: 6, jobs: 861, payout: "Connected", status: "Active" },
  { id: "co3", name: "SparkRight Electric", city: "Pune", plan: "Free", techs: 3, jobs: 402, payout: "Pending", status: "Active" },
  { id: "co4", name: "CrystalClean Co.", city: "Mumbai", plan: "Enterprise", techs: 22, jobs: 3118, payout: "Connected", status: "Active" },
  { id: "co5", name: "FlowFix Plumbing", city: "Chennai", plan: "Free", techs: 2, jobs: 158, payout: "Not connected", status: "Suspended" },
  { id: "co6", name: "HomeShield Care", city: "Bengaluru", plan: "Pro", techs: 7, jobs: 945, payout: "Pending", status: "Active" },
  { id: "co7", name: "GreenKleen Eco", city: "Goa", plan: "Free", techs: 2, jobs: 96, payout: "Not connected", status: "Active" },
];

export const FLAGS = [
  { f: "AI Auto-Assign", free: false, pro: true, ent: true },
  { f: "AI Quote Drafting", free: false, pro: true, ent: true },
  { f: "Voice-to-Job Notes", free: false, pro: false, ent: true },
  { f: "Booking Concierge (chat)", free: true, pro: true, ent: true },
  { f: "Anomaly Detection", free: false, pro: false, ent: true },
  { f: "Dynamic Slot Pricing", free: false, pro: true, ent: true },
];

export const REVIEWS = [
  { name: "Meera Nair", text: "Booked at 8:40, technician at my door by 9:00. I watched him drive over on the map like a food delivery. Unreal.", service: "AC Repair" },
  { name: "Geeta Pillai", text: "The quote approval flow is so clean. No surprise charges, and the invoice came as a proper PDF before he left.", service: "Panel Upgrade" },
  { name: "Om Prakash", text: "Two-person crew, shoe covers, before/after photos in the app. This is how home services should work everywhere.", service: "Deep Clean" },
];

export const PLANS = [
  { name: "Free", price: "₹0", per: "forever", desc: "Solo operators getting started", feats: ["Up to 20 jobs / month", "Booking page + link", "Manual dispatch", "Email support"], hot: false },
  { name: "Pro", price: "₹1,999", per: "per month", desc: "Growing crews that live on the board", feats: ["Unlimited jobs + 15 techs", "AI Auto-Assign & routing", "Live GPS tracking page", "Razorpay split payouts", "Quote drafting with AI"], hot: true },
  { name: "Enterprise", price: "Custom", per: "annual", desc: "Multi-city franchises & fleets", feats: ["Unlimited everything", "Anomaly & fraud detection", "Voice-to-job notes", "Dedicated success manager", "SSO + audit log"], hot: false },
];

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export const initials = (n: string) => n.split(" ").map((w) => w[0]).slice(0, 2).join("");
export const techById = (id: string | null) => TECHS.find((t) => t.id === id);
