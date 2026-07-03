import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LetterData } from '../types';
import { MailOpen, Heart, Sparkles, Send, ShieldAlert } from 'lucide-react';
import { romanticAmbiance } from '../utils/audio';

interface LetterEnvelopeProps {
  data: LetterData;
  isOpen: boolean;
  onOpen: () => void;
}

export default function LetterEnvelope({ data, isOpen, onOpen }: LetterEnvelopeProps) {
  const [isHovered, setIsHovered] = useState(false);

  // SVG path definitions for different wax seals
  const renderSealIcon = () => {
    switch (data.seal) {
      case 'rose':
        return (
          <svg className="w-10 h-10 text-white opacity-85" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9s2.015-9 4.5-9m0 0a15.015 15.015 0 014.5 9c0 4.97-2.015 9-4.5 9m0-18a15.015 15.015 0 00-4.5 9c0 4.97 2.015 9 4.5 9" />
          </svg>
        );
      case 'heart':
        return (
          <svg className="w-10 h-10 text-white opacity-85" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
          </svg>
        );
      case 'star':
        return (
          <svg className="w-10 h-10 text-white opacity-85" viewBox="0 0 24 24" fill="currentColor">
            <path d="M11.48 3.499c.195-.39.745-.39.94 0l2.22 4.444 4.917.713c.43.063.601.582.29.887l-3.558 3.456.84 4.87c.074.427-.373.751-.756.545l-4.394-2.29-4.394 2.29c-.383.206-.83-.118-.756-.545l.84-4.87-3.558-3.456c-.31-.305-.139-.824.29-.887l4.917-.713 2.22-4.444z" />
          </svg>
        );
      case 'feather':
        return (
          <svg className="w-10 h-10 text-white opacity-85" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.88 3.549a1.125 1.125 0 011.59 1.59L8.353 15.266a4.5 4.5 0 01-1.123.824l-2.92 1.46a.75.75 0 01-1.012-.962l1.396-2.793a4.5 4.5 0 01.815-1.155L15.29 3.549z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 11.262 1.484l-.04.02a.75.75 0 01-.262-1.484z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636" />
          </svg>
        );
      case 'bloom':
      default:
        return (
          <svg className="w-10 h-10 text-white opacity-85" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8.25v-1.5m0 1.5c-1.355 0-2.5.496-2.5 1.25s1.145 1.25 2.5 1.25 2.5-.496 2.5-1.25-1.145-1.25-2.5-1.25zM12 11.25v-1.5m0 1.5c-1.355 0-2.5.496-2.5 1.25s1.145 1.25 2.5 1.25 2.5-.496 2.5-1.25-1.145-1.25-2.5-1.25zM12 14.25v-1.5m0 1.5c-1.355 0-2.5.496-2.5 1.25s1.145 1.25 2.5 1.25 2.5-.496 2.5-1.25-1.145-1.25-2.5-1.25zM12 5.25v-1.5m0 1.5C10.645 5.25 9.5 5.746 9.5 6.5s1.145 1.25 2.5 1.25 2.5-.496 2.5-1.25-1.145-1.25-2.5-1.25z" />
          </svg>
        );
    }
  };

  // Determine paper envelope background color based on theme
  const getEnvelopeColors = () => {
    switch (data.theme) {
      case 'midnight-rose':
        return {
          bg: 'bg-stone-900 border-stone-800',
          inner: 'bg-stone-800',
          flap: 'bg-stone-900',
          text: 'text-rose-200/80',
          sealRing: 'shadow-rose-950/50',
          lining: 'bg-gradient-to-b from-rose-950 to-stone-900'
        };
      case 'cherry-blossom':
        return {
          bg: 'bg-rose-50 border-rose-100',
          inner: 'bg-rose-100/50',
          flap: 'bg-rose-50',
          text: 'text-rose-800/80',
          sealRing: 'shadow-rose-200/50',
          lining: 'bg-gradient-to-b from-rose-200 to-rose-50'
        };
      case 'starlit-garden':
        return {
          bg: 'bg-slate-900 border-slate-800',
          inner: 'bg-slate-800',
          flap: 'bg-slate-900',
          text: 'text-teal-200/80',
          sealRing: 'shadow-teal-950/50',
          lining: 'bg-gradient-to-b from-teal-950 to-slate-900'
        };
      case 'parchment':
      default:
        return {
          bg: 'bg-amber-50/90 border-amber-100',
          inner: 'bg-amber-100/30',
          flap: 'bg-amber-50/90',
          text: 'text-amber-900/80',
          sealRing: 'shadow-amber-200/50',
          lining: 'bg-gradient-to-b from-amber-100 to-amber-50'
        };
    }
  };

  const colors = getEnvelopeColors();

  return (
    <div className="relative w-full max-w-[480px] h-[340px] perspective-[1000px] z-20">
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 30 }}
            animate={{ 
              scale: 1, 
              opacity: 1, 
              y: 0,
              rotateX: isHovered ? 12 : 0,
              rotateY: isHovered ? -8 : 0,
              translateY: isHovered ? -12 : 0
            }}
            exit={{ 
              scale: 0.85, 
              opacity: 0, 
              y: -50,
              transition: { duration: 0.6, ease: 'easeInOut' }
            }}
            transition={{ type: 'spring', stiffness: 80, damping: 15 }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="relative w-full h-full cursor-pointer group"
          >
            {/* ENVELOPE BACK BODY & LINING */}
            <div className={`absolute inset-0 rounded-2xl shadow-2xl border ${colors.bg} overflow-hidden`}>
              <div className={`absolute inset-x-2 top-2 bottom-8 rounded-xl ${colors.lining} opacity-80`} />
              
              {/* Recipient text subtly placed inside */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
                <span className={`font-serif text-sm tracking-widest ${colors.text} uppercase mb-1`}>
                  To:
                </span>
                <span className={`font-script text-3xl tracking-wide ${colors.text} font-medium`}>
                  {data.recipient || "Someone Special"}
                </span>
              </div>
            </div>

            {/* FLAPS CREATING THE ENVELOPE DESIGN */}
            {/* Left Flap */}
            <div className={`absolute left-0 top-0 bottom-0 w-1/2 border-r border-amber-900/5 bg-gradient-to-tr from-transparent to-black/5 clip-path-left rounded-l-2xl pointer-events-none`} 
              style={{ clipPath: 'polygon(0% 0%, 100% 50%, 0% 100%)', background: 'rgba(255,255,255,0.02)' }} 
            />
            
            {/* Right Flap */}
            <div className={`absolute right-0 top-0 bottom-0 w-1/2 border-l border-amber-900/5 bg-gradient-to-tl from-transparent to-black/5 clip-path-right rounded-r-2xl pointer-events-none`}
              style={{ clipPath: 'polygon(100% 0%, 0% 50%, 100% 100%)', background: 'rgba(255,255,255,0.02)' }}
            />

            {/* Bottom Flap */}
            <div className={`absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/5 to-transparent border-t border-amber-900/5 clip-path-bottom rounded-b-2xl pointer-events-none`}
              style={{ clipPath: 'polygon(0% 100%, 50% 0%, 100% 100%)', background: 'rgba(255,255,255,0.015)' }}
            />

            {/* Top Triangular Flap (When envelope is closed) */}
            <div 
              className={`absolute inset-x-0 top-0 h-[175px] ${colors.flap} shadow-md border-b border-amber-900/5 origin-top transition-transform duration-500 z-10`}
              style={{ clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }}
            />

            {/* SEAL WAX STAMP (ACTS AS OPEN TRIGGER BUTTON) */}
            <motion.div
              className="absolute left-1/2 top-[170px] -translate-x-1/2 -translate-y-1/2 z-20 flex items-center justify-center"
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.stopPropagation();
                romanticAmbiance.playSealCrack();
                onOpen();
              }}
            >
              {/* Wax Seal Base */}
              <div 
                className="relative w-18 h-18 rounded-full flex items-center justify-center cursor-pointer shadow-xl transition-shadow group-hover:shadow-rose-900/20 active:scale-95"
                style={{ 
                  backgroundColor: data.sealColor,
                  backgroundImage: 'radial-gradient(circle at 35% 35%, rgba(255,255,255,0.18) 0%, rgba(0,0,0,0.25) 100%)',
                  boxShadow: '0 8px 24px -4px rgba(0,0,0,0.4), inset 0 2px 4px rgba(255,255,255,0.2), inset 0 -3px 6px rgba(0,0,0,0.4)'
                }}
              >
                {/* Outer concentric irregular ridge to mimic real wax */}
                <div 
                  className="absolute inset-1 rounded-full border-2 border-black/10 opacity-60"
                  style={{ borderRadius: '48% 52% 50% 50% / 49% 51% 50% 50%' }}
                />
                
                {/* Inner emblem */}
                <div className="z-10 flex items-center justify-center animate-pulse-slow">
                  {renderSealIcon()}
                </div>
              </div>

              {/* Gentle floating instruction text */}
              <div className="absolute top-22 whitespace-nowrap bg-black/65 backdrop-blur-sm text-amber-50 text-[11px] font-medium py-1 px-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none tracking-widest uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300 animate-spin-slow" />
                Break Seal to Read
              </div>
            </motion.div>

            {/* Sender Initials or Stamp in the Corner */}
            <div className={`absolute bottom-3 right-5 font-serif text-[11px] tracking-wider ${colors.text} italic opacity-60`}>
              By: {data.sender || "An Admirer"}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
