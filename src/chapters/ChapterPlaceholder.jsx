import { motion } from 'framer-motion';

export default function ChapterPlaceholder({ chapter, onComplete }) {
  return (
    <div className="page-stage flex items-center justify-center bg-black">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 1.5 }}
        className="text-center px-6"
      >
        <p className="font-mono text-[10px] tracking-[0.4em] text-stone-500 mb-6">
          CHAPTER {String(chapter.id).padStart(2, '0')}
        </p>
        <h2 className="font-display text-stone-200 text-3xl md:text-5xl tracking-[0.3em] mb-12">
          {chapter.title.toUpperCase()}
        </h2>
        <p className="font-serif italic text-stone-500 text-base">
          ♪ {chapter.songTitle} — {chapter.songArtist}
        </p>
        <p className="font-serif italic text-stone-600 text-sm mt-16 max-w-md mx-auto">
          this chapter is not yet written.
          <br />
          tell me how you want it to feel.
        </p>
      </motion.div>
    </div>
  );
}
