import { ReactNode, useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
  type Variants,
} from 'motion/react';

/**
 * Curva orgánica de desaceleración editorial para RAÍZ.
 */
export const BOTANICAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Configuración segura de viewport:
 * amount: 'some' evita que bloques altos en móvil queden ocultos sin disparar.
 */
export const DEFAULT_VIEWPORT = {
  once: true,
  amount: 'some' as const,
  margin: '0px 0px -48px 0px',
};

/**
 * Barra fina superior de progreso de lectura / desplazamiento.
 * Solo anima transform (scaleX) en compositor GPU.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const shouldReduceMotion = useReducedMotion();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) {
    return null;
  }

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[2.5px] origin-left z-50 pointer-events-none bg-gradient-to-r from-[#5A6836] via-[#A18347] to-[#D3E07C]"
    />
  );
}

type RevealVariant = 'up' | 'fade' | 'left' | 'right' | 'scale';

interface ScrollRevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  duration?: number;
  distance?: number;
  className?: string;
  immediate?: boolean;
}

/**
 * Revelado orgánico al entrar en pantalla durante el scroll (o al montar si immediate=true).
 */
export function ScrollReveal({
  children,
  variant = 'up',
  delay = 0,
  duration = 0.65,
  distance = 22,
  className = '',
  immediate = false,
}: ScrollRevealProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const getInitial = () => {
    switch (variant) {
      case 'fade':
        return { opacity: 0 };
      case 'left':
        return { opacity: 0, x: -distance };
      case 'right':
        return { opacity: 0, x: distance };
      case 'scale':
        return { opacity: 0, scale: 0.96, y: 14 };
      case 'up':
      default:
        return { opacity: 0, y: distance };
    }
  };

  const target = { opacity: 1, x: 0, y: 0, scale: 1 };

  if (immediate) {
    return (
      <motion.div
        initial={getInitial()}
        animate={target}
        transition={{ duration, delay, ease: BOTANICAL_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={getInitial()}
      whileInView={target}
      viewport={DEFAULT_VIEWPORT}
      transition={{ duration, delay, ease: BOTANICAL_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ScrollStaggerGroupProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  delayChildren?: number;
}

const staggerContainerVariants = (
  staggerDelay: number,
  delayChildren: number
): Variants => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren: staggerDelay,
      delayChildren,
    },
  },
});

const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: BOTANICAL_EASE,
    },
  },
};

/**
 * Contenedor orquestador de tarjetas o pasos secuenciales al hacer scroll.
 */
export function ScrollStaggerGroup({
  children,
  className = '',
  staggerDelay = 0.09,
  delayChildren = 0.04,
}: ScrollStaggerGroupProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      variants={staggerContainerVariants(staggerDelay, delayChildren)}
      initial="hidden"
      whileInView="visible"
      viewport={DEFAULT_VIEWPORT}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ScrollStaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function ScrollStaggerItem({
  children,
  className = '',
}: ScrollStaggerItemProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
}

interface ScrollParallaxProps {
  children: ReactNode;
  offset?: number;
  scaleRange?: [number, number];
  className?: string;
}

/**
 * Profundidad orgánica continua ligada a la posición del scroll.
 * Solo transforma `translateY` y opcionalmente `scale`.
 */
export function ScrollParallax({
  children,
  offset = 24,
  scaleRange,
  className = '',
}: ScrollParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });

  const y = useTransform(smoothProgress, [0, 1], [-offset, offset]);
  const scale = useTransform(
    smoothProgress,
    [0, 1],
    scaleRange ?? [1, 1]
  );

  if (shouldReduceMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={scaleRange ? { y, scale } : { y }}
        className="w-full h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

interface ScrollLineDrawProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
  delay?: number;
  duration?: number;
}

/**
 * Trazo lineal editorial que se dibuja al entrar en pantalla.
 */
export function ScrollLineDraw({
  className = '',
  orientation = 'horizontal',
  delay = 0.1,
  duration = 0.75,
}: ScrollLineDrawProps) {
  const shouldReduceMotion = useReducedMotion();

  if (shouldReduceMotion) {
    return <div className={className} aria-hidden="true" />;
  }

  return (
    <motion.div
      aria-hidden="true"
      initial={orientation === 'horizontal' ? { scaleX: 0 } : { scaleY: 0 }}
      whileInView={orientation === 'horizontal' ? { scaleX: 1 } : { scaleY: 1 }}
      viewport={DEFAULT_VIEWPORT}
      transition={{ duration, delay, ease: BOTANICAL_EASE }}
      className={`${orientation === 'horizontal' ? 'origin-left' : 'origin-top'} ${className}`}
    />
  );
}

interface ScrollBrushStrokeProps {
  d: string;
  viewBox: string;
  strokeWidth?: number;
  className?: string;
  delay?: number;
}

/**
 * Trazo SVG tipo pincel orgánico que se dibuja suavemente al llegar a él con el scroll.
 */
export function ScrollBrushStroke({
  d,
  viewBox,
  strokeWidth = 4.5,
  className = '',
  delay = 0.2,
}: ScrollBrushStrokeProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg
      className={className}
      viewBox={viewBox}
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {shouldReduceMotion ? (
        <path
          d={d}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      ) : (
        <motion.path
          d={d}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0.4 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={DEFAULT_VIEWPORT}
          transition={{ duration: 0.85, delay, ease: BOTANICAL_EASE }}
        />
      )}
    </svg>
  );
}
