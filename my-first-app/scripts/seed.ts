import { PrismaClient, type ChorePriority, type RecurrenceRule } from "@prisma/client";

const prisma = new PrismaClient();

type SeedTask = {
  title: string;
  notes?: string;
  priority: ChorePriority;
  dueDate?: Date;
  recurrence?: RecurrenceRule;
};

const lists: Array<{ name: string; tasks: SeedTask[] }> = [
  {
    name: "Kitchen",
    tasks: [
      {
        title: "Empty dishwasher",
        notes: "Quick morning reset",
        priority: "NORMAL",
        recurrence: "DAILY",
      },
      {
        title: "Check groceries",
        priority: "HIGH",
        recurrence: "WEEKLY",
      },
    ],
  },
  {
    name: "Admin",
    tasks: [
      {
        title: "Review household bills",
        priority: "HIGH",
        recurrence: "MONTHLY",
      },
      {
        title: "Write one app improvement idea",
        priority: "LOW",
      },
    ],
  },
];

const ideas = [
  "Pick one tiny automation that saves five minutes this week.",
  "Write down the chore that gets postponed most often and make it smaller.",
  "Choose one screen in this app and remove one unnecessary click.",
];

async function findOrCreateList(name: string) {
  const existing = await prisma.choreList.findFirst({
    where: { name },
  });

  if (existing) {
    return existing;
  }

  return prisma.choreList.create({
    data: { name },
  });
}

async function findOrCreateTask(listId: string, task: SeedTask) {
  const existing = await prisma.choreTask.findFirst({
    where: {
      listId,
      title: task.title,
    },
  });

  if (existing) {
    return existing;
  }

  return prisma.choreTask.create({
    data: {
      listId,
      title: task.title,
      notes: task.notes,
      priority: task.priority,
      dueDate: task.dueDate,
      recurrence: task.recurrence ?? "NONE",
    },
  });
}

async function findOrCreateIdea(text: string) {
  const existing = await prisma.dailyIdea.findFirst({
    where: { text },
  });

  if (existing) {
    return existing;
  }

  return prisma.dailyIdea.create({
    data: { text },
  });
}

async function main() {
  for (const listSeed of lists) {
    const list = await findOrCreateList(listSeed.name);
    for (const task of listSeed.tasks) {
      await findOrCreateTask(list.id, task);
    }
  }

  for (const idea of ideas) {
    await findOrCreateIdea(idea);
  }

  await prisma.appConfig.upsert({
    where: { key: "dashboard" },
    create: {
      key: "dashboard",
      value: {
        theme: "teal",
        font: "system",
        language: "en",
        news: "Local demo: app, database, settings, reminders, and tasks are running from Docker Compose.",
        weatherPlace: "Home",
        weatherSummary: "Set manually in config",
        ideaIndex: 0,
        taskSearch: "",
        taskFilter: "open",
      },
    },
    update: {},
  });
}

try {
  await main();
  console.log("Seed data is ready.");
} finally {
  await prisma.$disconnect();
}
