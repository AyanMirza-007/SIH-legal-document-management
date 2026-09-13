import React, { useState, useContext } from "react";
import { Lock, Server, Save, ShieldCheck, Bell, Fingerprint, Key } from "lucide-react";
import { AppContext } from "../../context/AppContext";

export const Settings = () => {
  const { showNotification } = useContext(AppContext);
  const [settings, setSettings] = useState({
    firmName: "JurisMatrix Vault Systems LLP",
    jurisdiction: "Delaware Judicial District & Southern District of NY",
    retentionYears: "7",
    enforce2FA: true,
    watermarkConfidential: true,
    sessionTimeoutMins: "30",
    cloudStorageRegion: "us-east-1 (Delaware / NY Vault)",
    auditNotifications: true,
    hashVerification: true,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    showNotification("Security & vault preferences updated successfully!", "success");
  };

  const toggle = (key) => setSettings((prev) => ({ ...prev, [key]: !prev[key] }));

  const ToggleRow = ({ label, desc, settingKey, icon: Icon }) => (
    <div className="flex items-center justify-between py-3.5 border-b border-slate-200 dark:border-zinc-800/60 last:border-0">
      <div className="flex items-start gap-3">
        <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 flex items-center justify-center mt-0.5 shrink-0">
          <Icon size={13} className="text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <strong className="text-slate-900 dark:text-zinc-200 block text-xs font-bold">{label}</strong>
          <span className="text-slate-500 dark:text-zinc-500 text-[11px] font-medium">{desc}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => toggle(settingKey)}
        className={`relative w-10 h-5 rounded-full transition-colors shrink-0 ml-4 ${settings[settingKey] ? "bg-blue-600" : "bg-slate-300 dark:bg-zinc-700"}`}
      >
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${settings[settingKey] ? "translate-x-5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-entrance">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 text-blue-700 dark:text-blue-400 text-xs font-royal font-semibold mb-1">
          <ShieldCheck size={13} />
          <span>Vault Security Configuration</span>
        </div>
        <h1 className="text-2xl font-royal font-bold text-slate-900 dark:text-white tracking-tight">Settings & Vault Preferences</h1>
        <p className="text-xs text-slate-600 dark:text-zinc-400 mt-1 font-modern">
          Configure firm legal hold compliance, cryptographic certificates, and retention policies.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Practice Profile */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-zinc-800 space-y-5">
          <h3 className="text-sm font-royal font-bold text-slate-900 dark:text-white pb-3 border-b border-slate-200 dark:border-zinc-800">
            Practice Organization Profile
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">Firm Legal Name</label>
              <input
                type="text"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-blue-500 transition-colors"
                value={settings.firmName}
                onChange={(e) => setSettings({ ...settings, firmName: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">Primary Bar Jurisdiction</label>
              <input
                type="text"
                className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-zinc-100 focus:outline-none focus:border-blue-500 transition-colors"
                value={settings.jurisdiction}
                onChange={(e) => setSettings({ ...settings, jurisdiction: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">Default Document Retention Period</label>
            <select
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-zinc-200 focus:outline-none focus:border-blue-500 transition-colors"
              value={settings.retentionYears}
              onChange={(e) => setSettings({ ...settings, retentionYears: e.target.value })}
            >
              <option value="5">5 Years (Statutory Minimum)</option>
              <option value="7">7 Years (ABA Corporate Standard)</option>
              <option value="10">10 Years (Complex Litigation)</option>
              <option value="permanent">Permanent Legal Hold</option>
            </select>
          </div>
        </div>

        {/* Security Toggles */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-zinc-800 space-y-1">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-zinc-800 mb-2">
            <Lock size={16} className="text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-royal font-bold text-slate-900 dark:text-white">Privilege & Cryptography Protocols</h3>
          </div>

          <ToggleRow
            label="Automated Privilege Watermarking"
            desc='Stamps "ATTORNEY WORK PRODUCT" dynamically upon file download.'
            settingKey="watermarkConfidential"
            icon={Fingerprint}
          />
          <ToggleRow
            label="Real-time Audit Notifications"
            desc="Receive alerts for all access events and document changes."
            settingKey="auditNotifications"
            icon={Bell}
          />
          <ToggleRow
            label="SHA-256 Hash Auto-Verification"
            desc="Automatically verify document integrity on every access."
            settingKey="hashVerification"
            icon={ShieldCheck}
          />
          <div className="pt-3">
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">Session Inactivity Timeout</label>
            <select
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-zinc-200 focus:outline-none focus:border-blue-500 transition-colors"
              value={settings.sessionTimeoutMins}
              onChange={(e) => setSettings({ ...settings, sessionTimeoutMins: e.target.value })}
            >
              <option value="15">15 Minutes</option>
              <option value="30">30 Minutes (Recommended)</option>
              <option value="60">60 Minutes</option>
            </select>
          </div>
        </div>

        {/* Vault Storage */}
        <div className="glass rounded-3xl p-6 border border-slate-200 dark:border-zinc-800 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-zinc-800">
            <Server size={16} className="text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-royal font-bold text-slate-900 dark:text-white">Encrypted Cloud Vault Location</h3>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">Data Residency Compliance</label>
            <select
              className="w-full bg-slate-50 dark:bg-zinc-950 border border-slate-300 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-zinc-200 focus:outline-none focus:border-blue-500 transition-colors"
              value={settings.cloudStorageRegion}
              onChange={(e) => setSettings({ ...settings, cloudStorageRegion: e.target.value })}
            >
              <option value="us-east-1">AWS US-East-1 (Delaware / NY Jurisdiction)</option>
              <option value="us-gov-west-1">AWS GovCloud (ITAR / CJIS FedRAMP High)</option>
              <option value="eu-west-1">EU West (GDPR Segregated)</option>
            </select>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 flex items-center gap-3">
            <ShieldCheck size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="text-xs">
              <strong className="text-emerald-800 dark:text-emerald-300 block font-bold">Vault Status: Fully Encrypted</strong>
              <span className="text-emerald-700 dark:text-emerald-400/70 font-medium">AES-256-GCM at rest, TLS 1.3 in transit. Zero-knowledge architecture.</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-blue-950 hover-glow"
          >
            <Save size={15} />
            <span>Save Configurations</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;