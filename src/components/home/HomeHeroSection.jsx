import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";

const statements = [
  {
    number: "01",
    eyebrow: "THE EXPERIENCES",
    label: "Experiences",
    title: "Making sense of the things I experience.",
    description:
      "Some moments pass quietly. Others leave questions, lessons and memories that stay long after they happen.",
    tags: ["Moments", "Memories", "Lessons"],
  },
  {
    number: "02",
    eyebrow: "THE IDEAS",
    label: "Ideas",
    title: "Exploring ideas that challenge how I think.",
    description:
      "From creativity and meaningful work to unexpected discoveries, curiosity often leads to a different perspective.",
    tags: ["Creativity", "Curiosity", "Perspective"],
  },
  {
    number: "03",
    eyebrow: "THE QUESTIONS",
    label: "Questions",
    title: "Asking the questions that quietly stay with me.",
    description:
      "Not every question needs an answer right away. Some are worth carrying for a while, until they start to make sense.",
    tags: ["Doubts", "Reflection", "Patience"],
  },
  {
    number: "04",
    eyebrow: "THE JOURNEY",
    label: "Journey",
    title: "Finding meaning in everything along the way.",
    description:
      "A personal record of what I learn, what I question and how my understanding continues to evolve.",
    tags: ["Growth", "Change", "Meaning"],
  },
];

const total = statements.length;
const LOCK_MS = 1000;

const wordVariants = {
  hidden: { opacity: 0, y: 40, filter: "blur(8px)" },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.7,
      delay: 0.15 + i * 0.06,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
  exit: {
    opacity: 0,
    y: -30,
    filter: "blur(6px)",
    transition: { duration: 0.35, ease: "easeIn" },
  },
};

const fadeUp = (delay) => ({
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
  },
  exit: { opacity: 0, y: -16, transition: { duration: 0.3 } },
});

function Statement({ item }) {
  const words = item.title.split(" ");

  return (
    <motion.div
      key={item.number}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="absolute inset-0 flex flex-col justify-center"
    >
      <motion.div
        variants={fadeUp(0)}
        className="mb-4 flex items-center gap-4"
      >
        <span className="font-serif text-5xl text-[#8064A8] md:text-7xl">
          {item.number}
        </span>
        <span className="h-px w-12 bg-[#8064A8]" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C6ADEB]">
          {item.eyebrow}
        </p>
      </motion.div>

      <h2 className="max-w-4xl font-serif text-4xl leading-[1.15] tracking-tight text-[#FBF9F5] md:text-6xl">
        {words.map((word, i) => (
          <motion.span
            key={`${item.number}-${i}`}
            custom={i}
            variants={wordVariants}
            className={`mr-[0.22em] inline-block ${
              i === 0 ? "text-[#C6ADEB]" : ""
            }`}
          >
            {word}
          </motion.span>
        ))}
      </h2>

      <motion.p
        variants={fadeUp(0.55)}
        className="mt-6 max-w-xl text-sm leading-7 text-[#C9C0D0] md:text-base"
      >
        {item.description}
      </motion.p>

      <motion.div
        variants={fadeUp(0.7)}
        className="mt-8 flex flex-wrap gap-3"
      >
        {item.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[#55475F] px-4 py-1.5 text-[11px] uppercase tracking-[0.14em] text-[#C9C0D0]"
          >
            {tag}
          </span>
        ))}
      </motion.div>
    </motion.div>
  );
}

export default function HomeHeroSection() {
  const sectionRef = useRef(null);
  const activeRef = useRef(0);
  const lockRef = useRef(false);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(total - 1, Math.max(0, Math.round(value * (total - 1))));
    if (next !== activeRef.current) {
      activeRef.current = next;
      setActive(next);
    }
  });

  const goTo = (index) => {
    const el = sectionRef.current;
    if (!el) return;
    const sectionTop = window.scrollY + el.getBoundingClientRect().top;
    lockRef.current = true;
    window.scrollTo({
      top: sectionTop + index * window.innerHeight,
      behavior: "smooth",
    });
    setTimeout(() => {
      lockRef.current = false;
    }, LOCK_MS);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const isPinned = () => {
      const rect = el.getBoundingClientRect();
      return rect.top <= 1 && rect.bottom >= window.innerHeight - 1;
    };

    const canMove = (dir) => {
      const next = activeRef.current + dir;
      return next >= 0 && next < total;
    };

    const step = (dir) => {
      if (lockRef.current) return;
      goTo(activeRef.current + dir);
    };

    const onWheel = (e) => {
      if (!isPinned()) return;
      const dir = e.deltaY > 0 ? 1 : -1;
      if (Math.abs(e.deltaY) < 2) return;
      if (!canMove(dir)) return;
      e.preventDefault();
      step(dir);
    };

    let startY = 0;
    let handled = false;

    const onTouchStart = (e) => {
      startY = e.touches[0].clientY;
      handled = false;
    };

    const onTouchMove = (e) => {
      if (!isPinned()) return;
      const dy = startY - e.touches[0].clientY;
      if (Math.abs(dy) < 10) return;
      const dir = dy > 0 ? 1 : -1;
      if (!canMove(dir)) return;
      e.preventDefault();
      if (!handled) {
        handled = true;
        step(dir);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  return (
    <section
      id="hero-section"
      ref={sectionRef}
      className="relative bg-[#241B2D]"
      style={{ height: `${total * 100}vh` }}
    >
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden px-6 pt-8">
        <motion.div
          animate={{ x: active * 30, y: active * -20 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute -right-32 top-1/4 h-[420px] w-[420px] rounded-full bg-[#8064A8]/20 blur-3xl"
        />

        <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between">
          {/* <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#A99EAF]">
            Nivitha · Journal
          </span> */}
          {/* <span className="text-[10px] uppercase tracking-[0.2em] text-[#A99EAF]">
            {statements[active].number} / {String(total).padStart(2, "0")}
          </span> */}
        </div>

        <div className="relative mx-auto w-full max-w-6xl flex-1">
          <AnimatePresence mode="wait">
            <Statement key={statements[active].number} item={statements[active]} />
          </AnimatePresence>

          <div className="absolute right-0 top-1/2 hidden -translate-y-1/2 flex-col gap-5 lg:flex">
            {/* {statements.map((item, i) => (
              <button
                key={item.number}
                type="button"
                onClick={() => !lockRef.current && goTo(i)}
                className="group flex items-center justify-end gap-3"
              >
                <span
                  className={`text-[10px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                    i === active
                      ? "text-[#C6ADEB]"
                      : "text-[#6F6378] group-hover:text-[#A99EAF]"
                  }`}
                >
                  {item.label}
                </span>
                <span
                  className={`h-px transition-all duration-500 ${
                    i === active ? "w-10 bg-[#C6ADEB]" : "w-5 bg-[#55475F]"
                  }`}
                />
              </button>
            ))} */}
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-6xl pb-5">
          <div className="h-px w-full overflow-hidden bg-[#55475F]">
            <motion.div
              animate={{ width: `${((active + 1) / total) * 100}%` }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-[#C6ADEB]"
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-[#A99EAF]">
            <span>Experiences · Ideas · Questions · Growth</span>
          </div>
        </div>
      </div>
    </section>
  );
}