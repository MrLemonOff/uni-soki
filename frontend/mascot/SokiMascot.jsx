"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "motion/react";

const S = { type: "spring", stiffness: 260, damping: 20 };
const SNAP = { type: "spring", stiffness: 520, damping: 26 };

const EAR_L = "M347 548 C334 472 304 404 293 356 C362 376 440 410 500 446";
const BROW = "M524 434 C590 428 650 428 714 432";
const EAR_R = "M738 438 C792 400 846 362 884 334 C900 402 910 480 912 548";
const CHEEK_L = "M347 548 C336 622 338 700 348 790";
const CHEEK_R = "M912 548 C922 622 918 700 906 790";
const HEAD_FILL =
  "M347 548 C334 472 304 404 293 356 C362 376 440 410 500 446 L738 438 C792 400 846 362 884 334 C900 402 910 480 912 548 C922 622 918 700 906 800 L348 800 C338 700 336 622 347 548 Z";
const LENS_L = "M384 552 Q382 542 394 541 L626 544 Q640 545 640 558 L636 642 Q635 656 621 656 L400 654 Q387 654 386 641 Z";
const LENS_R = "M652 556 Q652 544 665 544 L846 543 Q858 543 858 556 L854 638 Q853 652 840 652 L668 654 Q655 654 655 641 Z";
const GLASS_BITS = "M640 572 Q646 566 652 572 M384 574 L368 572 M858 572 L872 570";
const NOSE = "M596 684 L620 656 L646 684";
const WHISKERS = "M262 604 L330 588 M282 638 L334 622 M896 588 L962 592 M900 622 L960 636";
const BANG_1 = "M966 276 L944 352";
const BANG_2 = "M1030 330 L972 374";
const BOOK_FILL = "M342 690 L600 752 L898 690 L906 940 L640 992 L392 926 Z";
const BOOK =
  "M342 692 C430 706 520 726 600 752 C690 724 790 704 898 690 M342 692 L392 926 C470 948 560 970 640 992 C730 974 820 956 906 940 L898 690 M600 752 L640 992 M346 712 L340 690 M360 682 C440 696 525 714 600 736 C690 708 790 690 880 680 M715 822 L800 806 M732 846 L808 832";
const PAW = (cx, cy, dir = 1) => {
  const X = (dx) => cx + dx * dir;
  return `M${X(-4)} ${cy - 50} C${X(40)} ${cy - 52} ${X(56)} ${cy - 10} ${X(44)} ${cy + 22} C${X(30)} ${cy + 54} ${X(-30)} ${cy + 56} ${X(-46)} ${cy + 22} C${X(-58)} ${cy - 6} ${X(-44)} ${cy - 48} ${X(-4)} ${cy - 50} Z M${X(-30)} ${cy - 2} C${X(-18)} ${cy - 10} ${X(-8)} ${cy + 2} ${X(-16)} ${cy + 12}`;
};

const GRIP = (cx, cy) =>
  `M${cx - 52} ${cy + 8} C${cx - 52} ${cy - 34} ${cx + 52} ${cy - 34} ${cx + 52} ${cy + 8} L${cx + 52} ${cy + 26} Q${cx + 52} ${cy + 38} ${cx + 40} ${cy + 38} L${cx - 40} ${cy + 38} Q${cx - 52} ${cy + 38} ${cx - 52} ${cy + 26} Z M${cx - 16} ${cy + 16} L${cx - 16} ${cy + 38} M${cx + 16} ${cy + 16} L${cx + 16} ${cy + 38}`;

const EDGE_L = [452, 772, 0];
const EDGE_R = [808, 772, 0];
const COVER_PAW =
  "M-72 20 C-80 -20 -62 -52 -42 -56 C-40 -72 -18 -78 -6 -66 C4 -80 28 -78 34 -62 C52 -64 68 -48 72 -26 C82 10 66 58 0 62 C-52 62 -68 48 -72 20 Z M-22 -50 L-18 -32 M12 -58 L11 -40 M42 -46 L36 -30";
const EDGE_Y = 792;

function Paw({ target, raised, tremble, line, paper, delay, reduce }) {
  const cfg = { stiffness: 300, damping: 24 };
  const x = useSpring(target[0], cfg);
  const y = useSpring(target[1], cfg);
  const r = useSpring(target[2], cfg);
  const [lift, setLift] = useState(raised);
  useEffect(() => {
    const t = setTimeout(() => {
      x.set(target[0]);
      y.set(target[1]);
      r.set(target[2]);
    }, delay * 1000);
    const t2 = setTimeout(() => setLift(raised), raised ? delay * 1000 + 60 : 160);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [target, raised, delay, x, y, r]);

  const arm = useTransform([x, y], ([px, py]) =>
    py > EDGE_Y - 30 ? "" : `M${px - 50} ${py + 46} L${px - 64} ${EDGE_Y} L${px + 64} ${EDGE_Y} L${px + 50} ${py + 46} Z`
  );
  const armLines = useTransform([x, y], ([px, py]) =>
    py > EDGE_Y - 30 ? "" : `M${px - 50} ${py + 46} L${px - 64} ${EDGE_Y} M${px + 50} ${py + 46} L${px + 64} ${EDGE_Y}`
  );
  const transform = useTransform([x, y, r], ([px, py, pr]) => `translate(${px} ${py}) rotate(${pr})`);
  const pawRef = useRef(null);
  useEffect(() => transform.on("change", (v) => pawRef.current?.setAttribute("transform", v)), [transform]);

  return (
    <g>
      <motion.path d={arm} fill={paper} />
      <motion.path d={armLines} {...line} strokeWidth="18" />
      <g ref={pawRef} transform={transform.get()}>
        <motion.g
          animate={tremble && !reduce ? { y: [0, -3, 0, 2, 0] } : { y: 0 }}
          transition={tremble ? { duration: 0.5, repeat: Infinity, delay } : { duration: 0.2 }}
        >
          {lift ? (
            <g transform="scale(1.32)">
              <path d={COVER_PAW} {...line} fill={paper} strokeWidth="14" />
            </g>
          ) : (
            <path d={GRIP(0, 0)} {...line} fill={paper} strokeWidth="20" />
          )}
        </motion.g>
      </g>
    </g>
  );
}
const PEEK = {
  idle: { head: [0, 0, 0], eyeX: 0, eyeY: 0, paws: null },
  watching: { head: [0, 0, 0], eyeX: 0, eyeY: 10, paws: null },
  hiding: { head: [-10, 14, -6], eyeX: 0, eyeY: 0, paws: [[489, 622, -10], [690, 602, 8]] },
  peeking: { head: [6, 6, 3], eyeX: 12, eyeY: 14, paws: [[528, 598, -8], [812, 760, 26]] },
  error: { head: [0, 0, 0], eyeX: 0, eyeY: -6, paws: null },
  happy: { head: [0, 0, 0], eyeX: 0, eyeY: 0, paws: null },
};

export default function SokiMascot({ variant = "full", mood = "idle", look = 0, className = "", onClick, title }) {
  const uid = useId().replace(/:/g, "");
  const prefersReduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const reduce = mounted && prefersReduce;
  const [blink, setBlink] = useState(false);
  const peek = variant === "peek";
  const p = PEEK[mood] ?? PEEK.idle;

  useEffect(() => {
    if (reduce) return;
    let t1, t2;
    const loop = () => {
      t1 = setTimeout(() => {
        setBlink(true);
        t2 = setTimeout(() => {
          setBlink(false);
          loop();
        }, 140);
      }, 2400 + Math.random() * 2600);
    };
    loop();
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [reduce]);

  const eyeX = mood === "watching" ? look * 34 : p.eyeX;
  const happy = mood === "happy";
  const surprised = mood === "error";
  const bang = mood === "error" || mood === "happy";
  const ink = "var(--mascot-ink, currentColor)";
  const paper = "var(--mascot-paper, transparent)";

  const line = {
    fill: "none",
    stroke: ink,
    strokeWidth: 22,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };

  const [hx, hy, hr] = peek ? p.head : [0, 0, 0];
  const headAnim = reduce
    ? { x: hx, y: hy, rotate: hr }
    : mood === "error"
      ? { rotate: [0, -7, 6, -4, 2, 0], x: 0, y: 0, transition: { duration: 0.55 } }
      : happy
        ? { y: [0, -34, 0, -14, 0], x: 0, rotate: 0, transition: { duration: 0.8 } }
        : { x: hx, y: hy, rotate: mood === "watching" ? look * 4 : hr, transition: S };
  const hiding = peek && mood === "hiding";

  const viewBox = peek ? "200 250 860 560" : "220 240 860 800";

  const eyes = (
    <motion.g animate={{ x: eyeX, y: p.eyeY }} transition={SNAP}>
      <motion.g
        style={{ transformBox: "fill-box", originY: "50%" }}
        animate={{ scaleY: blink && !happy ? 0.12 : surprised ? 0.7 : 1, opacity: happy || hiding ? 0 : 1 }}
        transition={{ duration: 0.08 }}
      >
        {surprised ? (
          <>
            <circle cx="518" cy="598" r="20" {...line} strokeWidth="18" />
            <circle cx="716" cy="598" r="20" {...line} strokeWidth="18" />
          </>
        ) : (
          <path d="M518 576 L518 616 M716 576 L716 616" {...line} />
        )}
      </motion.g>
      <motion.path
        d="M496 584 L536 600 L496 616 M738 584 L698 600 L738 616"
        {...line}
        strokeWidth="18"
        initial={false}
        animate={{ opacity: hiding ? 1 : 0 }}
        transition={{ duration: 0.15 }}
      />
      <motion.path
        d="M492 612 Q518 576 544 612 M690 612 Q716 576 742 612"
        {...line}
        initial={false}
        animate={{ opacity: happy ? 1 : 0, y: happy ? 0 : 10 }}
        transition={SNAP}
      />
    </motion.g>
  );

  const bangs = (
    <motion.g
      style={{ transformBox: "fill-box", originX: "0%", originY: "100%" }}
      initial={false}
      animate={peek ? { scale: bang ? 1 : 0, opacity: bang ? 1 : 0 } : { scale: [1, 1.15, 1] }}
      transition={peek ? { type: "spring", stiffness: 600, damping: 14 } : { duration: 0.6, repeat: Infinity, repeatDelay: 3.4 }}
    >
      <path d={BANG_1} {...line} strokeWidth="30" />
      <path d={BANG_2} {...line} strokeWidth="26" />
    </motion.g>
  );

  return (
    <svg
      viewBox={viewBox}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      onClick={onClick}
      style={{ overflow: "visible", cursor: onClick ? "pointer" : undefined }}
    >
      <defs>
        <filter id={`crayon-${uid}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" />
        </filter>
      </defs>

      <g filter={`url(#crayon-${uid})`}>
        <motion.g
          style={{ transformBox: "view-box", originX: "630px", originY: peek ? "790px" : "700px" }}
          animate={headAnim}
        >
          <motion.g
            animate={reduce || peek ? {} : { y: [0, -6, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          >
            {peek && <path d={HEAD_FILL} fill={paper} />}
            <path d={EAR_L} {...line} />
            <path d={BROW} {...line} />
            <path d={EAR_R} {...line} />
            {peek && <path d={`${CHEEK_L} ${CHEEK_R}`} {...line} />}
            <path d={WHISKERS} {...line} strokeWidth="18" />
            {eyes}
            <path d={`${LENS_L} ${LENS_R}`} {...line} strokeWidth="24" />
            <path d={GLASS_BITS} {...line} strokeWidth="24" />
            <path d={NOSE} {...line} strokeWidth="18" />
            {peek && (
              <motion.g
                initial={false}
                animate={{ opacity: hiding || mood === "peeking" ? 1 : 0 }}
                transition={{ duration: 0.25 }}
                stroke="#f08aa0"
                strokeWidth="12"
                strokeLinecap="round"
              >
                <path d="M404 690 L424 670 M430 694 L450 674 M790 694 L810 674 M816 690 L836 670" />
              </motion.g>
            )}
          </motion.g>
          {bangs}
        </motion.g>

        {peek ? (
          <>
            {[EDGE_L, EDGE_R].map((edge, i) => (
              <Paw
                key={i}
                target={p.paws ? p.paws[i] : edge}
                raised={Boolean(p.paws)}
                tremble={hiding}
                line={line}
                paper={paper}
                delay={p.paws ? i * 0.07 : 0}
                reduce={reduce}
              />
            ))}
          </>
        ) : (
          <motion.g
            animate={reduce ? {} : { y: [0, -4, 0], rotate: [0, -0.6, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
            style={{ transformBox: "view-box", originX: "630px", originY: "900px" }}
          >
            <path d={BOOK_FILL} fill={paper} />
            <path d={BOOK} {...line} strokeWidth="20" />
            <path d={PAW(332, 860)} {...line} fill={paper} strokeWidth="20" />
            <path d={PAW(896, 860, -1)} {...line} fill={paper} strokeWidth="20" />
          </motion.g>
        )}
      </g>
    </svg>
  );
}
