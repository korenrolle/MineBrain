import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding MineBrain database...");

  // Create admin user (password: "admin123" — MVP only)
  const admin = await prisma.user.upsert({
    where: { email: "admin@minebrain.local" },
    update: {},
    create: {
      email: "admin@minebrain.local",
      // bcrypt hash of "admin123" — generated via bcryptjs.hash("admin123", 10)
      passwordHash:
        "$2a$10$wYVsRcDm5p2V3jJOv9xbcOPjdD7BvAzjLK5rDdr/Jh6Ho21O6SO3S",
      role: "admin",
    },
  });

  // Create sample workers
  const workers = await Promise.all([
    prisma.worker.upsert({
      where: { id: "worker-rig-01" },
      update: {},
      create: {
        id: "worker-rig-01",
        name: "Rig Alpha",
        rigId: "hive-001",
        ipAddress: "192.168.1.101",
        status: "ONLINE",
        currentCoin: "KAS",
        currentAlgo: "kheavyhash",
        hashrate: 1250.5,
        temperature: 62,
        fanSpeed: 70,
        powerDraw: 320,
        uptime: 86400,
        lastSeenAt: new Date(),
      },
    }),
    prisma.worker.upsert({
      where: { id: "worker-rig-02" },
      update: {},
      create: {
        id: "worker-rig-02",
        name: "Rig Beta",
        rigId: "hive-002",
        ipAddress: "192.168.1.102",
        status: "ONLINE",
        currentCoin: "ETC",
        currentAlgo: "etchash",
        hashrate: 620.3,
        temperature: 58,
        fanSpeed: 65,
        powerDraw: 280,
        uptime: 172800,
        lastSeenAt: new Date(),
      },
    }),
    prisma.worker.upsert({
      where: { id: "worker-rig-03" },
      update: {},
      create: {
        id: "worker-rig-03",
        name: "Rig Gamma",
        rigId: "hive-003",
        ipAddress: "192.168.1.103",
        status: "OFFLINE",
        currentCoin: "RVN",
        currentAlgo: "kawpow",
        hashrate: null,
        temperature: null,
        fanSpeed: null,
        powerDraw: null,
        uptime: null,
        lastSeenAt: new Date(Date.now() - 600_000), // 10 min ago
      },
    }),
    prisma.worker.upsert({
      where: { id: "worker-rig-04" },
      update: {},
      create: {
        id: "worker-rig-04",
        name: "Rig Delta",
        rigId: "hive-004",
        ipAddress: "192.168.1.104",
        status: "ERROR",
        currentCoin: "KAS",
        currentAlgo: "kheavyhash",
        hashrate: 200.1,
        temperature: 89,
        fanSpeed: 100,
        powerDraw: 350,
        uptime: 3600,
        lastSeenAt: new Date(Date.now() - 120_000),
      },
    }),
    prisma.worker.upsert({
      where: { id: "worker-rig-05" },
      update: {},
      create: {
        id: "worker-rig-05",
        name: "Rig Epsilon",
        rigId: "hive-005",
        ipAddress: "192.168.1.105",
        status: "MAINTENANCE",
        currentCoin: null,
        currentAlgo: null,
        hashrate: null,
        temperature: null,
        fanSpeed: null,
        powerDraw: null,
        uptime: null,
        lastSeenAt: new Date(Date.now() - 3600_000),
      },
    }),
  ]);

  // Create default rules
  const rules = await Promise.all([
    prisma.rule.upsert({
      where: { id: "rule-offline" },
      update: {},
      create: {
        id: "rule-offline",
        name: "Worker Offline Detection",
        type: "WORKER_OFFLINE",
        severity: "CRITICAL",
        enabled: true,
        config: { offlineThresholdSeconds: 300 },
        description: "Alert when a worker has not been seen for 5 minutes",
      },
    }),
    prisma.rule.upsert({
      where: { id: "rule-temp" },
      update: {},
      create: {
        id: "rule-temp",
        name: "High Temperature Alert",
        type: "TEMP_HIGH",
        severity: "WARNING",
        enabled: true,
        config: { maxTemperature: 85 },
        description: "Alert when worker temperature exceeds 85°C",
      },
    }),
    prisma.rule.upsert({
      where: { id: "rule-hashrate" },
      update: {},
      create: {
        id: "rule-hashrate",
        name: "Low Hashrate Detection",
        type: "HASHRATE_LOW",
        severity: "WARNING",
        enabled: true,
        config: { minHashratePercent: 70 },
        description:
          "Alert when worker hashrate drops below 70% of expected",
      },
    }),
    prisma.rule.upsert({
      where: { id: "rule-rejected" },
      update: {},
      create: {
        id: "rule-rejected",
        name: "High Rejected Shares",
        type: "REJECTED_SHARES_HIGH",
        severity: "WARNING",
        enabled: true,
        config: { maxRejectedPercent: 5 },
        description: "Alert when rejected share rate exceeds 5%",
      },
    }),
    prisma.rule.upsert({
      where: { id: "rule-profit" },
      update: {},
      create: {
        id: "rule-profit",
        name: "Profitability Switch",
        type: "PROFITABILITY_SWITCH",
        severity: "INFO",
        enabled: true,
        config: { minImprovementPercent: 15 },
        description:
          "Recommend coin switch when another coin is 15%+ more profitable",
      },
    }),
  ]);

  // Create sample alerts
  await Promise.all([
    prisma.alert.create({
      data: {
        workerId: "worker-rig-03",
        severity: "CRITICAL",
        status: "ACTIVE",
        title: "Worker Offline",
        message: "Rig Gamma has not been seen for over 10 minutes",
        source: "rule:rule-offline",
      },
    }),
    prisma.alert.create({
      data: {
        workerId: "worker-rig-04",
        severity: "WARNING",
        status: "ACTIVE",
        title: "High Temperature",
        message: "Rig Delta temperature is 89°C (threshold: 85°C)",
        source: "rule:rule-temp",
      },
    }),
    prisma.alert.create({
      data: {
        workerId: "worker-rig-04",
        severity: "WARNING",
        status: "ACTIVE",
        title: "Low Hashrate",
        message:
          "Rig Delta hashrate dropped to 200.1 MH/s (expected ~1250 MH/s)",
        source: "rule:rule-hashrate",
      },
    }),
  ]);

  // Create sample audit log entries
  await Promise.all([
    prisma.auditLog.create({
      data: {
        entityType: "worker",
        entityId: "worker-rig-01",
        action: "created",
        details: { name: "Rig Alpha" },
        performedBy: "system",
      },
    }),
    prisma.auditLog.create({
      data: {
        entityType: "rule",
        entityId: "rule-offline",
        action: "triggered",
        details: { workerId: "worker-rig-03", reason: "offline > 300s" },
        performedBy: "system",
      },
    }),
    prisma.auditLog.create({
      data: {
        entityType: "alert",
        entityId: null,
        action: "created",
        details: {
          title: "High Temperature",
          workerId: "worker-rig-04",
        },
        performedBy: "system",
      },
    }),
  ]);

  // Create sample profitability snapshots
  await Promise.all([
    prisma.profitabilitySnapshot.create({
      data: {
        coin: "KAS",
        algo: "kheavyhash",
        revenuePerMh: 0.042,
        coinPrice: 0.15,
        source: "mock",
      },
    }),
    prisma.profitabilitySnapshot.create({
      data: {
        coin: "ETC",
        algo: "etchash",
        revenuePerMh: 0.035,
        coinPrice: 28.5,
        source: "mock",
      },
    }),
    prisma.profitabilitySnapshot.create({
      data: {
        coin: "RVN",
        algo: "kawpow",
        revenuePerMh: 0.028,
        coinPrice: 0.032,
        source: "mock",
      },
    }),
    prisma.profitabilitySnapshot.create({
      data: {
        coin: "ALPH",
        algo: "blake3",
        revenuePerMh: 0.051,
        coinPrice: 1.85,
        source: "mock",
      },
    }),
  ]);

  console.log("Seed complete:", {
    admin: admin.email,
    workers: workers.length,
    rules: rules.length,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
