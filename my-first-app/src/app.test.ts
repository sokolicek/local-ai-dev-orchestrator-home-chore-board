import { describe, expect, it } from "vitest";
import { buildApp } from "./app.js";

type ChoreListRecord = {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};

type ChoreTaskRecord = {
  id: string;
  listId: string;
  title: string;
  notes?: string | null;
  priority: "LOW" | "NORMAL" | "HIGH";
  dueDate?: Date | null;
  recurrence: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY";
  completedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type AppConfigRecord = {
  key: string;
  value: unknown;
  updatedAt: Date;
};

type ReminderRecord = {
  id: string;
  title: string;
  remindAt: Date;
  firedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

type DailyIdeaRecord = {
  id: string;
  text: string;
  createdAt: Date;
};

function createPrismaMock() {
  const lists = new Map<string, ChoreListRecord>();
  const tasks = new Map<string, ChoreTaskRecord>();
  const configs = new Map<string, AppConfigRecord>();
  const reminders = new Map<string, ReminderRecord>();
  const ideas = new Map<string, DailyIdeaRecord>();
  let nextListId = 1;
  let nextTaskId = 1;
  let nextReminderId = 1;
  let nextIdeaId = 1;

  return {
    $queryRaw: async () => [{ ok: 1 }],
    $disconnect: async () => undefined,
    appConfig: {
      findMany: async () => Array.from(configs.values()).sort((a, b) => a.key.localeCompare(b.key)),
      upsert: async ({
        where,
        create,
        update,
      }: {
        where: { key: string };
        create: { key: string; value: unknown };
        update: { value: unknown };
      }) => {
        const now = new Date();
        const existing = configs.get(where.key);
        const row = existing
          ? { ...existing, value: update.value, updatedAt: now }
          : { key: create.key, value: create.value, updatedAt: now };
        configs.set(row.key, row);
        return row;
      },
    },
    dailyIdea: {
      findMany: async () => Array.from(ideas.values()).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
      create: async ({ data }: { data: { text: string } }) => {
        const idea = {
          id: `idea-${nextIdeaId++}`,
          text: data.text,
          createdAt: new Date(),
        };
        ideas.set(idea.id, idea);
        return idea;
      },
    },
    reminder: {
      findMany: async () =>
        Array.from(reminders.values()).sort((a, b) => a.remindAt.getTime() - b.remindAt.getTime()),
      create: async ({ data }: { data: { title: string; remindAt: Date } }) => {
        const now = new Date();
        const reminder = {
          id: `reminder-${nextReminderId++}`,
          title: data.title,
          remindAt: data.remindAt,
          firedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        reminders.set(reminder.id, reminder);
        return reminder;
      },
      update: async ({ where, data }: { where: { id: string }; data: Partial<ReminderRecord> }) => {
        const reminder = reminders.get(where.id);
        if (!reminder) {
          throw Object.assign(new Error("Record not found"), { code: "P2025" });
        }

        const updated = {
          ...reminder,
          ...data,
          updatedAt: new Date(),
        };
        reminders.set(updated.id, updated);
        return updated;
      },
      delete: async ({ where }: { where: { id: string } }) => {
        const reminder = reminders.get(where.id);
        if (!reminder) {
          throw Object.assign(new Error("Record not found"), { code: "P2025" });
        }

        reminders.delete(where.id);
        return reminder;
      },
    },
    choreList: {
      findMany: async () =>
        Array.from(lists.values())
          .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
          .map((list) => ({
            ...list,
            _count: {
              tasks: Array.from(tasks.values()).filter((task) => task.listId === list.id).length,
            },
          })),
      create: async ({ data }: { data: { name: string } }) => {
        const now = new Date();
        const list = {
          id: `list-${nextListId++}`,
          name: data.name,
          createdAt: now,
          updatedAt: now,
        };
        lists.set(list.id, list);
        return list;
      },
      findUnique: async ({ where }: { where: { id: string } }) => lists.get(where.id) ?? null,
      update: async ({ where, data }: { where: { id: string }; data: { name: string } }) => {
        const list = lists.get(where.id);
        if (!list) {
          throw Object.assign(new Error("Record not found"), { code: "P2025" });
        }

        const updated = {
          ...list,
          name: data.name,
          updatedAt: new Date(),
        };
        lists.set(updated.id, updated);
        return updated;
      },
      delete: async ({ where }: { where: { id: string } }) => {
        const list = lists.get(where.id);
        if (!list) {
          throw Object.assign(new Error("Record not found"), { code: "P2025" });
        }

        lists.delete(where.id);
        for (const [taskId, task] of tasks.entries()) {
          if (task.listId === where.id) {
            tasks.delete(taskId);
          }
        }

        return list;
      },
    },
    choreTask: {
      findMany: async ({ where }: { where: { listId: string } }) =>
        Array.from(tasks.values())
          .filter((task) => task.listId === where.listId)
          .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()),
      findUnique: async ({ where }: { where: { id: string } }) => tasks.get(where.id) ?? null,
      create: async ({
        data,
      }: {
        data: {
          listId: string;
          title: string;
          notes?: string | null;
          priority: "LOW" | "NORMAL" | "HIGH";
          dueDate?: Date | null;
          recurrence?: "NONE" | "DAILY" | "WEEKLY" | "MONTHLY";
        };
      }) => {
        if (!lists.has(data.listId)) {
          throw Object.assign(new Error("Foreign key failed"), { code: "P2003" });
        }

        const now = new Date();
        const task = {
          id: `task-${nextTaskId++}`,
          listId: data.listId,
          title: data.title,
          notes: data.notes,
          priority: data.priority,
          dueDate: data.dueDate,
          recurrence: data.recurrence ?? "NONE",
          completedAt: null,
          createdAt: now,
          updatedAt: now,
        };
        tasks.set(task.id, task);
        return task;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Partial<Omit<ChoreTaskRecord, "id" | "listId" | "createdAt" | "updatedAt">>;
      }) => {
        const task = tasks.get(where.id);
        if (!task) {
          throw Object.assign(new Error("Record not found"), { code: "P2025" });
        }

        const updated = {
          ...task,
          ...data,
          updatedAt: new Date(),
        };
        tasks.set(updated.id, updated);
        return updated;
      },
      delete: async ({ where }: { where: { id: string } }) => {
        const task = tasks.get(where.id);
        if (!task) {
          throw Object.assign(new Error("Record not found"), { code: "P2025" });
        }

        tasks.delete(where.id);
        return task;
      },
    },
  };
}

async function createTestApp() {
  const app = await buildApp(createPrismaMock() as never);
  await app.ready();
  return app;
}

describe("Home Chore Board API", () => {
  it("serves the web app shell", async () => {
    const app = await createTestApp();

    const response = await app.inject({ method: "GET", url: "/" });

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toContain("text/html");
    expect(response.body).toContain("Home Chore Board");

    await app.close();
  });

  it("creates and lists chore lists", async () => {
    const app = await createTestApp();

    const created = await app.inject({
      method: "POST",
      url: "/lists",
      payload: { name: " Kitchen " },
    });

    expect(created.statusCode).toBe(201);
    expect(created.json()).toMatchObject({ id: "list-1", name: "Kitchen" });

    const listed = await app.inject({ method: "GET", url: "/lists" });

    expect(listed.statusCode).toBe(200);
    expect(listed.json()).toMatchObject([{ id: "list-1", name: "Kitchen", _count: { tasks: 0 } }]);

    await app.close();
  });

  it("rejects an empty chore list name", async () => {
    const app = await createTestApp();

    const response = await app.inject({
      method: "POST",
      url: "/lists",
      payload: { name: " " },
    });

    expect(response.statusCode).toBe(400);

    await app.close();
  });

  it("renames chore lists", async () => {
    const app = await createTestApp();

    const created = await app.inject({
      method: "POST",
      url: "/lists",
      payload: { name: "Old name" },
    });
    const listId = created.json<{ id: string }>().id;

    const renamed = await app.inject({
      method: "PATCH",
      url: `/lists/${listId}`,
      payload: { name: "New name" },
    });

    expect(renamed.statusCode).toBe(200);
    expect(renamed.json()).toMatchObject({ id: listId, name: "New name" });

    await app.close();
  });

  it("creates, lists, and completes tasks", async () => {
    const app = await createTestApp();

    const list = await app.inject({
      method: "POST",
      url: "/lists",
      payload: { name: "Garden" },
    });
    const listId = list.json<{ id: string }>().id;

    const createdTask = await app.inject({
      method: "POST",
      url: `/lists/${listId}/tasks`,
      payload: {
        title: "Water tomatoes",
        notes: "Use the rain barrel",
        priority: "high",
        dueDate: "2026-06-01",
        recurrence: "weekly",
      },
    });

    expect(createdTask.statusCode).toBe(201);
    expect(createdTask.json()).toMatchObject({
      id: "task-1",
      listId,
      title: "Water tomatoes",
      notes: "Use the rain barrel",
      priority: "HIGH",
      recurrence: "WEEKLY",
    });

    const listedTasks = await app.inject({ method: "GET", url: `/lists/${listId}/tasks` });
    expect(listedTasks.statusCode).toBe(200);
    expect(listedTasks.json()).toHaveLength(1);

    const completed = await app.inject({
      method: "PATCH",
      url: "/tasks/task-1/complete",
    });

    expect(completed.statusCode).toBe(200);
    expect(completed.json<{ completedAt: string | null }>().completedAt).toBeTruthy();
    expect(completed.json<{ nextTask: { dueDate: string } | null }>().nextTask?.dueDate).toContain("2026-06-08");

    await app.close();
  });

  it("returns 404 for tasks under a missing list", async () => {
    const app = await createTestApp();

    const response = await app.inject({
      method: "POST",
      url: "/lists/missing/tasks",
      payload: { title: "Impossible task" },
    });

    expect(response.statusCode).toBe(404);

    await app.close();
  });

  it("returns 404 when completing a missing task", async () => {
    const app = await createTestApp();

    const response = await app.inject({
      method: "PATCH",
      url: "/tasks/missing/complete",
    });

    expect(response.statusCode).toBe(404);

    await app.close();
  });

  it("does not create duplicate next tasks when completing an already completed recurring task", async () => {
    const app = await createTestApp();

    const list = await app.inject({
      method: "POST",
      url: "/lists",
      payload: { name: "Routines" },
    });
    const listId = list.json<{ id: string }>().id;

    const createdTask = await app.inject({
      method: "POST",
      url: `/lists/${listId}/tasks`,
      payload: {
        title: "Clean filter",
        dueDate: "2026-06-01",
        recurrence: "daily",
      },
    });
    const taskId = createdTask.json<{ id: string }>().id;

    const firstComplete = await app.inject({ method: "PATCH", url: `/tasks/${taskId}/complete` });
    expect(firstComplete.json<{ nextTask: { dueDate: string } | null }>().nextTask?.dueDate).toContain("2026-06-02");

    const secondComplete = await app.inject({ method: "PATCH", url: `/tasks/${taskId}/complete` });
    expect(secondComplete.json<{ nextTask: { dueDate: string } | null }>().nextTask).toBeNull();

    const tasks = await app.inject({ method: "GET", url: `/lists/${listId}/tasks` });
    expect(tasks.json()).toHaveLength(2);

    await app.close();
  });

  it("skips an open recurring task to the next due date", async () => {
    const app = await createTestApp();

    const list = await app.inject({
      method: "POST",
      url: "/lists",
      payload: { name: "Laundry" },
    });
    const listId = list.json<{ id: string }>().id;

    const createdTask = await app.inject({
      method: "POST",
      url: `/lists/${listId}/tasks`,
      payload: {
        title: "Wash towels",
        dueDate: "2026-06-01",
        recurrence: "weekly",
      },
    });
    const taskId = createdTask.json<{ id: string }>().id;

    const skipped = await app.inject({ method: "PATCH", url: `/tasks/${taskId}/skip-next` });
    expect(skipped.statusCode).toBe(200);
    expect(skipped.json<{ dueDate: string }>().dueDate).toContain("2026-06-08");

    const rejected = await app.inject({
      method: "POST",
      url: `/lists/${listId}/tasks`,
      payload: { title: "One-time note" },
    });
    const oneTimeTaskId = rejected.json<{ id: string }>().id;

    const oneTimeSkip = await app.inject({ method: "PATCH", url: `/tasks/${oneTimeTaskId}/skip-next` });
    expect(oneTimeSkip.statusCode).toBe(400);

    await app.close();
  });

  it("reopens and deletes tasks", async () => {
    const app = await createTestApp();

    const list = await app.inject({
      method: "POST",
      url: "/lists",
      payload: { name: "Kitchen" },
    });
    const listId = list.json<{ id: string }>().id;

    const createdTask = await app.inject({
      method: "POST",
      url: `/lists/${listId}/tasks`,
      payload: { title: "Unload dishwasher" },
    });
    const taskId = createdTask.json<{ id: string }>().id;

    await app.inject({ method: "PATCH", url: `/tasks/${taskId}/complete` });
    const reopened = await app.inject({ method: "PATCH", url: `/tasks/${taskId}/reopen` });

    expect(reopened.statusCode).toBe(200);
    expect(reopened.json<{ completedAt: string | null }>().completedAt).toBeNull();

    const deleted = await app.inject({ method: "DELETE", url: `/tasks/${taskId}` });
    expect(deleted.statusCode).toBe(204);

    const tasks = await app.inject({ method: "GET", url: `/lists/${listId}/tasks` });
    expect(tasks.json()).toHaveLength(0);

    await app.close();
  });

  it("updates task details", async () => {
    const app = await createTestApp();

    const list = await app.inject({
      method: "POST",
      url: "/lists",
      payload: { name: "Office" },
    });
    const listId = list.json<{ id: string }>().id;

    const createdTask = await app.inject({
      method: "POST",
      url: `/lists/${listId}/tasks`,
      payload: { title: "File papers" },
    });
    const taskId = createdTask.json<{ id: string }>().id;

    const updated = await app.inject({
      method: "PATCH",
      url: `/tasks/${taskId}`,
      payload: {
        title: "File tax papers",
        notes: "Folder A",
        priority: "high",
        dueDate: "2026-06-02",
        recurrence: "monthly",
      },
    });

    expect(updated.statusCode).toBe(200);
    expect(updated.json()).toMatchObject({
      id: taskId,
      title: "File tax papers",
      notes: "Folder A",
      priority: "HIGH",
      recurrence: "MONTHLY",
    });

    await app.close();
  });

  it("stores app configuration", async () => {
    const app = await createTestApp();

    const saved = await app.inject({
      method: "PUT",
      url: "/config/dashboard",
      payload: { value: { theme: "forest", language: "sk" } },
    });
    expect(saved.statusCode).toBe(200);

    const listed = await app.inject({ method: "GET", url: "/config" });
    expect(listed.statusCode).toBe(200);
    expect(listed.json()).toMatchObject({
      dashboard: { theme: "forest", language: "sk" },
    });

    await app.close();
  });

  it("creates ideas and reminders", async () => {
    const app = await createTestApp();

    const idea = await app.inject({
      method: "POST",
      url: "/ideas",
      payload: { text: "Plan one tiny improvement." },
    });
    expect(idea.statusCode).toBe(201);

    const reminder = await app.inject({
      method: "POST",
      url: "/reminders",
      payload: { title: "Stand up", remindAt: "2026-06-01T09:00:00.000Z" },
    });
    expect(reminder.statusCode).toBe(201);
    const reminderId = reminder.json<{ id: string }>().id;

    const fired = await app.inject({ method: "PATCH", url: `/reminders/${reminderId}/fire` });
    expect(fired.statusCode).toBe(200);
    expect(fired.json<{ firedAt: string | null }>().firedAt).toBeTruthy();

    const deleted = await app.inject({ method: "DELETE", url: `/reminders/${reminderId}` });
    expect(deleted.statusCode).toBe(204);

    const listedIdeas = await app.inject({ method: "GET", url: "/ideas" });
    expect(listedIdeas.json()).toMatchObject([{ id: "idea-1", text: "Plan one tiny improvement." }]);

    await app.close();
  });

  it("deletes lists and cascades tasks", async () => {
    const app = await createTestApp();

    const list = await app.inject({
      method: "POST",
      url: "/lists",
      payload: { name: "Errands" },
    });
    const listId = list.json<{ id: string }>().id;

    await app.inject({
      method: "POST",
      url: `/lists/${listId}/tasks`,
      payload: { title: "Buy soap" },
    });

    const deleted = await app.inject({ method: "DELETE", url: `/lists/${listId}` });
    expect(deleted.statusCode).toBe(204);

    const tasks = await app.inject({ method: "GET", url: `/lists/${listId}/tasks` });
    expect(tasks.statusCode).toBe(404);

    await app.close();
  });
});
