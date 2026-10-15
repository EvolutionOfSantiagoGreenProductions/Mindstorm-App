import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckSquare, 
  Square, 
  Plus, 
  RefreshCw, 
  Trash2, 
  Calendar, 
  ListTodo, 
  AlertCircle, 
  CheckCircle2, 
  LogOut, 
  Key, 
  Sparkles,
  Filter,
  Play,
  Terminal,
  Cpu
} from 'lucide-react';
import { 
  fetchTaskLists, 
  fetchTasks, 
  markTaskComplete, 
  createGoogleTask, 
  deleteGoogleTask,
  executeTaskLifecycle,
  GoogleTask, 
  GoogleTaskList,
  TaskLifecycleLog,
  GoogleTasksApiError
} from '../lib/googleTasks';
import { auth, getCachedAccessToken, setCachedAccessToken, signInWithGoogleWorkspace } from '../lib/firebase';


const INITIAL_DEMO_TASKS: GoogleTask[] = [
  {
    id: 'demo-task-1',
    title: 'Calibrate Quantum Cortex Bio-Frequencies',
    notes: 'Harmonize neural logic gates across synaptic pathways',
    status: 'needsAction',
    due: new Date(Date.now() + 86400000).toISOString(),
    updated: new Date().toISOString(),
  },
  {
    id: 'demo-task-2',
    title: 'Deploy Real-Time Document Enrichment Pipeline',
    notes: 'Connect MindStorm video vector intelligence into workspace stream',
    status: 'needsAction',
    due: new Date(Date.now() + 172800000).toISOString(),
    updated: new Date().toISOString(),
  },
  {
    id: 'demo-task-3',
    title: 'Audit Double Helix Quantum Memory Bandwidth',
    notes: 'Verify luminous chrome transparency and unobstructed backdrop',
    status: 'completed',
    completed: new Date().toISOString(),
    updated: new Date().toISOString(),
  },
];

export default function TaskManager() {
  const [accessToken, setAccessToken] = useState<string>(() => {
    return getCachedAccessToken() || '';
  });
  
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => {
    return !getCachedAccessToken();
  });

  const [taskLists, setTaskLists] = useState<GoogleTaskList[]>([
    { id: '@default', title: 'Brainstorm Tasks' }
  ]);
  const [selectedListId, setSelectedListId] = useState<string>('@default');
  const [tasks, setTasks] = useState<GoogleTask[]>(INITIAL_DEMO_TASKS);
  const [showCompleted, setShowCompleted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Lifecycle execution state
  const [isExecutingLifecycle, setIsExecutingLifecycle] = useState(false);
  const [lifecycleLogs, setLifecycleLogs] = useState<TaskLifecycleLog[]>([]);
  const [showLifecycleTerminal, setShowLifecycleTerminal] = useState(false);

  // New Task state
  const [newTitle, setNewTitle] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [newDue, setNewDue] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [showTokenInput, setShowTokenInput] = useState(false);
  const [manualToken, setManualToken] = useState('');

  const purgeInvalidToken = (message: string) => {
    setCachedAccessToken(null);
    setAccessToken('');
    setIsDemoMode(true);
    setTasks(INITIAL_DEMO_TASKS);
    setTaskLists([{ id: '@default', title: 'Brainstorm Tasks (Sample)' }]);
    setError(message);
  };

  // Auto load task lists if token exists
  useEffect(() => {
    if (accessToken && !isDemoMode) {
      loadTaskListsAndTasks(accessToken, selectedListId, showCompleted);
    }
  }, [accessToken, showCompleted]);

  const loadTaskListsAndTasks = async (token: string, listId: string, completed: boolean) => {
    if (!token || isDemoMode) return;
    setLoading(true);
    setError(null);
    try {
      const lists = await fetchTaskLists(token);
      setTaskLists(lists.length > 0 ? lists : [{ id: '@default', title: 'Primary Tasks' }]);
      const activeList = lists.length > 0 && listId === '@default' ? lists[0].id : listId;
      setSelectedListId(activeList);

      const items = await fetchTasks(token, activeList, completed);
      setTasks(items);
    } catch (err: unknown) {
      const isAuthErr = 
        err instanceof GoogleTasksApiError && err.isAuthError ||
        (err as { status?: number })?.status === 401 ||
        (err as { status?: number })?.status === 403 ||
        String((err as { message?: string })?.message || '').toLowerCase().includes('authentication') ||
        String((err as { message?: string })?.message || '').toLowerCase().includes('unauthenticated') ||
        String((err as { message?: string })?.message || '').toLowerCase().includes('invalid credential');

      if (isAuthErr) {
        purgeInvalidToken('Google Tasks session expired or token is invalid. Showing interactive demo tasks.');
      } else {
        console.warn('Google Tasks load error:', (err as { message?: string })?.message || err);
        setError((err as { message?: string })?.message || 'Failed to sync with Google Tasks API.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleConnectGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithGoogleWorkspace();
      const token = result.accessToken;

      if (token) {
        setAccessToken(token);
        setCachedAccessToken(token);
        setIsDemoMode(false);
        showToast('Successfully connected to Google Tasks!');
        await loadTaskListsAndTasks(token, '@default', showCompleted);
      } else {
        throw new Error('Google OAuth token was not returned in the login response.');
      }
    } catch (err: unknown) {
      console.warn('OAuth sign-in notice:', (err as { message?: string })?.message || err);
      setError((err as { message?: string })?.message || 'OAuth sign-in could not be completed. You can paste a token or continue in Demo Mode.');
      setShowTokenInput(true);
    } finally {
      setLoading(false);
    }
  };

  const handleManualTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualToken.trim()) return;
    const token = manualToken.trim();
    setAccessToken(token);
    setCachedAccessToken(token);
    setIsDemoMode(false);
    setShowTokenInput(false);
    setManualToken('');
    showToast('Saved OAuth access token.');
    loadTaskListsAndTasks(token, selectedListId, showCompleted);
  };

  const handleDisconnect = () => {
    purgeInvalidToken('Disconnected from Google Tasks. Switched to demo mode.');
    showToast('Disconnected from Google Tasks.');
  };

  const handleToggleTaskComplete = async (taskId: string, currentStatus: 'needsAction' | 'completed') => {
    const isNowComplete = currentStatus !== 'completed';

    // Optimistic UI update
    setTasks(prev => prev.map(t => t.id === taskId ? { 
      ...t, 
      status: isNowComplete ? 'completed' : 'needsAction',
      completed: isNowComplete ? new Date().toISOString() : undefined 
    } : t));

    if (isDemoMode || !accessToken) {
      showToast(isNowComplete ? 'Marked task complete (Demo Mode)' : 'Reopened task (Demo Mode)');
      return;
    }

    try {
      await markTaskComplete(accessToken, selectedListId, taskId, isNowComplete);
      showToast(isNowComplete ? 'Marked task as complete in Google Tasks!' : 'Reopened task in Google Tasks.');
    } catch (err: unknown) {
      const isAuthErr = 
        err instanceof GoogleTasksApiError && err.isAuthError ||
        (err as { status?: number })?.status === 401 ||
        String((err as { message?: string })?.message || '').toLowerCase().includes('authentication');

      if (isAuthErr) {
        purgeInvalidToken('Google Tasks session expired. Marked task in local mode.');
      } else {
        console.warn('Failed to update task:', (err as { message?: string })?.message || err);
        setError(`Failed to update task: ${(err as { message?: string })?.message}`);
        // Revert optimistic update
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: currentStatus } : t));
      }
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setIsAdding(true);

    if (isDemoMode || !accessToken) {
      const demoCreated: GoogleTask = {
        id: `demo-task-${Date.now()}`,
        title: newTitle.trim(),
        notes: newNotes.trim() || undefined,
        status: 'needsAction',
        due: newDue ? new Date(newDue).toISOString() : undefined,
        updated: new Date().toISOString(),
      };
      setTasks(prev => [demoCreated, ...prev]);
      setNewTitle('');
      setNewNotes('');
      setNewDue('');
      showToast('Created task in Brainstorm Task Center (Demo Mode)!');
      setIsAdding(false);
      return;
    }

    try {
      const created = await createGoogleTask(
        accessToken, 
        selectedListId, 
        newTitle.trim(), 
        newNotes.trim() || undefined,
        newDue ? new Date(newDue).toISOString() : undefined
      );
      setTasks(prev => [created, ...prev]);
      setNewTitle('');
      setNewNotes('');
      setNewDue('');
      showToast('New Google Task created successfully!');
    } catch (err: unknown) {
      const isAuthErr = 
        err instanceof GoogleTasksApiError && err.isAuthError ||
        (err as { status?: number })?.status === 401 ||
        String((err as { message?: string })?.message || '').toLowerCase().includes('authentication');

      if (isAuthErr) {
        purgeInvalidToken('Session expired. Task added locally.');
        const fallbackCreated: GoogleTask = {
          id: `demo-task-${Date.now()}`,
          title: newTitle.trim(),
          notes: newNotes.trim() || undefined,
          status: 'needsAction',
          due: newDue ? new Date(newDue).toISOString() : undefined,
          updated: new Date().toISOString(),
        };
        setTasks(prev => [fallbackCreated, ...prev]);
        setNewTitle('');
        setNewNotes('');
        setNewDue('');
      } else {
        console.warn('Failed to create task:', (err as { message?: string })?.message || err);
        setError(`Failed to create task: ${(err as { message?: string })?.message}`);
      }
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    const original = [...tasks];
    setTasks(prev => prev.filter(t => t.id !== taskId));

    if (isDemoMode || !accessToken) {
      showToast('Task removed.');
      return;
    }

    try {
      await deleteGoogleTask(accessToken, selectedListId, taskId);
      showToast('Task removed from Google Tasks.');
    } catch (err: unknown) {
      const isAuthErr = 
        err instanceof GoogleTasksApiError && err.isAuthError ||
        (err as { status?: number })?.status === 401;

      if (isAuthErr) {
        purgeInvalidToken('Session expired. Removed task locally.');
      } else {
        console.warn('Failed to delete task:', (err as { message?: string })?.message || err);
        setError(`Failed to delete task: ${(err as { message?: string })?.message}`);
        setTasks(original);
      }
    }
  };

  const handleRunLifecycle = async () => {
    setIsExecutingLifecycle(true);
    setShowLifecycleTerminal(true);
    setLifecycleLogs([]);
    setError(null);

    if (isDemoMode || !accessToken) {
      // Simulate lifecycle execution across demo tasks
      const activeTasks = tasks.filter(t => t.status === 'needsAction');
      if (activeTasks.length === 0) {
        setIsExecutingLifecycle(false);
        showToast('No active tasks to process.');
        return;
      }

      for (let i = 0; i < activeTasks.length; i++) {
        const task = activeTasks[i];
        await new Promise(r => setTimeout(r, 600));
        const timestamp = new Date().toISOString();
        const logItem: TaskLifecycleLog = {
          taskId: task.id,
          title: task.title,
          notes: task.notes,
          actionSynthesized: `Synthesized Action for: ${task.title}${task.notes ? ` (${task.notes})` : ''}`,
          status: 'completed',
          timestamp
        };
        setLifecycleLogs(prev => [...prev, logItem]);
        setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: 'completed', completed: timestamp } : t));
      }

      setIsExecutingLifecycle(false);
      showToast(`Lifecycle execution complete! ${activeTasks.length} task(s) processed.`);
      return;
    }

    try {
      const results = await executeTaskLifecycle(accessToken, (newLog) => {
        setLifecycleLogs(prev => [...prev, newLog]);
      });
      showToast(`Lifecycle execution complete! ${results.length} task(s) processed and PATCHed.`);
      await loadTaskListsAndTasks(accessToken, selectedListId, showCompleted);
    } catch (err: unknown) {
      const isAuthErr = 
        err instanceof GoogleTasksApiError && err.isAuthError ||
        (err as { status?: number })?.status === 401;

      if (isAuthErr) {
        purgeInvalidToken('Google Tasks session expired. Please reconnect.');
      } else {
        console.warn('Lifecycle execution notice:', (err as { message?: string })?.message || err);
        setError(`Lifecycle execution failed: ${(err as { message?: string })?.message}`);
      }
    } finally {
      setIsExecutingLifecycle(false);
    }
  };

  const handleSelectList = (listId: string) => {
    setSelectedListId(listId);
    if (accessToken && !isDemoMode) {
      loadTaskListsAndTasks(accessToken, listId, showCompleted);
    }
  };

  const showToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(null), 3500);
  };

  const activeCount = tasks.filter(t => t.status === 'needsAction').length;
  const completedCount = tasks.filter(t => t.status === 'completed').length;

  return (
    <div className="chrome-card rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden space-y-6 text-slate-100 border border-white/10 bg-slate-950/30 backdrop-blur-xl">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-400/30 rounded-full text-indigo-300 text-[10px] font-black uppercase tracking-widest mb-2">
            <CheckSquare className="w-3.5 h-3.5 text-indigo-400" />
            Google Workspace Integration
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
            Google Tasks <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-400">Command Center</span>
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-1">
            Manage active Google Tasks, mark items as complete, or dispatch AI action items directly to Google Workspace.
          </p>
        </div>

        {/* Connection Status & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {accessToken && !isDemoMode ? (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Google Tasks Connected
              </div>

              <button 
                onClick={handleRunLifecycle}
                disabled={isExecutingLifecycle || loading}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50"
                title="Execute automated task lifecycle (prioritize, synthesize, and PATCH complete)"
              >
                {isExecutingLifecycle ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-slate-950" />
                )}
                Run Lifecycle
              </button>

              <button 
                onClick={() => loadTaskListsAndTasks(accessToken, selectedListId, showCompleted)}
                disabled={loading}
                className="p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-white transition-all border border-white/10"
                title="Refresh Tasks"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
              </button>

              <button 
                onClick={handleDisconnect}
                className="px-3 py-1.5 rounded-xl bg-slate-900/60 hover:bg-red-500/20 text-slate-400 hover:text-red-300 border border-white/10 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Disconnect
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <button 
                onClick={handleRunLifecycle}
                disabled={isExecutingLifecycle}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50"
                title="Simulate automated task lifecycle execution"
              >
                {isExecutingLifecycle ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-slate-950" />
                )}
                Run Lifecycle Demo
              </button>

              <button 
                onClick={handleConnectGoogle}
                disabled={loading}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 text-white font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all shadow-md flex items-center gap-1.5"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                Connect Google Tasks
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mode Banner */}
      {isDemoMode && (
        <div className="px-4 py-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-cyan-300 font-medium">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <span>Interactive Demo Mode: You can create, complete, and run lifecycles on cognitive brainstorm tasks without signing in.</span>
          </div>
          <button 
            onClick={handleConnectGoogle}
            className="text-cyan-400 font-bold underline hover:text-cyan-200 uppercase text-[10px]"
          >
            Connect Real Account
          </button>
        </div>
      )}

      {/* Toast Notifications */}
      <AnimatePresence>
        {successMessage && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {successMessage}
          </motion.div>
        )}
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-300 text-xs font-bold flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 flex-none" />
              <span>{error}</span>
            </div>
            {(!accessToken || isDemoMode) && (
              <button 
                onClick={() => setShowTokenInput(!showTokenInput)}
                className="text-[10px] underline hover:text-white uppercase font-black"
              >
                Manual Token Entry
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manual Token Input Modal / Accordion */}
      {showTokenInput && (
        <form onSubmit={handleManualTokenSubmit} className="p-4 rounded-2xl bg-slate-950/40 backdrop-blur-md border border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
            <Key className="w-4 h-4" /> Enter Google OAuth Access Token Directly
          </div>
          <p className="text-[11px] text-slate-400">
            If popup blocker prevents OAuth, paste an access token with scope <code className="text-cyan-300">https://www.googleapis.com/auth/tasks</code>.
          </p>
          <div className="flex gap-2">
            <input 
              type="password"
              value={manualToken}
              onChange={(e) => setManualToken(e.target.value)}
              placeholder="ya29.a0A..."
              className="flex-1 bg-slate-950/50 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
            <button type="submit" className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs rounded-xl">
              Save Token
            </button>
          </div>
        </form>
      )}

      {/* Lifecycle Execution Terminal */}
      {showLifecycleTerminal && (
        <div className="p-4 rounded-2xl bg-slate-950/40 backdrop-blur-md border border-white/10 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between text-slate-400 border-b border-white/10 pb-2">
            <div className="flex items-center gap-2 font-bold text-cyan-400">
              <Terminal className="w-4 h-4" /> Google Tasks Automated Lifecycle Execution Terminal
            </div>
            <button 
              onClick={() => setShowLifecycleTerminal(false)}
              className="text-[10px] uppercase font-bold hover:text-white"
            >
              Close Console
            </button>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-2 scrollbar-thin text-slate-300 text-[11px]">
            {isExecutingLifecycle && (
              <div className="text-amber-400 flex items-center gap-2 animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Phase 1 & 2: Prioritizing active tasks by urgency and analyzing neural notes...
              </div>
            )}
            {lifecycleLogs.map((log, index) => (
              <div key={index} className="p-2 rounded bg-slate-900/80 border border-white/10 space-y-0.5">
                <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  [Phase 3] {log.actionSynthesized}
                </div>
                <div className="text-slate-500 text-[10px] pl-5">
                  Idempotent execution completed at {new Date(log.timestamp).toLocaleTimeString()} (Task ID: {log.taskId})
                </div>
              </div>
            ))}
            {!isExecutingLifecycle && lifecycleLogs.length === 0 && (
              <div className="text-slate-500 italic py-2">
                No active tasks were found requiring automated lifecycle execution.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Task Dashboard Area */}
      <div className="space-y-6">
        {/* Task Lists Bar & Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950/35 backdrop-blur-md p-3 rounded-2xl border border-white/10">
          {/* List Selector */}
          <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 sm:pb-0">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest pl-2 flex items-center gap-1">
              <ListTodo className="w-3.5 h-3.5 text-cyan-400" /> List:
            </span>
            {taskLists.map(list => (
              <button
                key={list.id}
                onClick={() => handleSelectList(list.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedListId === list.id 
                    ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 shadow-md' 
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-white/10'
                }`}
              >
                {list.title}
              </button>
            ))}
          </div>

          {/* Filter Toggle */}
          <div className="flex items-center gap-2 border-t sm:border-t-0 border-white/10 pt-2 sm:pt-0">
            <button 
              onClick={() => setShowCompleted(!showCompleted)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border transition-all ${
                showCompleted 
                  ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' 
                  : 'bg-slate-900/60 text-slate-400 border-white/10 hover:text-white'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              {showCompleted ? 'Showing All (Completed)' : 'Active Tasks Only'}
            </button>
          </div>
        </div>

        {/* Create New Task Bar */}
        <form onSubmit={handleCreateTask} className="p-4 rounded-2xl bg-slate-950/30 backdrop-blur-md border border-white/10 space-y-3">
          <div className="flex items-center gap-2">
            <input 
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="+ Add a new task (auto-syncs to Google Tasks if connected)..."
              className="flex-1 bg-slate-950/40 border border-white/10 focus:border-cyan-500/50 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-all backdrop-blur-sm"
            />
            <button 
              type="submit"
              disabled={!newTitle.trim() || isAdding}
              className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider transition-all disabled:opacity-40 flex items-center gap-1.5 shadow-md"
            >
              {isAdding ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-4 h-4" />}
              Add Task
            </button>
          </div>

          {newTitle.trim() && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid sm:grid-cols-2 gap-3 pt-1">
              <input 
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Optional task details or notes..."
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
              />
              <input 
                type="date"
                value={newDue}
                onChange={(e) => setNewDue(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
              />
            </motion.div>
          )}
        </form>

        {/* Active Tasks List */}
        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs text-slate-400 font-mono font-bold px-1">
            <span>ACTIVE TASKS ({activeCount})</span>
            {showCompleted && <span>COMPLETED ({completedCount})</span>}
          </div>

          {loading && tasks.length === 0 ? (
            <div className="p-8 text-center text-slate-500 font-mono text-xs flex items-center justify-center gap-2 bg-slate-950/40 rounded-2xl border border-white/10">
              <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
              Synchronizing Google Tasks...
            </div>
          ) : tasks.length === 0 ? (
            <div className="p-8 text-center text-slate-500 font-mono text-xs bg-slate-950/40 rounded-2xl border border-white/10">
              No tasks found in this list. Use the input above to dispatch a task!
            </div>
          ) : (
            <div className="space-y-2.5">
              {tasks.map((task) => {
                const isDone = task.status === 'completed';
                return (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 backdrop-blur-md ${
                      isDone 
                        ? 'bg-slate-950/25 border-white/5 text-slate-500 opacity-60' 
                        : 'bg-slate-950/35 border-white/10 hover:border-cyan-500/40 text-slate-100 shadow-md'
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      {/* Checkbox Complete Trigger */}
                      <button
                        onClick={() => handleToggleTaskComplete(task.id, task.status)}
                        className={`mt-0.5 p-1 rounded-lg transition-all ${
                          isDone 
                            ? 'text-emerald-400 hover:text-emerald-300' 
                            : 'text-slate-500 hover:text-cyan-400'
                        }`}
                        title={isDone ? 'Mark as incomplete' : 'Mark as complete in Google Tasks'}
                      >
                        {isDone ? (
                          <CheckSquare className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>

                      <div className="space-y-1 flex-1 min-w-0">
                        <p className={`text-xs font-bold leading-relaxed ${isDone ? 'line-through text-slate-500' : 'text-slate-100'}`}>
                          {task.title}
                        </p>

                        {task.notes && (
                          <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                            {task.notes}
                          </p>
                        )}

                        {task.due && (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-white/10 text-[10px] text-amber-400 font-mono">
                            <Calendar className="w-3 h-3" />
                            <span>Due: {new Date(task.due).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Right Action Menu */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="p-1.5 rounded-lg text-slate-600 hover:text-rose-400 hover:bg-slate-900 transition-all"
                        title="Delete Task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
