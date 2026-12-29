import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Users,
  Tv,
  Mic,
  MicOff,
  Hand,
  FileText,
  FolderUp,
  Calendar,
  Trophy,
  Globe,
  Cloud,
  Lock,
  Plus,
  Download,
  Copy,
  Check,
  Send,
  Monitor,
  VolumeX,
  Volume2,
  Sliders,
  Shield,
  History,
  Printer,
  Trash2,
} from 'lucide-react';

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const HUB_TABS = [
  { id: 'rooms', label: 'Study Rooms', icon: Users },
  { id: 'watch', label: 'Watch Together', icon: Tv },
  { id: 'voice', label: 'Voice Rooms', icon: Mic },
  { id: 'collab', label: 'Shared Notes & Files', icon: FileText },
  { id: 'planner', label: 'Planner', icon: Calendar },
  { id: 'achievements', label: 'Achievements', icon: Trophy },
  { id: 'community', label: 'Community', icon: Globe },
  { id: 'cloud', label: 'Cloud & Audio', icon: Cloud },
];

const INITIAL_ROOMS = [
  { id: 'r1', name: 'Silent Late-Night Library', type: 'Silent', members: 14, locked: false, goal: '4 Pomodoro Cycles' },
  { id: 'r2', name: 'Full-Stack Dev Sprint', type: 'Public', members: 9, locked: false, goal: 'Ship 2 Features' },
  { id: 'r3', name: 'Med School Anatomy Prep', type: 'Private', members: 6, locked: true, goal: '3h Deep Work' },
];

const INITIAL_FEED = [
  { id: 1, user: 'Dev Bohra', club: 'Full-Stack Club', text: 'Completed 4x50m Deep Work sessions today! 🔥', likes: 12 },
  { id: 2, user: 'Ruhi Singh', club: 'CyberSec Study', text: 'Finished network security notes — exporting to PDF.', likes: 8 },
  { id: 3, user: 'Aarav Sharma', club: 'Med Prep', text: '18-day streak going strong. Stay consistent!', likes: 15 },
];

export default function RienvaHub({
  open,
  onClose,
  isPro = false,
  onOpenPricing,
  totalSessions = 0,
}) {
  const [tab, setTab] = useState('rooms');
  const [copied, setCopied] = useState(false);

  // Study Rooms
  const [rooms, setRooms] = useState(() => loadLS('rs_rooms', INITIAL_ROOMS));
  const [activeRoom, setActiveRoom] = useState(INITIAL_ROOMS[0]);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomType, setNewRoomType] = useState('Public');
  const [newRoomPass, setNewRoomPass] = useState('');
  const [groupTimer, setGroupTimer] = useState(25 * 60);
  const [groupRunning, setGroupRunning] = useState(false);

  // Watch Together
  const [watchUrl, setWatchUrl] = useState('https://www.youtube.com/embed/jfKfPfyJRdk');
  const [watchChat, setWatchChat] = useState([{ id: 1, user: 'Host', text: 'Welcome! Controls are synced for host.' }]);
  const [watchInput, setWatchInput] = useState('');
  const watchScreenRef = useRef(null);
  const [watchSharing, setWatchSharing] = useState(false);

  // Voice Rooms
  const [voiceMuted, setVoiceMuted] = useState(true);
  const [pushToTalk, setPushToTalk] = useState(false);
  const [noiseSupp, setNoiseSupp] = useState(true);
  const [handRaised, setHandRaised] = useState(false);

  // Shared Notes & File Sharing
  const [sharedNote, setSharedNote] = useState(() => loadLS('rs_shared_note', '# Shared Study Notes\n- Collaborate in real time\n- Export to PDF anytime'));
  const [noteVersions, setNoteVersions] = useState(() => loadLS('rs_note_versions', []));
  const [sharedFiles, setSharedFiles] = useState(() => loadLS('rs_shared_files', []));

  // Planner & Exams
  const [plannerView, setPlannerView] = useState('daily');
  const [plannerTasks, setPlannerTasks] = useState(() => loadLS('rs_planner', []));
  const [planInput, setPlanInput] = useState('');
  const [examName, setExamName] = useState(() => localStorage.getItem('rs_exam_name') || 'Final Exams');
  const [examDate, setExamDate] = useState(() => localStorage.getItem('rs_exam_date') || '2027-02-15');

  // Community & Clubs
  const [following, setFollowing] = useState(() => loadLS('rs_following', ['Dev Bohra']));
  const [feed, setFeed] = useState(() => loadLS('rs_feed', INITIAL_FEED));
  const [postInput, setPostInput] = useState('');

  // Cloud & Audio EQ
  const [autoSync, setAutoSync] = useState(() => loadLS('rs_autosync', true));
  const [biometricLock, setBiometricLock] = useState(() => loadLS('rs_biometric', false));
  const [eq, setEq] = useState({ bass: 50, mid: 50, treble: 50, crossfade: true, sleepMins: 0 });
  const [cloudMsg, setCloudMsg] = useState('');

  useEffect(() => localStorage.setItem('rs_rooms', JSON.stringify(rooms)), [rooms]);
  useEffect(() => localStorage.setItem('rs_shared_note', JSON.stringify(sharedNote)), [sharedNote]);
  useEffect(() => localStorage.setItem('rs_note_versions', JSON.stringify(noteVersions)), [noteVersions]);
  useEffect(() => localStorage.setItem('rs_shared_files', JSON.stringify(sharedFiles)), [sharedFiles]);
  useEffect(() => localStorage.setItem('rs_planner', JSON.stringify(plannerTasks)), [plannerTasks]);
  useEffect(() => localStorage.setItem('rs_exam_name', examName), [examName]);
  useEffect(() => localStorage.setItem('rs_exam_date', examDate), [examDate]);
  useEffect(() => localStorage.setItem('rs_following', JSON.stringify(following)), [following]);
  useEffect(() => localStorage.setItem('rs_feed', JSON.stringify(feed)), [feed]);
  useEffect(() => localStorage.setItem('rs_autosync', JSON.stringify(autoSync)), [autoSync]);
  useEffect(() => localStorage.setItem('rs_biometric', JSON.stringify(biometricLock)), [biometricLock]);

  useEffect(() => {
    if (!groupRunning) return;
    const id = setInterval(() => setGroupTimer((t) => (t > 0 ? t - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [groupRunning]);

  const handleCreateRoom = (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    if (!isPro && rooms.length >= 4) {
      onOpenPricing?.();
      return;
    }
    const created = {
      id: `r_${Date.now()}`,
      name: newRoomName.trim(),
      type: newRoomType,
      members: 1,
      locked: Boolean(newRoomPass),
      goal: '2h Focus',
    };
    setRooms((p) => [created, ...p]);
    setActiveRoom(created);
    setNewRoomName('');
    setNewRoomPass('');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setSharedFiles((p) => [
        {
          id: `f_${Date.now()}`,
          name: file.name,
          size: `${(file.size / 1024).toFixed(1)} KB`,
          type: file.type || 'document',
          dataUrl: reader.result,
        },
        ...p,
      ]);
    };
    reader.readAsDataURL(file);
  };

  const exportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      sharedNote,
      plannerTasks,
      rooms,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rienvastudy-cloud-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setCloudMsg('Backup downloaded.');
  };

  const xp = totalSessions * 50 + plannerTasks.filter((t) => t.done).length * 20;
  const level = Math.floor(xp / 250) + 1;
  const daysToExam = Math.max(0, Math.ceil((new Date(examDate) - new Date()) / 86400000));

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-[80rem] max-h-[92vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0c0f17] text-slate-100 p-4 sm:p-6 shadow-2xl space-y-4"
        >
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-lg font-semibold">RienvaStudy Hub</h2>
              <p className="text-[11px] text-slate-400">
                Rooms · Watch Together · Voice · Shared Notes · Planner · Achievements · Cloud
              </p>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-white/10 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Bar */}
          <div className="flex flex-wrap gap-1.5">
            {HUB_TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                    active ? 'text-white' : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                  style={active ? { background: 'var(--accent)' } : undefined}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* ── STUDY ROOMS ── */}
          {tab === 'rooms' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              <div className="lg:col-span-7 space-y-3">
                <form onSubmit={handleCreateRoom} className="flex flex-wrap gap-2 p-3 rounded-2xl border border-white/10 bg-white/[0.03]">
                  <input
                    value={newRoomName}
                    onChange={(e) => setNewRoomName(e.target.value)}
                    placeholder="New study room name..."
                    className="flex-1 min-w-[160px] px-3 py-1.5 rounded-xl bg-black/30 border border-white/15 outline-none"
                  />
                  <select
                    value={newRoomType}
                    onChange={(e) => setNewRoomType(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-black/30 border border-white/15 outline-none"
                  >
                    <option>Public</option>
                    <option>Private</option>
                    <option>Silent</option>
                  </select>
                  <input
                    type="password"
                    value={newRoomPass}
                    onChange={(e) => setNewRoomPass(e.target.value)}
                    placeholder="Password (opt)"
                    className="w-28 px-3 py-1.5 rounded-xl bg-black/30 border border-white/15 outline-none"
                  />
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl font-semibold text-white cursor-pointer"
                    style={{ background: 'var(--accent)' }}
                  >
                    Create
                  </button>
                </form>

                <div className="space-y-2">
                  {rooms.map((r) => (
                    <div
                      key={r.id}
                      onClick={() => setActiveRoom(r)}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition ${
                        activeRoom?.id === r.id
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                          : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                      }`}
                    >
                      <div>
                        <div className="font-semibold text-sm flex items-center gap-1.5">
                          {r.locked && <Lock className="w-3.5 h-3.5 text-amber-400" />}
                          <span>{r.name}</span>
                        </div>
                        <div className="text-slate-400 mt-0.5">
                          {r.type} · {r.members} studying · Goal: {r.goal}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigator.clipboard?.writeText(`${window.location.origin}/?room=${r.id}`);
                          setCopied(true);
                          setTimeout(() => setCopied(false), 1500);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>Invite</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-white/[0.03] p-5 flex flex-col items-center justify-center text-center space-y-4">
                <div className="text-xs uppercase tracking-wider text-slate-400">
                  Group Pomodoro · {activeRoom?.name}
                </div>
                <div className="font-mono-clock text-5xl font-bold">
                  {String(Math.floor(groupTimer / 60)).padStart(2, '0')}:{String(groupTimer % 60).padStart(2, '0')}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setGroupRunning((g) => !g)}
                    className="px-5 py-2 rounded-xl font-semibold text-white cursor-pointer"
                    style={{ background: 'var(--accent)' }}
                  >
                    {groupRunning ? 'Pause' : 'Start Group Timer'}
                  </button>
                  <button
                    onClick={() => {
                      setGroupRunning(false);
                      setGroupTimer(25 * 60);
                    }}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ── WATCH TOGETHER ── */}
          {tab === 'watch' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex gap-2">
                  <input
                    value={watchUrl}
                    onChange={(e) => setWatchUrl(e.target.value)}
                    placeholder="YouTube Embed URL..."
                    className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/15 outline-none"
                  />
                  <button
                    onClick={async () => {
                      try {
                        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
                        if (watchScreenRef.current) watchScreenRef.current.srcObject = stream;
                        setWatchSharing(true);
                      } catch {}
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold text-white cursor-pointer"
                    style={{ background: 'var(--accent)' }}
                  >
                    <Monitor className="w-3.5 h-3.5" /> Share Screen
                  </button>
                </div>
                <div className="aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black">
                  {watchSharing ? (
                    <video ref={watchScreenRef} autoPlay muted playsInline className="w-full h-full object-contain" />
                  ) : (
                    <iframe src={watchUrl} title="Watch Together" className="w-full h-full" allowFullScreen />
                  )}
                </div>
              </div>
              <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col h-80">
                <div className="font-semibold mb-2">Watch Chat (Host Synced)</div>
                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {watchChat.map((m) => (
                    <div key={m.id} className="p-2 rounded-xl bg-black/30">
                      <span className="font-semibold text-[var(--accent)]">{m.user}: </span>
                      <span>{m.text}</span>
                    </div>
                  ))}
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!watchInput.trim()) return;
                    setWatchChat((p) => [...p, { id: Date.now(), user: 'You', text: watchInput.trim() }]);
                    setWatchInput('');
                  }}
                  className="flex gap-2 mt-2"
                >
                  <input
                    value={watchInput}
                    onChange={(e) => setWatchInput(e.target.value)}
                    placeholder="Chat..."
                    className="flex-1 px-3 py-1.5 rounded-xl bg-black/35 border border-white/15 outline-none"
                  />
                  <button type="submit" className="p-2 rounded-xl text-white cursor-pointer" style={{ background: 'var(--accent)' }}>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ── VOICE ROOMS ── */}
          {tab === 'voice' && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold">Voice Study Lounge</h3>
                  <p className="text-slate-400">Low-latency voice controls with noise suppression &amp; host tools</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setVoiceMuted((m) => !m)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl font-semibold cursor-pointer ${
                      voiceMuted ? 'bg-rose-500/20 text-rose-300 border border-rose-400/30' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                    }`}
                  >
                    {voiceMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    <span>{voiceMuted ? 'Muted' : 'Mic Live'}</span>
                  </button>
                  <button
                    onClick={() => setHandRaised((h) => !h)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border cursor-pointer ${
                      handRaised ? 'border-amber-400 bg-amber-500/20 text-amber-200' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    <Hand className="w-4 h-4" /> {handRaised ? 'Hand Raised' : 'Raise Hand'}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center justify-between p-3 rounded-xl bg-black/25 border border-white/10 cursor-pointer">
                  <span>Push-to-Talk Mode</span>
                  <input type="checkbox" checked={pushToTalk} onChange={(e) => setPushToTalk(e.target.checked)} className="accent-[var(--accent)]" />
                </label>
                <label className="flex items-center justify-between p-3 rounded-xl bg-black/25 border border-white/10 cursor-pointer">
                  <span>AI Noise Suppression</span>
                  <input type="checkbox" checked={noiseSupp} onChange={(e) => setNoiseSupp(e.target.checked)} className="accent-[var(--accent)]" />
                </label>
              </div>
            </div>
          )}

          {/* ── SHARED NOTES & FILE SHARING ── */}
          {tab === 'collab' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">Shared Collaborative Notes</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() =>
                        setNoteVersions((p) => [{ id: Date.now(), at: new Date().toLocaleTimeString(), text: sharedNote }, ...p.slice(0, 9)])
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      <History className="w-3.5 h-3.5" /> Save Version
                    </button>
                    <button
                      onClick={() => (isPro ? window.print() : onOpenPricing?.())}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" /> Export PDF
                    </button>
                  </div>
                </div>
                <textarea
                  value={sharedNote}
                  onChange={(e) => setSharedNote(e.target.value)}
                  rows={9}
                  className="w-full p-3 rounded-xl bg-black/30 border border-white/15 font-mono outline-none resize-none"
                />
                {noteVersions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {noteVersions.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => setSharedNote(v.text)}
                        className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-[10px] cursor-pointer"
                      >
                        Restore {v.at}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">Shared Study Files</span>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold text-white cursor-pointer" style={{ background: 'var(--accent)' }}>
                    <FolderUp className="w-3.5 h-3.5" /> Upload
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.ppt,.pptx"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {sharedFiles.length === 0 && (
                    <p className="text-slate-400 text-center py-8">Upload PDFs, Images, DOCX, or PPT files.</p>
                  )}
                  {sharedFiles.map((f) => (
                    <div key={f.id} className="flex items-center justify-between p-2.5 rounded-xl bg-black/30 border border-white/10">
                      <div className="min-w-0">
                        <div className="font-medium truncate">{f.name}</div>
                        <div className="text-[10px] text-slate-400">{f.size}</div>
                      </div>
                      <div className="flex gap-1">
                        <a href={f.dataUrl} download={f.name} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20">
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={() => setSharedFiles((p) => p.filter((x) => x.id !== f.id))}
                          className="p-1.5 rounded-lg bg-rose-500/15 text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── STUDY PLANNER ── */}
          {tab === 'planner' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {['daily', 'weekly', 'monthly', 'revision'].map((v) => (
                      <button
                        key={v}
                        onClick={() => setPlannerView(v)}
                        className={`px-3 py-1 rounded-lg capitalize cursor-pointer ${
                          plannerView === v ? 'text-white' : 'bg-white/5 text-slate-400'
                        }`}
                        style={plannerView === v ? { background: 'var(--accent)' } : undefined}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!planInput.trim()) return;
                    setPlannerTasks((p) => [{ id: Date.now(), text: planInput.trim(), view: plannerView, done: false }, ...p]);
                    setPlanInput('');
                  }}
                  className="flex gap-2"
                >
                  <input
                    value={planInput}
                    onChange={(e) => setPlanInput(e.target.value)}
                    placeholder={`Add ${plannerView} study goal...`}
                    className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/15 outline-none"
                  />
                  <button type="submit" className="px-4 py-2 rounded-xl text-white font-semibold cursor-pointer" style={{ background: 'var(--accent)' }}>
                    <Plus className="w-4 h-4" />
                  </button>
                </form>
                <div className="space-y-1.5 max-h-52 overflow-y-auto">
                  {plannerTasks.filter((t) => t.view === plannerView).map((t) => (
                    <div key={t.id} className="flex items-center justify-between px-3 py-2 rounded-xl bg-black/25 border border-white/10">
                      <button
                        onClick={() => setPlannerTasks((p) => p.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                        className={`text-left flex-1 cursor-pointer ${t.done ? 'line-through opacity-50' : ''}`}
                      >
                        {t.text}
                      </button>
                      <button onClick={() => setPlannerTasks((p) => p.filter((x) => x.id !== t.id))} className="text-rose-300 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3 text-center">
                <div className="text-xs uppercase tracking-wider text-slate-400">Exam Countdown</div>
                <div className="font-mono-clock text-4xl font-bold" style={{ color: 'var(--accent)' }}>
                  {daysToExam} Days
                </div>
                <input
                  value={examName}
                  onChange={(e) => setExamName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-black/30 border border-white/15 text-center outline-none"
                />
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl bg-black/30 border border-white/15 text-center outline-none"
                />
              </div>
            </div>
          )}

          {/* ── ACHIEVEMENTS ── */}
          {tab === 'achievements' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl border border-white/10 bg-white/[0.03] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold">Level {level} Scholar</div>
                  <div className="text-slate-400">{xp} XP earned · Next level at {level * 250} XP</div>
                </div>
                <div className="w-56 h-2 rounded-full bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${((xp % 250) / 250) * 100}%`, background: 'var(--accent)' }} />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { title: 'First Focus', desc: 'Complete 1 Pomodoro session', unlocked: totalSessions >= 1 },
                  { title: 'Deep Worker', desc: 'Complete 5 sessions', unlocked: totalSessions >= 5 },
                  { title: 'Planner Pro', desc: 'Complete 3 planner tasks', unlocked: plannerTasks.filter((t) => t.done).length >= 3 },
                ].map((b) => (
                  <div key={b.title} className={`p-4 rounded-2xl border ${b.unlocked ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-white/10 bg-white/[0.02] opacity-60'}`}>
                    <Trophy className="w-5 h-5 mb-2" style={{ color: 'var(--accent)' }} />
                    <div className="font-semibold text-sm">{b.title}</div>
                    <div className="text-slate-400 mt-0.5">{b.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── COMMUNITY ── */}
          {tab === 'community' && (
            <div className="space-y-4 text-xs">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!postInput.trim()) return;
                  setFeed((p) => [{ id: Date.now(), user: 'You', club: 'RienvaStudy Club', text: postInput.trim(), likes: 1 }, ...p]);
                  setPostInput('');
                }}
                className="flex gap-2"
              >
                <input
                  value={postInput}
                  onChange={(e) => setPostInput(e.target.value)}
                  placeholder="Share your study progress with the community..."
                  className="flex-1 px-3 py-2 rounded-xl bg-black/30 border border-white/15 outline-none"
                />
                <button type="submit" className="px-4 py-2 rounded-xl font-semibold text-white cursor-pointer" style={{ background: 'var(--accent)' }}>
                  Post
                </button>
              </form>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {feed.map((post) => {
                  const isFol = following.includes(post.user);
                  return (
                    <div key={post.id} className="p-4 rounded-2xl border border-white/10 bg-white/[0.03] space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold">{post.user}</div>
                          <div className="text-[10px] text-slate-400">{post.club}</div>
                        </div>
                        <button
                          onClick={() =>
                            setFollowing((p) => (isFol ? p.filter((x) => x !== post.user) : [...p, post.user]))
                          }
                          className={`px-2.5 py-1 rounded-full text-[10px] border cursor-pointer ${
                            isFol ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-white/15'
                          }`}
                        >
                          {isFol ? 'Following' : 'Follow'}
                        </button>
                      </div>
                      <p className="text-slate-200">{post.text}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── CLOUD & AUDIO EQ ── */}
          {tab === 'cloud' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="font-semibold text-sm flex items-center gap-2">
                  <Cloud className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Cloud Backup &amp; Security
                </div>
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Auto Sync Across Devices</span>
                  <input type="checkbox" checked={autoSync} onChange={(e) => setAutoSync(e.target.checked)} className="accent-[var(--accent)]" />
                </label>
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="inline-flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" /> Biometric App Lock
                  </span>
                  <input type="checkbox" checked={biometricLock} onChange={(e) => setBiometricLock(e.target.checked)} className="accent-[var(--accent)]" />
                </label>
                <button
                  onClick={exportBackup}
                  className="w-full py-2 rounded-xl font-semibold text-white cursor-pointer"
                  style={{ background: 'var(--accent)' }}
                >
                  Download Cloud Backup (JSON)
                </button>
                {cloudMsg && <p className="text-emerald-400">{cloudMsg}</p>}
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3">
                <div className="font-semibold text-sm flex items-center gap-2">
                  <Sliders className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Music Equalizer &amp; Sleep Timer
                </div>
                {['bass', 'mid', 'treble'].map((band) => (
                  <div key={band} className="flex items-center gap-2">
                    <span className="w-14 capitalize">{band}</span>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={eq[band]}
                      onChange={(e) => setEq((p) => ({ ...p, [band]: Number(e.target.value) }))}
                      className="focus-slider flex-1"
                    />
                  </div>
                ))}
                <label className="flex items-center justify-between cursor-pointer">
                  <span>Crossfade Tracks</span>
                  <input type="checkbox" checked={eq.crossfade} onChange={(e) => setEq((p) => ({ ...p, crossfade: e.target.checked }))} className="accent-[var(--accent)]" />
                </label>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
