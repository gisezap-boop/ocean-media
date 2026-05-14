// 바닷속 풍경 컴포넌트
// 배경에 미역, 산호 실루엣과 떠다니는 부유물(marine snow)을 그려
// "바닷속이다"라는 분위기를 즉시 전달합니다.

const SEAWEED = [
  { x: 3,  h: 320, sway: 5.5, delay: 0,    opacity: 0.55, hue: 'cyan' },
  { x: 11, h: 240, sway: 4.2, delay: 0.6,  opacity: 0.45, hue: 'cyan' },
  { x: 19, h: 280, sway: 6.0, delay: 1.1,  opacity: 0.50, hue: 'violet' },
  { x: 27, h: 200, sway: 4.8, delay: 0.3,  opacity: 0.40, hue: 'cyan' },
  { x: 36, h: 300, sway: 5.2, delay: 0.9,  opacity: 0.55, hue: 'cyan' },
  { x: 45, h: 260, sway: 4.5, delay: 0.2,  opacity: 0.45, hue: 'violet' },
  { x: 54, h: 220, sway: 5.8, delay: 1.4,  opacity: 0.40, hue: 'cyan' },
  { x: 63, h: 340, sway: 6.2, delay: 0.5,  opacity: 0.55, hue: 'cyan' },
  { x: 72, h: 240, sway: 4.7, delay: 1.0,  opacity: 0.45, hue: 'cyan' },
  { x: 81, h: 280, sway: 5.5, delay: 0.7,  opacity: 0.50, hue: 'violet' },
  { x: 89, h: 260, sway: 4.3, delay: 0.4,  opacity: 0.45, hue: 'cyan' },
  { x: 96, h: 220, sway: 5.0, delay: 1.2,  opacity: 0.40, hue: 'cyan' },
]

// 큰 부유물(marine snow) - 천천히 위→아래로 떠다님
const SNOW = Array.from({ length: 25 }).map((_, i) => ({
  id: i,
  left: Math.random() * 100,
  size: 2 + Math.random() * 3,
  duration: 25 + Math.random() * 35,
  delay: -Math.random() * 60,
  opacity: 0.3 + Math.random() * 0.5,
}))

export default function UnderwaterScenery() {
  return (
    <div style={styles.container}>
      {/* 위에서 내려오는 광선 (라이트 셰프트) */}
      <div style={styles.lightShaft1} />
      <div style={styles.lightShaft2} />
      <div style={styles.lightShaft3} />

      {/* 부유물 (marine snow) */}
      <div style={styles.snowLayer}>
        {SNOW.map(s => (
          <span
            key={s.id}
            style={{
              position: 'absolute',
              left: `${s.left}%`,
              top: '-5%',
              width: s.size,
              height: s.size,
              borderRadius: '50%',
              background: 'rgba(180, 230, 255, 0.7)',
              boxShadow: '0 0 6px rgba(125, 249, 255, 0.6)',
              opacity: s.opacity,
              animation: `snowfall ${s.duration}s linear ${s.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* 바닥 산호/암초 실루엣 */}
      <svg
        style={styles.coral}
        viewBox="0 0 1920 240"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="coralGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(3, 22, 42, 0.4)" />
            <stop offset="100%" stopColor="rgba(2, 8, 18, 0.95)" />
          </linearGradient>
          <linearGradient id="coralGrad2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(10, 42, 74, 0.3)" />
            <stop offset="100%" stopColor="rgba(2, 8, 18, 0.8)" />
          </linearGradient>
        </defs>

        {/* 뒷줄 - 흐릿한 먼 산호 */}
        <path
          d="M 0 240 L 0 180
             Q 80 160, 160 175 Q 240 145, 320 170
             Q 400 130, 480 165 Q 560 155, 640 140
             Q 720 175, 800 150 Q 880 160, 960 135
             Q 1040 170, 1120 155 Q 1200 130, 1280 165
             Q 1360 150, 1440 175 Q 1520 145, 1600 170
             Q 1680 155, 1760 175 Q 1840 160, 1920 180
             L 1920 240 Z"
          fill="url(#coralGrad2)"
        />

        {/* 앞줄 - 진한 가까운 산호 */}
        <path
          d="M 0 240 L 0 215
             Q 60 195, 120 210 Q 180 180, 250 205 Q 310 220, 360 195
             Q 420 175, 480 200 Q 540 215, 590 195 Q 650 175, 720 200
             Q 780 220, 840 195 Q 900 175, 970 200 Q 1030 220, 1090 200
             Q 1150 180, 1220 205 Q 1280 220, 1340 195 Q 1400 175, 1470 200
             Q 1530 220, 1590 200 Q 1660 175, 1730 200 Q 1790 220, 1860 200
             Q 1900 195, 1920 210 L 1920 240 Z"
          fill="url(#coralGrad)"
        />

        {/* 산호 가시 - 가지처럼 솟은 디테일 */}
        <g fill="rgba(2, 8, 18, 0.85)">
          <path d="M 220 200 Q 215 175, 222 155 Q 218 140, 230 150 Q 240 130, 235 155 Q 245 170, 232 195 Z" />
          <path d="M 580 200 Q 575 170, 583 145 Q 590 125, 600 145 Q 605 165, 595 195 Z" />
          <path d="M 980 200 Q 975 180, 982 160 Q 990 140, 1000 165 Q 1008 185, 998 198 Z" />
          <path d="M 1400 195 Q 1395 165, 1405 145 Q 1418 125, 1425 150 Q 1430 175, 1418 195 Z" />
          <path d="M 1720 200 Q 1718 175, 1725 155 Q 1735 145, 1742 165 Q 1748 185, 1735 198 Z" />
        </g>
      </svg>

      {/* 미역(켈프) 줄기들 */}
      {SEAWEED.map((s, i) => (
        <SeaweedStrand key={i} index={i} {...s} />
      ))}

      {/* 키프레임 정의 (한 번만) */}
      <style>{`
        @keyframes snowfall {
          0%   { transform: translateY(0)        translateX(0); opacity: 0; }
          10%  { opacity: var(--op, 0.6); }
          90%  { opacity: var(--op, 0.6); }
          100% { transform: translateY(115vh)    translateX(40px); opacity: 0; }
        }
      `}</style>
    </div>
  )
}

function SeaweedStrand({ x, h, sway, delay, opacity, hue, index }) {
  const strokeMid = hue === 'violet'
    ? 'rgba(164, 140, 255, 0.18)'
    : 'rgba(125, 249, 255, 0.18)'
  const strokeDark = 'rgba(2, 8, 18, 0.9)'

  // 미역 줄기 경로 (살짝 다른 모양)
  const variant = index % 3
  const path = variant === 0
    ? `M 20 ${h} Q 14 ${h*0.75}, 22 ${h*0.55} Q 30 ${h*0.35}, 18 ${h*0.18} Q 12 ${h*0.05}, 22 0`
    : variant === 1
    ? `M 20 ${h} Q 26 ${h*0.78}, 16 ${h*0.58} Q 8 ${h*0.38}, 22 ${h*0.20} Q 30 ${h*0.08}, 18 0`
    : `M 20 ${h} Q 16 ${h*0.72}, 24 ${h*0.50} Q 14 ${h*0.30}, 22 ${h*0.12} Q 26 ${h*0.04}, 20 0`

  return (
    <div
      style={{
        position: 'absolute',
        bottom: '0',
        left: `${x}%`,
        width: 40,
        height: h,
        transformOrigin: '50% 100%',
        animation: `seaweed-${index} ${sway}s ease-in-out ${delay}s infinite alternate`,
        opacity,
        pointerEvents: 'none',
      }}
    >
      <svg width="40" height={h} viewBox={`0 0 40 ${h}`} preserveAspectRatio="none">
        {/* 어두운 본체 */}
        <path d={path} stroke={strokeDark} strokeWidth="7" fill="none" strokeLinecap="round" />
        {/* 살짝 빛나는 가장자리 */}
        <path d={path} stroke={strokeMid} strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* 잎사귀 디테일 (3-4개) */}
        {variant === 0 && (
          <>
            <ellipse cx="14" cy={h*0.6} rx="8" ry="3" fill={strokeDark} opacity="0.7" transform={`rotate(-30 14 ${h*0.6})`} />
            <ellipse cx="28" cy={h*0.4} rx="9" ry="3.5" fill={strokeDark} opacity="0.7" transform={`rotate(25 28 ${h*0.4})`} />
            <ellipse cx="16" cy={h*0.18} rx="7" ry="2.8" fill={strokeDark} opacity="0.7" transform={`rotate(-20 16 ${h*0.18})`} />
          </>
        )}
        {variant === 1 && (
          <>
            <ellipse cx="26" cy={h*0.65} rx="8" ry="3" fill={strokeDark} opacity="0.7" transform={`rotate(30 26 ${h*0.65})`} />
            <ellipse cx="12" cy={h*0.45} rx="8" ry="3" fill={strokeDark} opacity="0.7" transform={`rotate(-25 12 ${h*0.45})`} />
            <ellipse cx="24" cy={h*0.22} rx="6" ry="2.5" fill={strokeDark} opacity="0.7" transform={`rotate(20 24 ${h*0.22})`} />
          </>
        )}
        {variant === 2 && (
          <>
            <ellipse cx="16" cy={h*0.55} rx="7" ry="2.5" fill={strokeDark} opacity="0.7" transform={`rotate(-25 16 ${h*0.55})`} />
            <ellipse cx="28" cy={h*0.35} rx="7" ry="2.5" fill={strokeDark} opacity="0.7" transform={`rotate(20 28 ${h*0.35})`} />
          </>
        )}
      </svg>
      <style>{`
        @keyframes seaweed-${index} {
          0%   { transform: rotate(-${3 + (index % 3)}deg) translateX(-2px); }
          100% { transform: rotate(${3 + (index % 3)}deg) translateX(2px); }
        }
      `}</style>
    </div>
  )
}

const styles = {
  container: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
    overflow: 'hidden',
    zIndex: 1,
  },
  coral: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: '100%',
    height: '22vh',
    minHeight: 180,
    zIndex: 2,
  },
  snowLayer: {
    position: 'absolute',
    inset: 0,
    pointerEvents: 'none',
  },
  lightShaft1: {
    position: 'absolute',
    top: '-20%',
    left: '15%',
    width: '12%',
    height: '120%',
    background: 'linear-gradient(180deg, rgba(125, 249, 255, 0.08) 0%, transparent 70%)',
    transform: 'rotate(8deg)',
    filter: 'blur(20px)',
  },
  lightShaft2: {
    position: 'absolute',
    top: '-20%',
    left: '45%',
    width: '18%',
    height: '120%',
    background: 'linear-gradient(180deg, rgba(125, 249, 255, 0.06) 0%, transparent 80%)',
    transform: 'rotate(-5deg)',
    filter: 'blur(30px)',
  },
  lightShaft3: {
    position: 'absolute',
    top: '-20%',
    right: '20%',
    width: '14%',
    height: '120%',
    background: 'linear-gradient(180deg, rgba(164, 140, 255, 0.05) 0%, transparent 75%)',
    transform: 'rotate(6deg)',
    filter: 'blur(25px)',
  },
}
