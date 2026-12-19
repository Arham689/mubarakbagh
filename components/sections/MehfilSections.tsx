"use client";

import { AnimatePresence, motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { useRef, useState } from "react";
import Img from "@/components/ui/Img";
import { img, type Photo } from "@/lib/images";
import { ease, RevealText, useCoarsePointer } from "@/components/ui/motion-kit";

const stack: { p: Photo; title: string; body: string; bg: string; fg: string }[] = [
  { p: img.roseSilk, title: "Sarees", body: "Banarasi, Kanjivaram and Paithani — six yards of inheritance, woven by hand.", bg: "#f1e4cf", fg: "#4a0f14" },
  { p: img.mustardLehenga, title: "Lehengas", body: "Kalidar skirts with up to 24 panels, finished in gota, dabka and mirror.", bg: "#4a0f14", fg: "#f7f1e6" },
  { p: img.nightBride, title: "Bridal", body: "Bespoke couture with three fittings and a lifetime of restoration care.", bg: "#b0245a", fg: "#fff4ec" },
  { p: img.ivory, title: "Festive", body: "Light chikankari and tissue drapes for sangeet, haldi and every Diwali after.", bg: "#22070a", fg: "#e6cf9c" },
];

const index: { p: Photo; name: string; meta: string }[] = [
  { p: img.archLehenga, name: "Darbar", meta: "Lehenga · 12 looks" },
  { p: img.purpleBorder, name: "Neelambari", meta: "Saree · 9 looks" },
  { p: img.coralBride, name: "Gulnaar", meta: "Bridal · 6 looks" },
  { p: img.forestLight, name: "Shaam-e-Awadh", meta: "Chanderi · 8 looks" },
  { p: img.pinkSilk, name: "Basant Bahar", meta: "Banarasi · 11 looks" },
];

function StackCard({
  c,
  i,
  progress,
  range,
  targetScale,
}: {
  c: (typeof stack)[number];
  i: number;
  progress: MotionValue<number>;
  range: [number, number];
  targetScale: number;
}) {
  const scale = useTransform(progress, range, [1, targetScale]);
  const inner = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: inner, offset: ["start end", "start start"] });
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.6, 1]);
  return (
    <div className="sticky top-0 flex h-screen items-center justify-center px-4 md:px-10">
      <motion.div
        ref={inner}
        style={{ scale, top: `calc(-4vh + ${i * 22}px)`, background: c.bg, color: c.fg }}
        className="relative flex h-[72vh] w-full max-w-6xl origin-top flex-col overflow-hidden rounded-[32px] shadow-[0_30px_80px_-30px_rgba(34,7,10,.5)] md:h-[68vh] md:flex-row"
      >
        <div className="flex flex-1 flex-col justify-between p-7 md:p-12">
          <span className="font-display text-sm opacity-60">0{i + 1} / 0{stack.length}</span>
          <div>
            <h3 className="font-display text-5xl md:text-8xl">{c.title}</h3>
            <p className="mt-4 max-w-sm text-sm leading-relaxed opacity-75 md:text-base">{c.body}</p>
            <button className="group mt-6 inline-flex items-center gap-3 text-[11px] tracking-[0.3em] uppercase">
              Explore
              <span className="inline-block transition-transform duration-300 group-hover:translate-x-2">⟶</span>
            </button>
          </div>
        </div>
        <div className="relative h-[42%] overflow-hidden md:h-auto md:w-[48%]">
          <motion.div style={{ scale: imgScale }} className="absolute inset-0">
            <Img p={c.p} sizes="(min-width:768px) 45vw, 100vw" />
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

function HoverIndex() {
  const coarse = useCoarsePointer();
  const [active, setActive] = useState<number | null>(null);
  const x = useSpring(0, { stiffness: 150, damping: 20, mass: 0.5 });
  const y = useSpring(0, { stiffness: 150, damping: 20, mass: 0.5 });
  const rotate = useSpring(0, { stiffness: 100, damping: 15 });
  const last = useRef(0);

  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        if (coarse) return;
        x.set(e.clientX - 140);
        y.set(e.clientY - 190);
        rotate.set(Math.max(-12, Math.min(12, (e.clientX - last.current) * 0.6)));
        last.current = e.clientX;
      }}
      onPointerLeave={() => setActive(null)}
    >
      {index.map((it, i) => (
        <div
          key={it.name}
          onPointerEnter={() => !coarse && setActive(i)}
          className="group relative flex cursor-pointer items-center gap-4 border-b border-ink/15 py-6 md:py-9"
        >
          <span className="absolute inset-0 origin-bottom scale-y-0 bg-maroon transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-y-100" />
          {/* thumbnail shown inline on touch screens */}
          <div className="relative size-16 shrink-0 overflow-hidden rounded-full md:hidden">
            <Img p={it.p} sizes="64px" />
          </div>
          <span className="relative hidden w-16 font-display text-sm text-gold transition-colors group-hover:text-gold-soft md:block">0{i + 1}</span>
          <h3 className="relative flex-1 font-serif text-3xl text-maroon transition-all duration-500 group-hover:translate-x-4 group-hover:text-ivory md:text-7xl">
            {it.name}
          </h3>
          <span className="relative hidden text-[11px] tracking-[0.3em] uppercase text-ink/50 transition-colors group-hover:text-ivory/70 md:block">
            {it.meta}
          </span>
        </div>
      ))}

      {/* cursor-following preview (desktop only) */}
      <motion.div style={{ x, y, rotate }} className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[380px] w-[280px] md:block">
        <AnimatePresence>
          {active !== null && (
            <motion.div
              key={active}
              initial={{ opacity: 0, scale: 0.6, clipPath: "inset(50% 50% 50% 50% round 200px)" }}
              animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 200px 200px 16px 16px)" }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.5, ease }}
              className="absolute inset-0 overflow-hidden"
            >
              <Img p={index[active].p} sizes="280px" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}


/** Sticky stacking "rooms of the house" cards. */
export function StackingRooms() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section ref={ref} className="relative bg-ivory">
      <div className="px-6 pt-16 text-center md:pt-24">
        <p className="text-[10px] tracking-[0.5em] uppercase text-gold">Four rooms of the house</p>
      </div>
      {stack.map((c, i) => (
        <StackCard
          key={c.title}
          c={c}
          i={i}
          progress={scrollYProgress}
          range={[i / stack.length, 1]}
          targetScale={1 - (stack.length - i) * 0.05}
        />
      ))}
    </section>
  );
}

/** Collection index with a cursor-following image preview. */
export function CollectionIndex() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-28 md:px-10 md:py-40">
      <div className="mb-12 flex items-end justify-between">
        <RevealText text="Collection Index" className="font-display text-4xl text-maroon md:text-6xl" />
        <span className="hidden text-[11px] tracking-[0.3em] uppercase text-ink/50 md:block">Hover to preview</span>
      </div>
      <HoverIndex />
    </section>
  );
}
