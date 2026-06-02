import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import { PrismaClient, type ChorePriority, type RecurrenceRule } from "@prisma/client";
import path from "node:path";
import { fileURLToPath } from "node:url";

type CreateListBody = {
  name?: unknown;
};

type CreateTaskBody = {
  title?: unknown;
  notes?: unknown;
  priority?: unknown;
  dueDate?: unknown;
  recurrence?: unknown;
};

type UpdateTaskBody = {
  title?: unknown;
  notes?: unknown;
  priority?: unknown;
  dueDate?: unknown;
  recurrence?: unknown;
};

type ConfigBody = {
  value?: unknown;
};

type ReminderBody = {
  title?: unknown;
  remindAt?: unknown;
};

type IdeaBody = {
  text?: unknown;
};

const priorities = new Set<ChorePriority>(["LOW", "NORMAL", "HIGH"]);
const recurrenceRules = new Set<RecurrenceRule>(["NONE", "DAILY", "WEEKLY", "MONTHLY"]);
const publicDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public");

function hasPrismaCode(error: unknown, code: string): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === code;
}

function text(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function optionalText(value: unknown): string | null | undefined {
  if (value === undefined || value === null) {
    return undefined;
  }

  return text(value);
}

function parseDueDate(value: unknown): Date | null | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  if (typeof value !== "string") {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function parsePriority(value: unknown): ChorePriority | null {
  if (value === undefined || value === null || value === "") {
    return "NORMAL";
  }

  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toUpperCase() as ChorePriority;
  return priorities.has(normalized) ? normalized : null;
}

function parseRecurrence(value: unknown): RecurrenceRule | null {
  if (value === undefined || value === null || value === "") {
    return "NONE";
  }

  if (typeof value !== "string") {
    return null;
  }

  const normalized = value.trim().toUpperCase() as RecurrenceRule;
  return recurrenceRules.has(normalized) ? normalized : null;
}

function nextDueDateFor(recurrence: RecurrenceRule, dueDate?: Date | null): Date | null {
  if (!dueDate || recurrence === "NONE") {
    return null;
  }

  const next = new Date(dueDate);

  if (recurrence === "DAILY") {
    next.setDate(next.getDate() + 1);
  }

  if (recurrence === "WEEKLY") {
    next.setDate(next.getDate() + 7);
  }

  if (recurrence === "MONTHLY") {
    next.setMonth(next.getMonth() + 1);
  }

  return next;
}

export async function buildApp(prisma = new PrismaClient()): Promise<FastifyInstance> {
  const app = Fastify({ logger: true });

  await app.register(cors, {
    origin: true,
  });

  await app.register(fastifyStatic, {
    root: publicDir,
    prefix: "/",
    index: "index.html",
  });

  app.get("/health", async () => {
    await prisma.$queryRaw`SELECT 1`;
    return { ok: true };
  });

  app.get("/lists", async () => {
    return prisma.choreList.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        _count: {
          select: { tasks: true },
        },
      },
    });
  });

  app.get("/config", async () => {
    const rows = await prisma.appConfig.findMany();
    return Object.fromEntries(rows.map((row) => [row.key, row.value]));
  });

  app.put<{ Params: { key: string }; Body: ConfigBody }>("/config/:key", async (request, reply) => {
    if (request.body?.value === undefined) {
      return reply.code(400).send({ error: "Config value is required." });
    }

    const row = await prisma.appConfig.upsert({
      where: { key: request.params.key },
      create: {
        key: request.params.key,
        value: request.body.value as never,
      },
      update: {
        value: request.body.value as never,
      },
    });

    return row;
  });

  app.get("/ideas", async () => {
    return prisma.dailyIdea.findMany({
      orderBy: { createdAt: "asc" },
    });
  });

  app.post<{ Body: IdeaBody }>("/ideas", async (request, reply) => {
    const ideaText = text(request.body?.text);

    if (!ideaText) {
      return reply.code(400).send({ error: "Idea text is required." });
    }

    const idea = await prisma.dailyIdea.create({
      data: { text: ideaText },
    });

    return reply.code(201).send(idea);
  });

  app.get("/reminders", async () => {
    return prisma.reminder.findMany({
      orderBy: { remindAt: "asc" },
    });
  });

  app.post<{ Body: ReminderBody }>("/reminders", async (request, reply) => {
    const title = text(request.body?.title);
    const remindAt = parseDueDate(request.body?.remindAt);

    if (!title) {
      return reply.code(400).send({ error: "Reminder title is required." });
    }

    if (!remindAt) {
      return reply.code(400).send({ error: "Reminder time must be a valid date string." });
    }

    const reminder = await prisma.reminder.create({
      data: {
        title,
        remindAt,
      },
    });

    return reply.code(201).send(reminder);
  });

  app.patch<{ Params: { id: string } }>("/reminders/:id/fire", async (request, reply) => {
    try {
      const reminder = await prisma.reminder.update({
        where: { id: request.params.id },
        data: { firedAt: new Date() },
      });

      return reminder;
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        return reply.code(404).send({ error: "Reminder not found." });
      }

      throw error;
    }
  });

  app.delete<{ Params: { id: string } }>("/reminders/:id", async (request, reply) => {
    try {
      await prisma.reminder.delete({
        where: { id: request.params.id },
      });

      return reply.code(204).send();
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        return reply.code(404).send({ error: "Reminder not found." });
      }

      throw error;
    }
  });

  app.post<{ Body: CreateListBody }>("/lists", async (request, reply) => {
    const name = text(request.body?.name);

    if (!name) {
      return reply.code(400).send({ error: "List name is required." });
    }

    const list = await prisma.choreList.create({
      data: { name },
    });

    return reply.code(201).send(list);
  });

  app.patch<{ Params: { id: string }; Body: CreateListBody }>("/lists/:id", async (request, reply) => {
    const name = text(request.body?.name);

    if (!name) {
      return reply.code(400).send({ error: "List name is required." });
    }

    try {
      const list = await prisma.choreList.update({
        where: { id: request.params.id },
        data: { name },
      });

      return list;
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        return reply.code(404).send({ error: "List not found." });
      }

      throw error;
    }
  });

  app.delete<{ Params: { id: string } }>("/lists/:id", async (request, reply) => {
    try {
      await prisma.choreList.delete({
        where: { id: request.params.id },
      });

      return reply.code(204).send();
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        return reply.code(404).send({ error: "List not found." });
      }

      throw error;
    }
  });

  app.get<{ Params: { id: string } }>("/lists/:id/tasks", async (request, reply) => {
    const list = await prisma.choreList.findUnique({
      where: { id: request.params.id },
    });

    if (!list) {
      return reply.code(404).send({ error: "List not found." });
    }

    const tasks = await prisma.choreTask.findMany({
      where: { listId: list.id },
      orderBy: { createdAt: "asc" },
    });

    return tasks;
  });

  app.post<{ Params: { id: string }; Body: CreateTaskBody }>("/lists/:id/tasks", async (request, reply) => {
    const title = text(request.body?.title);
    const notes = optionalText(request.body?.notes);
    const priority = parsePriority(request.body?.priority);
    const dueDate = parseDueDate(request.body?.dueDate);
    const recurrence = parseRecurrence(request.body?.recurrence);

    if (!title) {
      return reply.code(400).send({ error: "Task title is required." });
    }

    if (notes === null) {
      return reply.code(400).send({ error: "Task notes must be a non-empty string when provided." });
    }

    if (!priority) {
      return reply.code(400).send({ error: "Task priority must be LOW, NORMAL, or HIGH." });
    }

    if (dueDate === null) {
      return reply.code(400).send({ error: "Task dueDate must be a valid date string." });
    }

    if (!recurrence) {
      return reply.code(400).send({ error: "Task recurrence must be NONE, DAILY, WEEKLY, or MONTHLY." });
    }

    try {
      const task = await prisma.choreTask.create({
        data: {
          listId: request.params.id,
          title,
          notes,
          priority,
          dueDate,
          recurrence,
        },
      });

      return reply.code(201).send(task);
    } catch (error) {
      if (hasPrismaCode(error, "P2003")) {
        return reply.code(404).send({ error: "List not found." });
      }

      throw error;
    }
  });

  app.patch<{ Params: { id: string } }>("/tasks/:id/complete", async (request, reply) => {
    try {
      const existingTask = await prisma.choreTask.findUnique({
        where: { id: request.params.id },
      });

      if (!existingTask) {
        return reply.code(404).send({ error: "Task not found." });
      }

      if (existingTask.completedAt) {
        return {
          ...existingTask,
          nextTask: null,
        };
      }

      const task = await prisma.choreTask.update({
        where: { id: request.params.id },
        data: { completedAt: new Date() },
      });

      const nextDueDate = nextDueDateFor(task.recurrence, task.dueDate);
      const nextTask = nextDueDate
        ? await prisma.choreTask.create({
            data: {
              listId: task.listId,
              title: task.title,
              notes: task.notes,
              priority: task.priority,
              dueDate: nextDueDate,
              recurrence: task.recurrence,
            },
          })
        : null;

      return {
        ...task,
        nextTask,
      };
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        return reply.code(404).send({ error: "Task not found." });
      }

      throw error;
    }
  });

  app.patch<{ Params: { id: string }; Body: UpdateTaskBody }>("/tasks/:id", async (request, reply) => {
    const title = text(request.body?.title);
    const notes = request.body?.notes === "" ? null : optionalText(request.body?.notes);
    const priority = parsePriority(request.body?.priority);
    const dueDate = request.body?.dueDate === "" ? null : parseDueDate(request.body?.dueDate);
    const recurrence = parseRecurrence(request.body?.recurrence);

    if (!title) {
      return reply.code(400).send({ error: "Task title is required." });
    }

    if (notes === null && request.body?.notes !== "") {
      return reply.code(400).send({ error: "Task notes must be a non-empty string when provided." });
    }

    if (!priority) {
      return reply.code(400).send({ error: "Task priority must be LOW, NORMAL, or HIGH." });
    }

    if (dueDate === null && request.body?.dueDate !== "") {
      return reply.code(400).send({ error: "Task dueDate must be a valid date string." });
    }

    if (!recurrence) {
      return reply.code(400).send({ error: "Task recurrence must be NONE, DAILY, WEEKLY, or MONTHLY." });
    }

    try {
      const task = await prisma.choreTask.update({
        where: { id: request.params.id },
        data: {
          title,
          notes,
          priority,
          dueDate,
          recurrence,
        },
      });

      return task;
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        return reply.code(404).send({ error: "Task not found." });
      }

      throw error;
    }
  });

  app.patch<{ Params: { id: string } }>("/tasks/:id/reopen", async (request, reply) => {
    try {
      const task = await prisma.choreTask.update({
        where: { id: request.params.id },
        data: { completedAt: null },
      });

      return task;
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        return reply.code(404).send({ error: "Task not found." });
      }

      throw error;
    }
  });

  app.patch<{ Params: { id: string } }>("/tasks/:id/skip-next", async (request, reply) => {
    const task = await prisma.choreTask.findUnique({
      where: { id: request.params.id },
    });

    if (!task) {
      return reply.code(404).send({ error: "Task not found." });
    }

    if (task.completedAt) {
      return reply.code(400).send({ error: "Only open tasks can be skipped." });
    }

    const nextDueDate = nextDueDateFor(task.recurrence, task.dueDate);
    if (!nextDueDate) {
      return reply.code(400).send({ error: "Only recurring tasks with a due date can be skipped." });
    }

    return prisma.choreTask.update({
      where: { id: task.id },
      data: { dueDate: nextDueDate },
    });
  });

  app.delete<{ Params: { id: string } }>("/tasks/:id", async (request, reply) => {
    try {
      await prisma.choreTask.delete({
        where: { id: request.params.id },
      });

      return reply.code(204).send();
    } catch (error) {
      if (hasPrismaCode(error, "P2025")) {
        return reply.code(404).send({ error: "Task not found." });
      }

      throw error;
    }
  });

  app.addHook("onClose", async () => {
    await prisma.$disconnect();
  });

  return app;
}
