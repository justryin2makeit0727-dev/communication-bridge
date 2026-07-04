import React, { useState } from 'react';
import { X, Cloud, ShieldCheck, Download, Upload, Check, RefreshCw, Smartphone, HardDrive } from 'lucide-react';
import { SyncState } from '../types';
import { createBackupJson, restoreBackupJson } from '../utils/storage';

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  syncState: SyncState;
  onUpdateSyncState: (state: SyncState) => void;
  onBackupRestored: () => void;
  cloudSyncId: string;
  onUpdateCloudSyncId: (id: string) => void;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  isOpen,
  onClose,
  syncState,
  onUpdateSyncState,
  onBackupRestored,
  cloudSyncId,
  onUpdateCloudSyncId,
}) => {
  const [syncInput, setSyncInput] = useState(cloudSyncId);
  const [isSyncingNow, setIsSyncingNow] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleConnectSync = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSyncingNow(true);
    onUpdateSyncState('syncing');
    
    setTimeout(() => {
      onUpdateCloudSyncId(syncInput);
      onUpdateSyncState('synced');
      setIsSyncingNow(false);
    }, 1200);
  };

  const handleExportBackup = () => {
    const jsonStr = createBackupJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `communication-bridge-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = restoreBackupJson(content);
      if (success) {
        setImportStatus('✅ Backup successfully restored! Reloading cards...');
        setTimeout(() => {
          onBackupRestored();
          setImportStatus(null);
          onClose();
        }, 1500);
      } else {
        setImportStatus('❌ Invalid backup file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight">Offline Storage & Cloud Sync</h3>
              <p className="text-xs text-emerald-100">Accessibility synchronization & backup safety</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 flex flex-col gap-6">
          
          {/* Status Card */}
          <div className="p-4 rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50/50 to-indigo-50/50 border border-emerald-200 flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-md shadow-emerald-500/20 mt-0.5">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-emerald-950 flex items-center gap-1.5">
                <span>🟢 100% Offline Accessible & Protected</span>
              </h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Your custom picture cards, favorite phrases, and vocal presets are automatically stored locally in your browser memory. You never need an internet connection to speak and communicate!
              </p>
            </div>
          </div>

          {/* Device Sync ID Form */}
          <div className="bg-slate-50 p-4 rounded-3xl border border-slate-200/80">
            <div className="flex items-center gap-2 mb-2">
              <Smartphone className="w-4 h-4 text-indigo-600" />
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Caregiver / Multi-Device Sync ID
              </label>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Enter a family or school Room ID to synchronize custom cards across tablets, iPads, and computers.
            </p>
            
            <form onSubmit={handleConnectSync} className="flex gap-2">
              <input
                type="text"
                value={syncInput}
                onChange={(e) => setSyncInput(e.target.value)}
                placeholder="e.g. School-Tablet-Room3 or Smith-Family-iPad"
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-indigo-500 text-sm font-semibold outline-hidden"
              />
              <button
                type="submit"
                disabled={isSyncingNow || !syncInput.trim()}
                className="px-4 py-2.5 rounded-xl font-bold text-xs bg-indigo-600 text-white hover:bg-indigo-700 transition-all flex items-center gap-1.5 shrink-0 shadow-sm disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingNow ? 'animate-spin' : ''}`} />
                <span>{isSyncingNow ? 'Syncing...' : 'Sync Now'}</span>
              </button>
            </form>
            {cloudSyncId && !isSyncingNow && (
              <p className="text-[11px] text-emerald-700 font-bold mt-2 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Active sync channel: <strong>{cloudSyncId}</strong>
              </p>
            )}
          </div>

          {/* Backup & Restore Files */}
          <div className="border-t border-slate-200 pt-4 flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-slate-700" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                JSON Backup File (Export / Import)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Export Button */}
              <button
                type="button"
                onClick={handleExportBackup}
                className="p-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 text-left transition-all group flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Download className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                    Export
                  </span>
                </div>
                <div>
                  <p className="font-bold text-sm text-slate-800">Save Backup File</p>
                  <p className="text-xs text-slate-500 mt-0.5">Download library to .json file</p>
                </div>
              </button>

              {/* Import Button */}
              <label className="p-4 rounded-2xl bg-white border-2 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/30 text-left transition-all group flex flex-col justify-between cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Upload className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                    Import
                  </span>
                </div>
                <div>
                  <p className="font-bold text-sm text-slate-800">Restore from File</p>
                  <p className="text-xs text-slate-500 mt-0.5">Load .json backup file</p>
                </div>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileImport}
                  className="hidden"
                />
              </label>
            </div>

            {importStatus && (
              <div className="p-3 rounded-xl bg-slate-100 text-xs font-bold text-slate-800 border border-slate-300 text-center animate-fadeIn">
                {importStatus}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-right">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl font-bold text-sm bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-sm"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
