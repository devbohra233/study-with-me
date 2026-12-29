import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Video,
  Radio,
  Play,
  Pause,
  Square,
  Download,
  Pencil,
  Trash2,
  Share2,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Monitor,
  MonitorUp,
  FolderOpen,
  Lock,
  Send,
  Users,
  Wifi,
  Activity,
  CloudUpload,
  Check,
  Circle,
  Volume2,
  VolumeX,
  Layers,
  Sparkles,
  Pin,
  ShieldAlert,
  Sliders,
} from 'lucide-react';
import {
  saveRecording,
  getAllRecordings,
  renameRecording,
  deleteRecording,
} from '../utils/recordingsDb';

const STUDIO_TABS = [
  { id: 'recorder', label: 'Screen Recorder', icon: Video },
  { id: 'share', label: 'Screen Sharing', icon: MonitorUp },
  { id: 'live', label: 'Live Streaming', icon: Radio },
  { id: 'camera', label: 'Camera Studio', icon: Camera },
  { id: 'library', label: 'Recording Library', icon: FolderOpen },
];

const QUALITY_PRESETS = [
  { id: '720p', label: '720P', width: 1280, height: 720, bitrate: 3_000_000, pro: false },
  { id: '1080p', label: '1080P', width: 1920, height: 1080, bitrate: 6_000_000, pro: false },
  { id: '1440p', label: '1440P', width: 2560, height: 1440, bitrate: 10_000_000, pro: false },
  { id: '4k', label: '4K', width: 3840, height: 2160, bitrate: 18_000_000, pro: true },
];

const SCENES_PRESETS = [
  { id: 'study-only', label: 'Study Only' },
  { id: 'study-webcam', label: 'Study + Webcam' },
  { id: 'webcam-full', label: 'Webcam Fullscreen' },
  { id: 'presentation', label: 'Presentation' },
  { id: 'coding', label: 'Coding' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'custom', label: 'Custom Scene' },
];

const STREAM_TARGETS = [
  { id: 'webrtc', label: 'WebRTC Room', placeholder: 'Room ID (e.g. rienva-101)', isRtmp: false },
  { id: 'rtmp', label: 'Custom RTMP', placeholder: 'rtmp://your-server/live', isRtmp: true },
  { id: 'youtube', label: 'YouTube Live', placeholder: 'rtmp://a.rtmp.youtube.com/live2', isRtmp: true },
  { id: 'facebook', label: 'Facebook Live', placeholder: 'rtmps://live-api-s.facebook.com:443/rtmp/', isRtmp: true },
  { id: 'twitch', label: 'Twitch', placeholder: 'rtmp://live.twitch.tv/app/', isRtmp: true },
];

const CAMERA_FILTERS = [
  { id: 'none', label: 'None', css: '' },
  { id: 'warm', label: 'Warm', css: 'sepia(0.25) saturate(1.2)' },
  { id: 'cool', label: 'Cool', css: 'hue-rotate(15deg) saturate(0.95)' },
  { id: 'vintage', label: 'Vintage', css: 'sepia(0.45) contrast(1.08)' },
  { id: 'bw', label: 'B&W', css: 'grayscale(1) contrast(1.15)' },
  { id: 'vivid', label: 'Vivid', css: 'saturate(1.45) contrast(1.08)' },
];

const VIRTUAL_BGS = [
  { id: 'none', label: 'None', bg: 'transparent' },
  { id: 'indigo', label: 'Studio Dark', bg: 'linear-gradient(135deg, #1e1b4b, #0f172a)' },
  { id: 'warm', label: 'Cozy Amber', bg: 'linear-gradient(135deg, #451a03, #1c1917)' },
  { id: 'aurora', label: 'Aurora', bg: 'linear-gradient(135deg, #064e3b, #1e3a8a)' },
];

const EMOJI_LIST = ['🔥', '👏', '💯', '☕', '🎯', '❤️'];
const FREE_MAX_SECONDS = 15 * 60;

function formatDuration(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ScreenStudio({ open, onClose, isPro = false, onOpenPricing }) {
  const [tab, setTab] = useState('recorder');
  const [activeScene, setActiveScene] = useState('study-webcam');

  // Overlays
  const [overlays, setOverlays] = useState({
    logo: true,
    watermark: !isPro,
    text: false,
    clock: true,
    date: false,
    timer: false,
    goal: false,
    progress: false,
  });
  const [overlayText, setOverlayText] = useState('Studying Live on RienvaStudy');
  const [followerGoal, setFollowerGoal] = useState({ current: 142, target: 200 });

  // Recording options
  const [qualityId, setQualityId] = useState('1080p');
  const [fps, setFps] = useState(30);
  const [recordSystemAudio, setRecordSystemAudio] = useState(true);
  const [recordMic, setRecordMic] = useState(true);
  const [recordWebcam, setRecordWebcam] = useState(false);
  const [recordCursor, setRecordCursor] = useState(true);

  // Audio Mixer
  const [mixer, setMixer] = useState({
    system: { vol: 80, muted: false },
    mic: { vol: 90, muted: false },
    music: { vol: 45, muted: false },
    ambient: { vol: 50, muted: false },
    master: { vol: 85, muted: false },
  });

  // Camera Studio
  const [camFilter, setCamFilter] = useState('none');
  const [camBrightness, setCamBrightness] = useState(100);
  const [camContrast, setCamContrast] = useState(100);
  const [camSaturation, setCamSaturation] = useState(100);
  const [camBlur, setCamBlur] = useState(0);
  const [camMirror, setCamMirror] = useState(true);
  const [virtualBg, setVirtualBg] = useState('none');
  const camPreviewRef = useRef(null);
  const camStreamRef = useRef(null);

  // Recorder state
  const [recState, setRecState] = useState('idle'); // 'idle' | 'recording' | 'paused'
  const [recSeconds, setRecSeconds] = useState(0);
  const [recBytes, setRecBytes] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const previewVideoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const displayStreamRef = useRef(null);
  const micStreamRef = useRef(null);
  const chunksRef = useRef([]);
  const recTimerRef = useRef(null);
  const recStartRef = useRef(0);
  const recElapsedRef = useRef(0);

  // Live Streaming state
  const [streamTarget, setStreamTarget] = useState('webrtc');
  const [roomCode, setRoomCode] = useState('rienva-101');
  const [rtmpUrl, setRtmpUrl] = useState('');
  const [rtmpKey, setRtmpKey] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [liveSeconds, setLiveSeconds] = useState(0);
  const [liveMicMuted, setLiveMicMuted] = useState(false);
  const [liveCamOn, setLiveCamOn] = useState(false);
  const [liveScreenOn, setLiveScreenOn] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const liveVideoRef = useRef(null);
  const liveStreamRef = useRef(null);
  const liveTimerRef = useRef(null);

  // Screen Sharing tab
  const [isSharing, setIsSharing] = useState(false);
  const shareVideoRef = useRef(null);
  const shareStreamRef = useRef(null);

  // Stream Chat + Pin + Moderation + Emoji Reactions
  const [chatInput, setChatInput] = useState('');
  const [pinnedMsg, setPinnedMsg] = useState('Welcome to Rienva Studio! Stay focused and be kind.');
  const [chatMessages, setChatMessages] = useState([
    { id: 1, author: 'System', text: 'Live chat ready. Pin messages, moderate, or react with emojis.' },
  ]);
  const [reactions, setReactions] = useState([]);

  // Library (IndexedDB)
  const [recordings, setRecordings] = useState([]);
  const [playingRec, setPlayingRec] = useState(null);
  const [playingUrl, setPlayingUrl] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');

  const refreshLibrary = useCallback(async () => {
    try {
      const items = await getAllRecordings();
      setRecordings(items);
    } catch {}
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    getAllRecordings()
      .then((items) => {
        if (!cancelled) setRecordings(items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open]);

  // Camera stream for Camera Studio / webcam overlay
  useEffect(() => {
    const needCam = open && (tab === 'camera' || recordWebcam || liveCamOn);
    if (!needCam) {
      camStreamRef.current?.getTracks().forEach((t) => t.stop());
      camStreamRef.current = null;
      return;
    }
    let active = true;
    navigator.mediaDevices
      ?.getUserMedia({ video: { width: 1280, height: 720 }, audio: false })
      .then((stream) => {
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        camStreamRef.current = stream;
        if (camPreviewRef.current) camPreviewRef.current.srcObject = stream;
      })
      .catch(() => setErrorMsg('Camera permission denied or no webcam available.'));
    return () => {
      active = false;
    };
  }, [open, tab, recordWebcam, liveCamOn]);

  // Object URL for playback
  useEffect(() => {
    if (!playingRec?.blob) return;
    const url = URL.createObjectURL(playingRec.blob);
    const id = setTimeout(() => setPlayingUrl(url), 0);
    return () => {
      clearTimeout(id);
      URL.revokeObjectURL(url);
      setPlayingUrl('');
    };
  }, [playingRec]);

  // Live timer
  useEffect(() => {
    if (!isLive) {
      clearInterval(liveTimerRef.current);
      return;
    }
    liveTimerRef.current = setInterval(() => setLiveSeconds((s) => s + 1), 1000);
    return () => clearInterval(liveTimerRef.current);
  }, [isLive]);

  const stopRecTracks = () => {
    displayStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    displayStreamRef.current = null;
    micStreamRef.current = null;
    if (previewVideoRef.current) previewVideoRef.current.srcObject = null;
  };

  const captureThumbnail = (videoEl) => {
    try {
      const c = document.createElement('canvas');
      c.width = 320;
      c.height = 180;
      c.getContext('2d').drawImage(videoEl, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', 0.72);
    } catch {
      return '';
    }
  };

  const startRecording = async () => {
    setErrorMsg('');
    setStatusMsg('');
    const preset = QUALITY_PRESETS.find((q) => q.id === qualityId) || QUALITY_PRESETS[1];
    if (preset.pro && !isPro) {
      setErrorMsg('4K recording requires Focus Pro / Plus.');
      return;
    }
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setErrorMsg('Screen Capture API is not supported in this browser.');
      return;
    }
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: preset.width },
          height: { ideal: preset.height },
          frameRate: { ideal: fps, max: fps },
          cursor: recordCursor ? 'always' : 'never',
        },
        audio: recordSystemAudio,
      });
      displayStreamRef.current = displayStream;
      if (previewVideoRef.current) previewVideoRef.current.srcObject = displayStream;

      const tracks = [...displayStream.getVideoTracks()];
      if (recordSystemAudio) tracks.push(...displayStream.getAudioTracks());
      if (recordMic) {
        try {
          const micStream = await navigator.mediaDevices.getUserMedia({
            audio: { noiseSuppression: true, echoCancellation: true, autoGainControl: true },
          });
          micStreamRef.current = micStream;
          tracks.push(...micStream.getAudioTracks());
        } catch {
          setStatusMsg('Recording without microphone (permission denied).');
        }
      }

      const combined = new MediaStream(tracks);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm';

      const recorder = new MediaRecorder(combined, { mimeType, videoBitsPerSecond: preset.bitrate });
      chunksRef.current = [];
      let totalSize = 0;
      let thumb = '';

      recorder.ondataavailable = (e) => {
        if (e.data?.size > 0) {
          chunksRef.current.push(e.data);
          totalSize += e.data.size;
          setRecBytes(totalSize);
        }
      };

      recorder.onstop = async () => {
        clearInterval(recTimerRef.current);
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const dur = recElapsedRef.current + (Date.now() - recStartRef.current) / 1000;
        await saveRecording({
          id: `rec_${Date.now()}`,
          name: `RienvaStudio_${new Date().toISOString().slice(0, 16).replace('T', '_')}.webm`,
          createdAt: Date.now(),
          duration: Math.max(1, Math.round(dur)),
          resolution: preset.label,
          size: blob.size,
          thumbnail: thumb,
          blob,
        });
        await refreshLibrary();
        stopRecTracks();
        setRecState('idle');
        setRecSeconds(0);
        setRecBytes(0);
        setStatusMsg('Saved to Recording Library.');
      };

      setTimeout(() => {
        if (previewVideoRef.current) thumb = captureThumbnail(previewVideoRef.current);
      }, 600);

      displayStream.getVideoTracks()[0].onended = () => {
        if (recorder.state !== 'inactive') recorder.stop();
      };

      mediaRecorderRef.current = recorder;
      recorder.start(500);
      recStartRef.current = Date.now();
      recElapsedRef.current = 0;
      setRecState('recording');

      recTimerRef.current = setInterval(() => {
        const elapsed = recElapsedRef.current + (Date.now() - recStartRef.current) / 1000;
        setRecSeconds(elapsed);
        if (!isPro && elapsed >= FREE_MAX_SECONDS && mediaRecorderRef.current?.state === 'recording') {
          mediaRecorderRef.current.stop();
          setStatusMsg('Free 15m limit reached. Upgrade for unlimited recording.');
        }
      }, 500);
    } catch {
      stopRecTracks();
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.pause();
      recElapsedRef.current += (Date.now() - recStartRef.current) / 1000;
      clearInterval(recTimerRef.current);
      setRecState('paused');
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current?.state === 'paused') {
      mediaRecorderRef.current.resume();
      recStartRef.current = Date.now();
      recTimerRef.current = setInterval(() => {
        setRecSeconds(recElapsedRef.current + (Date.now() - recStartRef.current) / 1000);
      }, 500);
      setRecState('recording');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  // Screen Sharing tab
  const startShare = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      shareStreamRef.current = stream;
      if (shareVideoRef.current) shareVideoRef.current.srcObject = stream;
      setIsSharing(true);
      stream.getVideoTracks()[0].onended = stopShare;
    } catch {}
  };

  const stopShare = () => {
    shareStreamRef.current?.getTracks().forEach((t) => t.stop());
    shareStreamRef.current = null;
    if (shareVideoRef.current) shareVideoRef.current.srcObject = null;
    setIsSharing(false);
  };

  // Live Streaming
  const handleStartLive = async () => {
    setErrorMsg('');
    const targetObj = STREAM_TARGETS.find((t) => t.id === streamTarget);
    if (targetObj?.isRtmp && !rtmpUrl.trim()) {
      setErrorMsg(`Enter your ${targetObj.label} RTMP URL before going live.`);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: fps } },
        audio: recordSystemAudio,
      });
      liveStreamRef.current = stream;
      if (liveVideoRef.current) liveVideoRef.current.srcObject = stream;
      setLiveScreenOn(true);
      setIsLive(true);
      setLiveSeconds(0);
      setViewerCount(1);
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          author: 'System',
          text: targetObj?.isRtmp
            ? `${targetObj.label} local preview active. Connect a WebSocket-to-RTMP relay server to broadcast publicly.`
            : `WebRTC Room "${roomCode}" live preview active.`,
        },
      ]);
      stream.getVideoTracks()[0].onended = handleEndLive;
    } catch {}
  };

  const handleEndLive = () => {
    liveStreamRef.current?.getTracks().forEach((t) => t.stop());
    liveStreamRef.current = null;
    if (liveVideoRef.current) liveVideoRef.current.srcObject = null;
    setIsLive(false);
    setLiveScreenOn(false);
    setViewerCount(0);
  };

  const sendChat = (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;
    setChatMessages((prev) => [...prev, { id: Date.now(), author: 'You', text: trimmed }]);
    setChatInput('');
  };

  const triggerReaction = (emoji) => {
    const id = Date.now() + Math.random();
    setReactions((prev) => [...prev.slice(-8), { id, emoji }]);
    setTimeout(() => setReactions((prev) => prev.filter((r) => r.id !== id)), 1800);
  };

  // Library helpers
  const handleDownload = (rec) => {
    const url = URL.createObjectURL(rec.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = rec.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShareRec = async (rec) => {
    try {
      const file = new File([rec.blob], rec.name, { type: rec.blob.type || 'video/webm' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: rec.name });
      } else {
        handleDownload(rec);
      }
    } catch {}
  };

  const cameraFilterCss = [
    CAMERA_FILTERS.find((f) => f.id === camFilter)?.css || '',
    `brightness(${camBrightness}%)`,
    `contrast(${camContrast}%)`,
    `saturate(${camSaturation}%)`,
    camBlur > 0 ? `blur(${camBlur}px)` : '',
  ]
    .filter(Boolean)
    .join(' ');

  const currentQuality = QUALITY_PRESETS.find((q) => q.id === qualityId) || QUALITY_PRESETS[1];
  const currentTarget = STREAM_TARGETS.find((t) => t.id === streamTarget) || STREAM_TARGETS[0];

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
          className="w-full max-w-[82rem] max-h-[94vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0c0f17] text-slate-100 p-4 sm:p-6 shadow-2xl space-y-4"
        >
          {/* Studio Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center"
                style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Video className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-semibold leading-tight">Rienva Studio</h2>
                <p className="text-[11px] text-slate-400">
                  Study &amp; Creator Production Suite
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {STUDIO_TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                      active
                        ? 'text-white shadow-md'
                        : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                    style={active ? { background: 'var(--accent)' } : undefined}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t.label}</span>
                  </button>
                );
              })}
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-white/10 cursor-pointer ml-1"
                aria-label="Close Rienva Studio"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="px-4 py-2 rounded-xl bg-rose-500/15 border border-rose-400/30 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}
          {statusMsg && (
            <div className="px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-xs text-emerald-200">
              {statusMsg}
            </div>
          )}

          {/* ─────────── SCREEN RECORDER ─────────── */}
          {tab === 'recorder' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 space-y-3">
                {/* Preview Stage with Overlays */}
                <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black flex items-center justify-center">
                  <video ref={previewVideoRef} autoPlay muted playsInline className="w-full h-full object-contain" />
                  {recState === 'idle' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-2 pointer-events-none">
                      <Monitor className="w-10 h-10 opacity-40" />
                      <span className="text-xs">Select Entire Screen, Window, or Browser Tab</span>
                    </div>
                  )}

                  {/* Overlays Preview */}
                  {overlays.logo && (
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/55 border border-white/15 text-[10px] font-semibold">
                      RienvaStudy
                    </div>
                  )}
                  {(overlays.clock || overlays.date) && (
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/55 border border-white/15 text-[10px] font-mono">
                      {overlays.clock && new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {overlays.date && ` · ${new Date().toLocaleDateString([], { month: 'short', day: 'numeric' })}`}
                    </div>
                  )}
                  {overlays.watermark && (
                    <div className="absolute bottom-3 right-3 text-[10px] opacity-55">
                      Made with RienvaStudy
                    </div>
                  )}
                  {overlays.text && (
                    <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-black/60 text-[11px]">
                      {overlayText}
                    </div>
                  )}
                  {overlays.goal && (
                    <div className="absolute bottom-10 left-3 w-44 p-2 rounded-lg bg-black/60 border border-white/10 text-[10px]">
                      <div className="flex justify-between mb-1">
                        <span>Follower Goal</span>
                        <span>{followerGoal.current}/{followerGoal.target}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/15 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, (followerGoal.current / followerGoal.target) * 100)}%`,
                            background: 'var(--accent)',
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {recState !== 'idle' && (
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-3 px-3.5 py-1 rounded-full bg-black/80 border border-white/15 text-[11px] font-mono">
                      <span className={`w-2 h-2 rounded-full ${recState === 'recording' ? 'bg-rose-500 animate-pulse' : 'bg-amber-400'}`} />
                      <span>{formatDuration(recSeconds)}</span>
                      <span className="opacity-60">{formatBytes(recBytes)}</span>
                      <span className="opacity-60">{fps} FPS</span>
                      <span className="opacity-60">{currentQuality.label}</span>
                    </div>
                  )}
                </div>

                {/* Transport Bar */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border border-white/10 bg-white/[0.03]">
                  <div className="flex items-center gap-2">
                    {recState === 'idle' ? (
                      <button
                        onClick={startRecording}
                        className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white cursor-pointer"
                        style={{ background: 'var(--accent)' }}
                      >
                        <Circle className="w-3.5 h-3.5 fill-current" /> Start
                      </button>
                    ) : (
                      <>
                        {recState === 'recording' ? (
                          <button
                            onClick={pauseRecording}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-500/20 text-amber-200 border border-amber-400/30 cursor-pointer"
                          >
                            <Pause className="w-3.5 h-3.5" /> Pause
                          </button>
                        ) : (
                          <button
                            onClick={resumeRecording}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" /> Resume
                          </button>
                        )}
                        <button
                          onClick={stopRecording}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-500 text-white cursor-pointer"
                        >
                          <Square className="w-3.5 h-3.5 fill-current" /> Stop
                        </button>
                      </>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {QUALITY_PRESETS.map((q) => (
                      <button
                        key={q.id}
                        onClick={() => (q.pro && !isPro ? onOpenPricing?.() : setQualityId(q.id))}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-medium inline-flex items-center gap-1 cursor-pointer ${
                          qualityId === q.id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-white/10 text-slate-400'
                        }`}
                      >
                        {q.pro && !isPro && <Lock className="w-2.5 h-2.5" />}
                        {q.label}
                      </button>
                    ))}
                    {[30, 60].map((v) => (
                      <button
                        key={v}
                        onClick={() => setFps(v)}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-medium cursor-pointer ${
                          fps === v ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-white/10 text-slate-400'
                        }`}
                      >
                        {v} FPS
                      </button>
                    ))}
                  </div>
                </div>

                {/* Capture Toggles */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {[
                    { label: 'System Audio', val: recordSystemAudio, set: setRecordSystemAudio },
                    { label: 'Microphone', val: recordMic, set: setRecordMic },
                    { label: 'Webcam Overlay', val: recordWebcam, set: setRecordWebcam },
                    { label: 'Cursor', val: recordCursor, set: setRecordCursor },
                  ].map((opt) => (
                    <label
                      key={opt.label}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-white/[0.03] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={opt.val}
                        onChange={(e) => opt.set(e.target.checked)}
                        className="accent-[var(--accent)]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Right Dock: Scene Manager, Overlays & Audio Mixer */}
              <div className="lg:col-span-4 space-y-3 text-xs">
                {/* Scene Manager */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2">
                  <div className="font-semibold flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Scene Manager
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {SCENES_PRESETS.map((sc) => (
                      <button
                        key={sc.id}
                        onClick={() => setActiveScene(sc.id)}
                        className={`px-2.5 py-1 rounded-lg border text-[10px] font-medium cursor-pointer ${
                          activeScene === sc.id
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-white'
                            : 'border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {sc.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Overlays */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2">
                  <div className="font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Overlays
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      ['logo', 'Logo'],
                      ['watermark', 'Watermark'],
                      ['text', 'Custom Text'],
                      ['clock', 'Clock'],
                      ['date', 'Date'],
                      ['timer', 'Study Timer'],
                      ['goal', 'Follower Goal'],
                      ['progress', 'Progress Bar'],
                    ].map(([key, label]) => (
                      <label key={key} className="flex items-center gap-1.5 cursor-pointer text-[11px]">
                        <input
                          type="checkbox"
                          checked={overlays[key]}
                          onChange={(e) => setOverlays((p) => ({ ...p, [key]: e.target.checked }))}
                          className="accent-[var(--accent)]"
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </div>
                  {overlays.text && (
                    <input
                      value={overlayText}
                      onChange={(e) => setOverlayText(e.target.value)}
                      className="w-full px-2.5 py-1 rounded-lg bg-black/30 border border-white/10 text-[11px] outline-none"
                    />
                  )}
                  {overlays.goal && (
                    <div className="flex gap-2">
                      <input
                        type="number"
                        value={followerGoal.current}
                        onChange={(e) => setFollowerGoal((g) => ({ ...g, current: Number(e.target.value) || 0 }))}
                        className="w-1/2 px-2 py-1 rounded-lg bg-black/30 border border-white/10 text-[11px]"
                      />
                      <input
                        type="number"
                        value={followerGoal.target}
                        onChange={(e) => setFollowerGoal((g) => ({ ...g, target: Number(e.target.value) || 1 }))}
                        className="w-1/2 px-2 py-1 rounded-lg bg-black/30 border border-white/10 text-[11px]"
                      />
                    </div>
                  )}
                </div>

                {/* Audio Mixer */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5 space-y-2">
                  <div className="font-semibold flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Audio Mixer
                  </div>
                  {[
                    ['system', 'System Audio'],
                    ['mic', 'Microphone'],
                    ['music', 'Study Music'],
                    ['ambient', 'Ambient Sounds'],
                    ['master', 'Master Volume'],
                  ].map(([key, label]) => (
                    <div key={key} className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setMixer((p) => ({ ...p, [key]: { ...p[key], muted: !p[key].muted } }))
                        }
                        className={`p-1 rounded-lg cursor-pointer ${
                          mixer[key].muted ? 'text-rose-400 bg-rose-500/15' : 'opacity-70 hover:opacity-100'
                        }`}
                      >
                        {mixer[key].muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                      </button>
                      <span className="w-24 text-[11px] truncate">{label}</span>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={mixer[key].muted ? 0 : mixer[key].vol}
                        onChange={(e) =>
                          setMixer((p) => ({
                            ...p,
                            [key]: { vol: Number(e.target.value), muted: false },
                          }))
                        }
                        className="focus-slider flex-1"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ─────────── SCREEN SHARING ─────────── */}
          {tab === 'share' && (
            <div className="space-y-4">
              <div className="relative aspect-video max-h-[55vh] mx-auto rounded-2xl overflow-hidden border border-white/10 bg-black flex items-center justify-center">
                <video ref={shareVideoRef} autoPlay muted playsInline className="w-full h-full object-contain" />
                {!isSharing && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-2 pointer-events-none">
                    <MonitorUp className="w-10 h-10 opacity-40" />
                    <span className="text-xs">Share your Entire Screen, Window, or Browser Tab</span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                {!isSharing ? (
                  <button
                    onClick={startShare}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer"
                    style={{ background: 'var(--accent)' }}
                  >
                    <MonitorUp className="w-4 h-4" /> Start Screen Share
                  </button>
                ) : (
                  <button
                    onClick={stopShare}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold bg-rose-500 text-white cursor-pointer"
                  >
                    <Square className="w-4 h-4 fill-current" /> Stop Sharing
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ─────────── LIVE STREAMING ─────────── */}
          {tab === 'live' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 space-y-3">
                <div className="relative aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black flex items-center justify-center">
                  <video ref={liveVideoRef} autoPlay muted playsInline className="w-full h-full object-contain" />
                  {!liveScreenOn && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 gap-2 pointer-events-none">
                      <Radio className="w-10 h-10 opacity-40" />
                      <span className="text-xs">Select a platform and click Start Live</span>
                    </div>
                  )}
                  {isLive && (
                    <div className="absolute top-3 left-3 flex items-center gap-3 px-3 py-1 rounded-full bg-black/75 border border-white/15 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-rose-400">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> LIVE
                      </span>
                      <span className="font-mono">{formatDuration(liveSeconds)}</span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3" /> {viewerCount}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <Wifi className="w-3 h-3" /> Good
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono">
                        <Activity className="w-3 h-3" /> 4500 kbps
                      </span>
                    </div>
                  )}
                  {/* Floating emoji reactions */}
                  <div className="absolute bottom-4 right-4 flex gap-1 pointer-events-none">
                    {reactions.map((r) => (
                      <motion.span
                        key={r.id}
                        initial={{ opacity: 1, y: 0, scale: 0.8 }}
                        animate={{ opacity: 0, y: -50, scale: 1.3 }}
                        transition={{ duration: 1.6 }}
                        className="text-2xl"
                      >
                        {r.emoji}
                      </motion.span>
                    ))}
                  </div>
                </div>

                {/* Live Controls */}
                <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl border border-white/10 bg-white/[0.03]">
                  {!isLive ? (
                    <button
                      onClick={handleStartLive}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-rose-500 text-white cursor-pointer"
                    >
                      <Radio className="w-4 h-4" /> Start Live
                    </button>
                  ) : (
                    <button
                      onClick={handleEndLive}
                      className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-white/15 text-white cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5 fill-current" /> End Live
                    </button>
                  )}
                  <button
                    onClick={() => setLiveMicMuted((m) => !m)}
                    className={`p-2 rounded-xl border cursor-pointer ${
                      liveMicMuted ? 'bg-rose-500/20 border-rose-400/30 text-rose-300' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    {liveMicMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setLiveCamOn((c) => !c)}
                    className={`p-2 rounded-xl border cursor-pointer ${
                      liveCamOn ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-white/10 bg-white/5'
                    }`}
                  >
                    {liveCamOn ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={handleStartLive}
                    className="p-2 rounded-xl border border-white/10 bg-white/5 cursor-pointer"
                  >
                    <Monitor className="w-4 h-4" />
                  </button>
                </div>

                {/* Streaming Targets */}
                <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-3 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    {STREAM_TARGETS.map((st) => (
                      <button
                        key={st.id}
                        onClick={() => setStreamTarget(st.id)}
                        className={`px-3 py-1.5 rounded-xl border font-medium cursor-pointer ${
                          streamTarget === st.id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-white/10 text-slate-400'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                  {currentTarget.isRtmp ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        value={rtmpUrl}
                        onChange={(e) => setRtmpUrl(e.target.value)}
                        placeholder={currentTarget.placeholder}
                        className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 outline-none"
                      />
                      <input
                        type="password"
                        value={rtmpKey}
                        onChange={(e) => setRtmpKey(e.target.value)}
                        placeholder="Stream Key (kept local)"
                        className="px-3 py-2 rounded-xl bg-black/30 border border-white/15 outline-none"
                      />
                    </div>
                  ) : (
                    <input
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value)}
                      placeholder={currentTarget.placeholder}
                      className="w-full px-3 py-2 rounded-xl bg-black/30 border border-white/15 outline-none"
                    />
                  )}
                </div>
              </div>

              {/* Stream Chat */}
              <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex flex-col h-[29rem]">
                <div className="text-sm font-semibold mb-2 flex items-center justify-between">
                  <span>Stream Chat</span>
                  <span className="text-[11px] text-slate-400">{viewerCount} watching</span>
                </div>

                {pinnedMsg && (
                  <div className="mb-2 px-3 py-2 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/30 text-[11px] flex items-start gap-2">
                    <Pin className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                    <span className="flex-1">{pinnedMsg}</span>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto space-y-2 pr-1 text-xs">
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className="group p-2.5 rounded-xl bg-black/25 border border-white/5 flex items-start justify-between gap-2">
                      <div>
                        <div className="font-semibold text-[10px] text-[var(--accent)]">{msg.author}</div>
                        <div className="text-slate-200">{msg.text}</div>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button
                          onClick={() => setPinnedMsg(msg.text)}
                          title="Pin message"
                          className="p-1 hover:bg-white/10 rounded cursor-pointer"
                        >
                          <Pin className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setChatMessages((p) => p.filter((x) => x.id !== msg.id))}
                          title="Moderate / remove"
                          className="p-1 hover:bg-rose-500/20 text-rose-300 rounded cursor-pointer"
                        >
                          <ShieldAlert className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Emoji Reactions */}
                <div className="flex items-center justify-between py-2 border-t border-white/10 mt-2">
                  {EMOJI_LIST.map((em) => (
                    <button
                      key={em}
                      onClick={() => triggerReaction(em)}
                      className="text-base hover:scale-125 transition cursor-pointer"
                    >
                      {em}
                    </button>
                  ))}
                </div>

                <form onSubmit={sendChat} className="flex gap-2">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Send message..."
                    className="flex-1 px-3 py-2 rounded-xl bg-black/35 border border-white/15 text-xs outline-none"
                  />
                  <button
                    type="submit"
                    className="p-2 rounded-xl text-white cursor-pointer"
                    style={{ background: 'var(--accent)' }}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ─────────── CAMERA STUDIO ─────────── */}
          {tab === 'camera' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-8">
                <div
                  className="aspect-video rounded-2xl overflow-hidden border border-white/10 flex items-center justify-center relative"
                  style={{ background: VIRTUAL_BGS.find((b) => b.id === virtualBg)?.bg || '#000' }}
                >
                  <video
                    ref={camPreviewRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-full object-cover"
                    style={{
                      filter: cameraFilterCss,
                      transform: camMirror ? 'scaleX(-1)' : 'none',
                    }}
                  />
                </div>
              </div>
              <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-4 text-xs">
                <div>
                  <div className="font-semibold mb-2">Virtual Background</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {VIRTUAL_BGS.map((bg) => (
                      <button
                        key={bg.id}
                        onClick={() => setVirtualBg(bg.id)}
                        className={`px-2.5 py-1.5 rounded-xl border cursor-pointer ${
                          virtualBg === bg.id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-white/10'
                        }`}
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="font-semibold mb-2">Camera Filters</div>
                  <div className="flex flex-wrap gap-1.5">
                    {CAMERA_FILTERS.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setCamFilter(f.id)}
                        className={`px-2.5 py-1 rounded-lg border cursor-pointer ${
                          camFilter === f.id ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-white/10'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                {[
                  ['Brightness', camBrightness, setCamBrightness, 50, 160],
                  ['Contrast', camContrast, setCamContrast, 50, 160],
                  ['Saturation', camSaturation, setCamSaturation, 0, 200],
                  ['Background Blur', camBlur, setCamBlur, 0, 16],
                ].map(([label, val, setter, min, max]) => (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between">
                      <span>{label}</span>
                      <span className="font-mono opacity-65">{val}</span>
                    </div>
                    <input
                      type="range"
                      min={min}
                      max={max}
                      value={val}
                      onChange={(e) => setter(Number(e.target.value))}
                      className="focus-slider w-full"
                    />
                  </div>
                ))}
                <label className="flex items-center justify-between cursor-pointer pt-1">
                  <span>Mirror Mode</span>
                  <input
                    type="checkbox"
                    checked={camMirror}
                    onChange={(e) => setCamMirror(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                </label>
              </div>
            </div>
          )}

          {/* ─────────── RECORDING LIBRARY ─────────── */}
          {tab === 'library' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Saved Recordings ({recordings.length})</h3>
                {isPro ? (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
                    <CloudUpload className="w-3.5 h-3.5" /> Cloud Sync Enabled
                  </span>
                ) : (
                  <button
                    onClick={onOpenPricing}
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    <Lock className="w-3 h-3" /> Upgrade for Cloud Sync
                  </button>
                )}
              </div>

              {playingRec && playingUrl && (
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-black p-2">
                  <div className="flex items-center justify-between px-2 pb-2 text-xs">
                    <span className="font-medium truncate">{playingRec.name}</span>
                    <button onClick={() => setPlayingRec(null)} className="p-1 hover:bg-white/10 rounded cursor-pointer">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <video src={playingUrl} controls className="w-full max-h-80 rounded-xl" />
                </div>
              )}

              {recordings.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-10">
                  No recordings yet. Record from the Screen Recorder tab — files save locally in IndexedDB.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {recordings.map((rec) => (
                    <div key={rec.id} className="rounded-2xl border border-white/10 bg-black/30 overflow-hidden flex flex-col">
                      <div className="aspect-video bg-slate-900 relative flex items-center justify-center">
                        {rec.thumbnail ? (
                          <img src={rec.thumbnail} alt={rec.name} className="w-full h-full object-cover" />
                        ) : (
                          <Video className="w-8 h-8 opacity-30" />
                        )}
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/75 text-[10px] font-mono">
                          {formatDuration(rec.duration)}
                        </span>
                      </div>
                      <div className="p-3 space-y-2 text-xs">
                        {editingId === rec.id ? (
                          <div className="flex gap-1">
                            <input
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="flex-1 px-2 py-1 rounded bg-white/10 outline-none"
                            />
                            <button
                              onClick={async () => {
                                if (editName.trim()) await renameRecording(rec.id, editName.trim());
                                await refreshLibrary();
                                setEditingId(null);
                              }}
                              className="p-1 rounded bg-emerald-500/20 text-emerald-300 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="font-semibold truncate">{rec.name}</div>
                        )}
                        <div className="text-[10px] text-slate-400">
                          {new Date(rec.createdAt).toLocaleDateString()} · {rec.resolution} · {formatBytes(rec.size)}
                        </div>
                        <div className="flex items-center justify-between gap-1 pt-1">
                          <button onClick={() => setPlayingRec(rec)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer" title="Play">
                            <Play className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDownload(rec)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer" title="Download">
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingId(rec.id);
                              setEditName(rec.name);
                            }}
                            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                            title="Rename"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleShareRec(rec)} className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer" title="Share">
                            <Share2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={async () => {
                              await deleteRecording(rec.id);
                              if (playingRec?.id === rec.id) setPlayingRec(null);
                              await refreshLibrary();
                            }}
                            className="p-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
