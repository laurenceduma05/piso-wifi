import { useState } from 'react';
import { Wifi, Shield, Zap, Globe, CheckCircle, ArrowRight, Signal, Lock, Users, Clock } from 'lucide-react';

type Page = 'welcome' | 'terms' | 'connecting' | 'connected';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('welcome');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [userName, setUserName] = useState('');

  const handleConnect = () => {
    setCurrentPage('terms');
  };

  const handleAcceptTerms = () => {
    setCurrentPage('connecting');
    setTimeout(() => {
      setCurrentPage('connected');
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-3xl"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 w-full max-w-md">
        {currentPage === 'welcome' && (
          <WelcomePage onConnect={handleConnect} userName={userName} setUserName={setUserName} />
        )}
        {currentPage === 'terms' && (
          <TermsPage onAccept={handleAcceptTerms} acceptedTerms={acceptedTerms} setAcceptedTerms={setAcceptedTerms} />
        )}
        {currentPage === 'connecting' && (
          <ConnectingPage />
        )}
        {currentPage === 'connected' && (
          <ConnectedPage userName={userName} />
        )}
      </div>
    </div>
  );
}

function WelcomePage({ onConnect, userName, setUserName }: { onConnect: () => void; userName: string; setUserName: (name: string) => void }) {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
      {/* Logo / WiFi Icon */}
      <div className="flex justify-center mb-6">
        <div className="relative">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <Wifi className="w-10 h-10 text-white" />
          </div>
          <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-slate-900 animate-pulse"></div>
        </div>
      </div>

      {/* Network Info */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">WiFi Portal</h1>
        <p className="text-blue-300/80 text-sm">Secure High-Speed Network</p>
        <div className="flex items-center justify-center gap-4 mt-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Signal className="w-3.5 h-3.5 text-green-400" />
            <span>Excellent Signal</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <Lock className="w-3.5 h-3.5 text-green-400" />
            <span>WPA3 Secured</span>
          </div>
        </div>
      </div>

      {/* Name Input */}
      <div className="mb-6">
        <label className="block text-sm text-slate-300 mb-2">Your Name (optional)</label>
        <input
          type="text"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Enter your name..."
          className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
        />
      </div>

      {/* Features */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        <div className="bg-white/5 rounded-xl p-3 text-center">
          <Zap className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
          <p className="text-xs text-slate-400">Fast</p>
        </div>
        <div className="bg-white/5 rounded-xl p-3 text-center">
          <Shield className="w-5 h-5 text-green-400 mx-auto mb-1" />
          <p className="text-xs text-slate-400">Secure</p>
        </div>
        <div className="bg-white/5 rounded-xl p-3 text-center">
          <Globe className="w-5 h-5 text-blue-400 mx-auto mb-1" />
          <p className="text-xs text-slate-400">Free</p>
        </div>
      </div>

      {/* Connect Button */}
      <button
        onClick={onConnect}
        className="w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
      >
        <span>Connect to Network</span>
        <ArrowRight className="w-5 h-5" />
      </button>

      <p className="text-center text-xs text-slate-500 mt-4">
        By connecting, you agree to our terms of service
      </p>
    </div>
  );
}

function TermsPage({ onAccept, acceptedTerms, setAcceptedTerms }: { onAccept: () => void; acceptedTerms: boolean; setAcceptedTerms: (v: boolean) => void }) {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
          <Shield className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Terms of Service</h2>
          <p className="text-xs text-slate-400">Please read before connecting</p>
        </div>
      </div>

      <div className="bg-black/20 rounded-xl p-4 mb-6 max-h-64 overflow-y-auto border border-white/5">
        <div className="space-y-4 text-sm text-slate-300">
          <p className="font-semibold text-white">Acceptable Use Policy</p>
          <p>By connecting to this network, you agree to the following terms:</p>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
              <span>This network is provided for lawful internet access only.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
              <span>Do not use this network for any illegal activities or distribution of malicious content.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
              <span>Network traffic may be monitored for security purposes.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
              <span>Excessive bandwidth usage may result in speed throttling.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
              <span>The network administrator reserves the right to disconnect users at any time.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 shrink-0" />
              <span>No guarantee is made regarding network availability or speed.</span>
            </li>
          </ul>
          <p className="font-semibold text-white mt-4">Privacy Notice</p>
          <p>We collect minimal data necessary for network operation. Your browsing history is not logged. Connection metadata may be retained for up to 30 days for security purposes.</p>
        </div>
      </div>

      {/* Accept checkbox */}
      <label className="flex items-center gap-3 mb-6 cursor-pointer group">
        <div
          className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
            acceptedTerms
              ? 'bg-blue-500 border-blue-500'
              : 'border-slate-500 group-hover:border-slate-400'
          }`}
          onClick={() => setAcceptedTerms(!acceptedTerms)}
        >
          {acceptedTerms && <CheckCircle className="w-3.5 h-3.5 text-white" />}
        </div>
        <span className="text-sm text-slate-300" onClick={() => setAcceptedTerms(!acceptedTerms)}>
          I have read and accept the terms of service
        </span>
      </label>

      {/* Accept Button */}
      <button
        onClick={onAccept}
        disabled={!acceptedTerms}
        className={`w-full py-4 font-semibold rounded-xl transition-all flex items-center justify-center gap-2 ${
          acceptedTerms
            ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-[0.98]'
            : 'bg-slate-700/50 text-slate-500 cursor-not-allowed'
        }`}
      >
        <span>Accept & Connect</span>
        <ArrowRight className="w-5 h-5" />
      </button>
    </div>
  );
}

function ConnectingPage() {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl text-center">
      {/* Animated WiFi icon */}
      <div className="flex justify-center mb-8">
        <div className="relative">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center animate-pulse">
            <Wifi className="w-12 h-12 text-white" />
          </div>
          <div className="absolute inset-0 w-24 h-24 border-4 border-blue-400/30 rounded-full animate-ping"></div>
          <div className="absolute inset-[-8px] w-[112px] h-[112px] border-2 border-blue-400/20 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
        </div>
      </div>

      <h2 className="text-xl font-bold text-white mb-2">Connecting...</h2>
      <p className="text-slate-400 text-sm mb-6">Establishing secure connection to the network</p>

      {/* Progress steps */}
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center">
            <CheckCircle className="w-4 h-4 text-green-400" />
          </div>
          <span className="text-slate-300">Authenticating device</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="w-6 h-6 bg-green-500/20 rounded-full flex items-center justify-center">
            <CheckCircle className="w-4 h-4 text-green-400" />
          </div>
          <span className="text-slate-300">Assigning IP address</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="w-6 h-6 bg-blue-500/20 rounded-full flex items-center justify-center">
            <div className="w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <span className="text-blue-300">Configuring DNS...</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <div className="w-6 h-6 bg-slate-700/50 rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-slate-500 rounded-full"></div>
          </div>
          <span className="text-slate-500">Verifying connection</span>
        </div>
      </div>
    </div>
  );
}

function ConnectedPage({ userName }: { userName: string }) {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
      {/* Success icon */}
      <div className="flex justify-center mb-6">
        <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-400 rounded-full flex items-center justify-center shadow-lg shadow-green-500/25">
          <CheckCircle className="w-10 h-10 text-white" />
        </div>
      </div>

      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">
          {userName ? `Welcome, ${userName}!` : 'You\'re Connected!'}
        </h2>
        <p className="text-slate-400 text-sm">Successfully connected to the network</p>
      </div>

      {/* Connection Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-white/5 rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-xs text-slate-400">Download</span>
          </div>
          <p className="text-lg font-bold text-white">245 <span className="text-xs text-slate-400 font-normal">Mbps</span></p>
        </div>
        <div className="bg-white/5 rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <ArrowRight className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-slate-400">Upload</span>
          </div>
          <p className="text-lg font-bold text-white">128 <span className="text-xs text-slate-400 font-normal">Mbps</span></p>
        </div>
        <div className="bg-white/5 rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-green-400" />
            <span className="text-xs text-slate-400">Latency</span>
          </div>
          <p className="text-lg font-bold text-white">4 <span className="text-xs text-slate-400 font-normal">ms</span></p>
        </div>
        <div className="bg-white/5 rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-purple-400" />
            <span className="text-xs text-slate-400">Users Online</span>
          </div>
          <p className="text-lg font-bold text-white">23 <span className="text-xs text-slate-400 font-normal">active</span></p>
        </div>
      </div>

      {/* Network Info */}
      <div className="bg-black/20 rounded-xl p-4 border border-white/5 mb-6">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Network</span>
            <span className="text-white font-medium">WiFi-Portal-5G</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">IP Address</span>
            <span className="text-white font-medium">192.168.1.{Math.floor(Math.random() * 200) + 10}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Security</span>
            <span className="text-green-400 font-medium">WPA3</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Session</span>
            <span className="text-white font-medium">Active</span>
          </div>
        </div>
      </div>

      {/* Disconnect button */}
      <button
        onClick={() => window.location.reload()}
        className="w-full py-3 bg-white/5 border border-white/10 text-slate-300 font-medium rounded-xl hover:bg-white/10 transition-all"
      >
        Disconnect
      </button>
    </div>
  );
}
