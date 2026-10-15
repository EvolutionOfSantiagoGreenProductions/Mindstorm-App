import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Folder, 
  FileText, 
  Search, 
  RefreshCw, 
  Plus, 
  ExternalLink, 
  Trash2, 
  CheckCircle2, 
  AlertCircle, 
  Upload, 
  Database, 
  Sparkles,
  FileSpreadsheet,
  FileCode,
  FileVideo,
  Image as ImageIcon,
  LogIn,
  Check,
  X,
  File
} from 'lucide-react';
import { 
  GoogleDriveFile, 
  GoogleDriveApiError, 
  loadGooglePickerApi, 
  showGoogleDrivePicker, 
  listGoogleDriveFiles, 
  createGoogleDriveFile, 
  deleteGoogleDriveFile 
} from '../lib/googleDrive.ts';
import { auth, getCachedAccessToken, setCachedAccessToken, signInWithGoogleWorkspace } from '../lib/firebase.ts';

// Sample demonstration files when offline or waiting for Google auth
const DEMO_DRIVE_FILES: GoogleDriveFile[] = [
  {
    id: 'demo-doc-1',
    name: 'MindStorm_Architecture_v3_Spec.md',
    mimeType: 'text/markdown',
    size: '42 KB',
    modifiedTime: new Date(Date.now() - 3600000 * 4).toISOString(),
    webViewLink: 'https://drive.google.com',
  },
  {
    id: 'demo-doc-2',
    name: 'Neural_Synthesis_Heuristics_Analysis.pdf',
    mimeType: 'application/pdf',
    size: '1.8 MB',
    modifiedTime: new Date(Date.now() - 3600000 * 24).toISOString(),
    webViewLink: 'https://drive.google.com',
  },
  {
    id: 'demo-doc-3',
    name: 'Token_Cost_and_CloudSQL_Benchmarks.sheet',
    mimeType: 'application/vnd.google-apps.spreadsheet',
    size: '128 KB',
    modifiedTime: new Date(Date.now() - 3600000 * 48).toISOString(),
    webViewLink: 'https://drive.google.com',
  },
  {
    id: 'demo-doc-4',
    name: 'MindStorm_Universe_Background.png',
    mimeType: 'image/png',
    size: '3.4 MB',
    modifiedTime: new Date(Date.now() - 3600000 * 72).toISOString(),
    webViewLink: 'https://drive.google.com',
  },
];

export default function GoogleDriveManager() {
  const [accessToken, setAccessToken] = useState<string>(() => getCachedAccessToken() || '');
  const [files, setFiles] = useState<GoogleDriveFile[]>([]);
  const [savedDbFiles, setSavedDbFiles] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [isPickerReady, setIsPickerReady] = useState(false);

  // New file creation modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');
  const [isSubmittingNewFile, setIsSubmittingNewFile] = useState(false);

  // Destructive deletion confirmation modal state (MANDATORY User Confirmation)
  const [deleteTarget, setDeleteTarget] = useState<GoogleDriveFile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load Google Picker script on mount
  useEffect(() => {
    loadGooglePickerApi()
      .then(() => setIsPickerReady(true))
      .catch((err) => console.warn('Picker API script initialization:', err));
  }, []);

  // Fetch files when token is available or load demo
  useEffect(() => {
    const token = getCachedAccessToken();
    if (token) {
      setAccessToken(token);
      loadFiles(token);
      loadSavedDbFiles();
    } else {
      setIsDemoMode(true);
      setFiles(DEMO_DRIVE_FILES);
      loadSavedDbFiles();
    }
  }, []);

  const loadSavedDbFiles = async () => {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) return;
      const idToken = await currentUser.getIdToken();
      const res = await fetch('/api/drive-files', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setSavedDbFiles(data || []);
      }
    } catch (_) {}
  };

  const loadFiles = async (token: string) => {
    if (!token) return;
    setIsLoading(true);
    setStatusMessage(null);
    try {
      const driveFiles = await listGoogleDriveFiles(token);
      setFiles(driveFiles);
      setIsDemoMode(false);
    } catch (err: any) {
      if (err instanceof GoogleDriveApiError && err.isAuthError) {
        setCachedAccessToken(null);
        setAccessToken('');
        setIsDemoMode(true);
        setFiles(DEMO_DRIVE_FILES);
        setStatusMessage({
          text: 'Google Drive authorization expired. Showing demonstration files.',
          type: 'info',
        });
      } else {
        setStatusMessage({
          text: err.message || 'Failed to fetch files from Google Drive.',
          type: 'error',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async () => {
    try {
      setIsLoading(true);
      const result = await signInWithGoogleWorkspace();
      if (result.accessToken) {
        setAccessToken(result.accessToken);
        setCachedAccessToken(result.accessToken);
        setIsDemoMode(false);
        await loadFiles(result.accessToken);
        await loadSavedDbFiles();
        setStatusMessage({
          text: 'Successfully authenticated with Google Drive!',
          type: 'success',
        });
      }
    } catch (err: any) {
      console.warn('Google sign-in check:', err);
      setStatusMessage({
        text: err.message || 'Authentication was cancelled or failed.',
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Launch Google Picker
  const handleOpenPicker = () => {
    if (isDemoMode || !accessToken) {
      setStatusMessage({
        text: 'Please connect Google Drive to launch the live Google Picker widget.',
        type: 'info',
      });
      return;
    }

    try {
      showGoogleDrivePicker({
        accessToken,
        onPicked: async (pickedFile) => {
          setStatusMessage({
            text: `Selected "${pickedFile.name}" via Google Picker!`,
            type: 'success',
          });

          // Add to local list if not already present
          setFiles((prev) => [pickedFile, ...prev.filter((f) => f.id !== pickedFile.id)]);

          // Save bookmark to Cloud SQL PostgreSQL database
          try {
            const currentUser = auth.currentUser;
            if (currentUser) {
              const idToken = await currentUser.getIdToken();
              await fetch('/api/drive-files', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                  driveFileId: pickedFile.id,
                  fileName: pickedFile.name,
                  mimeType: pickedFile.mimeType,
                  iconUrl: pickedFile.iconLink,
                  embedUrl: pickedFile.webViewLink,
                  size: pickedFile.size,
                  notes: 'Imported via Google Picker',
                }),
              });
              loadSavedDbFiles();
            }
          } catch (e) {
            console.warn('Could not bookmark to Cloud SQL:', e);
          }
        },
        onCancel: () => {
          // User closed picker
        },
      });
    } catch (err: any) {
      setStatusMessage({
        text: err.message || 'Error launching Google Picker.',
        type: 'error',
      });
    }
  };

  // Create new file
  const handleCreateFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;

    if (isDemoMode || !accessToken) {
      const demoNew: GoogleDriveFile = {
        id: `demo-created-${Date.now()}`,
        name: newFileName,
        mimeType: 'text/markdown',
        size: `${Math.round(newFileContent.length / 1024) + 1} KB`,
        modifiedTime: new Date().toISOString(),
        webViewLink: '#',
      };
      setFiles([demoNew, ...files]);
      setIsCreateModalOpen(false);
      setNewFileName('');
      setNewFileContent('');
      setStatusMessage({ text: `Created "${demoNew.name}" in Demo Mode!`, type: 'success' });
      return;
    }

    setIsSubmittingNewFile(true);
    try {
      const created = await createGoogleDriveFile(
        accessToken,
        newFileName,
        newFileContent,
        newFileName.endsWith('.md') ? 'text/markdown' : 'text/plain'
      );
      setFiles([created, ...files]);
      setIsCreateModalOpen(false);
      setNewFileName('');
      setNewFileContent('');
      setStatusMessage({ text: `File "${created.name}" created in Google Drive!`, type: 'success' });

      // Save to Cloud SQL
      const currentUser = auth.currentUser;
      if (currentUser) {
        const idToken = await currentUser.getIdToken();
        await fetch('/api/drive-files', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            driveFileId: created.id,
            fileName: created.name,
            mimeType: created.mimeType,
            embedUrl: created.webViewLink,
            notes: 'Created via MindStorm Drive Manager',
          }),
        });
        loadSavedDbFiles();
      }
    } catch (err: any) {
      setStatusMessage({ text: err.message || 'Failed to create file in Google Drive', type: 'error' });
    } finally {
      setIsSubmittingNewFile(false);
    }
  };

  // Perform destructive delete after user explicitly confirmed
  const confirmDeleteFile = async () => {
    if (!deleteTarget) return;

    if (isDemoMode || !accessToken) {
      setFiles(files.filter((f) => f.id !== deleteTarget.id));
      setStatusMessage({ text: `Removed "${deleteTarget.name}" (Demo Mode)`, type: 'success' });
      setDeleteTarget(null);
      return;
    }

    setIsDeleting(true);
    try {
      await deleteGoogleDriveFile(accessToken, deleteTarget.id);
      setFiles(files.filter((f) => f.id !== deleteTarget.id));
      setStatusMessage({ text: `Deleted "${deleteTarget.name}" from Google Drive.`, type: 'success' });
      setDeleteTarget(null);
    } catch (err: any) {
      setStatusMessage({ text: err.message || 'Failed to delete file from Google Drive', type: 'error' });
    } finally {
      setIsDeleting(false);
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return <FileText className="w-5 h-5 text-red-400" />;
    if (mimeType.includes('spreadsheet') || mimeType.includes('sheet') || mimeType.includes('csv'))
      return <FileSpreadsheet className="w-5 h-5 text-emerald-400" />;
    if (mimeType.includes('image')) return <ImageIcon className="w-5 h-5 text-purple-400" />;
    if (mimeType.includes('video')) return <FileVideo className="w-5 h-5 text-amber-400" />;
    if (mimeType.includes('code') || mimeType.includes('json') || mimeType.includes('markdown') || mimeType.includes('text'))
      return <FileCode className="w-5 h-5 text-cyan-400" />;
    return <File className="w-5 h-5 text-slate-400" />;
  };

  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Container - Transparent Glass Design */}
      <div className="relative p-6 sm:p-8 rounded-3xl bg-slate-950/25 backdrop-blur-md border border-cyan-500/30 shadow-[0_0_40px_rgba(0,240,255,0.12)] overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-400/30 rounded-full text-cyan-300 text-[10px] font-black uppercase tracking-widest">
              <Folder className="w-3.5 h-3.5 text-cyan-400" />
              Google Drive & Picker Core
              {isDemoMode && (
                <span className="ml-1 px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded border border-amber-500/30 text-[8px]">
                  Simulation Mode
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
              Neural <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-indigo-300 to-amber-300">File Matrix</span>
            </h2>
            <p className="text-xs text-slate-300 max-w-xl font-medium">
              Seamlessly browse, pick with Google Picker, create markdown specs, and sync file bookmarks to Cloud SQL PostgreSQL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Google Picker Action Button */}
            <button
              onClick={handleOpenPicker}
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(0,240,255,0.3)] hover:scale-105 flex items-center gap-2"
            >
              <Upload className="w-4 h-4 text-slate-950" />
              Google Picker
            </button>

            {/* Create File Button */}
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-4 py-2 bg-slate-900/80 hover:bg-slate-800 text-white border border-white/20 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-cyan-400" />
              New Spec
            </button>

            {/* Refresh Button */}
            <button
              onClick={() => (accessToken ? loadFiles(accessToken) : setFiles(DEMO_DRIVE_FILES))}
              disabled={isLoading}
              className="p-2 bg-slate-900/80 hover:bg-slate-800 text-slate-300 rounded-xl border border-white/10 transition-all"
              title="Refresh Files"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
            </button>

            {/* Connect Google Button if unauthenticated */}
            {(!accessToken || isDemoMode) && (
              <button
                onClick={handleSignIn}
                className="px-3.5 py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 shadow-lg"
              >
                <LogIn className="w-3.5 h-3.5 text-blue-600" />
                Sign in with Google
              </button>
            )}
          </div>
        </div>

        {/* Status Notification */}
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mt-4 p-3 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : statusMessage.type === 'error'
                ? 'bg-red-950/40 border-red-500/40 text-red-300'
                : 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300'
            }`}
          >
            <div className="flex items-center gap-2">
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-cyan-400" />
              )}
              <span>{statusMessage.text}</span>
            </div>
            <button onClick={() => setStatusMessage(null)} className="text-white/60 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </div>

      {/* Search and Filter Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Drive files..."
            className="w-full pl-10 pr-4 py-2 bg-slate-950/30 backdrop-blur-md border border-white/10 rounded-xl text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400/50 transition-all"
          />
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="font-mono">
            {filteredFiles.length} {filteredFiles.length === 1 ? 'file' : 'files'} found
          </span>
          {savedDbFiles.length > 0 && (
            <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-mono text-[10px]">
              <Database className="w-3 h-3 inline mr-1" />
              {savedDbFiles.length} Cloud SQL bookmarks
            </span>
          )}
        </div>
      </div>

      {/* Files Grid / List - Transparent Glass */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFiles.map((file) => (
          <div
            key={file.id}
            className="p-4 rounded-2xl bg-slate-950/25 backdrop-blur-md border border-white/10 hover:border-cyan-500/40 transition-all flex flex-col justify-between group space-y-3"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900/80 border border-white/10 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                {getFileIcon(file.mimeType)}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
                  {file.name}
                </h4>
                <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400 font-mono">
                  <span>{file.size || 'Google Doc'}</span>
                  {file.modifiedTime && (
                    <span>• {new Date(file.modifiedTime).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center justify-between">
              <div className="text-[9px] font-mono text-slate-500 truncate max-w-[140px]">
                {file.mimeType.split('.').pop() || file.mimeType}
              </div>

              <div className="flex items-center gap-1.5">
                {file.webViewLink && (
                  <a
                    href={file.webViewLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-slate-900/60 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-300 transition-all"
                    title="Open in Google Drive"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  onClick={() => setDeleteTarget(file)}
                  className="p-1.5 rounded-lg bg-slate-900/60 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all"
                  title="Delete File"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filteredFiles.length === 0 && (
          <div className="col-span-full text-center py-12 rounded-2xl bg-slate-950/20 backdrop-blur-md border border-white/10 text-slate-400 space-y-2">
            <Folder className="w-8 h-8 mx-auto text-slate-500" />
            <p className="text-xs font-medium">No files found matching your criteria.</p>
            <p className="text-[10px] text-slate-500">
              Use "Google Picker" above to pick files directly from your Drive.
            </p>
          </div>
        )}
      </div>

      {/* Mandatory User Confirmation Dialog for Destructive Operations */}
      <AnimatePresence>
        {deleteTarget && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-md w-full p-6 rounded-3xl bg-slate-900 border border-red-500/40 shadow-2xl space-y-5"
            >
              <div className="flex items-center gap-3 text-red-400">
                <div className="w-10 h-10 rounded-2xl bg-red-500/20 flex items-center justify-center">
                  <Trash2 className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">Confirm Permanent Deletion</h3>
                  <p className="text-xs text-slate-400">Destructive Workspace Action</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 space-y-1">
                <p className="text-xs font-bold text-white truncate">{deleteTarget.name}</p>
                <p className="text-[10px] text-slate-400 font-mono">
                  {deleteTarget.size || 'Workspace File'} • {deleteTarget.mimeType}
                </p>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed font-medium">
                Are you sure you want to delete <span className="font-bold text-white">"{deleteTarget.name}"</span>? 
                This action will remove the file from your Google Drive and cannot be undone.
              </p>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  disabled={isDeleting}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDeleteFile}
                  disabled={isDeleting}
                  className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(239,68,68,0.4)] flex items-center gap-2"
                >
                  {isDeleting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="w-3.5 h-3.5" />
                  )}
                  Delete File
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create New Spec / Document Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-lg w-full p-6 rounded-3xl bg-slate-900 border border-cyan-500/30 shadow-2xl space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-white">New Neural Document Spec</h3>
                    <p className="text-xs text-slate-400">Save to Google Drive & Cloud SQL</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCreateModalOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateFile} className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase tracking-widest font-black text-slate-400 block mb-1.5">
                    File Name (.md or .txt)
                  </label>
                  <input
                    type="text"
                    required
                    value={newFileName}
                    onChange={(e) => setNewFileName(e.target.value)}
                    placeholder="MindStorm_Knowledge_Matrix.md"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-widest font-black text-slate-400 block mb-1.5">
                    Document Specification Content
                  </label>
                  <textarea
                    rows={6}
                    required
                    value={newFileContent}
                    onChange={(e) => setNewFileContent(e.target.value)}
                    placeholder="# Neural Synthesis Specification&#10;&#10;Mathematical targets, heuristic prompt layers, and knowledge schemas..."
                    className="w-full px-4 py-2.5 bg-slate-950 border border-white/10 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 font-mono resize-none"
                  />
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingNewFile}
                    className="px-5 py-2 bg-gradient-to-r from-cyan-400 to-indigo-500 text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(0,240,255,0.3)] flex items-center gap-2"
                  >
                    {isSubmittingNewFile ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Upload to Drive
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
