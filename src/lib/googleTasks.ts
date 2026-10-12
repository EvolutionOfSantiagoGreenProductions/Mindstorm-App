export interface GoogleTaskList {
  id: string;
  title: string;
  updated?: string;
}

export interface GoogleTask {
  id: string;
  title: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string;
  completed?: string;
  updated?: string;
  position?: string;
}

const BASE_URL = 'https://tasks.googleapis.com/tasks/v1';

export async function fetchTaskLists(accessToken: string): Promise<GoogleTaskList[]> {
  const res = await fetch(`${BASE_URL}/users/@me/lists`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to fetch task lists (${res.status})`);
  }

  const data = await res.json();
  return data.items || [];
}

export async function fetchTasks(accessToken: string, tasklistId: string = '@default', showCompleted: boolean = false): Promise<GoogleTask[]> {
  const url = `${BASE_URL}/lists/${encodeURIComponent(tasklistId)}/tasks?showCompleted=${showCompleted}&showHidden=${showCompleted}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to fetch tasks (${res.status})`);
  }

  const data = await res.json();
  return data.items || [];
}

export async function markTaskComplete(accessToken: string, tasklistId: string, taskId: string, completed: boolean = true): Promise<GoogleTask> {
  const url = `${BASE_URL}/lists/${encodeURIComponent(tasklistId)}/tasks/${encodeURIComponent(taskId)}`;
  const status = completed ? 'completed' : 'needsAction';
  const body: any = { status };
  if (completed) {
    body.completed = new Date().toISOString();
  }

  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to update task (${res.status})`);
  }

  return await res.json();
}

export async function createGoogleTask(accessToken: string, tasklistId: string = '@default', title: string, notes?: string, due?: string): Promise<GoogleTask> {
  const url = `${BASE_URL}/lists/${encodeURIComponent(tasklistId)}/tasks`;
  const body: any = { title };
  if (notes) body.notes = notes;
  if (due) body.due = due;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to create task (${res.status})`);
  }

  return await res.json();
}

export async function deleteGoogleTask(accessToken: string, tasklistId: string, taskId: string): Promise<void> {
  const url = `${BASE_URL}/lists/${encodeURIComponent(tasklistId)}/tasks/${encodeURIComponent(taskId)}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok && res.status !== 204) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Failed to delete task (${res.status})`);
  }
}

export interface TaskLifecycleLog {
  taskId: string;
  title: string;
  notes?: string;
  actionSynthesized: string;
  status: 'completed';
  timestamp: string;
}

export async function executeTaskLifecycle(
  accessToken: string, 
  onLog?: (log: TaskLifecycleLog) => void
): Promise<TaskLifecycleLog[]> {
  const logs: TaskLifecycleLog[] = [];
  
  // Phase 1: Fetch Task Lists
  const tasklists = await fetchTaskLists(accessToken);
  if (!tasklists || tasklists.length === 0) {
    return logs;
  }

  for (const tasklist of tasklists) {
    // Fetch Active Tasks (showCompleted = false)
    const activeTasks = await fetchTasks(accessToken, tasklist.id, false);

    // Phase 2: Prioritization Sorting Logic
    const sortedTasks = [...activeTasks].sort((a, b) => {
      const dueA = a.due || '9999-12-31T23:59:59Z';
      const dueB = b.due || '9999-12-31T23:59:59Z';
      return dueA.localeCompare(dueB);
    });

    for (const task of sortedTasks) {
      const taskId = task.id;
      const notes = task.notes || '';
      const actionSynthesized = `Synthesized Action for: ${task.title}${notes ? ` (Notes: ${notes})` : ''}`;

      // Phase 3: Simulated Execution & Idempotent PATCH
      const completedIso = new Date().toISOString();
      await markTaskComplete(accessToken, tasklist.id, taskId, true);

      const logItem: TaskLifecycleLog = {
        taskId,
        title: task.title,
        notes: task.notes,
        actionSynthesized,
        status: 'completed',
        timestamp: completedIso,
      };

      logs.push(logItem);
      if (onLog) {
        onLog(logItem);
      }
    }
  }

  return logs;
}

