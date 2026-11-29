import { useState, useEffect, useCallback } from 'react';
import {
  Wifi, WifiOff, Camera, CheckCircle, XCircle, Clock, Shield,
  Smartphone, Monitor, RefreshCw, Signal, Timer, Eye, ChevronRight,
  QrCode, AlertTriangle, Zap, Users, ArrowLeft, Ban, Radio, Bell
} from 'lucide-react';

// ============ TYPES ============
interface ConnectionRequest {
  id: string;
  code: string;
  device: string;
  mac: string;
  status: 'pending' | 'approved' | 'declined';
  timePlan: string;
  timeRemaining: number; // seconds
  connectedAt?: number;
}

type ClientPage = 'welcome' | 'qr-scan' | 'waiting' | 'connected' | 'declined' | 'session-ended';
type AdminPage = 'dashboard' | 'requests' | 'sessions';

// ============ HELPERS ============
function generateCode(): string {
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const num = String(Math.floor(Math.random() * 9000) + 1000);
  return `${letter}-${num}`;
}

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function timePlanToSeconds(plan: string): number {
  switch (plan) {
    case '1 hr': return 3600;
    case '3 hrs': return 10800;
    case '1 day': return 86400;
    default: return 3600;
  }
}

// ============ MAIN APP ============
export default function App() {
  const [view, setView] = useState<'client' | 'admin'>('client');
  const [requests, setRequests] = useState<ConnectionRequest[]>([]);

  // Client state
  const [clientPage, setClientPage] = useState<ClientPage>('welcome');
  const [clientCode, setClientCode] = useState('');
  const [clientDevice] = useState('iPhone 15 Pro');
  const [clientMac] = useState('A4:83:E7:2F:9B:C1');
  const [clientTimeRemaining, setClientTimeRemaining] = useState(0);
  const [clientTimePlan, setClientTimePlan] = useState('');

  // Admin state
  const [adminPage, setAdminPage] = useState<AdminPage>('dashboard');

  // Handle new client connection request
  const handleNewRequest = useCallback(() => {
    const code = generateCode();
    setClientCode(code);
    const newReq: ConnectionRequest = {
      id: Date.now().toString(),
      code,
      device: clientDevice,
      mac: clientMac,
      status: 'pending',
      timePlan: '',
      timeRemaining: 0,
    };
    setRequests(prev => [...prev, newReq]);
    setClientPage('waiting');
  }, [clientDevice, clientMac]);

  // Handle QR scan success
  const handleQrScan = () => {
    handleNewRequest();
  };

  // Admin approves request
  const handleApprove = (reqId: string, timePlan: string) => {
    const seconds = timePlanToSeconds(timePlan);
    setRequests(prev => prev.map(r =>
      r.id === reqId
        ? { ...r, status: 'approved' as const, timePlan, timeRemaining: seconds, connectedAt: Date.now() }
        : r
    ));
    // If this is the current client's request, start their session
    const req = requests.find(r => r.id === reqId);
    if (req && req.code === clientCode) {
      setClientTimePlan(timePlan);
      setClientTimeRemaining(seconds);
      setClientPage('connected');
    }
  };

  // Admin declines request
  const handleDecline = (reqId: string) => {
    setRequests(prev => prev.map(r =>
      r.id === reqId ? { ...r, status: 'declined' as const } : r
    ));
    const req = requests.find(r => r.id === reqId);
    if (req && req.code === clientCode) {
      setClientPage('declined');
    }
  };

  // Admin disconnects a session
  const handleDisconnect = (reqId: string) => {
    setRequests(prev => prev.map(r =>
      r.id === reqId ? { ...r, status: 'declined' as const, timeRemaining: 0 } : r
    ));
    const req = requests.find(r => r.id === reqId);
    if (req && req.code === clientCode) {
      setClientPage('session-ended');
      setClientTimeRemaining(0);
    }
  };

  // Countdown timer for connected clients
  useEffect(() => {
    if (clientPage !== 'connected' || clientTimeRemaining <= 0) return;
    const interval = setInterval(() => {
      setClientTimeRemaining(prev => {
        if (prev <= 1) {
          setClientPage('session-ended');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [clientPage, clientTimeRemaining]);

  // Also update admin view timers
  useEffect(() => {
    const interval = setInterval(() => {
      setRequests(prev => prev.map(r => {
        if (r.status === 'approved' && r.timeRemaining > 0) {
          return { ...r, timeRemaining: r.timeRemaining - 1 };
        }
        return r;
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Client retry
  const handleRetry = () => {
    setClientPage('qr-scan');
  };

  // Client reconnect
  const handleReconnect = () => {
    setClientPage('welcome');
    setClientCode('');
    setClientTimeRemaining(0);
  };

  return (
    <div className="min-h-screen bg-[#F4F2EC]">
      {/* Top navigation bar */}
      <nav className="bg-[#14161A] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Radio className="w-5 h-5 text-[#2457E6]" />
          <span className="font-bold text-sm">Tambayan WiFi</span>
        </div>
        <div className="flex bg-white/10 rounded-lg p-0.5">
          <button
            onClick={() => setView('client')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${view === 'client' ? 'bg-[#2457E6] text-white' : 'text-slate-400 hover:text-white'}`}
          >
            <Smartphone className="w-3.5 h-3.5 inline mr-1" />
            Client
          </button>
          <button
            onClick={() => setView('admin')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${view === 'admin' ? 'bg-[#2457E6] text-white' : 'text-slate-400 hover:text-white'}`}
          >
            <Monitor className="w-3.5 h-3.5 inline mr-1" />
            Admin
          </button>
        </div>
      </nav>

      {/* Content */}
      <div className="max-w-md mx-auto p-4">
        {view === 'client' && (
          <ClientView
            page={clientPage}
            code={clientCode}
            device={clientDevice}
            timeRemaining={clientTimeRemaining}
            timePlan={clientTimePlan}
            onConnect={() => setClientPage('qr-scan')}
            onQrScan={handleQrScan}
            onRetry={handleRetry}
            onReconnect={handleReconnect}
            onLeave={() => setClientPage('welcome')}
          />
        )}
        {view === 'admin' && (
          <AdminView
            page={adminPage}
            setPage={setAdminPage}
            requests={requests}
            onApprove={handleApprove}
            onDecline={handleDecline}
            onDisconnect={handleDisconnect}
          />
        )}
      </div>
    </div>
  );
}

// ============ CLIENT VIEW ============
function ClientView({
  page, code, device, timeRemaining, timePlan,
  onConnect, onQrScan, onRetry, onReconnect, onLeave
}: {
  page: ClientPage;
  code: string;
  device: string;
  timeRemaining: number;
  timePlan: string;
  onConnect: () => void;
  onQrScan: () => void;
  onRetry: () => void;
  onReconnect: () => void;
  onLeave: () => void;
}) {
  return (
    <div className="mt-4">
      {page === 'welcome' && <ClientWelcome onConnect={onConnect} />}
      {page === 'qr-scan' && <ClientQrScan onScan={onQrScan} />}
      {page === 'waiting' && <ClientWaiting code={code} device={device} />}
      {page === 'connected' && <ClientConnected timeRemaining={timeRemaining} timePlan={timePlan} code={code} />}
      {page === 'declined' && <ClientDeclined onRetry={onRetry} onLeave={onLeave} />}
      {page === 'session-ended' && <ClientSessionEnded onReconnect={onReconnect} onLeave={onLeave} />}
    </div>
  );
}

// -- Client: Welcome --
function ClientWelcome({ onConnect }: { onConnect: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-[#C9C5BA] overflow-hidden shadow-sm">
      {/* Header */}
      <div className="bg-[#2457E6] px-6 py-8 text-center">
        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Wifi className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white">Tambayan WiFi</h1>
        <p className="text-blue-200 text-sm mt-1">Open Network · Free to Join</p>
      </div>

      {/* Network Info */}
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6 p-3 bg-[#F4F2EC] rounded-xl">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
            <Signal className="w-5 h-5 text-green-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#14161A]">Tambayan WiFi</p>
            <p className="text-xs text-slate-500">Open network · No password required</p>
          </div>
          <div className="ml-auto">
            <div className="flex gap-0.5">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-1.5 h-4 bg-green-500 rounded-full" style={{ height: `${8 + i * 3}px` }}></div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <Shield className="w-4 h-4 text-[#2457E6]" />
            <span>Secure connection with QR verification</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <Clock className="w-4 h-4 text-[#2457E6]" />
            <span>Staff-verified access with time plans</span>
          </div>
          <div className="flex items-center gap-3 text-sm text-slate-600">
            <Zap className="w-4 h-4 text-[#2457E6]" />
            <span>High-speed internet connection</span>
          </div>
        </div>

        <button
          onClick={onConnect}
          className="w-full py-4 bg-[#2457E6] text-white font-semibold rounded-xl hover:bg-[#1d47b8] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
        >
          <Wifi className="w-5 h-5" />
          <span>Connect</span>
        </button>
      </div>
    </div>
  );
}

// -- Client: QR Scan --
function ClientQrScan({ onScan }: { onScan: () => void }) {
  const [scanning, setScanning] = useState(false);

  const handleScan = () => {
    setScanning(true);
    setTimeout(() => {
      onScan();
    }, 1500);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#C9C5BA] overflow-hidden shadow-sm">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => window.location.reload()} className="w-8 h-8 flex items-center justify-center rounded-lg bg-[#F4F2EC]">
            <ArrowLeft className="w-4 h-4 text-[#14161A]" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-[#14161A]">Scan Counter QR</h2>
            <p className="text-xs text-slate-500">Point camera at the QR code on the counter</p>
          </div>
        </div>

        {/* Camera viewfinder */}
        <div className="relative aspect-square bg-[#14161A] rounded-2xl overflow-hidden mb-6">
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Viewfinder corners */}
            <div className="w-48 h-48 relative">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-3 border-l-3 border-white rounded-tl-lg"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-3 border-r-3 border-white rounded-tr-lg"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-3 border-l-3 border-white rounded-bl-lg"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-3 border-r-3 border-white rounded-br-lg"></div>

              {/* Scanning line animation */}
              {scanning && (
                <div className="absolute inset-0 overflow-hidden">
                  <div className="absolute left-2 right-2 h-0.5 bg-[#2457E6] shadow-lg shadow-blue-500/50 animate-bounce"></div>
                </div>
              )}

              {/* QR placeholder */}
              <div className="absolute inset-6 flex items-center justify-center">
                <QrCode className={`w-20 h-20 ${scanning ? 'text-[#2457E6]' : 'text-white/30'} transition-colors`} />
              </div>
            </div>
          </div>

          {/* Camera overlay text */}
          <div className="absolute bottom-4 left-0 right-0 text-center">
            <p className="text-white/70 text-xs">
              {scanning ? 'Scanning...' : 'Camera ready'}
            </p>
          </div>

          {/* Camera indicator */}
          <div className="absolute top-4 right-4">
            <div className={`w-3 h-3 rounded-full ${scanning ? 'bg-red-500 animate-pulse' : 'bg-white/50'}`}></div>
          </div>
        </div>

        <button
          onClick={handleScan}
          disabled={scanning}
          className={`w-full py-4 font-semibold rounded-xl transition-all flex items-center justify-center gap-2 ${
            scanning
              ? 'bg-slate-200 text-slate-500'
              : 'bg-[#2457E6] text-white hover:bg-[#1d47b8] active:scale-[0.98]'
          }`}
        >
          <Camera className="w-5 h-5" />
          <span>{scanning ? 'Processing...' : 'Scan QR Code'}</span>
        </button>

        <p className="text-center text-xs text-slate-400 mt-3">
          Ask the staff for the QR code location
        </p>
      </div>
    </div>
  );
}

// -- Client: Waiting for approval --
function ClientWaiting({ code, device }: { code: string; device: string }) {
  return (
    <div className="bg-white rounded-2xl border border-[#C9C5BA] overflow-hidden shadow-sm">
      <div className="p-6 text-center">
        {/* Animated icon */}
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 bg-[#2457E6]/10 rounded-full animate-ping"></div>
          <div className="relative w-20 h-20 bg-[#2457E6]/20 rounded-full flex items-center justify-center">
            <Clock className="w-8 h-8 text-[#2457E6]" />
          </div>
        </div>

        <h2 className="text-xl font-bold text-[#14161A] mb-2">Waiting for Approval</h2>
        <p className="text-sm text-slate-500 mb-6">Show this code to the staff for verification</p>

        {/* Code display */}
        <div className="bg-[#14161A] rounded-2xl p-6 mb-6">
          <p className="text-xs text-slate-400 mb-2">YOUR CODE</p>
          <p className="text-4xl font-mono font-bold text-white tracking-wider">{code}</p>
          <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Smartphone className="w-3.5 h-3.5" />
            <span>{device}</span>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center justify-center gap-2 text-sm text-[#2457E6]">
          <div className="w-2 h-2 bg-[#2457E6] rounded-full animate-pulse"></div>
          <span>Request sent · Waiting for staff approval</span>
        </div>

        <div className="mt-6 p-3 bg-amber-50 border border-amber-200 rounded-xl">
          <div className="flex items-center gap-2 text-amber-700 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Please wait. The staff will confirm your payment and approve your connection.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -- Client: Connected --
function ClientConnected({ timeRemaining, timePlan, code }: { timeRemaining: number; timePlan: string; code: string }) {
  const totalSeconds = timePlanToSeconds(timePlan);
  const progress = ((totalSeconds - timeRemaining) / totalSeconds) * 100;

  return (
    <div className="bg-white rounded-2xl border border-[#C9C5BA] overflow-hidden shadow-sm">
      {/* Success header */}
      <div className="bg-green-500 px-6 py-6 text-center">
        <CheckCircle className="w-12 h-12 text-white mx-auto mb-3" />
        <h2 className="text-xl font-bold text-white">Connected!</h2>
        <p className="text-green-100 text-sm">Enjoy your internet session</p>
      </div>

      <div className="p-6">
        {/* Countdown */}
        <div className="bg-[#F4F2EC] rounded-2xl p-5 mb-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Timer className="w-4 h-4 text-[#2457E6]" />
            <span className="text-xs text-slate-500 uppercase font-medium">Time Remaining</span>
          </div>
          <p className="text-3xl font-mono font-bold text-[#14161A]">{formatTime(timeRemaining)}</p>
          <p className="text-xs text-slate-500 mt-1">Plan: {timePlan}</p>

          {/* Progress bar */}
          <div className="mt-3 h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#2457E6] rounded-full transition-all duration-1000"
              style={{ width: `${100 - progress}%` }}
            ></div>
          </div>
        </div>

        {/* Connection details */}
        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between p-3 bg-[#F4F2EC] rounded-xl">
            <span className="text-xs text-slate-500">Code</span>
            <span className="text-sm font-mono font-bold text-[#14161A]">{code}</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-[#F4F2EC] rounded-xl">
            <span className="text-xs text-slate-500">Network</span>
            <span className="text-sm font-medium text-[#14161A]">Tambayan WiFi</span>
          </div>
          <div className="flex items-center justify-between p-3 bg-[#F4F2EC] rounded-xl">
            <span className="text-xs text-slate-500">Status</span>
            <span className="text-sm font-medium text-green-600 flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              Active
            </span>
          </div>
        </div>

        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
          <p className="text-xs text-blue-700 text-center">
            Need more time? Scan the counter QR again to extend your session.
          </p>
        </div>
      </div>
    </div>
  );
}

// -- Client: Declined --
function ClientDeclined({ onRetry, onLeave }: { onRetry: () => void; onLeave: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-[#C9C5BA] overflow-hidden shadow-sm">
      <div className="p-6 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <XCircle className="w-8 h-8 text-red-500" />
        </div>

        <h2 className="text-xl font-bold text-[#14161A] mb-2">Request Declined</h2>
        <p className="text-sm text-slate-500 mb-6">Payment was not confirmed by the staff</p>

        <div className="p-4 bg-red-50 border border-red-200 rounded-xl mb-6">
          <p className="text-sm text-red-700">
            Your connection request was declined. Please confirm your payment with the staff and try again.
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={onRetry}
            className="w-full py-3.5 bg-[#2457E6] text-white font-semibold rounded-xl hover:bg-[#1d47b8] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Pay & Retry</span>
          </button>
          <button
            onClick={onLeave}
            className="w-full py-3.5 bg-[#F4F2EC] text-[#14161A] font-medium rounded-xl hover:bg-[#ECEAE3] transition-all"
          >
            Leave
          </button>
        </div>
      </div>
    </div>
  );
}

// -- Client: Session Ended --
function ClientSessionEnded({ onReconnect, onLeave }: { onReconnect: () => void; onLeave: () => void }) {
  return (
    <div className="bg-white rounded-2xl border border-[#C9C5BA] overflow-hidden shadow-sm">
      <div className="p-6 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <WifiOff className="w-8 h-8 text-slate-400" />
        </div>

        <h2 className="text-xl font-bold text-[#14161A] mb-2">Session Ended</h2>
        <p className="text-sm text-slate-500 mb-6">Your time has expired. You have been disconnected.</p>

        <div className="space-y-3">
          <button
            onClick={onReconnect}
            className="w-full py-3.5 bg-[#2457E6] text-white font-semibold rounded-xl hover:bg-[#1d47b8] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Wifi className="w-4 h-4" />
            <span>Reconnect</span>
          </button>
          <button
            onClick={onLeave}
            className="w-full py-3.5 bg-[#F4F2EC] text-[#14161A] font-medium rounded-xl hover:bg-[#ECEAE3] transition-all"
          >
            Leave
          </button>
        </div>
      </div>
    </div>
  );
}

// ============ ADMIN VIEW ============
function AdminView({
  page, setPage, requests, onApprove, onDecline, onDisconnect
}: {
  page: AdminPage;
  setPage: (p: AdminPage) => void;
  requests: ConnectionRequest[];
  onApprove: (id: string, plan: string) => void;
  onDecline: (id: string) => void;
  onDisconnect: (id: string) => void;
}) {
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const activeCount = requests.filter(r => r.status === 'approved' && r.timeRemaining > 0).length;

  return (
    <div className="mt-4">
      {/* Admin Header */}
      <div className="bg-[#14161A] rounded-2xl p-5 mb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-[#2457E6] rounded-xl flex items-center justify-center">
            <Monitor className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-white font-bold">Admin Dashboard</h2>
            <p className="text-slate-400 text-xs">Manage connections & sessions</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-white">{pendingCount}</p>
            <p className="text-xs text-slate-400">Pending</p>
          </div>
          <div className="bg-white/10 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-green-400">{activeCount}</p>
            <p className="text-xs text-slate-400">Active</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setPage('requests')}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
            page === 'requests' ? 'bg-[#2457E6] text-white' : 'bg-white text-slate-600 border border-[#C9C5BA]'
          }`}
        >
          <Bell className="w-4 h-4" />
          Requests
          {pendingCount > 0 && (
            <span className={`ml-1 w-5 h-5 rounded-full text-xs flex items-center justify-center ${
              page === 'requests' ? 'bg-white/20' : 'bg-red-500 text-white'
            }`}>{pendingCount}</span>
          )}
        </button>
        <button
          onClick={() => setPage('sessions')}
          className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${
            page === 'sessions' ? 'bg-[#2457E6] text-white' : 'bg-white text-slate-600 border border-[#C9C5BA]'
          }`}
        >
          <Users className="w-4 h-4" />
          Sessions
        </button>
      </div>

      {/* Content */}
      {page === 'requests' && <AdminRequests requests={requests.filter(r => r.status === 'pending')} onApprove={onApprove} onDecline={onDecline} />}
      {page === 'sessions' && <AdminSessions requests={requests.filter(r => r.status === 'approved')} onDisconnect={onDisconnect} />}
    </div>
  );
}



// -- Admin: Pending Requests --
function AdminRequests({ requests, onApprove, onDecline }: {
  requests: ConnectionRequest[];
  onApprove: (id: string, plan: string) => void;
  onDecline: (id: string) => void;
}) {
  const [selectedPlan, setSelectedPlan] = useState<Record<string, string>>({});
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#C9C5BA] p-8 text-center">
        <div className="w-12 h-12 bg-[#F4F2EC] rounded-full flex items-center justify-center mx-auto mb-3">
          <Eye className="w-6 h-6 text-slate-400" />
        </div>
        <p className="text-sm text-slate-500">No pending requests</p>
        <p className="text-xs text-slate-400 mt-1">New requests will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {requests.map(req => (
        <div key={req.id} className="bg-white rounded-2xl border border-[#C9C5BA] overflow-hidden">
          <div
            className="p-4 cursor-pointer"
            onClick={() => setExpandedId(expandedId === req.id ? null : req.id)}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                  <Smartphone className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-mono font-bold text-[#14161A]">{req.code}</p>
                  <p className="text-xs text-slate-500">{req.device}</p>
                </div>
              </div>
              <ChevronRight className={`w-5 h-5 text-slate-400 transition-transform ${expandedId === req.id ? 'rotate-90' : ''}`} />
            </div>
            <p className="text-xs text-slate-400 font-mono">MAC: {req.mac}</p>
          </div>

          {expandedId === req.id && (
            <div className="px-4 pb-4 border-t border-[#C9C5BA] pt-3">
              <p className="text-xs text-slate-500 mb-2 font-medium">Select time plan (paid):</p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {['1 hr', '3 hrs', '1 day'].map(plan => (
                  <button
                    key={plan}
                    onClick={() => setSelectedPlan(prev => ({ ...prev, [req.id]: plan }))}
                    className={`py-2 rounded-lg text-xs font-medium transition-all ${
                      selectedPlan[req.id] === plan
                        ? 'bg-[#2457E6] text-white'
                        : 'bg-[#F4F2EC] text-[#14161A] hover:bg-[#ECEAE3]'
                    }`}
                  >
                    {plan}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (selectedPlan[req.id]) {
                      onApprove(req.id, selectedPlan[req.id]);
                    }
                  }}
                  disabled={!selectedPlan[req.id]}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-1.5 transition-all ${
                    selectedPlan[req.id]
                      ? 'bg-green-500 text-white hover:bg-green-600'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                  Accept
                </button>
                <button
                  onClick={() => onDecline(req.id)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center gap-1.5 transition-all"
                >
                  <XCircle className="w-4 h-4" />
                  Decline
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// -- Admin: Active Sessions --
function AdminSessions({ requests, onDisconnect }: {
  requests: ConnectionRequest[];
  onDisconnect: (id: string) => void;
}) {
  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#C9C5BA] p-8 text-center">
        <div className="w-12 h-12 bg-[#F4F2EC] rounded-full flex items-center justify-center mx-auto mb-3">
          <Users className="w-6 h-6 text-slate-400" />
        </div>
        <p className="text-sm text-slate-500">No active sessions</p>
        <p className="text-xs text-slate-400 mt-1">Connected clients will appear here</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {requests.map(req => (
        <div key={req.id} className="bg-white rounded-2xl border border-[#C9C5BA] p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                <Smartphone className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="font-mono font-bold text-[#14161A]">{req.code}</p>
                <p className="text-xs text-slate-500">{req.device}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-green-600 font-medium">Active</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3">
            <div className="bg-[#F4F2EC] rounded-lg p-2">
              <p className="text-xs text-slate-500">Plan</p>
              <p className="text-sm font-semibold text-[#14161A]">{req.timePlan}</p>
            </div>
            <div className="bg-[#F4F2EC] rounded-lg p-2">
              <p className="text-xs text-slate-500">Time Left</p>
              <p className="text-sm font-mono font-semibold text-[#14161A]">{formatTime(req.timeRemaining)}</p>
            </div>
          </div>

          <p className="text-xs text-slate-400 font-mono mb-3">MAC: {req.mac}</p>

          <button
            onClick={() => onDisconnect(req.id)}
            className="w-full py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 flex items-center justify-center gap-1.5 transition-all"
          >
            <Ban className="w-4 h-4" />
            Disconnect
          </button>
        </div>
      ))}
    </div>
  );
}
