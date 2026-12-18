import { useRef, useState, useEffect } from "react";
import { motion, useInView } from "framer-motion";

const letters = "NIVITHA".split("");

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.14,
      delayChildren: 0.2,
    },
  },
};

const letterVariants = {
  hidden: {
    opacity: 0,
    y: 70,
    filter: "blur(12px)",
    transition: { duration: 0.2 },
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const fadeVariants = {
  hidden: { opacity: 0, y: 20, transition: { duration: 0.2 } },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function MainFooter() {
  const footerRef = useRef(null);
  const inView = useInView(footerRef, { amount: 0.25 });
  const [glow, setGlow] = useState(false);

  useEffect(() => {
    if (!inView) setGlow(false);
  }, [inView]);

  return (
    <footer
      id="footer-section"
      ref={footerRef}
      className="relative flex min-h-[75vh] flex-col justify-between overflow-hidden bg-[#241b2d] px-6 py-12 text-[#fbf9f5] md:px-12 md:py-16"
    >
      <motion.div
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        variants={containerVariants}
        className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center py-20"
      >
        <motion.p
          variants={fadeVariants}
          className="mb-6 text-center text-[10px] font-medium uppercase tracking-[0.35em] text-[#b8a1d9] md:text-xs"
        >
          A personal journey of thoughts & reflections
        </motion.p>

        <motion.div
          animate={
            glow
              ? {
                  textShadow: [
                    "0 0 8px rgba(198,173,235,0.15), 0 0 20px rgba(198,173,235,0.08)",
                    "0 0 18px rgba(198,173,235,0.55), 0 0 55px rgba(198,173,235,0.25)",
                    "0 0 8px rgba(198,173,235,0.15), 0 0 20px rgba(198,173,235,0.08)",
                  ],
                }
              : { textShadow: "0 0 0px rgba(198,173,235,0)" }
          }
          transition={
            glow
              ? { duration: 4, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.2 }
          }
        >
          <h2 className="flex justify-center font-serif text-[clamp(4rem,15vw,13rem)] leading-none tracking-[-0.07em] text-[#fbf9f5]">
            {letters.map((letter, i) => (
              <motion.span
                key={`${letter}-${i}`}
                variants={letterVariants}
                className="inline-block"
              >
                {letter}
              </motion.span>
            ))}
            <motion.span
              variants={letterVariants}
              onAnimationComplete={(definition) => {
                if (definition === "visible") setGlow(true);
              }}
              className="inline-block text-[#c6adeb]"
            >
              .
            </motion.span>
          </h2>
        </motion.div>

        <motion.p
          variants={fadeVariants}
          className="mt-8 text-center font-serif text-lg italic text-[#c6adeb] md:text-2xl"
        >
          Every thought leaves a little trace.
        </motion.p>
      </motion.div>

      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 sm:flex-row">
        <p className="text-[10px] uppercase tracking-[0.15em] text-[#a99eaf]">
          © {new Date().getFullYear()} By Nivitha
        </p>

        <p className="text-[10px] uppercase tracking-[0.15em] text-[#a99eaf]">
          Made with intention.
        </p>
      </div>
    </footer>
  );
}