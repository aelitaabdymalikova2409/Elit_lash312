import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { Language } from '../data/translations';

// «Мои работы» — видео процесса и результата.
// Видео играют без звука по кругу и загружаются только когда блок появляется на экране.
const VIDEOS = [
  { id: 'process', src: '/src/assets/videos/work_process.mp4', poster: '/src/assets/videos/work_process.jpg' },
  { id: 'result', src: '/src/assets/videos/work_result.mp4', poster: '/src/assets/videos/work_result.jpg' },
] as const;

const TEXT: Record<
  Language,
  { kicker: string; heading: string; captions: Record<(typeof VIDEOS)[number]['id'], { label: string; title: string }>; soundOn: string; soundOff: string }
> = {
  ru: {
    kicker: 'Мои работы',
    heading: 'Процесс и результат на видео',
    captions: {
      process: { label: 'Процесс', title: 'Наращивание ресниц' },
      result: { label: 'Результат', title: 'Готовый взгляд' },
    },
    soundOn: 'Включить звук',
    soundOff: 'Выключить звук',
  },
  ky: {
    kicker: 'Менин иштерим',
    heading: 'Процесс жана натыйжа видеодо',
    captions: {
      process: { label: 'Процесс', title: 'Кирпик өстүрүү' },
      result: { label: 'Натыйжа', title: 'Даяр көз караш' },
    },
    soundOn: 'Үнүн күйгүзүү',
    soundOff: 'Үнүн өчүрүү',
  },
  en: {
    kicker: 'My work',
    heading: 'The process and the result on video',
    captions: {
      process: { label: 'Process', title: 'Lash extensions' },
      result: { label: 'Result', title: 'The finished look' },
    },
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
  },
};

function WorkVideo({
  src,
  poster,
  label,
  title,
  soundOn,
  soundOff,
}: {
  src: string;
  poster: string;
  label: string;
  title: string;
  soundOn: string;
  soundOff: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setLoaded(true);
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Играть, пока видео на экране; ставить на паузу, когда пролистали
  useEffect(() => {
    const el = ref.current;
    if (!el || !loaded) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (inView && !reduceMotion) el.play().catch(() => undefined);
    else el.pause();
  }, [inView, loaded]);

  const toggleSound = () => {
    const el = ref.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
    if (el.paused) el.play().catch(() => undefined);
  };

  return (
    <figure className="bg-[#FFFDF9] border border-[#B68D52]/20 rounded-2xl overflow-hidden">
      <div className="relative aspect-[9/16] w-full bg-[#EFE6DD]">
        <video
          ref={ref}
          src={loaded ? src : undefined}
          poster={poster}
          muted
          loop
          playsInline
          preload="none"
          aria-label={title}
          className="w-full h-full object-cover"
        />
        <button
          type="button"
          onClick={toggleSound}
          aria-label={muted ? soundOn : soundOff}
          className="absolute bottom-3 right-3 w-10 h-10 inline-flex items-center justify-center rounded-full bg-[#2A211C]/70 text-[#FFFDF9] backdrop-blur-sm hover:bg-[#2A211C] transition-colors"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>
      <figcaption className="p-5 space-y-1">
        <div className="text-xs text-[#96703B]">{label}</div>
        <div className="font-display text-xl font-medium text-[#2A211C]">{title}</div>
      </figcaption>
    </figure>
  );
}

export function WorkVideos({ language }: { language: Language }) {
  const t = TEXT[language];
  return (
    <div className="pt-4 space-y-6">
      <div className="space-y-2">
        <div className="text-xs font-medium tracking-wide text-[#96703B]">{t.kicker}</div>
        <h3 className="font-display text-2xl sm:text-3xl font-medium text-[#2A211C]">{t.heading}</h3>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-7 md:max-w-[66%]">
        {VIDEOS.map((v) => (
          <WorkVideo
            key={v.id}
            src={v.src}
            poster={v.poster}
            label={t.captions[v.id].label}
            title={t.captions[v.id].title}
            soundOn={t.soundOn}
            soundOff={t.soundOff}
          />
        ))}
      </div>
    </div>
  );
}
