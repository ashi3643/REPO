import React, { useState, useEffect } from 'react';
import { ShieldAlert, Battery, Smartphone, Maximize, AlertCircle, BellRing, ExternalLink, Shield } from 'lucide-react';
import { requestNotificationPermission } from '../services/notificationService';
import { Footer } from './Footer';

export function SettingsScreen() {
  const [permission, setPermission] = useState<string>('default');
  const isIframe = window !== window.top;

  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const handleRequestPermission = async () => {
    if (isIframe) {
      alert('Browser security requires you to open the app in a new tab to request push notification permissions.');
      return;
    }
    const granted = await requestNotificationPermission();
    setPermission(granted ? 'granted' : 'denied');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-slate-900 px-6 py-4 pb-28 font-[-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,Helvetica,Arial,sans-serif] transition-colors">
      <div className="mb-6 bg-white dark:bg-slate-800 rounded-3xl p-6 flex flex-col gap-2 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 mt-2">
        <div className="flex items-center gap-2 mb-1">
          <AlertCircle className="w-5 h-5 text-amber-500" />
          <h4 className="text-gray-900 dark:text-slate-100 font-semibold tracking-tight">Web App Simulation</h4>
        </div>
        <p className="text-gray-500 dark:text-slate-400 text-sm leading-relaxed">
          Native Funtouch OS settings cannot be modified directly via Web API. These simulated blocks represent the final intended native flow.
        </p>
      </div>

      <div className="space-y-4">

        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 p-6 flex flex-col items-start gap-4 transition-colors">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BellRing className="h-5 w-5 text-gray-900 dark:text-slate-100" />
              <h2 className="font-semibold text-gray-900 dark:text-slate-100 tracking-tight">Push Notifications</h2>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400">Receive task and med-loop alerts when the app is closed.</p>
            {isIframe && <p className="text-xs font-medium text-blue-600 dark:text-blue-400 mt-2 flex items-center gap-1"><ExternalLink className="w-3 h-3"/> Open in new tab to enable</p>}
          </div>
          <button 
            onClick={handleRequestPermission}
            disabled={permission === 'granted'}
            className={`w-full py-3 rounded-2xl font-medium transition-colors ${permission === 'granted' ? 'bg-gray-100 dark:bg-slate-700 text-gray-400 dark:text-slate-500 cursor-not-allowed' : 'bg-gray-900 dark:bg-slate-100 text-white dark:text-gray-900 hover:bg-gray-800 dark:hover:bg-slate-200 shadow-sm'}`}>
            {permission === 'granted' ? 'Enabled' : 'Enable Push'}
          </button>
        </div>
        
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 p-6 flex flex-col items-start gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Smartphone className="h-5 w-5 text-gray-900 dark:text-slate-100" />
              <h2 className="font-semibold text-gray-900 dark:text-slate-100 tracking-tight">iManager App Freezer</h2>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              Funtouch OS demands manual whitelisting to keep alarms alive. Open <b>iManager</b> &gt; <i>Utility Tools</i> &gt; <b>Battery management</b> or <b>Data backup</b>.
            </p>
            <p className="text-[10px] text-gray-400 mt-2">
              If "Autostart manager" is missing, look for "High Background Power Consumption" and whitelist <b>LifeOS</b>.
            </p>
          </div>
          <button className="w-full bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-500/20 font-medium py-3 rounded-2xl cursor-default transition-colors shadow-sm">Check Battery Settings</button>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 p-6 flex flex-col items-start gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Maximize className="h-5 w-5 text-gray-900 dark:text-slate-100" />
              <h2 className="font-semibold text-gray-900 dark:text-slate-100 tracking-tight">Display Over Other Apps</h2>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400">Requests <code>Settings.ACTION_MANAGE_OVERLAY_PERMISSION</code> so the Med-Loop can cover other apps.</p>
          </div>
          <button className="w-full bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border border-gray-200 dark:border-slate-600 font-medium py-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors shadow-sm">Request Overlay Permission</button>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 p-6 flex flex-col items-start gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BellRing className="h-5 w-5 text-gray-900 dark:text-slate-100" />
              <h2 className="font-semibold text-gray-900 dark:text-slate-100 tracking-tight">Schedule Exact Alarm</h2>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400">Verifies <code>USE_EXACT_ALARM</code> on Android 13+ to ensure precise 8:00 AM triggers.</p>
          </div>
          <button className="w-full bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border border-gray-200 dark:border-slate-600 font-medium py-3 rounded-2xl hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors shadow-sm">Verify Exact Alarm</button>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-gray-100 dark:border-slate-700 p-6 flex flex-col items-start gap-4 transition-colors">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ExternalLink className="h-5 w-5 text-gray-900 dark:text-slate-100" />
              <h2 className="font-semibold text-gray-900 dark:text-slate-100 tracking-tight">Deploy & Download</h2>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400">
              To use this on your mobile, you need the native Flutter source code. 
            </p>
          </div>
          <div className="w-full space-y-3">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/50">
              <h4 className="text-xs font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider mb-2 text-center">How to use ZIP</h4>
              <ol className="text-xs text-blue-700 dark:text-blue-300 space-y-2 list-decimal pl-4">
                <li>Go to <b>Settings &gt; Export to ZIP</b> in the AI Studio sidebar.</li>
                <li>Extract the ZIP on your PC.</li>
                <li>Open the folder in VS Code or Android Studio.</li>
                <li>Follow <code>VIVO_HARDENING_GUIDE.md</code> to build the APK.</li>
              </ol>
            </div>
            
            <button 
              onClick={() => alert('This is a Web Prototype. To generate a real .apk for your Vivo, you must export the Flutter source code (ZIP) and click "Build APK" in Android Studio using the provided Hardening Guide.')}
              className="w-full bg-emerald-600 text-white font-bold py-4 rounded-2xl hover:bg-emerald-700 active:scale-[0.98] transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <Smartphone className="w-5 h-5" />
              Download Native APK (.apk)
            </button>

            <button 
              onClick={() => alert('Look for the "Export to ZIP" option in the side panel settings of your current editor window to get the Flutter source.')}
              className="w-full bg-blue-600 text-white font-semibold py-3 rounded-2xl hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm"
            >
              Get Flutter Source (ZIP)
            </button>
          </div>
        </div>

        <Footer />

      </div>
    </div>
  );
}
