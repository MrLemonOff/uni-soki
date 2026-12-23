export const spring = {
  ios: { type: "spring", stiffness: 420, damping: 40, mass: 1 },
  iosSoft: { type: "spring", stiffness: 260, damping: 32, mass: 1 },
  bouncy: { type: "spring", stiffness: 520, damping: 17, mass: 0.9 },
  pop: { type: "spring", stiffness: 700, damping: 22 },
};

export const pushDir = (dir, rtl) => dir * (rtl ? -1 : 1);
export const pushVariants = {
  enter: (d) => ({ x: `${d * 100}%`, opacity: 1 }),
  center: { x: "0%", opacity: 1, filter: "brightness(1)" },
  exit: (d) => ({ x: `${d * -30}%`, opacity: 0, filter: "brightness(0.9)" }),
};

export const sheetIn = {
  initial: { y: 48, opacity: 0, scale: 0.96 },
  animate: { y: 0, opacity: 1, scale: 1 },
  transition: spring.iosSoft,
};

export const stagger = (gap = 0.06, delay = 0.05) => ({
  animate: { transition: { staggerChildren: gap, delayChildren: delay } },
});

export const riseItem = {
  initial: { y: 18, opacity: 0 },
  animate: { y: 0, opacity: 1, transition: spring.iosSoft },
};

export const shake = {
  x: [0, -12, 11, -9, 7, -4, 2, 0],
  transition: { duration: 0.45, ease: "easeOut" },
};
