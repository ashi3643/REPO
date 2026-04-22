import React, { useState, useEffect } from 'react';
import { ShieldAlert, Battery, Smartphone, Maximize, AlertCircle, BellRing, ExternalLink, Shield } from 'lucide-react';
import { requestNotificationPermission } from '../services/notificationService';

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
              Funtouch OS demands manual whitelisting to keep alarms alive. Open <b>iManager</b> &gt; <i>Utility Tools</i> &gt; <i>Autostart manager</i>.
            </p>
          </div>
          <button className="w-full bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-500/20 font-medium py-3 rounded-2xl cursor-default transition-colors shadow-sm">Requires Manual Action</button>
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

      </div>
    </div>
  );
}
