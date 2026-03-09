import { useState, useRef, useEffect, useCallback, forwardRef, type FC } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useSpring,
  type MotionValue,
} from 'framer-motion';
import {
  HomeIcon, SearchIcon, UserIcon,
  SunIcon, MoonIcon, PlusIcon,
  BellIcon, SettingsIcon,
} from './icons';
import './FloatingToolbar.css';

export type ToolbarVariant = 'chrome' | 'monolith' | 'luxe' | 'fab' | 'nebula';

interface FloatingToolbarProps {
  variant?: ToolbarVariant;
}

const navItems = [
  { id: 'home', Icon: HomeIcon, label: 'Home' },
  { id: 'search', Icon: SearchIcon, label: 'Search' },
  { id: 'user', Icon: UserIcon, label: 'User' },
] as const;

const BTN_SIZE = 50;
const MAG_SIZE = 68;
const MAG_DISTANCE = 140;

const bouncySpring = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 18,
  mass: 0.8,
};

const indicatorSpring = {
  stiffness: 380,
  damping: 26,
  mass: 0.6,
};

/* ============================================
   Main component
   ============================================ */

const FloatingToolbar: FC<FloatingToolbarProps> = ({ variant = 'luxe' }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDark, setIsDark] = useState(true);
  const [fabExpanded, setFabExpanded] = useState(false);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<(HTMLElement | null)[]>([]);

  const isVertical = variant === 'monolith';
  const isSilver = variant === 'chrome';
  const isFab = variant === 'fab';
  const hasMagnification = variant === 'chrome' || variant === 'monolith' || variant === 'luxe';

  // Mouse tracking for dock magnification
  const mousePos = useMotionValue(Infinity);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!hasMagnification) return;
      mousePos.set(isVertical ? e.clientY : e.clientX);
    },
    [isVertical, mousePos, hasMagnification]
  );

  const handleMouseLeave = useCallback(() => {
    mousePos.set(Infinity);
  }, [mousePos]);

  // Indicator position tracking — fixed size, centered on active button
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const indX = useSpring(rawX, indicatorSpring);
  const indY = useSpring(rawY, indicatorSpring);

  // Continuously track active button center (handles magnification width changes)
  useEffect(() => {
    let rafId: number;
    const track = () => {
      const btn = btnRefs.current[activeIndex];
      const toolbar = toolbarRef.current;
      if (btn && toolbar) {
        const tr = toolbar.getBoundingClientRect();
        const br = btn.getBoundingClientRect();
        // Center the fixed-size indicator on the button
        if (isVertical) {
          rawX.set(br.left - tr.left);
          rawY.set(br.top - tr.top + (br.height - BTN_SIZE) / 2);
        } else {
          rawX.set(br.left - tr.left + (br.width - BTN_SIZE) / 2);
          rawY.set(br.top - tr.top);
        }
      }
      rafId = requestAnimationFrame(track);
    };
    rafId = requestAnimationFrame(track);
    return () => cancelAnimationFrame(rafId);
  }, [activeIndex, rawX, rawY, isVertical]);

  const plateColor = isSilver
    ? 'rgba(18, 18, 22, 0.95)'
    : 'rgba(22, 22, 24, 0.95)';

  const gradientClass = isSilver
    ? 'indicator-gradient indicator-gradient--silver'
    : 'indicator-gradient indicator-gradient--gold';

  // Shared indicator JSX
  const indicatorEl = (
    <>
      <motion.div
        className="indicator-glow"
        style={{ left: indX, top: indY, width: BTN_SIZE, height: BTN_SIZE }}
      />
      <motion.div
        className="indicator-clip"
        style={{ left: indX, top: indY, width: BTN_SIZE, height: BTN_SIZE }}
      >
        <div className={gradientClass} />
        <div className="indicator-plate" style={{ background: plateColor }} />
      </motion.div>
    </>
  );

  /* ---------- FAB variant ---------- */
  if (isFab) {
    return (
      <div className="toolbar-scene toolbar-scene--fab">
        <div className="fab-wrapper">
          {/* Sub-dock expanding upward */}
          <AnimatePresence>
            {fabExpanded && (
              <motion.div
                key="fab-subdock"
                className="fab-subdock"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="fab-subdock-inner">
                  <button className="nav-btn subdock-btn" aria-label="Settings">
                    <SettingsIcon />
                  </button>

                  <div className="nav-divider fab-divider" />

                  <button className="nav-btn subdock-btn" aria-label="Notifications">
                    <BellIcon />
                  </button>

                  <div className="nav-divider fab-divider" />

                  <motion.button
                    className="theme-toggle subdock-toggle"
                    onClick={() => setIsDark(!isDark)}
                    whileTap={{ scale: 1.25 }}
                    transition={bouncySpring}
                  >
                    <ThemeIconSwitch isDark={isDark} />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main dock */}
          <motion.div
            className={`floating-toolbar fab-toolbar${fabExpanded ? ' fab-toolbar--expanded' : ''}`}
            ref={toolbarRef}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {indicatorEl}

            {navItems.map((item, i) => (
              <StaticNavButton
                key={item.id}
                item={item}
                index={i}
                isActive={activeIndex === i}
                onClick={() => setActiveIndex(i)}
                ref={(el) => { btnRefs.current[i] = el; }}
              />
            ))}

            <div className="nav-divider" />

            {/* Action button (opens sub-dock) */}
            <motion.button
              className="fab-trigger"
              onClick={() => setFabExpanded(!fabExpanded)}
              animate={{ rotate: fabExpanded ? 45 : 0 }}
              transition={bouncySpring}
            >
              <PlusIcon />
            </motion.button>
          </motion.div>
        </div>
      </div>
    );
  }

  /* ---------- Standard variants ---------- */
  const NavButton = hasMagnification ? DockNavButton : StaticNavButton;

  return (
    <div className={`toolbar-scene toolbar-scene--${variant}`}>
      <motion.div
        className={`floating-toolbar${isVertical ? ' floating-toolbar--vertical' : ''}`}
        ref={toolbarRef}
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {indicatorEl}

        {navItems.map((item, i) => (
          <NavButton
            key={item.id}
            item={item}
            index={i}
            isActive={activeIndex === i}
            mousePos={mousePos}
            isVertical={isVertical}
            onClick={() => setActiveIndex(i)}
            ref={(el) => { btnRefs.current[i] = el; }}
          />
        ))}

        <div className="nav-divider" />

        <motion.button
          className="theme-toggle"
          onClick={() => setIsDark(!isDark)}
          whileTap={{ scale: 1.25 }}
          transition={bouncySpring}
        >
          <ThemeIconSwitch isDark={isDark} />
        </motion.button>
      </motion.div>
    </div>
  );
};

/* ============================================
   Dock-magnified nav button
   Horizontal: only WIDTH grows (height fixed)
   Vertical:   only HEIGHT grows (width fixed)
   ============================================ */

interface NavButtonProps {
  item: (typeof navItems)[number];
  index: number;
  isActive: boolean;
  mousePos?: MotionValue<number>;
  isVertical?: boolean;
  onClick: () => void;
}

const DockNavButton = forwardRef<HTMLElement, NavButtonProps>(
  ({ item, index, isActive, mousePos, isVertical = false, onClick }, forwardedRef) => {
    const localRef = useRef<HTMLButtonElement>(null);

    const mergeRef = useCallback(
      (el: HTMLButtonElement | null) => {
        localRef.current = el;
        if (typeof forwardedRef === 'function') forwardedRef(el);
        else if (forwardedRef) (forwardedRef as React.MutableRefObject<HTMLElement | null>).current = el;
      },
      [forwardedRef]
    );

    const defaultMouse = useMotionValue(Infinity);
    const mouse = mousePos ?? defaultMouse;

    const distance = useTransform(mouse, (val: number) => {
      const el = localRef.current;
      if (!el) return Infinity;
      const bounds = el.getBoundingClientRect();
      const center = isVertical
        ? bounds.top + bounds.height / 2
        : bounds.left + bounds.width / 2;
      return val - center;
    });

    const magRaw = useTransform(
      distance,
      [-MAG_DISTANCE, 0, MAG_DISTANCE],
      [BTN_SIZE, MAG_SIZE, BTN_SIZE]
    );

    const mag = useSpring(magRaw, {
      mass: 0.1,
      stiffness: 150,
      damping: 12,
    });

    // Only the "long axis" grows: width for horizontal, height for vertical
    const styleObj = isVertical
      ? { width: BTN_SIZE, height: mag }
      : { width: mag, height: BTN_SIZE };

    return (
      <>
        {index > 0 && <div className="nav-divider" />}
        <motion.button
          ref={mergeRef}
          className={`nav-btn nav-btn--dock${isActive ? ' active' : ''}`}
          style={styleObj}
          onClick={onClick}
          aria-label={item.label}
        >
          <item.Icon />
        </motion.button>
      </>
    );
  }
);

DockNavButton.displayName = 'DockNavButton';

/* ============================================
   Static nav button (no magnification)
   ============================================ */

const StaticNavButton = forwardRef<HTMLElement, NavButtonProps>(
  ({ item, index, isActive, onClick }, forwardedRef) => {
    return (
      <>
        {index > 0 && <div className="nav-divider" />}
        <button
          ref={forwardedRef as React.Ref<HTMLButtonElement>}
          className={`nav-btn${isActive ? ' active' : ''}`}
          onClick={onClick}
          aria-label={item.label}
        >
          <item.Icon />
        </button>
      </>
    );
  }
);

StaticNavButton.displayName = 'StaticNavButton';

/* ============================================
   Theme icon crossfade
   ============================================ */

const ThemeIconSwitch: FC<{ isDark: boolean }> = ({ isDark }) => (
  <div className="theme-icon-wrapper">
    <AnimatePresence mode="wait" initial={false}>
      {isDark ? (
        <motion.div
          key="moon"
          initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
          transition={{ duration: 0.25 }}
        >
          <MoonIcon />
        </motion.div>
      ) : (
        <motion.div
          key="sun"
          initial={{ opacity: 0, rotate: 90, scale: 0.5 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: -90, scale: 0.5 }}
          transition={{ duration: 0.25 }}
        >
          <SunIcon />
        </motion.div>
      )}
    </AnimatePresence>
  </div>
);

export default FloatingToolbar;
