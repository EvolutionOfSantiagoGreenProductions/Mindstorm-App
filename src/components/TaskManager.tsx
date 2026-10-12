import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckSquare, 
  Square, 
  Plus, 
  RefreshCw, 
  ListTodo, 
  Calendar, 
  Clock, 
  Trash2, 
  Key, 
  ExternalLink, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  LogOut,
  ChevronRight,
  Filter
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
  TaskLifecycleLog 
} from '../lib/googleTasks';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { Play, Terminal } from 'lucide-react';

export default function TaskManager() {
  const [accessToken, setAccessToken] = useState<string>(() => {
    return localStorage.getItem('mindstorm_gtasks_token') || '';
  });
  
  const [taskLists, setTaskLists] = useState<GoogleTaskList[]>([]);
  const [selectedListId, setSelectedListId] = useState<string>('@default');
  const [tasks, setTasks] = useState<GoogleTask[]>([]);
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


  // Auto load task lists if token exists
  useEffect(() => {
    if (accessToken) {
      loadTaskListsAndTasks(accessToken, selectedListId, showCompleted);
    }
  }, [accessToken, showCompleted]);

  const loadTaskListsAndTasks = async (token: string, listId: string, completed: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const lists = await fetchTaskLists(token);
      setTaskLists(lists);
      const activeList = lists.length > 0 && listId === '@default' ? lists[0].id : listId;
      setSelectedListId(activeList);

      const items = await fetchTasks(token, activeList, completed);
      setTasks(items);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to authenticate with Google Tasks API.');
    } finally {
      setLoading(false);
    }
  };

  const handleConnectGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/tasks');
      provider.addScope('https://www.googleapis.com/auth/tasks.readonly');
      
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;

      if (token) {
        setAccessToken(token);
        localStorage.setItem('mindstorm_gtasks_token', token);
        showToast('Successfully connected to Google Tasks!');
        await loadTaskListsAndTasks(token, '@default', showCompleted);
      } else {
        throw new Error('Google OAuth token was not returned in the login response.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'OAuth sign-in failed. You can also paste an OAuth token manually.');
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
    localStorage.setItem('mindstorm_gtasks_token', token);
    setShowTokenInput(false);
    setManualToken('');
    showToast('Saved OAuth access token.');
    loadTaskListsAndTasks(token, selectedListId, showCompleted);
  };

  const handleDisconnect = () => {
    setAccessToken('');
    localStorage.removeItem('mindstorm_gtasks_token');
    setTasks([]);
    setTaskLists([]);
    showToast('Disconnected from Google Tasks.');
  };

  const handleToggleTaskComplete = async (taskId: string, currentStatus: 'needsAction' | 'completed') => {
    if (!accessToken) return;
    const isNowComplete = currentStatus !== 'completed';

    // Optimistic UI update
    setTasks(prev => prev.map(t => t.id === taskId ? { 
      ...t, 
      status: isNowComplete ? 'completed' : 'needsAction',
      completed: isNowComplete ? new Date().toISOString() : undefined 
    } : t));

    try {
      await markTaskComplete(accessToken, selectedListId, taskId, isNowComplete);
      showToast(isNowComplete ? 'Marked task as complete in Google Tasks!' : 'Reopened task in Google Tasks.');
    } catch (err: any) {
      console.error(err);
      setError(`Failed to update task: ${err.message}`);
      // Revert optimistic update
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: currentStatus } : t));
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !accessToken) return;

    setIsAdding(true);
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
    } catch (err: any) {
      console.error(err);
      setError(`Failed to create task: ${err.message}`);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!accessToken) return;
    const original = [...tasks];
    setTasks(prev => prev.filter(t => t.id !== taskId));
    try {
      await deleteGoogleTask(accessToken, selectedListId, taskId);
      showToast('Task removed from Google Tasks.');
    } catch (err: any) {
      console.error(err);
      setError(`Failed to delete task: ${err.message}`);
      setTasks(original);
    }
  };

  const handleRunLifecycle = async () => {
    if (!accessToken) return;
    setIsExecutingLifecycle(true);
    setShowLifecycleTerminal(true);
    setLifecycleLogs([]);
    setError(null);
    try {
      const results = await executeTaskLifecycle(accessToken, (newLog) => {
        setLifecycleLogs(prev => [...prev, newLog]);
      });
      showToast(`Lifecycle execution complete! ${results.length} task(s) processed and PATCHed.`);
      await loadTaskListsAndTasks(accessToken, selectedListId, showCompleted);
    } catch (err: any) {
      console.error(err);
      setError(`Lifecycle execution failed: ${err.message}`);
    } finally {
      setIsExecutingLifecycle(false);
    }
  };

  const handleSelectList = (listId: string) => {
    setSelectedListId(listId);
    if (accessToken) {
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
            View active Google Tasks, mark items as complete, or dispatch AI action items directly to Google Workspace.
          </p>
        </div>

        {/* Connection Status & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          {accessToken ? (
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
                Run Lifecycle Execution
              </button>

              <button 
                onClick={() => loadTaskListsAndTasks(accessToken, selectedListId, showCompleted)}
                disabled={loading}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700"
                title="Refresh Tasks"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-cyan-400' : ''}`} />
              </button>

              <button 
                onClick={handleDisconnect}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-300 border border-slate-700 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" /> Disconnect
              </button>
            </>
          ) : (

            <button 
              onClick={handleConnectGoogle}
              disabled={loading}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 text-white font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all shadow-[0_0_20px_rgba(99,102,241,0.4)] flex items-center gap-2"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Connect Google Tasks
            </button>
          )}
        </div>
      </div>

      {/* Toast Notifications */}
      <AnimatePresence>
        {successMessage && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {successMessage}
          </motion.div>
        )}
        {error && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-none" />
              <span>{error}</span>
            </div>
            {!accessToken && (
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
          <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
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
                Phase 1 & 2: Fetching active tasks and sorting by due date priority...
              </div>
            )}
            {lifecycleLogs.map((log, index) => (
              <div key={index} className="p-2 rounded bg-slate-900/80 border border-slate-800/80 space-y-0.5">
                <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  [Phase 3] {log.actionSynthesized}
                </div>
                <div className="text-slate-500 text-[10px] pl-5">
                  Idempotent PATCH completed at {new Date(log.timestamp).toLocaleTimeString()} (Task ID: {log.taskId})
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
      {!accessToken ? (
        <div className="text-center py-12 px-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center mx-auto text-indigo-400">
            <ListTodo className="w-6 h-6" />
          </div>
          <h3 className="text-base font-black text-white uppercase">Google Tasks Authorization Required</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Connect your Google account to fetch active tasks, complete items, and synchronize AI action items in real-time.
          </p>
          <div className="pt-2 flex justify-center gap-3">
            <button 
              onClick={handleConnectGoogle}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-lg"
            >
              Sign In with Google
            </button>
            <button 
              onClick={() => setShowTokenInput(!showTokenInput)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all"
            >
              Paste Access Token
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Task Lists Bar & Filters */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950/35 backdrop-blur-md p-3 rounded-2xl border border-white/10">
            {/* List Selector */}
            <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1 sm:pb-0">
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest pl-2 flex items-center gap-1">
                <ListTodo className="w-3.5 h-3.5 text-cyan-400" /> List:
              </span>
              {taskLists.length === 0 ? (
                <span className="text-xs text-slate-400 px-2">Default Task List</span>
              ) : (
                taskLists.map(list => (
                  <button
                    key={list.id}
                    onClick={() => handleSelectList(list.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      selectedListId === list.id 
                        ? 'bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 shadow-md' 
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {list.title}
                  </button>
                ))
              )}
            </div>

            {/* Filter Toggle */}
            <div className="flex items-center gap-2 border-t sm:border-t-0 border-slate-800 pt-2 sm:pt-0">
              <button 
                onClick={() => setShowCompleted(!showCompleted)}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border transition-all ${
                  showCompleted 
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40' 
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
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
                placeholder="+ Add a new task directly to Google Tasks..."
                className="flex-1 bg-slate-950/40 border border-white/10 focus:border-cyan-500/50 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-all backdrop-blur-sm"
              />
              <button 
                type="submit"
                disabled={!newTitle.trim() || isAdding}
                className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs uppercase tracking-wider transition-all disabled:opacity-40 flex items-center gap-1.5"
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
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
                />
                <input 
                  type="date"
                  value={newDue}
                  onChange={(e) => setNewDue(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
                />
              </motion.div>
            )}
          </form>

          {/* Active Tasks List */}
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs text-slate-400 font-mono font-bold px-1">
              <span>ACTIVE GOOGLE TASKS ({activeCount})</span>
              {showCompleted && <span>COMPLETED ({completedCount})</span>}
            </div>

            {loading && tasks.length === 0 ? (
              <div className="p-8 text-center text-slate-500 font-mono text-xs flex items-center justify-center gap-2 bg-slate-950/40 rounded-2xl border border-slate-800">
                <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                Synchronizing Google Tasks...
              </div>
            ) : tasks.length === 0 ? (
              <div className="p-8 text-center text-slate-500 font-mono text-xs bg-slate-950/40 rounded-2xl border border-slate-800">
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
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] text-amber-400 font-mono">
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
                          title="Delete Google Task"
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
      )}
    </div>
  );
}
