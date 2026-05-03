import { motion } from 'framer-motion';
import { useState } from 'react';

export default function EntranceGate({ onEnter }) {
  const [hovering, setHovering] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 2 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
    >
      {/* Subtle background texture */}
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(40,30,20,0.4) 0%, transparent 70%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 2.5, delay: 0.5 }}
        className="relative z-10 flex flex-col items-center gap-12 text-center px-6"
      >
        <p className="font-serif italic text-stone-400 text-lg max-w-md leading-relaxed">
          a letter, in thirteen chapters.
          <br />
          for you alone.
        </p>

        <button
          onClick={onEnter}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          className="group relative px-12 py-4 border border-stone-600 hover:border-stone-300 transition-all duration-700"
        >
          <motion.span
            animate={{ opacity: hovering ? 1 : 0.7 }}
            className="font-display tracking-[0.4em] text-stone-200 text-sm"
          >
            ENTER
          </motion.span>
          <motion.div
            className="absolute inset-0 bg-stone-100 mix-blend-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: hovering ? 0.05 : 0 }}
          />
        </button>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ delay: 3, duration: 2 }}
          className="font-mono text-[10px] tracking-widest text-stone-500 uppercase"
        >
          best with sound · best alone
        </motion.p>
      </motion.div>
    </motion.div>
  );
}
