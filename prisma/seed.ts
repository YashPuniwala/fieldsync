import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding FieldSync AI database...\n");

  // ─── Clean slate ──────────────────────────────────────────────────────────
  await prisma.activityLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.review.deleteMany();
  await prisma.payout.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.job.deleteMany();
  await prisma.service.deleteMany();
  await prisma.customerProfile.deleteMany();
  await prisma.technicianProfile.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  // ─── Company ──────────────────────────────────────────────────────────────
  const company = await prisma.company.create({
    data: {
      name: "VoltEdge Services",
      slug: "voltedge",
      city: "Bengaluru",
      plan: "PRO",
      razorpayStatus: "CONNECTED",
      gstin: "29ABCDE1234F1Z5",
      supportPhone: "+91 80471 55500",
      about: "Certified electricians, HVAC techs and cleaners serving south Bengaluru since 2019.",
      businessHours: {
        Mon: { open: "08:00", close: "20:00", enabled: true },
        Tue: { open: "08:00", close: "20:00", enabled: true },
        Wed: { open: "08:00", close: "20:00", enabled: true },
        Thu: { open: "08:00", close: "20:00", enabled: true },
        Fri: { open: "08:00", close: "20:00", enabled: true },
        Sat: { open: "08:00", close: "20:00", enabled: true },
        Sun: { open: "08:00", close: "20:00", enabled: false },
      },
      subscription: {
        create: { plan: "PRO", priceMonthly: 199900, isActive: true },
      },
    },
  });

  console.log(`✅ Company: ${company.name} (${company.slug})`);

  // ─── Super Admin ──────────────────────────────────────────────────────────
  const superAdmin = await prisma.user.create({
    data: {
      email: "apex@fieldsync.ai",
      passwordHash: await bcrypt.hash("Admin@123", 12),
      name: "Apex Platform Admin",
      role: "SUPER_ADMIN",
      emailVerified: true,
    },
  });
  console.log(`✅ Super Admin: ${superAdmin.email}`);

  // ─── Company Admin ────────────────────────────────────────────────────────
  const admin = await prisma.user.create({
    data: {
      email: "anita@voltedge.in",
      passwordHash: await bcrypt.hash("Admin@123", 12),
      name: "Anita Rao",
      role: "ADMIN",
      companyId: company.id,
      emailVerified: true,
    },
  });

  // ─── Dispatcher ───────────────────────────────────────────────────────────
  const dispatcher = await prisma.user.create({
    data: {
      email: "farhan@voltedge.in",
      passwordHash: await bcrypt.hash("Admin@123", 12),
      name: "Farhan Ali",
      role: "DISPATCHER",
      companyId: company.id,
      emailVerified: true,
    },
  });

  console.log(`✅ Admin: ${admin.email}, Dispatcher: ${dispatcher.email}`);

  // ─── Technicians ──────────────────────────────────────────────────────────
  const techData = [
    { name: "Raj Menon", email: "raj@voltedge.in", skills: ["EV Chargers", "Panels", "Wiring"], avail: "BUSY", rating: 4.9, jobs: 34, onTime: 97, zone: "Indiranagar", hue: 16, lat: 12.9716, lng: 77.6413 },
    { name: "Priya Sharma", email: "priya@voltedge.in", skills: ["AC Install", "Ducting", "AMC"], avail: "AVAILABLE", rating: 4.8, jobs: 29, onTime: 94, zone: "Koramangala", hue: 174, lat: 12.9352, lng: 77.6245 },
    { name: "Arun Kumar", email: "arun@voltedge.in", skills: ["Leak Repair", "Fittings", "Pumps"], avail: "AVAILABLE", rating: 4.7, jobs: 26, onTime: 91, zone: "HSR Layout", hue: 210, lat: 12.9116, lng: 77.6389 },
    { name: "Sana Iqbal", email: "sana@voltedge.in", skills: ["Deep Clean", "Sofa Care", "Move-out"], avail: "BUSY", rating: 4.9, jobs: 41, onTime: 98, zone: "Whitefield", hue: 262, lat: 12.9698, lng: 77.7499 },
    { name: "Vikram Rao", email: "vikram@voltedge.in", skills: ["Wiring", "Smart Home", "CCTV"], avail: "OFF", rating: 4.6, jobs: 21, onTime: 89, zone: "Jayanagar", hue: 330, lat: 12.9308, lng: 77.5838 },
  ];

  const techUsers = [];
  for (const t of techData) {
    const user = await prisma.user.create({
      data: {
        email: t.email,
        passwordHash: await bcrypt.hash("Tech@123", 12),
        name: t.name,
        role: "TECHNICIAN",
        companyId: company.id,
        emailVerified: true,
      },
    });
    const profile = await prisma.technicianProfile.create({
      data: {
        userId: user.id,
        companyId: company.id,
        skills: t.skills,
        zone: t.zone,
        availability: t.avail as any,
        rating: t.rating,
        jobsMonth: t.jobs,
        onTimePercent: t.onTime,
        hue: t.hue,
        lat: t.lat,
        lng: t.lng,
        lastLocationAt: new Date(),
      },
    });
    techUsers.push({ user, profile });
  }
  console.log(`✅ Technicians: ${techUsers.length} created`);

  // ─── Customers ────────────────────────────────────────────────────────────
  const customerData = [
    { name: "Meera Nair", email: "meera@example.com", phone: "+91 98450 12234", addr: "C-604, Sobha Iris, Bellandur", ltv: 1428600 },
    { name: "Karan Bhatt", email: "karan@example.com", phone: "+91 99801 44321", addr: "22, 4th Cross, Indiranagar", ltv: 519800 },
    { name: "Lydia D'Souza", email: "lydia@example.com", phone: "+91 97420 88901", addr: "F-902, Prestige Ferns, Haralur", ltv: 2104000 },
    { name: "Om Prakash", email: "om@example.com", phone: "+91 96320 77540", addr: "Villa 14, Adarsh Palm, Doddakannelli", ltv: 1699600 },
    { name: "Nitin Verma", email: "nitin@example.com", phone: "+91 98864 20987", addr: "B-37, Mantri Espana, Bellandur", ltv: 439700 },
    { name: "Geeta Pillai", email: "geeta@example.com", phone: "+91 98450 90876", addr: "9, Lavelle Road", ltv: 3821000 },
    { name: "Sneha Iyer", email: "sneha@example.com", phone: "+91 97310 55432", addr: "H-12, Sarjapur Road", ltv: 1244500 },
    { name: "Faisal Khan", email: "faisal@example.com", phone: "+91 99005 67234", addr: "C-11, Rohan Jharoka, Bellandur", ltv: 899900 },
  ];

  const customerProfiles = [];
  for (const c of customerData) {
    const user = await prisma.user.create({
      data: {
        email: c.email,
        passwordHash: await bcrypt.hash("Customer@123", 12),
        name: c.name,
        role: "CUSTOMER",
        companyId: company.id,
        emailVerified: true,
      },
    });
    const profile = await prisma.customerProfile.create({
      data: {
        userId: user.id,
        companyId: company.id,
        address: c.addr,
        ltv: c.ltv,
      },
    });
    customerProfiles.push(profile);
  }
  console.log(`✅ Customers: ${customerProfiles.length} created`);

  // ─── Services ─────────────────────────────────────────────────────────────
  const serviceData = [
    { name: "AC Repair & Gas Fill", category: "HVAC", basePrice: 149900, durationMins: 90 },
    { name: "AC Install (Split)", category: "HVAC", basePrice: 249900, durationMins: 180 },
    { name: "Electrical Repair", category: "Electrical", basePrice: 59900, durationMins: 60 },
    { name: "EV Charger Install", category: "Electrical", basePrice: 449900, durationMins: 240 },
    { name: "Plumbing Repair", category: "Plumbing", basePrice: 79900, durationMins: 60 },
    { name: "Full Home Deep Clean", category: "Cleaning", basePrice: 549900, durationMins: 240 },
    { name: "Sofa & Carpet Care", category: "Cleaning", basePrice: 129900, durationMins: 120 },
    { name: "CCTV / Smart Home", category: "Electrical", basePrice: 899900, durationMins: 300 },
  ];

  const services = [];
  for (const s of serviceData) {
    const service = await prisma.service.create({
      data: { ...s, companyId: company.id },
    });
    services.push(service);
  }
  console.log(`✅ Services: ${services.length} created`);

  // ─── Jobs ────────────────────────────────────────────────────────────────
  const today = new Date();
  const jobData = [
    { jobNumber: "FS-2291", custIdx: 0, techIdx: 1, svcIdx: 0, status: "INPROGRESS", hour: 9, price: 149900 },
    { jobNumber: "FS-2294", custIdx: 1, techIdx: 0, svcIdx: 3, status: "ENROUTE", hour: 9, price: 449900 },
    { jobNumber: "FS-2301", custIdx: 2, techIdx: 2, svcIdx: 4, status: "ASSIGNED", hour: 10, price: 79900 },
    { jobNumber: "FS-2307", custIdx: 3, techIdx: 3, svcIdx: 5, status: "COMPLETED", hour: 8, price: 549900 },
    { jobNumber: "FS-2310", custIdx: 4, techIdx: 0, svcIdx: 2, status: "ASSIGNED", hour: 11, price: 59900 },
    { jobNumber: "FS-2313", custIdx: 5, techIdx: 3, svcIdx: 6, status: "CONFIRMED", hour: 13, price: 129900 },
    { jobNumber: "FS-2315", custIdx: 6, techIdx: null, svcIdx: 2, status: "REQUESTED", hour: 12, price: 64900 },
    { jobNumber: "FS-2316", custIdx: 7, techIdx: null, svcIdx: 1, status: "REQUESTED", hour: 12, price: 249900 },
    { jobNumber: "FS-2318", custIdx: 6, techIdx: 4, svcIdx: 7, status: "REQUESTED", hour: 15, price: 899900 },
    { jobNumber: "FS-2286", custIdx: 5, techIdx: 0, svcIdx: 2, status: "PAID", hour: 8, price: 749900 },
    { jobNumber: "FS-2280", custIdx: 4, techIdx: 2, svcIdx: 4, status: "CANCELLED", hour: 18, price: 49900 },
    { jobNumber: "FS-2275", custIdx: 6, techIdx: 3, svcIdx: 5, status: "PAID", hour: 7, price: 399900 },
  ];

  const jobs = [];
  for (const j of jobData) {
    const scheduledAt = new Date(today);
    scheduledAt.setHours(j.hour, 0, 0, 0);

    const job = await prisma.job.create({
      data: {
        jobNumber: j.jobNumber,
        companyId: company.id,
        customerId: customerProfiles[j.custIdx].id,
        technicianId: j.techIdx !== null ? techUsers[j.techIdx].profile.id : null,
        serviceId: services[j.svcIdx].id,
        status: j.status as any,
        scheduledAt,
        price: j.price,
        address: customerProfiles[j.custIdx].address,
        phone: customerData[j.custIdx].phone,
        description: `Service: ${serviceData[j.svcIdx].name}`,
      },
    });

    // Create paid payment records
    if (j.status === "PAID" || j.status === "COMPLETED") {
      await prisma.payment.create({
        data: {
          companyId: company.id,
          jobId: job.id,
          customerId: customerProfiles[j.custIdx].id,
          amountTotal: j.price,
          platformFee: Math.round(j.price * 0.03),
          companyAmount: Math.round(j.price * 0.97),
          status: j.status === "PAID" ? "COMPLETED" : "PENDING",
          paidAt: j.status === "PAID" ? new Date() : null,
        },
      });
    }

    jobs.push(job);
  }
  console.log(`✅ Jobs: ${jobs.length} created`);

  // ─── Activity Logs ────────────────────────────────────────────────────────
  const activityData = [
    { action: "job.status_changed", entity: "Job", meta: { from: "ASSIGNED", to: "ENROUTE", jobNumber: "FS-2294" } },
    { action: "job.assigned", entity: "Job", meta: { techName: "Arun Kumar", jobNumber: "FS-2301" } },
    { action: "payment.completed", entity: "Payment", meta: { amount: 549900, jobNumber: "FS-2307" } },
    { action: "job.created", entity: "Job", meta: { jobNumber: "FS-2316", service: "AC Install (Split)" } },
    { action: "job.completed", entity: "Job", meta: { jobNumber: "FS-2307" } },
  ];

  for (const a of activityData) {
    await prisma.activityLog.create({
      data: {
        companyId: company.id,
        userId: admin.id,
        action: a.action,
        entity: a.entity,
        entityId: jobs[0].id,
        meta: a.meta,
      },
    });
  }

  // ─── Notifications ────────────────────────────────────────────────────────
  const notifData = [
    { title: "Quote approved", message: "Quote approved for #FS-2310 — ₹599", type: "ok", isRead: false },
    { title: "SLA Risk", message: "SLA risk: #FS-2315 unassigned for 40 min", type: "bad", isRead: false },
    { title: "Payout settled", message: "Payout of ₹48,220 settled to HDFC ••4821", type: "info", isRead: false },
    { title: "Technician milestone", message: "Priya Sharma completed 6 jobs this week", type: "info", isRead: true },
    { title: "New 5★ review", message: "New 5★ review from Om Prakash", type: "ok", isRead: true },
  ];

  for (const n of notifData) {
    await prisma.notification.create({
      data: {
        companyId: company.id,
        userId: admin.id,
        ...n,
      },
    });
  }

  // ─── Reviews ─────────────────────────────────────────────────────────────
  const paidJobs = jobs.filter((j) => j.status === "PAID");
  if (paidJobs.length >= 2) {
    await prisma.review.create({
      data: {
        companyId: company.id,
        jobId: paidJobs[0].id,
        customerId: paidJobs[0].customerId,
        technicianId: paidJobs[0].technicianId!,
        rating: 5,
        text: "Booked at 8:40, technician at my door by 9:00. Unreal service!",
      },
    });
  }

  console.log(`✅ Activity logs, notifications, and reviews created`);
  console.log(`\n🎉 Seeding complete!\n`);
  console.log("─────────────────────────────────────────");
  console.log("Demo credentials:");
  console.log("  Super Admin : apex@fieldsync.ai     / Admin@123");
  console.log("  Admin       : anita@voltedge.in     / Admin@123");
  console.log("  Dispatcher  : farhan@voltedge.in    / Admin@123");
  console.log("  Technician  : raj@voltedge.in       / Tech@123");
  console.log("  Customer    : meera@example.com     / Customer@123");
  console.log("─────────────────────────────────────────\n");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
