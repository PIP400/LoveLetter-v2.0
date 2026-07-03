import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Feather,
  RefreshCw,
  RotateCcw,
  Share2,
  Check,
  BookOpen,
  User as UserIcon,
  Award,
  Plus,
  Heart,
  MessageSquare,
  Send,
  Lock,
  Music,
  Image as ImageIcon,
  Download,
  Trash2,
  Settings,
  LogOut,
  ArrowLeft,
  Sparkles,
  Calendar,
  ChevronRight,
  UserX,
  PlusCircle,
  FileText,
  Instagram
} from 'lucide-react';
import { romanticAmbiance } from './utils/audio';
import FlowersCanvas from './components/FlowersCanvas';
import FallingPetals from './components/FallingPetals';
import LetterEnvelope from './components/LetterEnvelope';
import {
  LetterTheme,
  SealType,
  SealColor,
  KeepsakeType,
  StationeryAccent,
  SocialLetter,
  User,
  Comment,
  Reply,
  TONE_OPTIONS,
  KEEPSAKE_OPTIONS,
  ACCENT_OPTIONS,
  SEAL_COLOR_OPTIONS
} from './types';

// Wax seal designs
const SEAL_OPTIONS: { id: SealType; label: string; icon: string }[] = [
  { id: 'heart', label: 'Heart Emblem', icon: '❤️' },
  { id: 'rose', label: 'Classic Rose', icon: '🌹' },
  { id: 'star', label: 'Cosmic Star', icon: '⭐' },
  { id: 'feather', label: 'Quill Feather', icon: '🪶' },
  { id: 'bloom', label: 'Sakura Bloom', icon: '🌸' }
];

export default function App() {
  // Splash Screen State
  const [showSplash, setShowSplash] = useState(true);

  // Navigation & Page State
  const [activeTab, setActiveTab] = useState<'feed' | 'editor' | 'dashboard' | 'profile'>('feed');
  const [step, setStep] = useState<'create' | 'present'>('create');
  
  // Current logged in user state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Custom Profile view for other users
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [profileLetters, setProfileLetters] = useState<SocialLetter[]>([]);
  const [profileStats, setProfileStats] = useState<any>(null);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);

  // Authentication forms states
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Register inputs
  const [regName, setRegName] = useState('');
  const [regGender, setRegGender] = useState('Female');
  const [regZodiac, setRegZodiac] = useState('Aries');
  const [regMbti, setRegMbti] = useState('INFP');
  const [regInterested, setRegInterested] = useState('Everyone');
  const [regBirthdate, setRegBirthdate] = useState('2000-01-01');
  
  // Login inputs
  const [loginName, setLoginName] = useState('');
  const [loginBirthdate, setLoginBirthdate] = useState('2000-01-01');
  
  // Feed list state
  const [letters, setLetters] = useState<SocialLetter[]>([]);
  const [rankings, setRankings] = useState<any>(null);
  const [loadingFeed, setLoadingFeed] = useState(false);

  // Letter editor/creation states
  const [recipient, setRecipient] = useState('');
  const [sender, setSender] = useState('');
  const [rawThoughts, setRawThoughts] = useState('');
  const [selectedTone, setSelectedTone] = useState('soft');
  const [isRefining, setIsRefining] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [letterText, setLetterText] = useState('');
  
  // Styling settings
  const [theme, setTheme] = useState<LetterTheme>('parchment');
  const [seal, setSeal] = useState<SealType>('heart');
  const [sealColor, setSealColor] = useState<SealColor>('#9f1239');
  const [font, setFont] = useState<'serif' | 'script' | 'cursive'>('script');
  const [keepsake, setKeepsake] = useState<KeepsakeType>('library');
  const [accent, setAccent] = useState<StationeryAccent>('none');
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [waterCount, setWaterCount] = useState<number>(0);
  const [fertilizerCount, setFertilizerCount] = useState<number>(0);

  // Audio upload state
  const [customAudioUrl, setCustomAudioUrl] = useState<string>('');
  const [customAudioName, setCustomAudioName] = useState<string>('');
  const [uploadedAudioPlaying, setUploadedAudioPlaying] = useState<boolean>(false);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);

  // Images in letter state (min 1 - max 3 base64)
  const [letterImages, setLetterImages] = useState<string[]>([]);
  const [imageSizes, setImageSizes] = useState<number[]>([100, 100, 100]); // percentage sizes

  // Comment System state
  const [activeCommentLetter, setActiveCommentLetter] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyingCommentId, setReplyingCommentId] = useState<string | null>(null);

  // Export options state
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportDimensions, setExportDimensions] = useState<'square' | 'banner' | 'poster' | 'custom'>('square');
  const [exportCustomWidth, setExportCustomWidth] = useState(500);
  const [exportCustomHeight, setExportCustomHeight] = useState(500);

  // Presentation State
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [isBlooming, setIsBlooming] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Theme Config definitions for v2 (8 options)
  const themeStyles: Record<LetterTheme, any> = {
    parchment: {
      bg: 'bg-[#faf6eb] border-[#ebdcb9] text-[#5c3e21]',
      container: 'bg-[#f4ebe1]',
      label: 'text-[#8c6239]',
      btnActive: 'bg-[#8c6239] text-[#faf6eb]',
      btnOutline: 'border-[#8c6239] text-[#8c6239] hover:bg-[#8c6239]/10',
      shadow: 'shadow-[0_20px_50px_rgba(139,92,26,0.15)]',
      accentLine: 'border-[#ebdcb9]',
      fontFamily: font === 'serif' ? 'font-serif' : font === 'script' ? 'font-script text-2xl leading-relaxed font-semibold' : 'font-cursive text-xl leading-relaxed'
    },
    'midnight-rose': {
      bg: 'bg-[#181515] border-[#362222] text-[#e0b6b6]',
      container: 'bg-[#120e0e]',
      label: 'text-[#b38888]',
      btnActive: 'bg-[#be123c] text-white',
      btnOutline: 'border-[#b38888] text-[#b38888] hover:bg-[#be123c]/25',
      shadow: 'shadow-[0_20px_50px_rgba(225,29,72,0.2)]',
      accentLine: 'border-[#362222]',
      fontFamily: font === 'serif' ? 'font-serif' : font === 'script' ? 'font-script text-2xl leading-relaxed font-semibold' : 'font-cursive text-xl leading-relaxed'
    },
    'cherry-blossom': {
      bg: 'bg-[#fff5f6] border-[#ffd5da] text-[#703d43]',
      container: 'bg-[#fdf0f1]',
      label: 'text-[#b8626c]',
      btnActive: 'bg-[#ec4899] text-white',
      btnOutline: 'border-[#b8626c] text-[#b8626c] hover:bg-[#ec4899]/10',
      shadow: 'shadow-[0_20px_50px_rgba(244,63,94,0.15)]',
      accentLine: 'border-[#ffd5da]',
      fontFamily: font === 'serif' ? 'font-serif' : font === 'script' ? 'font-script text-2xl leading-relaxed font-semibold' : 'font-cursive text-xl leading-relaxed'
    },
    'starlit-garden': {
      bg: 'bg-[#101b22] border-[#223d4c] text-[#a4cbd6]',
      container: 'bg-[#0b1318]',
      label: 'text-[#4ba3b5]',
      btnActive: 'bg-[#0f766e] text-white',
      btnOutline: 'border-[#4ba3b5] text-[#4ba3b5] hover:bg-[#0f766e]/20',
      shadow: 'shadow-[0_20px_50px_rgba(15,118,110,0.25)]',
      accentLine: 'border-[#223d4c]',
      fontFamily: font === 'serif' ? 'font-serif' : font === 'script' ? 'font-script text-2xl leading-relaxed font-semibold' : 'font-cursive text-xl leading-relaxed'
    },
    'vintage-memoir': {
      bg: 'bg-[#eae3cb] border-[#cfbd93] text-[#422c1b]',
      container: 'bg-[#dfd4b8]',
      label: 'text-[#875f3a]',
      btnActive: 'bg-[#875f3a] text-white',
      btnOutline: 'border-[#cfbd93] text-[#875f3a] hover:bg-[#cfbd93]/10',
      shadow: 'shadow-[0_20px_50px_rgba(135,95,58,0.2)]',
      accentLine: 'border-[#cfbd93]',
      fontFamily: font === 'serif' ? 'font-serif' : font === 'script' ? 'font-script text-2xl leading-relaxed font-semibold' : 'font-cursive text-xl leading-relaxed'
    },
    'ethereal-fog': {
      bg: 'bg-[#f0f4f8] border-[#ccd9e8] text-[#2c4058]',
      container: 'bg-[#e2e8f0]',
      label: 'text-[#486581]',
      btnActive: 'bg-[#334e68] text-white',
      btnOutline: 'border-[#ccd9e8] text-[#486581] hover:bg-[#ccd9e8]/25',
      shadow: 'shadow-[0_20px_50px_rgba(51,78,104,0.15)]',
      accentLine: 'border-[#ccd9e8]',
      fontFamily: font === 'serif' ? 'font-serif' : font === 'script' ? 'font-script text-2xl leading-relaxed font-semibold' : 'font-cursive text-xl leading-relaxed'
    },
    'lavender-mist': {
      bg: 'bg-[#f5f3ff] border-[#ddd6fe] text-[#4c1d95]',
      container: 'bg-[#ede9fe]',
      label: 'text-[#7c3aed]',
      btnActive: 'bg-[#6d28d9] text-white',
      btnOutline: 'border-[#ddd6fe] text-[#7c3aed] hover:bg-[#ddd6fe]/25',
      shadow: 'shadow-[0_20px_50px_rgba(109,40,217,0.15)]',
      accentLine: 'border-[#ddd6fe]',
      fontFamily: font === 'serif' ? 'font-serif' : font === 'script' ? 'font-script text-2xl leading-relaxed font-semibold' : 'font-cursive text-xl leading-relaxed'
    },
    'autumn-amber': {
      bg: 'bg-[#fdf6e2] border-[#f5c285] text-[#78350f]',
      container: 'bg-[#fef3c7]',
      label: 'text-[#b45309]',
      btnActive: 'bg-[#d97706] text-white',
      btnOutline: 'border-[#f5c285] text-[#b45309] hover:bg-[#f5c285]/25',
      shadow: 'shadow-[0_20px_50px_rgba(217,119,6,0.15)]',
      accentLine: 'border-[#f5c285]',
      fontFamily: font === 'serif' ? 'font-serif' : font === 'script' ? 'font-script text-2xl leading-relaxed font-semibold' : 'font-cursive text-xl leading-relaxed'
    }
  };

  const currentTheme = themeStyles[theme];

  // Letter object to pass to the Envelope component
  const envelopeLetterData = {
    recipient,
    sender: sender || (currentUser ? currentUser.name : ''),
    text: letterText,
    theme,
    seal,
    sealColor,
    font,
    musicEnabled,
    keepsake,
    accent,
    waterCount
  };

  // Fetch Public Feed and Rankings
  const fetchFeedAndRankings = async () => {
    setLoadingFeed(true);
    try {
      const feedRes = await fetch('/api/letters');
      const feedData = await feedRes.json();
      if (feedRes.ok) {
        setLetters(feedData.letters || []);
      }

      const rankRes = await fetch('/api/dashboard/rankings');
      const rankData = await rankRes.json();
      if (rankRes.ok) {
        setRankings(rankData);
      }
    } catch (e) {
      console.error('Failed to load feed and rankings:', e);
    } finally {
      setLoadingFeed(false);
    }
  };

  useEffect(() => {
    fetchFeedAndRankings();
  }, [activeTab]);

  // Load user profile from LocalStorage if persisted
  useEffect(() => {
    const savedUser = localStorage.getItem('gentle_love_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  // Handle ambient procedural music
  useEffect(() => {
    if (musicEnabled) {
      romanticAmbiance.start();
    } else {
      romanticAmbiance.stop();
    }
    return () => {
      romanticAmbiance.stop();
    };
  }, [musicEnabled]);

  // Custom Audio playback controller
  useEffect(() => {
    if (customAudioUrl && musicEnabled) {
      if (!customAudioRef.current) {
        customAudioRef.current = new Audio(customAudioUrl);
        customAudioRef.current.loop = true;
      }
      customAudioRef.current.play().catch(e => console.error("Audio playback error", e));
      setUploadedAudioPlaying(true);
    } else {
      if (customAudioRef.current) {
        customAudioRef.current.pause();
        setUploadedAudioPlaying(false);
      }
    }
  }, [customAudioUrl, musicEnabled]);

  // Handle auto-blooming when envelope opens
  useEffect(() => {
    if (envelopeOpen) {
      setIsBlooming(true);
    } else {
      setIsBlooming(false);
    }
  }, [envelopeOpen]);

  // Call server-side API to refine raw thoughts using Gemini
  const handleRefineThoughts = async () => {
    setIsRefining(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/refine', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          rawText: rawThoughts,
          recipient,
          sender: sender || (currentUser ? currentUser.name : ''),
          tone: TONE_OPTIONS.find(t => t.id === selectedTone)?.label || 'Soft & Sincere'
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to refine thoughts.');
      }

      if (data.text) {
        setLetterText(data.text);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(
        err.message || 'Could not connect to the AI model. Feel free to style your confession letter manually!'
      );
    } finally {
      setIsRefining(false);
    }
  };

  // Register account
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          gender: regGender,
          zodiac: regZodiac,
          mbti: regMbti,
          interested: regInterested,
          birthdate: regBirthdate
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed.');
      }
      setCurrentUser(data.user);
      localStorage.setItem('gentle_love_user', JSON.stringify(data.user));
      setShowAuthModal(false);
      setRegName('');
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  // Login account
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: loginName,
          birthdate: loginBirthdate
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed.');
      }
      setCurrentUser(data.user);
      localStorage.setItem('gentle_love_user', JSON.stringify(data.user));
      setShowAuthModal(false);
      setLoginName('');
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  // Logout
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('gentle_love_user');
    setActiveTab('feed');
  };

  // Publish Letter to Public Feed
  const handlePublishLetter = async () => {
    if (!currentUser) {
      setAuthMode('register');
      setShowAuthModal(true);
      return;
    }

    if (!letterText) {
      setErrorMessage('Pen down or refine your words first!');
      return;
    }

    try {
      const res = await fetch('/api/letters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: currentUser.id,
          recipient: recipient,
          sender: sender || currentUser.name,
          letterText: letterText,
          theme,
          seal,
          sealColor,
          font,
          keepsake,
          accent,
          waterCount,
          fertilizerCount,
          images: letterImages,
          audioUrl: customAudioUrl
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error);
      }

      // Success! Reset creator
      setRecipient('');
      setRawThoughts('');
      setLetterText('');
      setLetterImages([]);
      setWaterCount(0);
      setFertilizerCount(0);
      setActiveTab('feed');
      fetchFeedAndRankings();
    } catch (e: any) {
      setErrorMessage(e.message || 'Failed to post love letter.');
    }
  };

  // Handle Like Action
  const handleLikeLetter = async (letterId: string) => {
    if (!currentUser) {
      setAuthMode('register');
      setShowAuthModal(true);
      return;
    }

    try {
      const res = await fetch(`/api/letters/${letterId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (res.ok) {
        fetchFeedAndRankings();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle Clipboard Copy & Share Rate
  const handleShareClipboard = async (letter: SocialLetter) => {
    const state = {
      r: letter.recipient,
      s: letter.sender,
      t: letter.letterText,
      th: letter.theme,
      se: letter.seal,
      sc: letter.sealColor,
      f: letter.font,
      k: letter.keepsake,
      a: letter.accent,
      w: letter.waterCount
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    const shareUrl = `${window.location.origin}${window.location.pathname}?l=${encoded}`;
    
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);

    try {
      await fetch(`/api/letters/${letter.id}/share`, { method: 'POST' });
      fetchFeedAndRankings();
    } catch (e) {
      console.error(e);
    }
  };

  // Handle Comment creation
  const handleAddComment = async (letterId: string) => {
    if (!currentUser) {
      setAuthMode('register');
      setShowAuthModal(true);
      return;
    }
    if (!commentText.trim()) return;

    try {
      const res = await fetch(`/api/letters/${letterId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          text: commentText
        })
      });
      if (res.ok) {
        setCommentText('');
        fetchFeedAndRankings();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Handle Reply creation
  const handleAddReply = async (letterId: string, commentId: string) => {
    if (!currentUser) {
      setAuthMode('register');
      setShowAuthModal(true);
      return;
    }
    if (!replyText.trim()) return;

    try {
      const res = await fetch(`/api/letters/${letterId}/comments/${commentId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          text: replyText
        })
      });
      if (res.ok) {
        setReplyText('');
        setReplyingCommentId(null);
        fetchFeedAndRankings();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Like a specific comment
  const handleLikeComment = async (letterId: string, commentId: string) => {
    if (!currentUser) {
      setAuthMode('register');
      setShowAuthModal(true);
      return;
    }
    try {
      const res = await fetch(`/api/letters/${letterId}/comments/${commentId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (res.ok) {
        fetchFeedAndRankings();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // View Other User Profile Modal
  const handleViewOtherProfile = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}`);
      const data = await res.json();
      if (res.ok) {
        setProfileUser(data.user);
        setProfileLetters(data.letters || []);
        setProfileStats(data.stats);
        setShowProfileModal(true);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Image Upload handler (up to 3)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileList = Array.from(files).slice(0, 3 - letterImages.length);
    fileList.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setLetterImages(prev => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file as File);
    });
  };

  // Audio Upload handler
  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setCustomAudioUrl(reader.result);
        setCustomAudioName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  // Local state update of Profile (Bio/Avatar)
  const [profileBioInput, setProfileBioInput] = useState('');
  const [profileAvatarInput, setProfileAvatarInput] = useState('🌸');

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bio: profileBioInput || currentUser.bio,
          avatar: profileAvatarInput || currentUser.avatar
        })
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        localStorage.setItem('gentle_love_user', JSON.stringify(data.user));
        alert("Writer profile updated successfully!");
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Export as high-fidelity PNG Image using Client-side Canvas rendering
  const handleExportAsImage = () => {
    const canvas = document.createElement('canvas');
    let width = 500;
    let height = 500;

    if (exportDimensions === 'square') {
      width = 500;
      height = 500;
    } else if (exportDimensions === 'banner') {
      width = 800;
      height = 300;
    } else if (exportDimensions === 'poster') {
      width = 600;
      height = 900;
    } else {
      width = Number(exportCustomWidth) || 500;
      height = Number(exportCustomHeight) || 500;
    }

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw solid elegant parchment color background
    ctx.fillStyle = '#faf6eb';
    ctx.fillRect(0, 0, width, height);

    // Decorative margins
    ctx.strokeStyle = '#ebdcb9';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, width - 20, height - 20);

    // Title / Header
    ctx.font = 'italic bold 16px Georgia, serif';
    ctx.fillStyle = '#5c3e21';
    ctx.fillText('Letter of Fond Appreciation', 30, 45);

    // Recipient
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`Dear ${recipient || 'Someone Special'},`, 30, 85);

    // Draw text wrap
    ctx.font = '13px Georgia, serif';
    const lines = getLines(ctx, letterText, width - 60);
    let y = 120;
    lines.forEach(line => {
      ctx.fillText(line, 30, y);
      y += 24;
    });

    // Draw Sender
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(`With Warmth, ${sender || 'An Admirer'}`, width - 200, height - 40);

    // Trigger download
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `love_letter_${Date.now()}.png`;
    a.click();
    setShowExportModal(false);
  };

  // Helper text wrapping for Canvas
  function getLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
    const words = text.split(' ');
    const lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + ' ' + word).width;
      if (width < maxWidth) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    lines.push(currentLine);
    return lines;
  }

  // Live URL share configuration
  const handleShare = () => {
    const state = {
      r: recipient,
      s: sender || (currentUser ? currentUser.name : ''),
      t: letterText,
      th: theme,
      se: seal,
      sc: sealColor,
      f: font,
      k: keepsake,
      a: accent,
      w: waterCount
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    const shareUrl = `${window.location.origin}${window.location.pathname}?l=${encoded}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  // Load shared letters from URL query parameters
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedData = params.get('l');
    if (sharedData) {
      try {
        const decoded = JSON.parse(decodeURIComponent(escape(atob(sharedData))));
        if (decoded.r) setRecipient(decoded.r);
        if (decoded.s) setSender(decoded.s);
        if (decoded.t) setLetterText(decoded.t);
        if (decoded.th) setTheme(decoded.th);
        if (decoded.se) setSeal(decoded.se);
        if (decoded.sc) setSealColor(decoded.sc);
        if (decoded.f) setFont(decoded.f);
        if (decoded.k) setKeepsake(decoded.k);
        if (decoded.a) setAccent(decoded.a);
        if (decoded.w) setWaterCount(decoded.w);

        // Render straight into presentation mode for shared letter link!
        setStep('present');
      } catch (e) {
        console.error('Failed to parse shared letter URL parameter:', e);
      }
    }
  }, []);

  // Paper decorative rendering elements
  const renderStationeryAccents = () => {
    if (accent === 'none') return null;

    if (accent === 'pressed-lavender') {
      return (
        <>
          <div className="absolute top-4 left-4 pointer-events-none opacity-45 rotate-[-45deg] z-10 flex flex-col items-center select-none">
            <span className="text-base">🪻</span>
            <span className="text-[9px] font-serif text-purple-900/60 italic">lavender</span>
          </div>
          <div className="absolute bottom-4 right-4 pointer-events-none opacity-45 rotate-[135deg] z-10 flex flex-col items-center select-none">
            <span className="text-base">🪻</span>
            <span className="text-[9px] font-serif text-purple-900/60 italic">lavender</span>
          </div>
        </>
      );
    }

    if (accent === 'gold-foil') {
      return (
        <div className="absolute inset-2 border-2 border-amber-400/25 rounded-2xl pointer-events-none z-10 shadow-[inset_0_0_8px_rgba(251,191,36,0.12)]" />
      );
    }

    if (accent === 'tea-stain') {
      return (
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-transparent to-amber-900/10 pointer-events-none z-10 rounded-3xl" />
      );
    }

    return null;
  };

  const renderKeepsakeBadge = () => {
    const selected = KEEPSAKE_OPTIONS.find(o => o.id === keepsake) || KEEPSAKE_OPTIONS[0];
    return (
      <div className="flex flex-col items-center justify-center gap-1 my-2 py-1.5 border-y border-dashed border-stone-500/10 z-10 select-none">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center shadow-md relative"
          style={{
            backgroundColor: `${selected.color}15`,
            border: `1.5px solid ${selected.color}35`
          }}
        >
          <div className="absolute inset-0 rounded-full border border-dashed border-stone-400/15 animate-spin-slow" />
          <span className="text-lg relative z-10">{selected.emoji}</span>
        </div>
        <span className="font-mono text-[9px] uppercase tracking-widest opacity-50 font-semibold" style={{ color: selected.color }}>
          {selected.label} Memory
        </span>
      </div>
    );
  };

  return (
    <div className={`min-h-screen relative overflow-hidden transition-colors duration-700 ${currentTheme.container}`}>
      {/* Brand Intro Splash Art Screen by MINU_DOapps */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8, ease: 'easeInOut' } }}
            className="fixed inset-0 z-[100] bg-stone-950 flex flex-col items-center justify-center p-6 select-none overflow-hidden"
          >
            {/* Background glowing slow-blooms and warm lights */}
            <div className="absolute inset-0 opacity-40 pointer-events-none">
              <div className="absolute top-1/4 left-1/4 w-[300px] h-[300px] bg-rose-500/10 rounded-full filter blur-[80px] animate-pulse" />
              <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-amber-500/10 rounded-full filter blur-[80px] animate-pulse" />
            </div>

            {/* Falling Rose Petals localized for Splash Screen */}
            <div className="absolute inset-0 opacity-30 pointer-events-none">
              <FallingPetals />
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: 'easeOut' }}
              className="flex flex-col items-center justify-center text-center relative z-10 max-w-md px-4"
            >
              {/* Spinning Rose Seal */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
                className="w-20 h-20 rounded-full border border-rose-500/30 flex items-center justify-center bg-rose-950/25 shadow-[0_0_25px_rgba(244,63,94,0.2)] mb-6 relative"
              >
                <div className="absolute inset-1.5 rounded-full border border-dashed border-rose-400/25" />
                <span className="text-3xl filter drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]">🌹</span>
              </motion.div>

              {/* Brand Title */}
              <motion.div
                initial={{ letterSpacing: '0.15em', opacity: 0 }}
                animate={{ letterSpacing: '0.3em', opacity: 1 }}
                transition={{ delay: 0.3, duration: 1 }}
                className="text-rose-500 font-mono text-[11px] uppercase tracking-[0.3em] font-semibold mb-2 bg-rose-950/20 px-3 py-1 rounded-full border border-rose-500/15"
              >
                MINU_DOapps
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="text-[10px] text-stone-400 uppercase tracking-widest mb-1 font-semibold"
              >
                Presents
              </motion.p>

              {/* App Title */}
              <motion.h2
                initial={{ y: 15, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.9 }}
                className="font-serif text-3xl md:text-4xl text-stone-100 font-bold tracking-wide mb-3"
              >
                Gentle Confession
              </motion.h2>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ delay: 1, duration: 0.8 }}
                className="text-[10px] md:text-xs text-stone-400 uppercase tracking-widest leading-relaxed mb-8 max-w-xs mx-auto"
              >
                The Sanctuary of Sweet Memories, Whispers & Romantic Confessions
              </motion.p>

              {/* Elegant Entrance Button */}
              <motion.button
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.3, duration: 0.7 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowSplash(false);
                  setMusicEnabled(true);
                }}
                className="px-8 py-3 bg-rose-600 hover:bg-rose-500 text-stone-100 rounded-full font-semibold text-xs tracking-widest uppercase transition-all shadow-[0_8px_25px_rgba(225,29,72,0.25)] border border-rose-500/30 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                Enter Sanctuary
              </motion.button>
            </motion.div>

            {/* Social Link Badge inside Splash Art */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ delay: 1.6, duration: 0.8 }}
              className="absolute bottom-8 text-center text-[10px] text-stone-400 font-mono tracking-widest flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3"
            >
              <span className="text-stone-500">Instagram:</span>
              <a
                href="https://instagram.com/kei2001f"
                target="_blank"
                rel="noopener noreferrer"
                className="text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1 font-semibold"
              >
                <Instagram className="w-3.5 h-3.5 text-rose-500" />
                @kei2001f
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Background Blooming Flowers Canvas */}
      <FlowersCanvas isBlooming={isBlooming} waterCount={waterCount} fertilizerCount={fertilizerCount} />

      {/* Realistic Falling Rose Petals Layer */}
      <FallingPetals />

      {/* Header Bar */}
      <header className="absolute top-0 inset-x-0 h-16 z-40 flex items-center justify-between px-6 bg-stone-950/80 border-b border-stone-800/60 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-rose-500/15 flex items-center justify-center border border-rose-500/20">
            <Heart className="w-5 h-5 text-rose-500 fill-rose-500/20 animate-pulse" />
          </div>
          <div>
            <h1 className="font-serif text-sm font-semibold tracking-wider text-stone-200 uppercase">
              Gentle Confession
            </h1>
            <p className="text-[10px] text-stone-400 tracking-widest uppercase">
              Controlled Confessions V2
            </p>
          </div>
        </div>

        {/* Global Nav Tabs */}
        {step !== 'present' && (
          <div className="hidden md:flex items-center gap-1 bg-stone-900/50 p-1 rounded-full border border-stone-800/50">
            <button
              onClick={() => setActiveTab('feed')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'feed' ? 'bg-stone-800 text-stone-100 border border-stone-700/50' : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Feed
            </button>
            <button
              onClick={() => {
                if (!currentUser) {
                  setAuthMode('register');
                  setShowAuthModal(true);
                } else {
                  setActiveTab('editor');
                }
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'editor' ? 'bg-stone-800 text-stone-100 border border-stone-700/50' : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Feather className="w-3.5 h-3.5" />
              The Editor
              {!currentUser && <Lock className="w-3 h-3 text-stone-500 shrink-0" />}
            </button>
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'dashboard' ? 'bg-stone-800 text-stone-100 border border-stone-700/50' : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              Dashboard
            </button>
            <button
              onClick={() => {
                if (!currentUser) {
                  setAuthMode('register');
                  setShowAuthModal(true);
                } else {
                  setActiveTab('profile');
                  setProfileBioInput(currentUser.bio);
                  setProfileAvatarInput(currentUser.avatar);
                }
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'profile' ? 'bg-stone-800 text-stone-100 border border-stone-700/50' : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              Profile
              {!currentUser && <Lock className="w-3 h-3 text-stone-500 shrink-0" />}
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Instagram Social Link */}
          <a
            href="https://instagram.com/kei2001f"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-stone-900 border border-stone-800 text-stone-300 hover:text-rose-400 hover:border-rose-500/30 text-xs font-semibold transition-all shadow-inner"
            title="Follow Creator on Instagram"
          >
            <Instagram className="w-3.5 h-3.5 text-rose-500" />
            <span className="hidden sm:inline font-mono text-[10px]">@kei2001f</span>
          </a>

          {/* Ambient Music Toggle */}
          <button
            onClick={() => setMusicEnabled(!musicEnabled)}
            className={`p-2 rounded-full transition-all duration-300 border ${
              musicEnabled
                ? 'bg-rose-500/20 border-rose-500/30 text-rose-400'
                : 'bg-stone-800/40 border-stone-700/50 text-stone-400 hover:text-stone-200'
            }`}
            title={musicEnabled ? "Mute Ambient Music" : "Play Gentle Music Box"}
          >
            {musicEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* User auth badge */}
          {currentUser ? (
            <div className="flex items-center gap-2">
              <span className="text-stone-300 text-xs font-medium bg-stone-900 border border-stone-800 px-3 py-1 rounded-full flex items-center gap-1.5 select-none">
                <span className="text-sm">{currentUser.avatar}</span>
                {currentUser.name}
              </span>
              <button
                onClick={handleLogout}
                className="p-1.5 rounded-full bg-stone-900 border border-stone-800 text-stone-400 hover:text-rose-400 transition-colors"
                title="Logout Account"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                setAuthMode('login');
                setShowAuthModal(true);
              }}
              className="px-4 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-stone-100 font-semibold text-xs transition-all tracking-wider uppercase flex items-center gap-1.5 border border-rose-500/30"
            >
              <UserIcon className="w-3.5 h-3.5" />
              Login / Register
            </button>
          )}

          {step === 'present' && (
            <button
              onClick={() => {
                setStep('create');
                setEnvelopeOpen(false);
              }}
              className="px-4 py-1.5 rounded-full bg-stone-800/60 hover:bg-stone-800 border border-stone-700/60 text-stone-300 hover:text-stone-100 text-xs font-medium transition-all duration-300 flex items-center gap-1.5"
            >
              <Feather className="w-3.5 h-3.5" />
              The Editor
            </button>
          )}
        </div>
      </header>

      {/* Mobile Nav Tabs Bar (Displays on small screens only) */}
      {step !== 'present' && (
        <div className="md:hidden fixed bottom-4 inset-x-4 bg-stone-950/90 border border-stone-800/80 backdrop-blur-md rounded-2xl p-2 z-50 flex justify-around items-center shadow-2xl">
          <button
            onClick={() => setActiveTab('feed')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] transition-colors ${
              activeTab === 'feed' ? 'text-rose-400 font-semibold' : 'text-stone-400'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Feed
          </button>
          <button
            onClick={() => {
              if (!currentUser) {
                setAuthMode('register');
                setShowAuthModal(true);
              } else {
                setActiveTab('editor');
              }
            }}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] transition-colors ${
              activeTab === 'editor' ? 'text-rose-400 font-semibold' : 'text-stone-400'
            }`}
          >
            <Feather className="w-4 h-4" />
            Editor
          </button>
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] transition-colors ${
              activeTab === 'dashboard' ? 'text-rose-400 font-semibold' : 'text-stone-400'
            }`}
          >
            <Award className="w-4 h-4" />
            Ranks
          </button>
          <button
            onClick={() => {
              if (!currentUser) {
                setAuthMode('register');
                setShowAuthModal(true);
              } else {
                setActiveTab('profile');
              }
            }}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] transition-colors ${
              activeTab === 'profile' ? 'text-rose-400 font-semibold' : 'text-stone-400'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            Profile
          </button>
        </div>
      )}

      {/* Main Content Container */}
      <div className="pt-24 pb-28 px-4 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] z-20 relative">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: PUBLIC FEED SYSTEM */}
          {activeTab === 'feed' && step !== 'present' && (
            <motion.div
              key="feed"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full flex flex-col gap-6"
            >
              <div className="text-center max-w-xl mx-auto mb-4">
                <h2 className="font-serif text-2xl font-bold text-stone-100 tracking-wide">
                  The Sanctuary of Gentle Feelings
                </h2>
                <p className="text-xs text-stone-400 mt-2">
                  Browse real-time romantic notes, letters of appreciation, and gentle thoughts. Like, reply, and share warm moments.
                </p>
              </div>

              {loadingFeed ? (
                <div className="flex items-center justify-center py-20">
                  <RefreshCw className="w-8 h-8 text-rose-500 animate-spin" />
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {letters.map((letter) => {
                    const isLikedByMe = currentUser ? (letter.likes || []).includes(currentUser.id) : false;
                    const lTheme = themeStyles[letter.theme] || themeStyles['parchment'];
                    return (
                      <div
                        key={letter.id}
                        className={`rounded-2xl p-6 border-2 relative flex flex-col gap-4 shadow-lg ${lTheme.bg} ${lTheme.shadow}`}
                      >
                        {/* Custom Stationery Accents on Feed Card */}
                        {letter.accent === 'pressed-lavender' && (
                          <span className="absolute top-3 right-3 text-sm opacity-50">🪻</span>
                        )}
                        {letter.accent === 'gold-foil' && (
                          <div className="absolute inset-1 border border-amber-400/20 rounded-xl pointer-events-none" />
                        )}

                        {/* Card Header Info */}
                        <div className="flex justify-between items-center pb-2 border-b border-black/5">
                          <button
                            onClick={() => handleViewOtherProfile(letter.authorId)}
                            className="text-left group flex items-center gap-1.5"
                          >
                            <span className="text-lg">🌸</span>
                            <div>
                              <p className="font-bold text-xs hover:underline decoration-stone-500 group-hover:text-stone-900 transition-colors">
                                {letter.authorName}
                              </p>
                              <p className="text-[9px] opacity-60">Pen Name</p>
                            </div>
                          </button>
                          <span className="text-[9px] opacity-50 italic">
                            {new Date(letter.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Keepsake badge */}
                        <div className="flex items-center gap-1 bg-stone-950/5 px-2 py-0.5 rounded text-[10px] self-start opacity-75 font-mono">
                          <span>{KEEPSAKE_OPTIONS.find(o => o.id === letter.keepsake)?.emoji}</span>
                          <span>{KEEPSAKE_OPTIONS.find(o => o.id === letter.keepsake)?.label}</span>
                        </div>

                        {/* Recipient */}
                        <p className="font-semibold text-xs">
                          Dear <span className="underline">{letter.recipient}</span>,
                        </p>

                        {/* Text body */}
                        <p className={`text-xs whitespace-pre-wrap leading-relaxed ${lTheme.fontFamily} line-clamp-6`}>
                          {letter.letterText}
                        </p>

                        {/* Render Images if any */}
                        {letter.images && letter.images.length > 0 && (
                          <div className="grid grid-cols-3 gap-1.5 mt-2">
                            {letter.images.map((img, idx) => (
                              <img
                                key={idx}
                                src={img}
                                className="w-full h-14 object-cover rounded-lg border border-stone-200/50"
                                referrerPolicy="no-referrer"
                                alt="Shared Letter Memory"
                              />
                            ))}
                          </div>
                        )}

                        <p className="font-semibold text-xs text-right mt-auto opacity-75">
                          — {letter.sender}
                        </p>

                        {/* Water count / Fertilizer count stats */}
                        {(letter.waterCount > 0 || letter.fertilizerCount > 0) && (
                          <div className="flex items-center gap-3 text-[10px] opacity-60 font-mono mt-1 pt-1.5 border-t border-black/5">
                            {letter.waterCount > 0 && (
                              <span className="flex items-center gap-1">💦 {letter.waterCount} Water Drops</span>
                            )}
                            {letter.fertilizerCount > 0 && (
                              <span className="flex items-center gap-1">🌱 {letter.fertilizerCount} Fertilizer Bags</span>
                            )}
                          </div>
                        )}

                        {/* Interaction Bar */}
                        <div className="flex justify-between items-center pt-3 border-t border-black/5 mt-2">
                          <button
                            onClick={() => handleLikeLetter(letter.id)}
                            className={`flex items-center gap-1.5 text-xs font-semibold transition-all ${
                              isLikedByMe ? 'text-rose-600 scale-105' : 'opacity-60 hover:opacity-100'
                            }`}
                          >
                            <Heart className={`w-4 h-4 ${isLikedByMe ? 'fill-rose-600' : ''}`} />
                            <span>{(letter.likes || []).length}</span>
                          </button>

                          <button
                            onClick={() => setActiveCommentLetter(activeCommentLetter === letter.id ? null : letter.id)}
                            className="flex items-center gap-1.5 text-xs font-medium opacity-60 hover:opacity-100 transition-opacity"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>{(letter.comments || []).length}</span>
                          </button>

                          <button
                            onClick={() => handleShareClipboard(letter)}
                            className="flex items-center gap-1 opacity-60 hover:opacity-100 text-xs transition-opacity"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share</span>
                          </button>
                        </div>

                        {/* Collapsible Comments Section */}
                        {activeCommentLetter === letter.id && (
                          <div className="mt-4 pt-3 border-t border-black/10 flex flex-col gap-3 max-h-72 overflow-y-auto bg-stone-950/5 p-3 rounded-xl">
                            <p className="text-[10px] font-mono tracking-widest uppercase opacity-65">Comments System</p>
                            
                            {/* Comment creator */}
                            <div className="flex gap-2">
                              <input
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                                className="bg-white/80 border border-stone-200 focus:outline-none px-3 py-1 text-xs rounded-lg flex-grow text-stone-900"
                                placeholder="Add a warm reply..."
                              />
                              <button
                                onClick={() => handleAddComment(letter.id)}
                                className="bg-rose-600 hover:bg-rose-500 text-white p-1.5 rounded-lg transition-colors"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Comment list */}
                            <div className="flex flex-col gap-2 mt-2">
                              {(letter.comments || []).map((comm) => {
                                const commLiked = (comm.likes || []).includes(currentUser?.id || '');
                                return (
                                  <div key={comm.id} className="text-xs bg-white/40 p-2 rounded-lg flex flex-col gap-1 border border-stone-200/20">
                                    <div className="flex justify-between items-center font-bold text-[10px]">
                                      <span className="text-stone-800">{comm.authorName}</span>
                                      <span className="opacity-50 italic">{new Date(comm.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-stone-700 leading-normal">{comm.text}</p>
                                    
                                    {/* Action row for comments */}
                                    <div className="flex items-center gap-3 mt-1 opacity-70">
                                      <button
                                        onClick={() => handleLikeComment(letter.id, comm.id)}
                                        className={`flex items-center gap-1 text-[9px] ${commLiked ? 'text-rose-600 font-bold' : ''}`}
                                      >
                                        <Heart className={`w-3 h-3 ${commLiked ? 'fill-rose-600' : ''}`} />
                                        <span>{(comm.likes || []).length}</span>
                                      </button>
                                      
                                      <button
                                        onClick={() => setReplyingCommentId(replyingCommentId === comm.id ? null : comm.id)}
                                        className="text-[9px] hover:underline"
                                      >
                                        Reply
                                      </button>
                                    </div>

                                    {/* Nest Replies */}
                                    {(comm.replies || []).map((rep) => (
                                      <div key={rep.id} className="ml-4 mt-1.5 bg-stone-950/5 p-1.5 rounded border-l-2 border-stone-400 text-[11px]">
                                        <div className="flex justify-between font-bold text-[9px]">
                                          <span className="text-stone-800">{rep.authorName}</span>
                                          <span className="opacity-50 italic">{new Date(rep.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-stone-600 mt-0.5">{rep.text}</p>
                                      </div>
                                    ))}

                                    {/* Write reply */}
                                    {replyingCommentId === comm.id && (
                                      <div className="flex gap-2 mt-2 ml-4">
                                        <input
                                          value={replyText}
                                          onChange={(e) => setReplyText(e.target.value)}
                                          className="bg-white border border-stone-200 px-2 py-0.5 text-[11px] rounded flex-grow text-stone-900 focus:outline-none"
                                          placeholder="Write reply..."
                                        />
                                        <button
                                          onClick={() => handleAddReply(letter.id, comm.id)}
                                          className="bg-rose-500 text-white px-2 py-0.5 rounded text-[10px]"
                                        >
                                          Reply
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 2: ELEVATED EDITOR MODE */}
          {activeTab === 'editor' && currentUser && step !== 'present' && (
            <motion.div
              key="editor-mode"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full"
            >
              {/* Left Column: AI Muse Refining Thoughts (5 cols) */}
              <div className="lg:col-span-5 flex flex-col gap-6" id="creation-controls">
                
                {/* Intro Card */}
                <div className="bg-stone-900/60 backdrop-blur-md rounded-2xl p-5 border border-stone-800/80 shadow-lg">
                  <div className="flex gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                      <Feather className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <h3 className="font-serif text-sm font-semibold text-amber-100 tracking-wide">
                        The Editor Mode
                      </h3>
                      <p className="text-[11px] text-stone-400 mt-1 leading-relaxed">
                        Unfold raw memories or sweet fragments in the text box below. Our AI letter-muse will sculpt a refined, gentle, and non-cringe confession letter.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Input panel */}
                <div className="bg-stone-900/60 backdrop-blur-md rounded-2xl p-5 border border-stone-800/80 shadow-lg flex flex-col gap-4">
                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                      1. To Whom (Recipient)
                    </label>
                    <input
                      type="text"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      placeholder="e.g. My Warm library partner, Sophia..."
                      className="w-full bg-stone-950/50 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-rose-500/50 transition-all font-serif"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                      2. From (Sender Pen-Name)
                    </label>
                    <input
                      type="text"
                      value={sender}
                      onChange={(e) => setSender(e.target.value)}
                      placeholder={`Default: ${currentUser.name}`}
                      className="w-full bg-stone-950/50 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-rose-500/50 transition-all font-serif"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium">
                        3. Raw Thoughts, Jokes or Memories
                      </label>
                      <span className="text-[9px] text-stone-500 uppercase tracking-wider font-mono">
                        AI will refine
                      </span>
                    </div>
                    <textarea
                      value={rawThoughts}
                      onChange={(e) => setRawThoughts(e.target.value)}
                      placeholder="e.g. I remember when we spilled coffee last Tuesday in the library and both laughed about it. I have been thinking of you ever since. You make my days bright..."
                      rows={5}
                      className="w-full bg-stone-950/50 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-rose-500/50 transition-all font-serif resize-none"
                    />
                  </div>

                  {/* 8 Tones (V2 Upgrade) */}
                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-2">
                      4. Desired Letter Tone
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {TONE_OPTIONS.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => setSelectedTone(t.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all relative overflow-hidden ${
                            selectedTone === t.id
                              ? 'bg-rose-950/20 border-rose-500/50 text-rose-100 shadow-[0_0_12px_rgba(244,63,94,0.1)]'
                              : 'bg-stone-950/30 border-stone-800/40 text-stone-400 hover:text-stone-200'
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm shrink-0">{t.emoji}</span>
                            <span className="text-[10px] font-semibold tracking-wide truncate">{t.label}</span>
                          </div>
                          <p className="text-[8px] text-stone-500 leading-tight mt-1 truncate">{t.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Refinement trigger buttons */}
                  {errorMessage && (
                    <p className="text-[10px] text-rose-400 font-serif leading-relaxed bg-rose-950/20 border border-rose-900/30 p-3 rounded-xl">
                      {errorMessage}
                    </p>
                  )}

                  <button
                    onClick={handleRefineThoughts}
                    disabled={isRefining}
                    className="w-full py-3 rounded-xl font-semibold text-xs tracking-widest uppercase bg-amber-500 hover:bg-amber-400 text-stone-950 transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-amber-500/10 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                  >
                    {isRefining ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        AI Muse Refining Thoughts...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Refine Thoughts Using AI
                      </>
                    )}
                  </button>
                </div>

                {/* Custom Audio upload container */}
                <div className="bg-stone-900/60 backdrop-blur-md rounded-2xl p-5 border border-stone-800/80 shadow-lg flex flex-col gap-3">
                  <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium">
                    Upload Custom Ambient Audio Loop
                  </label>
                  <p className="text-[9px] text-stone-500">
                    Set a dreamy backtrack file (mp3/wav) for your recipient to hear when they unfold the letter.
                  </p>
                  <div className="flex gap-3 items-center">
                    <input
                      type="file"
                      accept="audio/*"
                      id="custom-audio-uploader"
                      className="hidden"
                      onChange={handleAudioUpload}
                    />
                    <label
                      htmlFor="custom-audio-uploader"
                      className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 rounded-xl text-[10px] font-mono tracking-widest uppercase cursor-pointer flex items-center gap-1.5"
                    >
                      <Music className="w-3.5 h-3.5" />
                      Browse Audio
                    </label>
                    <span className="text-[10px] text-stone-400 truncate flex-grow">
                      {customAudioName || "No custom audio file loaded"}
                    </span>
                    {customAudioUrl && (
                      <button
                        onClick={() => {
                          setCustomAudioUrl('');
                          setCustomAudioName('');
                        }}
                        className="text-rose-400 hover:text-rose-300 text-xs"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

              </div>

              {/* Right Column: Customizer options + Interactive digital parchment scroll (7 cols) */}
              <div className="lg:col-span-7 flex flex-col gap-6">
                
                {/* Style Customizer Box (V2 upgraded grid sizes) */}
                <div className="bg-stone-900/40 backdrop-blur-md rounded-2xl p-5 border border-stone-800/50 shadow-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  
                  {/* Theme Selector (8 Options) */}
                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                      Parchment Theme (8 Options)
                    </label>
                    <select
                      value={theme}
                      onChange={(e) => setTheme(e.target.value as LetterTheme)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2 text-xs text-stone-300 focus:outline-none"
                    >
                      <option value="parchment">📜 Warm Parchment</option>
                      <option value="midnight-rose">🌹 Midnight Rose</option>
                      <option value="cherry-blossom">🌸 Cherry Blossom</option>
                      <option value="starlit-garden">🌃 Starlit Garden</option>
                      <option value="vintage-memoir">📽️ Vintage Memoir</option>
                      <option value="ethereal-fog">🌫️ Ethereal Fog</option>
                      <option value="lavender-mist">🪻 Lavender Mist</option>
                      <option value="autumn-amber">🍁 Autumn Amber</option>
                    </select>
                  </div>

                  {/* Wax Seal Selector */}
                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                      Wax Seal Type
                    </label>
                    <select
                      value={seal}
                      onChange={(e) => setSeal(e.target.value as SealType)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2 text-xs text-stone-300 focus:outline-none"
                    >
                      {SEAL_OPTIONS.map(o => (
                        <option key={o.id} value={o.id}>{o.icon} {o.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Wax Stamp Color Selector (10 Options) */}
                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                      Stamp Color (10 Colors)
                    </label>
                    <select
                      value={sealColor}
                      onChange={(e) => setSealColor(e.target.value as SealColor)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2 text-xs text-stone-300 focus:outline-none"
                    >
                      {SEAL_COLOR_OPTIONS.map(o => (
                        <option key={o.color} value={o.color}>{o.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Typography Font Picker */}
                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                      Handwriting Font Style
                    </label>
                    <div className="flex gap-1.5 bg-stone-950 p-1 rounded-lg border border-stone-800">
                      {(['serif', 'script', 'cursive'] as const).map((f) => (
                        <button
                          key={f}
                          onClick={() => setFont(f)}
                          className={`flex-1 py-1 rounded text-[10px] uppercase font-mono tracking-widest transition-all ${
                            font === f
                              ? 'bg-stone-800 text-stone-100'
                              : 'text-stone-500 hover:text-stone-300'
                          }`}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Keepsake Memory Badge */}
                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                      Cozy Keepsake Badge
                    </label>
                    <select
                      value={keepsake}
                      onChange={(e) => setKeepsake(e.target.value as KeepsakeType)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2 text-xs text-stone-300 focus:outline-none"
                    >
                      {KEEPSAKE_OPTIONS.map(o => (
                        <option key={o.id} value={o.id}>{o.emoji} {o.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Stationery Accent Select */}
                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                      Paper Decor Accent
                    </label>
                    <select
                      value={accent}
                      onChange={(e) => setAccent(e.target.value as StationeryAccent)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-lg p-2 text-xs text-stone-300 focus:outline-none"
                    >
                      {ACCENT_OPTIONS.map(o => (
                        <option key={o.id} value={o.id}>{o.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Image Uploader input (1 to 3 images max) */}
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                      Memory Image Attachments (1 - 3 images max)
                    </label>
                    <div className="flex gap-3 items-center">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        id="letter-img-uploader"
                        className="hidden"
                        onChange={handleImageUpload}
                        disabled={letterImages.length >= 3}
                      />
                      <label
                        htmlFor="letter-img-uploader"
                        className={`px-3 py-1.5 bg-stone-800 border border-stone-700 rounded-xl text-[10px] font-mono uppercase tracking-widest cursor-pointer flex items-center gap-1.5 ${
                          letterImages.length >= 3 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-stone-700'
                        }`}
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        Attach Pictures ({letterImages.length}/3)
                      </label>
                      <div className="flex gap-1 overflow-x-auto">
                        {letterImages.map((img, idx) => (
                          <div key={idx} className="relative shrink-0 border border-stone-800 rounded-lg overflow-hidden w-9 h-9">
                            <img src={img} className="w-full h-full object-cover" alt="Confession memory preview" />
                            <button
                              onClick={() => {
                                setLetterImages(prev => prev.filter((_, i) => i !== idx));
                              }}
                              className="absolute inset-0 bg-red-950/70 opacity-0 hover:opacity-100 flex items-center justify-center transition-opacity"
                            >
                              <Trash2 className="w-3 h-3 text-red-300" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>

                {/* Live Parchment Letter Area */}
                <div className={`relative rounded-3xl p-10 md:p-12 border-2 transition-all duration-500 flex flex-col min-h-[400px] overflow-hidden ${currentTheme.bg} ${currentTheme.shadow}`}>
                  
                  {/* Decor overlays */}
                  <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/5 to-black/10 rounded-3xl pointer-events-none opacity-45" />
                  {renderStationeryAccents()}

                  {/* Header metadata */}
                  <div className={`flex justify-between items-center pb-3 border-b ${currentTheme.accentLine} mb-4 z-10 opacity-70`}>
                    <span className="font-serif text-[10px] tracking-widest uppercase">
                      Letter of Appreciation
                    </span>
                    <span className="font-serif text-[9px] tracking-widest uppercase opacity-60">
                      Confession of Fondness
                    </span>
                  </div>

                  {/* Keepsake icon */}
                  {renderKeepsakeBadge()}

                  {/* Editable textarea on the digital parchment scroll */}
                  <textarea
                    value={letterText}
                    onChange={(e) => {
                      setLetterText(e.target.value);
                      romanticAmbiance.playQuillScratch();
                    }}
                    className={`w-full bg-transparent focus:outline-none resize-none parchment-scroll z-10 flex-grow py-2 text-sm leading-relaxed ${currentTheme.fontFamily}`}
                    rows={12}
                    placeholder="Write or refine your thoughts. The beautiful refined letter will render here on parchment..."
                  />

                  {/* Render attached pictures with custom size adjustments */}
                  {letterImages.map((img, idx) => (
                    <div key={idx} className="z-10 my-4 flex flex-col gap-2 bg-stone-950/5 p-3 rounded-2xl border border-dashed border-stone-500/20 max-w-sm">
                      <div className="flex justify-between items-center text-[10px] opacity-60">
                        <span>Image #{idx + 1} size: {imageSizes[idx]}%</span>
                        <button
                          onClick={() => setLetterImages(prev => prev.filter((_, i) => i !== idx))}
                          className="text-rose-500 hover:text-rose-400"
                        >
                          Remove
                        </button>
                      </div>
                      <img
                        src={img}
                        style={{ width: `${imageSizes[idx]}%` }}
                        className="rounded-xl border border-stone-300 shadow-md self-center object-contain"
                        alt="Shared Letter Memory Attachment"
                      />
                      <input
                        type="range"
                        min="30"
                        max="100"
                        value={imageSizes[idx]}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setImageSizes(prev => {
                            const copy = [...prev];
                            copy[idx] = val;
                            return copy;
                          });
                        }}
                        className="w-full accent-rose-600 cursor-pointer h-1 bg-stone-950/20 rounded-lg appearance-none"
                      />
                    </div>
                  ))}

                  {/* Footer metadata */}
                  <div className={`flex justify-between items-end pt-4 border-t ${currentTheme.accentLine} mt-6 z-10 opacity-70`}>
                    <div className="text-left">
                      <p className="text-[9px] tracking-widest uppercase opacity-50">Recipient</p>
                      <p className="font-serif text-xs font-semibold">{recipient || "Someone Special"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] tracking-widest uppercase opacity-50">Sender</p>
                      <p className="font-serif text-xs font-semibold">{sender || currentUser.name}</p>
                    </div>
                  </div>

                </div>

                {/* Submitting, watering, fertilizing, sharing controls */}
                <div className="flex flex-wrap gap-3 items-center justify-center bg-stone-900/40 p-4 rounded-2xl border border-stone-800">
                  
                  {/* Interactive Watering button */}
                  <button
                    onClick={() => {
                      setWaterCount(prev => prev + 1);
                      romanticAmbiance.playWaterDrop();
                    }}
                    className="px-4 py-2 bg-teal-900/30 hover:bg-teal-950/60 border border-teal-800/40 text-teal-200 rounded-xl text-xs flex items-center gap-1.5 transition-all"
                  >
                    💦 Water Buds ({waterCount})
                  </button>

                  {/* Interactive Fertilizer button (swirling green vines) */}
                  <button
                    onClick={() => {
                      setFertilizerCount(prev => prev + 1);
                      romanticAmbiance.playWaterDrop();
                    }}
                    className="px-4 py-2 bg-emerald-900/30 hover:bg-emerald-950/60 border border-emerald-800/40 text-emerald-200 rounded-xl text-xs flex items-center gap-1.5 transition-all"
                  >
                    🌱 Fertilizer ({fertilizerCount})
                  </button>

                  {/* Export Options modal trigger */}
                  <button
                    onClick={() => setShowExportModal(true)}
                    className="px-4 py-2 bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 rounded-xl text-xs flex items-center gap-1.5 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Export Options
                  </button>

                  {/* Reveal Presentable letter locally */}
                  <button
                    onClick={() => {
                      setStep('present');
                      setEnvelopeOpen(false);
                    }}
                    className="px-4 py-2 bg-stone-800 hover:bg-stone-700 border border-stone-700 text-stone-300 rounded-xl text-xs flex items-center gap-1.5 transition-all"
                  >
                    Preview Envelope
                  </button>

                  {/* Publish publicly */}
                  <button
                    onClick={handlePublishLetter}
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs tracking-widest uppercase rounded-xl flex items-center gap-1.5 transition-all shadow-lg"
                  >
                    <Send className="w-4 h-4" />
                    Publish Letter Post
                  </button>

                </div>

              </div>
            </motion.div>
          )}

          {/* TAB 3: SOCIAL LEADERBOARDS DASHBOARD */}
          {activeTab === 'dashboard' && step !== 'present' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full flex flex-col gap-8"
            >
              <div className="text-center max-w-xl mx-auto mb-2">
                <h2 className="font-serif text-2xl font-bold text-stone-100 tracking-wide">
                  The Writer Leaderboards
                </h2>
                <p className="text-xs text-stone-400 mt-2">
                  Honoring the most engaging pen names, based on aggregate likes, comments, and shares received on their digital letters.
                </p>
              </div>

              {rankings ? (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Rank Section 1: Highest Likes */}
                  <div className="bg-stone-900/60 backdrop-blur-md rounded-2xl p-6 border border-stone-800/80 shadow-xl flex flex-col gap-4">
                    <div className="flex items-center gap-2 border-b border-stone-800/80 pb-3">
                      <Heart className="w-5 h-5 text-rose-500 fill-rose-500/20" />
                      <h3 className="font-serif text-sm font-semibold text-stone-200">
                        Most Appreciated (Likes)
                      </h3>
                    </div>
                    <div className="flex flex-col gap-3">
                      {rankings.byLikes.map((user: any, index: number) => (
                        <div key={user.id} className="flex items-center justify-between bg-stone-950/40 p-3 rounded-xl border border-stone-900">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-stone-500 w-5">
                              #{index + 1}
                            </span>
                            <span className="text-lg">{user.avatar}</span>
                            <div>
                              <p className="text-xs font-bold text-stone-200">{user.name}</p>
                              <p className="text-[9px] text-stone-400">{user.zodiac} • {user.mbti}</p>
                            </div>
                          </div>
                          <span className="font-mono text-xs font-semibold text-rose-400">
                            ❤️ {user.likes}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rank Section 2: Highest Comments */}
                  <div className="bg-stone-900/60 backdrop-blur-md rounded-2xl p-6 border border-stone-800/80 shadow-xl flex flex-col gap-4">
                    <div className="flex items-center gap-2 border-b border-stone-800/80 pb-3">
                      <MessageSquare className="w-5 h-5 text-indigo-400" />
                      <h3 className="font-serif text-sm font-semibold text-stone-200">
                        Most Discussed (Comments)
                      </h3>
                    </div>
                    <div className="flex flex-col gap-3">
                      {rankings.byComments.map((user: any, index: number) => (
                        <div key={user.id} className="flex items-center justify-between bg-stone-950/40 p-3 rounded-xl border border-stone-900">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-stone-500 w-5">
                              #{index + 1}
                            </span>
                            <span className="text-lg">{user.avatar}</span>
                            <div>
                              <p className="text-xs font-bold text-stone-200">{user.name}</p>
                              <p className="text-[9px] text-stone-400">{user.zodiac} • {user.mbti}</p>
                            </div>
                          </div>
                          <span className="font-mono text-xs font-semibold text-indigo-400">
                            💬 {user.comments}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Rank Section 3: Highest Shares */}
                  <div className="bg-stone-900/60 backdrop-blur-md rounded-2xl p-6 border border-stone-800/80 shadow-xl flex flex-col gap-4">
                    <div className="flex items-center gap-2 border-b border-stone-800/80 pb-3">
                      <Share2 className="w-5 h-5 text-amber-400" />
                      <h3 className="font-serif text-sm font-semibold text-stone-200">
                        Most Shared (Clicks)
                      </h3>
                    </div>
                    <div className="flex flex-col gap-3">
                      {rankings.byShares.map((user: any, index: number) => (
                        <div key={user.id} className="flex items-center justify-between bg-stone-950/40 p-3 rounded-xl border border-stone-900">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-stone-500 w-5">
                              #{index + 1}
                            </span>
                            <span className="text-lg">{user.avatar}</span>
                            <div>
                              <p className="text-xs font-bold text-stone-200">{user.name}</p>
                              <p className="text-[9px] text-stone-400">{user.zodiac} • {user.mbti}</p>
                            </div>
                          </div>
                          <span className="font-mono text-xs font-semibold text-amber-400">
                            🔗 {user.shares}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              ) : (
                <div className="flex justify-center py-10">
                  <RefreshCw className="w-6 h-6 text-stone-500 animate-spin" />
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 4: WRITER PROFILE SETTINGS & STATS */}
          {activeTab === 'profile' && currentUser && step !== 'present' && (
            <motion.div
              key="profile-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full flex flex-col gap-8 max-w-4xl mx-auto"
            >
              {/* Profile Card Summary & Stats */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                
                {/* Stats Panel */}
                <div className="md:col-span-4 bg-stone-900/60 backdrop-blur-md rounded-2xl p-6 border border-stone-800 shadow-xl flex flex-col gap-5">
                  <div className="flex flex-col items-center text-center gap-3">
                    <span className="text-5xl bg-stone-950 p-4 rounded-full border border-stone-800 shadow-inner">
                      {currentUser.avatar || "🌸"}
                    </span>
                    <div>
                      <h3 className="font-serif text-lg font-bold text-stone-100">{currentUser.name}</h3>
                      <p className="text-[10px] text-stone-500 font-mono">ID: {currentUser.id}</p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2.5 border-t border-stone-800/80 pt-4">
                    <div className="flex justify-between text-xs text-stone-400">
                      <span>Gender:</span>
                      <span className="font-bold text-stone-200">{currentUser.gender}</span>
                    </div>
                    <div className="flex justify-between text-xs text-stone-400">
                      <span>Zodiac sign:</span>
                      <span className="font-bold text-stone-200">{currentUser.zodiac}</span>
                    </div>
                    <div className="flex justify-between text-xs text-stone-400">
                      <span>MBTI Code:</span>
                      <span className="font-bold text-stone-200">{currentUser.mbti}</span>
                    </div>
                    <div className="flex justify-between text-xs text-stone-400">
                      <span>Interested In:</span>
                      <span className="font-bold text-stone-200">{currentUser.interested}</span>
                    </div>
                  </div>
                </div>

                {/* Edit Bio and Avatar Settings */}
                <div className="md:col-span-8 bg-stone-900/60 backdrop-blur-md rounded-2xl p-6 border border-stone-800 shadow-xl flex flex-col gap-5">
                  <h3 className="font-serif text-base font-bold text-stone-200 border-b border-stone-800 pb-2">
                    Edit Pen Profile details
                  </h3>
                  <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
                    <div>
                      <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                        Your Custom Profile Bio Description
                      </label>
                      <textarea
                        value={profileBioInput}
                        onChange={(e) => setProfileBioInput(e.target.value)}
                        rows={3}
                        className="w-full bg-stone-950/50 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-rose-500/50 transition-all font-serif resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-stone-400 tracking-wider uppercase font-medium mb-1.5">
                        Choose Profile Avatar Emoji Design
                      </label>
                      <div className="flex gap-2 flex-wrap">
                        {['🌸', '☕', '📚', '✨', '🌿', '🧸', '🎻', '🌙', '🌊', '🍷'].map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => setProfileAvatarInput(em)}
                            className={`w-10 h-10 rounded-full flex items-center justify-center text-xl transition-all border ${
                              profileAvatarInput === em
                                ? 'bg-rose-950/30 border-rose-500 text-stone-100 scale-110 shadow-lg'
                                : 'bg-stone-950/50 border-stone-800 hover:border-stone-700 text-stone-400'
                            }`}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold tracking-wider uppercase rounded-xl transition-all shadow-md self-end px-6 mt-2"
                    >
                      Save Profile Changes
                    </button>
                  </form>
                </div>

              </div>
            </motion.div>
          )}

          {/* PRESENTATION VIEW: SEALED ENVELOPE & PARCHMENT TRANSITIONS */}
          {step === 'present' && (
            <motion.div
              key="presentation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]"
            >
              <AnimatePresence mode="wait">
                {!envelopeOpen ? (
                  
                  /* SEALED ENVELOPE IN THE CENTER */
                  <motion.div
                    key="sealed-envelope-block"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.85, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 100, damping: 18 }}
                    className="flex flex-col items-center gap-6"
                  >
                    <LetterEnvelope
                      data={envelopeLetterData}
                      isOpen={envelopeOpen}
                      onOpen={() => {
                        romanticAmbiance.playSealCrack();
                        setEnvelopeOpen(true);
                      }}
                    />

                    <div className="text-center max-w-xs mt-2 select-none">
                      <p className="font-serif text-stone-300 tracking-wide text-xs">
                        A gentle message is sealed inside.
                      </p>
                      <p className="text-[10px] text-stone-500 uppercase tracking-widest mt-1">
                        Break the wax stamp seal above to unfold the message.
                      </p>
                    </div>
                  </motion.div>

                ) : (

                  /* REVEALED PARCHMENT CONFESSION */
                  <motion.div
                    key="revealed-letter-block"
                    initial={{ opacity: 0, scale: 0.95, y: 30 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -30 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full max-w-2xl flex flex-col gap-6 items-center"
                  >
                    
                    {/* Flower Blooming Level Status Bar */}
                    <div className="flex items-center gap-2 bg-rose-950/40 backdrop-blur-sm border border-rose-900/30 px-4 py-1.5 rounded-full shadow-lg">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                      <span className="font-serif text-[11px] text-rose-300 tracking-wider">
                        {waterCount === 0 && "Flower buds are waiting for your touch..."}
                        {waterCount > 0 && waterCount <= 3 && "A few watered sprouts are blooming warmly..."}
                        {waterCount > 3 && waterCount <= 6 && "The garden is lush with your fond watering care..."}
                        {waterCount > 6 && `Your love is fully in bloom! (${waterCount} water drops)`}
                      </span>
                    </div>

                    {/* Elegant Digital Parchment Scroll */}
                    <div className={`relative rounded-3xl p-10 md:p-14 border-2 transition-all duration-500 ${currentTheme.bg} ${currentTheme.shadow} w-full`}>
                      <div className="absolute inset-0 bg-radial-gradient from-transparent via-black/5 to-black/10 rounded-3xl pointer-events-none opacity-40" />
                      
                      {/* V2 Stationery Accent overlay */}
                      {renderStationeryAccents()}

                      {/* Top Accent Ribbon/Stamp */}
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 select-none">
                        <div
                          className="w-12 h-12 rounded-full flex items-center justify-center border-2 border-white/20 shadow-lg animate-bounce-slow"
                          style={{
                            backgroundColor: sealColor,
                            backgroundImage: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0.3) 100%)'
                          }}
                        >
                          <span className="text-xl">
                            {SEAL_OPTIONS.find(o => o.id === seal)?.icon || '❤️'}
                          </span>
                        </div>
                      </div>

                      {/* Recipient Greeting Header */}
                      <div className={`flex justify-between items-center pb-4 border-b ${currentTheme.accentLine} mb-4 opacity-75`}>
                        <span className="font-serif text-xs tracking-widest uppercase font-medium">
                          Dear {recipient || "Someone Special"},
                        </span>
                        <span className="font-serif text-[10px] tracking-widest uppercase opacity-45">
                          Confession of Fondness
                        </span>
                      </div>

                      {/* Keepsake badge */}
                      {renderKeepsakeBadge()}

                      {/* Custom Letter Confession text */}
                      <div className={`whitespace-pre-wrap py-2 parchment-scroll text-sm sm:text-base leading-loose ${currentTheme.fontFamily}`}>
                        {letterText || "No refined text configured yet. Set some in the editor!"}
                      </div>

                      {/* Render base64 attached pictures */}
                      {letterImages.map((img, idx) => (
                        <div key={idx} className="my-4 flex justify-center">
                          <img
                            src={img}
                            style={{ width: `${imageSizes[idx]}%` }}
                            className="rounded-xl border border-stone-200 shadow-md max-w-full"
                            alt="Shared memory attachment"
                          />
                        </div>
                      ))}

                      {/* Signature Row */}
                      <div className={`flex justify-between items-end pt-5 border-t ${currentTheme.accentLine} mt-8 opacity-75`}>
                        <div className="text-left">
                          <p className="text-[10px] tracking-widest uppercase opacity-50">Recipient</p>
                          <p className="font-serif text-sm font-semibold">{recipient || "Someone Special"}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] tracking-widest uppercase opacity-50">With Warmth</p>
                          <p className="font-serif text-sm font-semibold">{sender || (currentUser ? currentUser.name : "An Admirer")}</p>
                        </div>
                      </div>

                    </div>

                    {/* Action Panel for Presentation mode */}
                    <div className="flex flex-wrap gap-3 mt-4 justify-center z-40">
                      
                      <button
                        onClick={() => {
                          setEnvelopeOpen(false);
                          setIsBlooming(false);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-stone-900/60 hover:bg-stone-900/80 border border-stone-800 text-stone-300 hover:text-stone-100 text-xs font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Seal Envelope Again
                      </button>

                      {/* Interactive watering bud */}
                      <button
                        onClick={() => {
                          setWaterCount(prev => prev + 1);
                          romanticAmbiance.playWaterDrop();
                        }}
                        className="px-5 py-2.5 rounded-xl bg-teal-600/30 hover:bg-teal-600/50 border border-teal-500/30 text-teal-200 hover:text-white text-xs font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5"
                      >
                        💦 Water Buds ({waterCount})
                      </button>

                      {/* Interactive fertilizer */}
                      <button
                        onClick={() => {
                          setFertilizerCount(prev => prev + 1);
                          romanticAmbiance.playWaterDrop();
                        }}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/30 text-emerald-200 hover:text-white text-xs font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5"
                      >
                        🌱 Fertilizer ({fertilizerCount})
                      </button>

                      {/* Share link copy */}
                      <button
                        onClick={handleShare}
                        className="px-5 py-2.5 rounded-xl bg-rose-600/30 hover:bg-rose-600/50 border border-rose-500/30 text-rose-200 hover:text-white text-xs font-semibold tracking-wider uppercase transition-all flex items-center gap-1.5"
                      >
                        {copiedLink ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                            Link Copied!
                          </>
                        ) : (
                          <>
                            <Share2 className="w-3.5 h-3.5 text-rose-300" />
                            Share Presentable URL
                          </>
                        )}
                      </button>

                    </div>

                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* --- WRITER REGISTER & LOGIN MODAL (ZODIAC, MBTI, BIRTHDATE) --- */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-stone-900 border border-stone-800 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative flex flex-col gap-6"
          >
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-stone-500 hover:text-stone-300 text-xs"
            >
              ✕
            </button>

            <div className="text-center">
              <span className="text-4xl">🕊️</span>
              <h3 className="font-serif text-lg font-bold text-stone-100 tracking-wide mt-2">
                {authMode === 'register' ? 'Register Pen-Name Account' : 'Login Pen-Profile'}
              </h3>
              <p className="text-[10px] text-stone-400 uppercase tracking-widest mt-1">
                {authMode === 'register' ? 'Create simple details and zodiac birthdate style' : 'Input name and select birthdate'}
              </p>
            </div>

            {authMode === 'register' ? (
              <form onSubmit={handleRegister} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[10px] text-stone-400 tracking-wider uppercase mb-1 font-semibold">Writer Pen-Name</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Enter unique pen name..."
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-100 focus:outline-none focus:border-rose-500/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase mb-1">Gender</label>
                    <select
                      value={regGender}
                      onChange={(e) => setRegGender(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none"
                    >
                      <option>Female</option>
                      <option>Male</option>
                      <option>Non-Binary</option>
                      <option>Secret</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase mb-1">Zodiac sign</label>
                    <select
                      value={regZodiac}
                      onChange={(e) => setRegZodiac(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none"
                    >
                      {['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'].map(z => (
                        <option key={z}>{z}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase mb-1">MBTI Type</label>
                    <input
                      type="text"
                      value={regMbti}
                      onChange={(e) => setRegMbti(e.target.value)}
                      placeholder="INFP, INTJ, ENFP etc..."
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-100 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-stone-400 tracking-wider uppercase mb-1">Interested In</label>
                    <select
                      value={regInterested}
                      onChange={(e) => setRegInterested(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-stone-300 focus:outline-none"
                    >
                      <option>Everyone</option>
                      <option>Women</option>
                      <option>Men</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-stone-400 tracking-wider uppercase mb-1">Select Birthdate</label>
                  <input
                    type="date"
                    required
                    value={regBirthdate}
                    onChange={(e) => setRegBirthdate(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-100 focus:outline-none"
                  />
                </div>

                {errorMessage && (
                  <p className="text-[10px] text-rose-400 leading-relaxed">{errorMessage}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-stone-100 rounded-xl text-xs uppercase tracking-widest font-semibold mt-2 shadow-lg"
                >
                  Create Account
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="flex flex-col gap-4">
                <div>
                  <label className="block text-[10px] text-stone-400 tracking-wider uppercase mb-1 font-semibold font-mono">Your Registered Pen-Name</label>
                  <input
                    type="text"
                    required
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    placeholder="Enter registered pen name..."
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-100 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-stone-400 tracking-wider uppercase mb-1 font-semibold font-mono">Your Registered Birthdate</label>
                  <input
                    type="date"
                    required
                    value={loginBirthdate}
                    onChange={(e) => setLoginBirthdate(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-2.5 text-xs text-stone-100 focus:outline-none"
                  />
                </div>

                {errorMessage && (
                  <p className="text-[10px] text-rose-400 leading-relaxed">{errorMessage}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 bg-rose-600 hover:bg-rose-500 text-stone-100 rounded-xl text-xs uppercase tracking-widest font-semibold mt-2 shadow-lg"
                >
                  Confirm Login
                </button>
              </form>
            )}

            <div className="text-center pt-2 border-t border-stone-800/80">
              <button
                onClick={() => {
                  setAuthMode(authMode === 'login' ? 'register' : 'login');
                  setErrorMessage(null);
                }}
                className="text-[11px] text-amber-400 hover:underline"
              >
                {authMode === 'login' ? "Don't have an account? Create account" : "Already registered? Switch to Login"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* --- POPUP MODAL: PROFILE VIEW FOR OTHER RANDOM USERS (READ-ONLY FOR UNREGISTERED) --- */}
      {showProfileModal && profileUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-stone-900 border border-stone-800 rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative flex flex-col gap-6"
          >
            <button
              onClick={() => setShowProfileModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-200 text-sm"
            >
              ✕
            </button>

            <div className="flex flex-col items-center text-center gap-3">
              <span className="text-5xl bg-stone-950 p-4 rounded-full border border-stone-800 shadow-inner">
                {profileUser.avatar || "🌸"}
              </span>
              <div>
                <h3 className="font-serif text-lg font-bold text-stone-100">{profileUser.name}</h3>
                <p className="text-[10px] text-stone-500 font-mono">Writer Pen Profile Details</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-stone-950/40 p-4 rounded-2xl border border-stone-800 text-xs">
              <div>
                <span className="text-stone-400 block mb-0.5 text-[10px] uppercase">Gender</span>
                <span className="text-stone-200 font-semibold">{profileUser.gender}</span>
              </div>
              <div>
                <span className="text-stone-400 block mb-0.5 text-[10px] uppercase">Zodiac Sign</span>
                <span className="text-stone-200 font-semibold">{profileUser.zodiac}</span>
              </div>
              <div>
                <span className="text-stone-400 block mb-0.5 text-[10px] uppercase">MBTI Code</span>
                <span className="text-stone-200 font-semibold">{profileUser.mbti}</span>
              </div>
              <div>
                <span className="text-stone-400 block mb-0.5 text-[10px] uppercase">Interested In</span>
                <span className="text-stone-200 font-semibold">{profileUser.interested}</span>
              </div>
            </div>

            <div className="bg-stone-950/40 p-4 rounded-2xl border border-stone-800">
              <p className="text-[10px] uppercase font-mono tracking-widest text-stone-400 mb-1">Writer Bio</p>
              <p className="text-xs text-stone-300 font-serif leading-relaxed italic">
                "{profileUser.bio || 'A mysterious writer scribbling romantic thoughts.'}"
              </p>
            </div>

            {/* Profile Statistics */}
            {profileStats && (
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-stone-950/25 border border-stone-800 p-2.5 rounded-xl">
                  <p className="font-mono font-semibold text-rose-400 text-sm">{profileStats.totalLikes}</p>
                  <p className="text-[9px] text-stone-500 uppercase">Likes Recv</p>
                </div>
                <div className="bg-stone-950/25 border border-stone-800 p-2.5 rounded-xl">
                  <p className="font-mono font-semibold text-indigo-400 text-sm">{profileStats.totalComments}</p>
                  <p className="text-[9px] text-stone-500 uppercase">Comments Recv</p>
                </div>
                <div className="bg-stone-950/25 border border-stone-800 p-2.5 rounded-xl">
                  <p className="font-mono font-semibold text-amber-400 text-sm">{profileStats.totalShares}</p>
                  <p className="text-[9px] text-stone-500 uppercase">Shares Recv</p>
                </div>
              </div>
            )}

            {/* List Letters authored by this user */}
            <div>
              <p className="text-[10px] font-mono tracking-widest uppercase text-stone-400 mb-3">Posted Love Letters</p>
              <div className="flex flex-col gap-3">
                {profileLetters.map(letter => (
                  <div key={letter.id} className="bg-stone-950/40 border border-stone-800 p-4 rounded-2xl flex flex-col gap-2">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-serif">Recipient: <span className="underline">{letter.recipient}</span></span>
                      <span className="opacity-50 italic">{new Date(letter.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-xs font-serif text-stone-300 italic line-clamp-3">"{letter.letterText}"</p>
                    
                    {!currentUser && (
                      <div className="mt-2 text-[9px] text-amber-500 bg-amber-950/30 px-3 py-1 rounded-lg border border-amber-900/25 flex items-center gap-1 self-start select-none">
                        <Lock className="w-3 h-3" />
                        You cannot like, comment, or share this letter. Please login or register first!
                      </div>
                    )}
                  </div>
                ))}
                {profileLetters.length === 0 && (
                  <p className="text-xs text-stone-500 text-center py-4">No love letters posted by this writer yet.</p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* --- EXPORT OPTIONS MODAL (LAYOUT SELECTIONS PNG/JPG & PDF DESCRIPTION) --- */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-stone-900 border border-stone-800 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative flex flex-col gap-6"
          >
            <button
              onClick={() => setShowExportModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-200 text-sm"
            >
              ✕
            </button>

            <div className="text-center">
              <span className="text-4xl">📐</span>
              <h3 className="font-serif text-lg font-bold text-stone-100 tracking-wide mt-2">
                Export Layout Configurator
              </h3>
              <p className="text-[10px] text-stone-400 uppercase tracking-widest mt-1">
                Choose the size of letter, either custom or beautiful presets
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-[10px] text-stone-400 tracking-wider uppercase mb-1.5 font-medium">
                  Select Dimension Preset
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'square', label: 'Square (1:1)', desc: '500x500 Perfect for social feed posts' },
                    { id: 'banner', label: 'Banner Size', desc: '800x300 Wide header layouts' },
                    { id: 'poster', label: 'Poster Size', desc: '600x900 Vintage wall canvas' },
                    { id: 'custom', label: 'Custom Dimension', desc: 'Configure specific pixel sizes' }
                  ].map(p => (
                    <button
                      key={p.id}
                      onClick={() => setExportDimensions(p.id as any)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        exportDimensions === p.id
                          ? 'bg-rose-950/30 border-rose-500/50 text-stone-100'
                          : 'bg-stone-950/50 border-stone-800 text-stone-400 hover:text-stone-300'
                      }`}
                    >
                      <p className="text-[10px] font-semibold">{p.label}</p>
                      <p className="text-[8px] opacity-65 leading-normal mt-0.5">{p.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {exportDimensions === 'custom' && (
                <div className="grid grid-cols-2 gap-3 bg-stone-950/50 p-4 rounded-2xl border border-stone-800">
                  <div>
                    <label className="block text-[9px] text-stone-400 tracking-wider uppercase mb-1 font-semibold">Custom Width (px)</label>
                    <input
                      type="number"
                      value={exportCustomWidth}
                      onChange={(e) => setExportCustomWidth(Number(e.target.value))}
                      className="w-full bg-stone-900 border border-stone-800 rounded-lg px-2.5 py-1.5 text-xs text-stone-100 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-stone-400 tracking-wider uppercase mb-1 font-semibold font-mono">Custom Height (px)</label>
                    <input
                      type="number"
                      value={exportCustomHeight}
                      onChange={(e) => setExportCustomHeight(Number(e.target.value))}
                      className="w-full bg-stone-900 border border-stone-800 rounded-lg px-2.5 py-1.5 text-xs text-stone-100 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2 pt-4 border-t border-stone-800">
                {/* Print PDF triggers direct elegant page printer styled layout */}
                <button
                  onClick={() => {
                    window.print();
                    setShowExportModal(false);
                  }}
                  className="w-full py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-100 text-xs font-semibold tracking-wider uppercase rounded-xl border border-stone-700 flex items-center justify-center gap-1.5"
                >
                  <FileText className="w-4 h-4" />
                  Print / Export as Design PDF Letter
                </button>

                <button
                  onClick={handleExportAsImage}
                  className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-stone-100 text-xs font-semibold tracking-wider uppercase rounded-xl flex items-center justify-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  Download PNG / JPG Picture
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Decorative ambient background blur stars */}
      <div className="absolute top-1/4 left-10 w-96 h-96 bg-rose-500/5 rounded-full filter blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-amber-500/5 rounded-full filter blur-[120px] pointer-events-none z-0" />

      {/* Dynamic responsive footer */}
      {step !== 'present' && (
        <footer className="w-full py-8 mt-12 border-t border-stone-800/40 bg-stone-950/20 text-center relative z-10 px-4">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-stone-500 text-xs">
            <p className="font-serif">
              © {new Date().getFullYear()} Gentle Confession V2. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <span className="font-mono text-[10px] tracking-wider text-rose-500/75 uppercase font-bold">
                MINU_DOapps
              </span>
              <a
                href="https://instagram.com/kei2001f"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-stone-400 hover:text-rose-400 transition-colors font-semibold"
              >
                <Instagram className="w-4 h-4 text-rose-500" />
                <span>Instagram: @kei2001f</span>
              </a>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
