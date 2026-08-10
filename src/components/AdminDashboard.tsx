import React, { useState, useEffect } from 'react';
import { AdminSettings, Enrollment, OrderReceipt, Course, AIMultiSettings, AIRequestLog, AIProviderConfig, AIProviderId, WatermarkConfig } from '../types';
import { buildWatermarkLines } from '../lib/watermarkEngine';
import { MediaManager } from './MediaManager';
import { 
  ShieldAlert, 
  Lock, 
  Unlock, 
  Users, 
  RotateCcw, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  Calendar, 
  Save, 
  ShieldCheck, 
  FileText, 
  Video, 
  Settings, 
  AlertTriangle,
  Cpu,
  Zap,
  Sparkles,
  Activity,
  RefreshCw,
  Radio,
  Check,
  Layers,
  BarChart3,
  Sliders,
  Globe,
  Image as ImageIcon
} from 'lucide-react';

interface AdminDashboardProps {
  settings: AdminSettings;
  enrollments: Enrollment[];
  receipts: OrderReceipt[];
  courses: Course[];
  onUpdateSettings: (newSettings: Partial<AdminSettings>) => Promise<void>;
  onUpdateEnrollmentStatus: (enrollmentId: string, status: string, extensionDays?: number) => Promise<void>;
  onProcessRefund: (orderId: string, reason: string) => Promise<void>;
  onSaveCourse: (course: Course) => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  settings,
  enrollments,
  receipts,
  courses,
  onUpdateSettings,
  onUpdateEnrollmentStatus,
  onProcessRefund,
  onSaveCourse,
}) => {
  const [activeTab, setActiveTab] = useState<'security' | 'students' | 'refunds' | 'courses' | 'ai' | 'media'>('media');

  // Form states for Settings
  const [enablePdfDownloads, setEnablePdfDownloads] = useState(settings.enablePdfDownloads);
  const [enableVideoDownloads, setEnableVideoDownloads] = useState(settings.enableVideoDownloads);
  const [watermarkFormat, setWatermarkFormat] = useState(settings.watermarkFormat);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [previewDocType, setPreviewDocType] = useState<'pdf' | 'mock' | 'certificate' | 'practice'>('pdf');

  const [watermarkConfig, setWatermarkConfig] = useState<WatermarkConfig>(
    settings.watermark || {
      enabled: true,
      text: 'The Super Study (TSS)',
      type: 'DYNAMIC',
      opacity: 0.15,
      color: '#3b82f6',
      fontSize: 20,
      rotationAngle: -45,
      position: 'CENTER_DIAGONAL',
      includeStudentName: true,
      includeStudentId: true,
      includeStudentEmail: true,
      includeDownloadTimestamp: true,
      applyToPdfNotes: true,
      applyToPracticeSheets: true,
      applyToMockTests: true,
      applyToCertificates: true,
      applyToQuestionPapers: true,
      applyToAnswerKeys: true,
    }
  );

  // Multi-AI Provider Management State
  const [aiSettings, setAiSettings] = useState<AIMultiSettings | null>(null);
  const [aiLogs, setAiLogs] = useState<AIRequestLog[]>([]);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [isSavingAi, setIsSavingAi] = useState(false);
  const [testingProviderId, setTestingProviderId] = useState<string | null>(null);
  const [aiTestNotice, setAiTestNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchAiStatus = async () => {
    setIsLoadingAi(true);
    try {
      const res = await fetch('/api/admin/ai/status');
      if (res.ok) {
        const data = await res.json();
        setAiSettings(data.settings);
        setAiLogs(data.logs || []);
      }
    } catch (err) {
      console.error('Failed to load AI Status:', err);
    } finally {
      setIsLoadingAi(false);
    }
  };

  useEffect(() => {
    fetchAiStatus();
  }, []);

  const handleToggleProvider = (providerId: AIProviderId) => {
    if (!aiSettings) return;
    const updatedProviders = aiSettings.providers.map((p) => {
      if (p.id === providerId) {
        return { ...p, enabled: !p.enabled };
      }
      return p;
    });
    setAiSettings({ ...aiSettings, providers: updatedProviders });
  };

  const handleSetDefaultProvider = (providerId: AIProviderId) => {
    if (!aiSettings) return;
    const updatedProviders = aiSettings.providers.map((p) => ({
      ...p,
      isDefault: p.id === providerId,
    }));
    setAiSettings({
      ...aiSettings,
      defaultProvider: providerId,
      providers: updatedProviders,
    });
  };

  const handleSaveAiConfig = async () => {
    if (!aiSettings) return;
    setIsSavingAi(true);
    try {
      const res = await fetch('/api/admin/ai/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          defaultProvider: aiSettings.defaultProvider,
          autoFallbackEnabled: aiSettings.autoFallbackEnabled,
          dailyUserLimitRequests: aiSettings.dailyUserLimitRequests,
          providers: aiSettings.providers,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAiSettings(data.settings);
        setAiTestNotice({ type: 'success', message: 'Multi-AI Configuration updated successfully!' });
      }
    } catch (err: any) {
      setAiTestNotice({ type: 'error', message: err.message || 'Failed to save configuration' });
    } finally {
      setIsSavingAi(false);
    }
  };

  const handleTestProvider = async (providerId: AIProviderId) => {
    setTestingProviderId(providerId);
    setAiTestNotice(null);
    try {
      const res = await fetch('/api/admin/ai/test-provider', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ providerId }),
      });
      const data = await res.json();
      if (res.ok) {
        setAiTestNotice({
          type: 'success',
          message: `✅ ${data.message} (${data.latencyMs}ms latency)`
        });
        fetchAiStatus();
      } else {
        setAiTestNotice({
          type: 'error',
          message: `❌ ${data.message || 'Test failed'}`
        });
      }
    } catch (err: any) {
      setAiTestNotice({ type: 'error', message: err.message || 'Connection test error' });
    } finally {
      setTestingProviderId(null);
    }
  };

  // Refund dialog state
  const [refundOrderId, setRefundOrderId] = useState<string | null>(null);
  const [refundReason, setRefundReason] = useState('Student requested course cancellation within policy');
  const [isProcessingRefund, setIsProcessingRefund] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    await onUpdateSettings({
      enablePdfDownloads,
      enableVideoDownloads,
      watermarkFormat,
      watermark: watermarkConfig,
    });
    setIsSavingSettings(false);
  };

  const handleRefundSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundOrderId) return;
    setIsProcessingRefund(true);
    try {
      await onProcessRefund(refundOrderId, refundReason);
      setRefundOrderId(null);
    } catch (err: any) {
      alert(err.message || 'Refund failed');
    } finally {
      setIsProcessingRefund(false);
    }
  };

  const totalRevenue = receipts
    .filter((r) => r.status === 'COMPLETED')
    .reduce((sum, r) => sum + r.totalPaid, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md border border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              Administrator Control Center • LEARN.OS
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Platform Security & Asset Access Management</h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl font-normal">
            Toggle download permissions, enforce asset watermarking, manage student validity terms, revoke or restore course access, and issue refunds.
          </p>
        </div>

        {/* Revenue Metric Pill */}
        <div className="flex items-center gap-4 bg-slate-800/80 p-4 rounded-2xl border border-slate-700">
          <div className="text-center px-4 border-r border-slate-700">
            <div className="text-2xl font-extrabold text-amber-400">₹{totalRevenue.toLocaleString('en-IN')}</div>
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Platform Revenue</div>
          </div>
          <div className="text-center px-4">
            <div className="text-2xl font-extrabold text-indigo-400">{enrollments.length}</div>
            <div className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">Active Students</div>
          </div>
        </div>
      </div>

      {/* Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 pb-2 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'security'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Download & Security Permissions</span>
        </button>

        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'students'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Enrolled Students & Validity</span>
        </button>

        <button
          onClick={() => setActiveTab('refunds')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'refunds'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <RotateCcw className="w-4 h-4" />
          <span>Refunds & Access Revocation</span>
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'ai'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
          }`}
        >
          <Cpu className="w-4 h-4 text-purple-400" />
          <span>Multi-AI Provider Engine & API Health</span>
        </button>

        <button
          onClick={() => setActiveTab('media')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'media'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <ImageIcon className="w-4 h-4 text-indigo-500" />
          <span>Course Media & Image CDN Workbench</span>
        </button>

        <button
          onClick={() => setActiveTab('courses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'courses'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Course Asset Toggles</span>
        </button>
      </div>

      {/* TAB: MEDIA & IMAGE MANAGEMENT */}
      {activeTab === 'media' && (
        <MediaManager
          courses={courses}
          onUpdateCourse={onSaveCourse}
        />
      )}

      {/* TAB: MULTI-AI PROVIDER MANAGEMENT & HEALTH */}
      {activeTab === 'ai' && (
        <div className="space-y-6">
          
          {/* Header & Global Controls */}
          <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6 shadow-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-amber-400" />
                  <h2 className="text-xl font-extrabold text-white">Multi-AI Provider Integration Hub</h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold uppercase border border-emerald-500/30">
                    High Availability Active
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Manage OpenAI, Google Gemini, Anthropic Claude, Grok (xAI), DeepSeek & OpenRouter. Enable automatic fallback routing, rate limiting, and cost monitoring.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={fetchAiStatus}
                  disabled={isLoadingAi}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 flex items-center gap-1.5 transition-all"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAi ? 'animate-spin' : ''}`} />
                  <span>Refresh Health</span>
                </button>

                <button
                  onClick={handleSaveAiConfig}
                  disabled={isSavingAi}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black shadow-md flex items-center gap-1.5 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSavingAi ? 'Saving Config...' : 'Save AI Settings'}</span>
                </button>
              </div>
            </div>

            {/* Test Notification Banner */}
            {aiTestNotice && (
              <div className={`p-3.5 rounded-2xl text-xs font-bold flex items-center justify-between ${
                aiTestNotice.type === 'success' ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800' : 'bg-rose-950/80 text-rose-300 border border-rose-800'
              }`}>
                <span>{aiTestNotice.message}</span>
                <button onClick={() => setAiTestNotice(null)} className="text-slate-400 hover:text-white text-xs">✕</button>
              </div>
            )}

            {/* Global Settings Inputs */}
            {aiSettings && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-800">
                <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-1.5">
                  <label className="text-[11px] font-extrabold uppercase text-slate-400 block">Default Primary AI Provider</label>
                  <select
                    value={aiSettings.defaultProvider}
                    onChange={(e) => handleSetDefaultProvider(e.target.value as AIProviderId)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-amber-300 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    {aiSettings.providers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.model})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-1.5">
                  <label className="text-[11px] font-extrabold uppercase text-slate-400 block">Automatic Failover & Fallback</label>
                  <button
                    type="button"
                    onClick={() => setAiSettings({ ...aiSettings, autoFallbackEnabled: !aiSettings.autoFallbackEnabled })}
                    className={`w-full py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-between border transition-all ${
                      aiSettings.autoFallbackEnabled
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    }`}
                  >
                    <span>{aiSettings.autoFallbackEnabled ? 'Auto-Fallback Enabled' : 'Auto-Fallback Disabled'}</span>
                    <Zap className="w-4 h-4" />
                  </button>
                </div>

                <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 space-y-1.5">
                  <label className="text-[11px] font-extrabold uppercase text-slate-400 block">Daily Student Request Limit</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={aiSettings.dailyUserLimitRequests}
                      onChange={(e) => setAiSettings({ ...aiSettings, dailyUserLimitRequests: Number(e.target.value) })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                    />
                    <span className="text-[10px] text-slate-400 font-bold shrink-0">Req / Day</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* AI Providers Grid */}
          {aiSettings && (
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Radio className="w-4 h-4 text-amber-600 animate-pulse" />
                <span>Supported AI Providers & Real-Time Status</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {aiSettings.providers.map((prov) => {
                  const isTesting = testingProviderId === prov.id;

                  return (
                    <div
                      key={prov.id}
                      className={`bg-white border rounded-3xl p-5 space-y-4 shadow-xs transition-all ${
                        prov.isDefault
                          ? 'border-amber-400 ring-2 ring-amber-400/20'
                          : prov.enabled
                          ? 'border-slate-200'
                          : 'border-slate-200 bg-slate-50/70 opacity-75'
                      }`}
                    >
                      {/* Provider Header */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-black text-slate-900">{prov.name}</h4>
                            {prov.isDefault && (
                              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-extrabold uppercase">
                                Default
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 font-mono mt-0.5">{prov.model}</div>
                        </div>

                        {/* Enable/Disable Toggle */}
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={prov.enabled}
                            onChange={() => handleToggleProvider(prov.id)}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                        </label>
                      </div>

                      {/* Status Badges */}
                      <div className="flex items-center gap-2 text-[10.5px] font-bold">
                        <span className={`px-2.5 py-1 rounded-lg border ${
                          prov.status === 'ONLINE'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : prov.status === 'DEGRADED'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}>
                          ● {prov.status}
                        </span>

                        <span className={`px-2.5 py-1 rounded-lg border ${
                          prov.apiKeyConfigured
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}>
                          {prov.apiKeyEnvVar}: {prov.apiKeyConfigured ? 'Configured' : 'Using Engine Fallback'}
                        </span>
                      </div>

                      {/* Performance Metrics */}
                      <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-100 text-center text-[11px]">
                        <div>
                          <div className="text-slate-400 font-medium">Avg Latency</div>
                          <div className="font-extrabold text-slate-900">{prov.latencyMs} ms</div>
                        </div>
                        <div>
                          <div className="text-slate-400 font-medium">Total Tokens</div>
                          <div className="font-extrabold text-slate-900">{(prov.totalTokensUsed / 1000).toFixed(1)}k</div>
                        </div>
                        <div>
                          <div className="text-slate-400 font-medium">Est. Cost</div>
                          <div className="font-extrabold text-emerald-700">${prov.estimatedCostUSD.toFixed(3)}</div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                        {!prov.isDefault && (
                          <button
                            type="button"
                            onClick={() => handleSetDefaultProvider(prov.id)}
                            className="flex-1 py-1.5 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold text-center transition-all"
                          >
                            Set Default
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleTestProvider(prov.id)}
                          disabled={isTesting}
                          className="flex-1 py-1.5 px-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center justify-center gap-1 transition-all disabled:opacity-50"
                        >
                          <Activity className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                          <span>{isTesting ? 'Ping...' : 'Test Connection'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* AI Live Request Log Table */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-600" />
                <span>Live AI Request Logs & Fallback Telemetry</span>
              </h3>
              <span className="text-xs font-bold text-slate-500">
                Total Logged Requests: {aiLogs.length}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-extrabold uppercase text-[10px] border-b border-slate-200">
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">AI Feature</th>
                    <th className="py-3 px-4">Primary / Actual Provider</th>
                    <th className="py-3 px-4">Latency</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {aiLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {log.userName}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 text-[10.5px] font-extrabold">
                          {log.featureType.replace('AI_', '')}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-slate-800 uppercase text-[11px]">{log.actualProviderUsed}</span>
                          {log.isFallbackUsed && (
                            <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-900 text-[9px] font-extrabold uppercase">
                              Fallback Triggered
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600">
                        {log.latencyMs} ms
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                          log.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* TAB 1: WATERMARK & CONTENT PROTECTION SECURITY */}
      {activeTab === 'security' && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          
          {/* Main Title Banner */}
          <div className="bg-gradient-to-r from-amber-600 via-indigo-600 to-purple-600 rounded-3xl p-6 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-amber-300" />
                <h2 className="text-lg font-extrabold tracking-tight">Watermark & Digital Content Protection Suite</h2>
              </div>
              <p className="text-xs text-amber-100/90 max-w-xl leading-relaxed">
                Automatically protect all downloadable study materials, PDF notes, mock tests, question papers, answer keys, practice sheets, and certificates with personalized static or dynamic watermarks to prevent piracy and unauthorized redistribution.
              </p>
            </div>
            <button
              type="submit"
              disabled={isSavingSettings}
              className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 rounded-2xl font-black text-xs shadow-lg transition-all flex items-center gap-2 shrink-0"
            >
              <Save className="w-4 h-4 text-amber-600" />
              <span>{isSavingSettings ? 'Saving Settings...' : 'Save Security Settings'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* LEFT COLUMN: CONTROLS (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Card 1: Master Download & Protection Toggles */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
                <h3 className="text-sm font-black text-slate-900 flex items-center gap-2 uppercase tracking-wide">
                  <Lock className="w-4 h-4 text-amber-600" />
                  <span>Global Download & Stream Permissions</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* PDF Downloads Toggle */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">PDF Study Notes Download</span>
                      <input
                        type="checkbox"
                        checked={enablePdfDownloads}
                        onChange={(e) => setEnablePdfDownloads(e.target.checked)}
                        className="w-4 h-4 text-amber-600 focus:ring-amber-500 rounded border-slate-300 cursor-pointer"
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">Allow students to download PDF files to local disk.</p>
                  </div>

                  {/* Video Downloads Toggle */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Video Lecture Download</span>
                      <input
                        type="checkbox"
                        checked={enableVideoDownloads}
                        onChange={(e) => setEnableVideoDownloads(e.target.checked)}
                        className="w-4 h-4 text-amber-600 focus:ring-amber-500 rounded border-slate-300 cursor-pointer"
                      />
                    </div>
                    <p className="text-[11px] text-slate-500">Allow raw video MP4 file downloading.</p>
                  </div>
                </div>
              </div>

              {/* Card 2: Watermark Configuration Controls */}
              <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-indigo-600" />
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-wide">Watermark Settings & Branding</h3>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                    <span className="text-xs font-bold text-slate-700">Enable Watermarking</span>
                    <input
                      type="checkbox"
                      checked={watermarkConfig.enabled}
                      onChange={(e) => setWatermarkConfig({ ...watermarkConfig, enabled: e.target.checked })}
                      className="w-4 h-4 text-amber-600 focus:ring-amber-500 rounded border-slate-300"
                    />
                  </label>
                </div>

                {/* Main Watermark Text */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Watermark Primary Text</label>
                  <input
                    type="text"
                    value={watermarkConfig.text}
                    onChange={(e) => setWatermarkConfig({ ...watermarkConfig, text: e.target.value })}
                    placeholder="e.g. The Super Study (TSS)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Watermark Type Selector (Static vs Dynamic) */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setWatermarkConfig({ ...watermarkConfig, type: 'STATIC' })}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      watermarkConfig.type === 'STATIC'
                        ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-xs font-extrabold mb-0.5">Static Watermark</div>
                    <div className="text-[10px] opacity-80">Only display brand text (The Super Study (TSS))</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setWatermarkConfig({ ...watermarkConfig, type: 'DYNAMIC' })}
                    className={`p-3 rounded-2xl border text-left transition-all ${
                      watermarkConfig.type === 'DYNAMIC'
                        ? 'bg-indigo-50 border-indigo-500 text-indigo-950 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-xs font-extrabold mb-0.5">Dynamic Watermark (Recommended)</div>
                    <div className="text-[10px] opacity-80">Includes Student Name, ID, Email & Timestamp</div>
                  </button>
                </div>

                {/* Dynamic Details Checkboxes */}
                {watermarkConfig.type === 'DYNAMIC' && (
                  <div className="bg-indigo-50/60 p-4 rounded-2xl border border-indigo-100 space-y-3">
                    <span className="text-xs font-bold text-indigo-950 block">Include Student Identity Details in Watermark:</span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                        <input
                          type="checkbox"
                          checked={watermarkConfig.includeStudentName}
                          onChange={(e) => setWatermarkConfig({ ...watermarkConfig, includeStudentName: e.target.checked })}
                          className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                        />
                        <span>Student Name</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                        <input
                          type="checkbox"
                          checked={watermarkConfig.includeStudentId}
                          onChange={(e) => setWatermarkConfig({ ...watermarkConfig, includeStudentId: e.target.checked })}
                          className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                        />
                        <span>Student ID Number</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                        <input
                          type="checkbox"
                          checked={watermarkConfig.includeStudentEmail}
                          onChange={(e) => setWatermarkConfig({ ...watermarkConfig, includeStudentEmail: e.target.checked })}
                          className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                        />
                        <span>Registered Email</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-800">
                        <input
                          type="checkbox"
                          checked={watermarkConfig.includeDownloadTimestamp}
                          onChange={(e) => setWatermarkConfig({ ...watermarkConfig, includeDownloadTimestamp: e.target.checked })}
                          className="w-4 h-4 text-indigo-600 rounded border-slate-300"
                        />
                        <span>Download Date & Time</span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Style Sliders & Selectors */}
                <div className="space-y-4 pt-2">
                  {/* Opacity Slider */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Opacity Level (10% - 50%)</span>
                      <span className="font-mono text-amber-700">{Math.round((watermarkConfig.opacity || 0.15) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.10"
                      max="0.50"
                      step="0.05"
                      value={watermarkConfig.opacity || 0.15}
                      onChange={(e) => setWatermarkConfig({ ...watermarkConfig, opacity: parseFloat(e.target.value) })}
                      className="w-full accent-amber-600 cursor-pointer"
                    />
                  </div>

                  {/* Font Size & Rotation */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-700">
                        <span>Font Size</span>
                        <span className="font-mono">{watermarkConfig.fontSize || 20}px</span>
                      </div>
                      <input
                        type="range"
                        min="12"
                        max="32"
                        value={watermarkConfig.fontSize || 20}
                        onChange={(e) => setWatermarkConfig({ ...watermarkConfig, fontSize: parseInt(e.target.value) })}
                        className="w-full accent-indigo-600 cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-bold text-slate-700">
                        <span>Rotation Angle</span>
                        <span className="font-mono">{watermarkConfig.rotationAngle || -45}°</span>
                      </div>
                      <input
                        type="range"
                        min="-90"
                        max="90"
                        step="5"
                        value={watermarkConfig.rotationAngle || -45}
                        onChange={(e) => setWatermarkConfig({ ...watermarkConfig, rotationAngle: parseInt(e.target.value) })}
                        className="w-full accent-indigo-600 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Watermark Color & Position */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Watermark Color</label>
                      <div className="flex items-center gap-2">
                        {[
                          { name: 'Light Blue', value: '#3b82f6' },
                          { name: 'Light Gray', value: '#94a3b8' },
                          { name: 'Slate Dark', value: '#334155' },
                          { name: 'Emerald', value: '#059669' },
                          { name: 'Crimson', value: '#dc2626' },
                        ].map((col) => (
                          <button
                            key={col.value}
                            type="button"
                            onClick={() => setWatermarkConfig({ ...watermarkConfig, color: col.value })}
                            className={`w-7 h-7 rounded-full border-2 transition-all ${
                              watermarkConfig.color === col.value ? 'border-amber-600 scale-110 shadow-sm' : 'border-slate-200'
                            }`}
                            style={{ backgroundColor: col.value }}
                            title={col.name}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">Position Layout</label>
                      <select
                        value={watermarkConfig.position || 'CENTER_DIAGONAL'}
                        onChange={(e) => setWatermarkConfig({ ...watermarkConfig, position: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-800"
                      >
                        <option value="CENTER_DIAGONAL">Center Diagonal (-45°)</option>
                        <option value="GRID_REPEAT">Repeat Grid Across Page</option>
                        <option value="TOP_HEADER">Top Header Banner</option>
                        <option value="BOTTOM_FOOTER">Bottom Footer Line</option>
                      </select>
                    </div>
                  </div>

                </div>

                {/* Target Educational Assets Checkboxes */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-xs font-bold text-slate-900 block">Apply Watermark Automatically To:</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                    {[
                      { key: 'applyToPdfNotes', label: 'PDF Study Notes' },
                      { key: 'applyToPracticeSheets', label: 'Practice Sheets' },
                      { key: 'applyToMockTests', label: 'Mock Test PDFs' },
                      { key: 'applyToQuestionPapers', label: 'Question Papers' },
                      { key: 'applyToAnswerKeys', label: 'Answer Keys' },
                      { key: 'applyToCertificates', label: 'Completion Certificates' },
                    ].map((item) => (
                      <label key={item.key} className="flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                        <input
                          type="checkbox"
                          checked={(watermarkConfig as any)[item.key] ?? true}
                          onChange={(e) => setWatermarkConfig({ ...watermarkConfig, [item.key]: e.target.checked })}
                          className="w-3.5 h-3.5 text-amber-600 rounded border-slate-300"
                        />
                        <span>{item.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

              </div>

            </div>

            {/* RIGHT COLUMN: INTERACTIVE LIVE PREVIEW (5 Cols) */}
            <div className="lg:col-span-5 space-y-4">
              
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 text-slate-100 shadow-xl space-y-4 sticky top-24">
                
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-amber-400">Live Watermark Document Preview</h3>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                    Real-Time Rendering
                  </span>
                </div>

                {/* Preview Document Type Selector Tabs */}
                <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-xl text-[10px] font-bold">
                  {[
                    { id: 'pdf', label: 'PDF Note' },
                    { id: 'practice', label: 'Practice' },
                    { id: 'mock', label: 'Mock Paper' },
                    { id: 'certificate', label: 'Certificate' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPreviewDocType(tab.id as any)}
                      className={`py-1.5 rounded-lg transition-all ${
                        previewDocType === tab.id ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Sample Document Sheet Container */}
                <div className="bg-white text-slate-900 rounded-xl p-6 min-h-[420px] shadow-inner relative flex flex-col justify-between overflow-hidden select-none">
                  
                  {/* WATERMARK OVERLAY RENDERER */}
                  {watermarkConfig.enabled && (
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden p-4">
                      
                      {/* Grid Repeat Mode */}
                      {watermarkConfig.position === 'GRID_REPEAT' ? (
                        <div className="grid grid-cols-2 gap-8 w-full opacity-90 text-center">
                          {[1, 2, 3, 4].map((idx) => (
                            <div
                              key={idx}
                              style={{
                                color: watermarkConfig.color || '#3b82f6',
                                opacity: watermarkConfig.opacity || 0.15,
                                fontSize: `${(watermarkConfig.fontSize || 20) * 0.7}px`,
                                transform: `rotate(${watermarkConfig.rotationAngle || -45}deg)`,
                              }}
                              className="font-extrabold uppercase tracking-wider font-mono"
                            >
                              {buildWatermarkLines(watermarkConfig).map((line, lIdx) => (
                                <div key={lIdx}>{line}</div>
                              ))}
                            </div>
                          ))}
                        </div>
                      ) : watermarkConfig.position === 'TOP_HEADER' ? (
                        <div className="absolute top-2 inset-x-0 text-center font-mono font-bold uppercase text-[10px]"
                             style={{ color: watermarkConfig.color, opacity: watermarkConfig.opacity }}>
                          {buildWatermarkLines(watermarkConfig).join(' | ')}
                        </div>
                      ) : watermarkConfig.position === 'BOTTOM_FOOTER' ? (
                        <div className="absolute bottom-2 inset-x-0 text-center font-mono font-bold uppercase text-[10px]"
                             style={{ color: watermarkConfig.color, opacity: watermarkConfig.opacity }}>
                          {buildWatermarkLines(watermarkConfig).join(' | ')}
                        </div>
                      ) : (
                        /* CENTER DIAGONAL MODE */
                        <div
                          style={{
                            color: watermarkConfig.color || '#3b82f6',
                            opacity: watermarkConfig.opacity || 0.15,
                            fontSize: `${watermarkConfig.fontSize || 20}px`,
                            transform: `rotate(${watermarkConfig.rotationAngle || -45}deg)`,
                          }}
                          className="font-extrabold uppercase tracking-widest text-center border-y-2 border-current py-3 px-6 max-w-xs font-mono leading-tight"
                        >
                          {buildWatermarkLines(watermarkConfig).map((line, lIdx) => (
                            <div key={lIdx}>{line}</div>
                          ))}
                        </div>
                      )}

                    </div>
                  )}

                  {/* Document Sample Header */}
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2 mb-3 text-[10px] text-slate-400 font-mono">
                      <span>The Super Study (TSS) Official Output</span>
                      <span>Page 1 of 12</span>
                    </div>

                    {previewDocType === 'pdf' && (
                      <div className="space-y-3">
                        <div className="text-xs font-bold text-slate-900">
                          SSC CGL Quantitative Aptitude: Formula Sheet
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Confidential study material licensed for individual preparation. Contains complete short tricks for Algebra, Geometry, Trigonometry, and Data Interpretation.
                        </p>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[10px] text-slate-700 space-y-1">
                          <div className="font-bold text-slate-900">1. Unit Digit & Remainder Theorem</div>
                          <div>Formula: (a^n) mod m = ((a mod m)^n) mod m</div>
                        </div>
                      </div>
                    )}

                    {previewDocType === 'practice' && (
                      <div className="space-y-3">
                        <div className="text-xs font-bold text-slate-900">
                          Practice Sheet #04: Reasoning Syllogisms & Venn Diagrams
                        </div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          Attempt all 25 practice questions below. Detailed explanations provided at the back of this practice booklet.
                        </p>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[10px] text-slate-700 space-y-1">
                          <div className="font-bold text-slate-900">Q1. Statements: All A are B. Some B are C.</div>
                          <div>Options: (A) Only I follows (B) Only II follows</div>
                        </div>
                      </div>
                    )}

                    {previewDocType === 'mock' && (
                      <div className="space-y-3">
                        <div className="text-xs font-bold text-slate-900 text-center uppercase tracking-wide border-b pb-1">
                          UPSC GS Paper-1 Full Mock Question Paper
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                          <span>Total Marks: 200</span>
                          <span>Duration: 120 Mins</span>
                        </div>
                        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[10px] text-slate-700 space-y-1">
                          <div className="font-bold text-slate-900">1. Consider the following statements regarding Monetary Policy Committee (MPC)...</div>
                        </div>
                      </div>
                    )}

                    {previewDocType === 'certificate' && (
                      <div className="text-center space-y-2 py-4">
                        <div className="text-[10px] font-extrabold uppercase tracking-widest text-amber-600">Verified Certificate</div>
                        <div className="text-sm font-serif font-bold text-slate-900">Certificate of Completion</div>
                        <div className="text-xs font-serif italic text-amber-900 font-bold border-b pb-1 inline-block px-4">
                          Rahul Kumar
                        </div>
                        <div className="text-[10px] text-slate-500">For completing SSC CGL Mastery Course</div>
                      </div>
                    )}
                  </div>

                  {/* Document Footer */}
                  <div className="border-t border-slate-200 pt-2 flex justify-between text-[9px] text-slate-400 font-mono">
                    <span>Protected Digital Copy</span>
                    <span>IEH-SEC-2026</span>
                  </div>

                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed italic text-center">
                  Notice: All generated PDFs, question papers, answer keys, practice sheets, and certificates will dynamically embed this watermark upon download.
                </p>

              </div>

            </div>

          </div>

        </form>
      )}

      {/* TAB 2: ENROLLED STUDENTS & VALIDITY */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">Student Enrollment & Validity Term Controls</h2>
            <span className="text-xs text-slate-500">{enrollments.length} enrollment records</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Enrollment ID</th>
                  <th className="p-4">Student ID</th>
                  <th className="p-4">Course Title</th>
                  <th className="p-4">Validity Term</th>
                  <th className="p-4">Expiry Date</th>
                  <th className="p-4">Access Status</th>
                  <th className="p-4 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {enrollments.map((enr) => (
                  <tr key={enr.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-mono text-slate-600">{enr.id}</td>
                    <td className="p-4 font-mono font-bold text-indigo-600">{enr.userId}</td>
                    <td className="p-4 font-bold text-slate-900 max-w-xs truncate">{enr.courseTitle}</td>
                    <td className="p-4 text-amber-800 font-bold">{enr.validityType.replace('_', ' ')}</td>
                    <td className="p-4 text-slate-500">
                      {enr.expiryDate ? new Date(enr.expiryDate).toLocaleDateString() : 'Never (Lifetime)'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                        enr.status === 'ACTIVE' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {enr.status}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      {enr.status === 'ACTIVE' ? (
                        <button
                          onClick={() => onUpdateEnrollmentStatus(enr.id, 'REVOKED')}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-[11px] font-bold border border-rose-200"
                        >
                          Revoke Access
                        </button>
                      ) : (
                        <button
                          onClick={() => onUpdateEnrollmentStatus(enr.id, 'ACTIVE')}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold border border-emerald-200"
                        >
                          Restore Access
                        </button>
                      )}

                      {enr.expiryDate && enr.status === 'ACTIVE' && (
                        <button
                          onClick={() => onUpdateEnrollmentStatus(enr.id, 'ACTIVE', 30)}
                          className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-[11px] font-bold border border-indigo-200"
                        >
                          +30 Days
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: REFUNDS & ACCESS REVOCATION */}
      {activeTab === 'refunds' && (
        <div className="space-y-6">
          <h2 className="text-base font-extrabold text-slate-900">Refund Management & Order Cancellation</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {receipts.map((r) => (
              <div key={r.orderId} className="bg-white border border-slate-200 rounded-3xl p-6 flex items-center justify-between gap-4 shadow-xs">
                <div>
                  <div className="text-xs font-mono font-bold text-amber-700">{r.orderId}</div>
                  <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">{r.courseTitle}</h3>
                  <p className="text-xs text-slate-500 font-medium">{r.studentName} (₹{r.totalPaid.toLocaleString('en-IN')})</p>
                  <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    r.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {r.status}
                  </span>
                </div>

                {r.status === 'COMPLETED' ? (
                  <button
                    onClick={() => setRefundOrderId(r.orderId)}
                    className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100"
                  >
                    Issue Refund
                  </button>
                ) : (
                  <span className="text-xs text-slate-400 italic font-medium">Refunded</span>
                )}
              </div>
            ))}
          </div>

          {/* Refund Dialog Modal */}
          {refundOrderId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
              <form onSubmit={handleRefundSubmit} className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl text-slate-900">
                <h3 className="text-base font-extrabold text-slate-900">Confirm Order Refund ({refundOrderId})</h3>
                <p className="text-xs text-slate-500">
                  Refunding this order will record a refund audit receipt and automatically revoke the student's active course access.
                </p>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Refund Reason Note</label>
                  <input
                    type="text"
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setRefundOrderId(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isProcessingRefund}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-xs"
                  >
                    {isProcessingRefund ? 'Processing...' : 'Process Refund & Revoke Access'}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>
      )}

      {/* TAB 4: COURSE ASSET TOGGLES */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          <h2 className="text-base font-extrabold text-slate-900">Course Specific Download & Asset Toggles</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {courses.map((course) => (
              <div key={course.id} className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-xs">
                <div className="flex items-center gap-3">
                  <img src={course.thumbnail} alt={course.title} className="w-16 h-12 rounded-xl object-cover" />
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 line-clamp-1">{course.title}</h3>
                    <p className="text-xs text-slate-500">{course.instructor.name}</p>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-100 text-xs font-medium text-slate-700">
                  <div className="flex items-center justify-between">
                    <span>PDF Download Override:</span>
                    <button
                      onClick={() => onSaveCourse({ ...course, allowPdfDownload: !course.allowPdfDownload })}
                      className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        course.allowPdfDownload ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {course.allowPdfDownload ? 'PDF Download ALLOWED' : 'PDF Download DISABLED'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <span>Video Direct Download:</span>
                    <button
                      onClick={() => onSaveCourse({ ...course, allowVideoDownload: !course.allowVideoDownload })}
                      className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        course.allowVideoDownload ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {course.allowVideoDownload ? 'Video Download ENABLED' : 'Stream Protection ACTIVE'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
