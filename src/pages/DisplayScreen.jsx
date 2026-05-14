import { useEffect, useState, useRef } from 'react'
import { subscribeNewCreatures } from '../lib/firebase.js'
import Creature from '../components/Creature.jsx'
import UnderwaterScenery from '../components/UnderwaterScenery.jsx'

const MAX_VISIBLE = 5

export default function DisplayScreen() {
  const [creatures, setCreatures] = useState([])
  const [announcement, setAnnouncement] = useState(null)
  const [audioUnlocked, setAudioUnlocked] = useState(false)
  const idCounterRef = useRef(0)

  // Firebase 새 생명체 구독
  useEffect(() => {
    const unsub = subscribeNewCreatures((raw) => {
      idCounterRef.current += 1
      const id = `${raw.id}-${idCounterRef.current}` // 고유 키 보장

      // 등장 위치 랜덤 (가장자리 여백 두고, 바닥 산호 영역은 피함)
      const position = {
        x: 15 + Math.random() * 70, // 15% ~ 85%
        y: 20 + Math.random() * 50, // 20% ~ 70% (바닥 산호 위쪽까지만)
      }

      // 부유 애니메이션 파라미터 - 더 큰 움직임으로 살아있는 느낌
      const drift = {
        id: id.replace(/[^a-zA-Z0-9]/g, '_'),
        duration: 5 + Math.random() * 3,
        x1: (Math.random() - 0.5) * 40,
        y1: -10 - Math.random() * 15,   // 위로 살짝
        r1: (Math.random() - 0.5) * 8,
        x2: (Math.random() - 0.5) * 40,
        y2: 10 + Math.random() * 15,    // 아래로 살짝
        r2: (Math.random() - 0.5) * 8,
      }

      const newCreature = { ...raw, id, position, drift }

      setCreatures(prev => {
        const next = [...prev, newCreature]
        if (next.length > MAX_VISIBLE) next.shift()
        return next
      })

      // 등장 안내 멘트
      setAnnouncement({ name: raw.name, key: id })
      setTimeout(() => {
        setAnnouncement(curr => (curr?.key === id ? null : curr))
      }, 4500)
    })
    return () => unsub()
  }, [])

  function removeCreature(id) {
    setCreatures(prev => prev.filter(c => c.id !== id))
  }

  // 자동재생 정책 우회: 첫 클릭으로 오디오 컨텍스트 해제
  function unlockAudio() {
    try {
      const silent = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAVFYAAFRWAAABAAgAZGF0YQAAAAA=')
      silent.play().catch(() => {})
    } catch (_) {}
    setAudioUnlocked(true)
  }

  return (
    <div style={styles.root} onClick={!audioUnlocked ? unlockAudio : undefined}>
      {/* 심해 그라데이션 배경 */}
      <div style={styles.abyssBg} />

      {/* 미세 입자(플랑크톤) - 글로벌 효과 */}
      <div className="particles" />

      {/* 바닷속 풍경 - 미역, 산호, 부유물, 광선 */}
      <UnderwaterScenery />

      {/* 그레인 오버레이 */}
      <div className="grain" />

      <div className="layer">
        {/* 상단 제목 - 항상 표시 */}
        <header style={styles.header}>
          <div style={styles.titleBar}>
            <span style={styles.titleBracket}>[</span>
            <span style={styles.titleText}>심해의 미지 생명체를 밝혀라!</span>
            <span style={styles.titleBracket}>]</span>
          </div>
          <div className="label" style={styles.titleSub}>
            Interactive Ocean Media · Live Observation
          </div>
        </header>

        {/* 생명체들 */}
        <div style={styles.stage}>
          {creatures.map(c => (
            <Creature key={c.id} data={c} onExpire={removeCreature} />
          ))}
        </div>

        {/* 등장 멘트 */}
        {announcement && (
          <div style={styles.announcement} className="fade-in" key={announcement.key}>
            <div className="label" style={{ marginBottom: '0.5rem' }}>새로운 발견</div>
            <div style={styles.announcementText}>
              심해 생명체 <span style={styles.announcementName}>『{announcement.name}』</span> 가(이) 등장했습니다
            </div>
          </div>
        )}

        {/* 오디오 잠금 해제 안내 (최초 1회) */}
        {!audioUnlocked && (
          <div style={styles.unlockHint}>
            <div className="label" style={{ marginBottom: '0.6rem' }}>Click to begin</div>
            <div style={styles.unlockTitle} className="title-display">
              심해에 진입하려면 화면을 한 번 눌러주세요
            </div>
            <div style={styles.unlockSub}>
              브라우저 오디오 자동재생 정책 때문이에요. 클릭 후 F11로 전체화면을 켜주세요.
            </div>
          </div>
        )}

        {/* 우측 하단 상태 표시 */}
        <div style={styles.status}>
          <span style={styles.statusDot} />
          <span style={styles.statusText}>
            관측 중 · {creatures.length}/{MAX_VISIBLE}
          </span>
        </div>
      </div>
    </div>
  )
}

const styles = {
  root: {
    position: 'fixed',
    inset: 0,
    width: '100vw',
    height: '100vh',
    overflow: 'hidden',
    cursor: 'default',
    background: '#000',
  },
  // 강화된 심해 그라데이션
  abyssBg: {
    position: 'absolute',
    inset: 0,
    background: `
      radial-gradient(ellipse at 50% -10%, rgba(35, 95, 145, 0.5) 0%, transparent 50%),
      radial-gradient(ellipse at 20% 30%, rgba(20, 60, 100, 0.3) 0%, transparent 55%),
      radial-gradient(ellipse at 80% 50%, rgba(60, 30, 110, 0.18) 0%, transparent 60%),
      linear-gradient(180deg,
        #0a2540 0%,
        #061a30 30%,
        #02101e 55%,
        #010810 80%,
        #000508 100%)
    `,
    zIndex: 0,
  },
  header: {
    position: 'absolute',
    top: '1.5rem',
    left: '50%',
    transform: 'translateX(-50%)',
    textAlign: 'center',
    zIndex: 10,
    pointerEvents: 'none',
  },
  titleBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4em',
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(1.1rem, 1.8vw, 1.6rem)',
    fontStyle: 'italic',
    fontWeight: 400,
    color: 'var(--bio-aqua)',
    letterSpacing: '0.05em',
    textShadow: '0 0 20px rgba(125, 249, 255, 0.4)',
    marginBottom: '0.3rem',
  },
  titleBracket: {
    color: 'rgba(125, 249, 255, 0.5)',
    fontWeight: 300,
  },
  titleText: {},
  titleSub: {
    fontSize: '0.65rem',
    color: 'var(--ink-faint)',
    letterSpacing: '0.35em',
  },
  stage: {
    position: 'absolute',
    inset: 0,
    zIndex: 5, // 풍경(1-2) 위, 헤더(10) 아래
  },
  announcement: {
    position: 'absolute',
    top: '8rem',
    left: '50%',
    transform: 'translateX(-50%)',
    textAlign: 'center',
    padding: '1.2rem 2.5rem',
    background: 'rgba(2, 8, 18, 0.5)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(125, 249, 255, 0.25)',
    pointerEvents: 'none',
    zIndex: 12,
  },
  announcementText: {
    fontFamily: 'var(--font-display)',
    fontSize: 'clamp(1.4rem, 3vw, 2.2rem)',
    color: 'var(--ink)',
    fontStyle: 'italic',
    fontWeight: 300,
  },
  announcementName: {
    color: 'var(--bio-aqua)',
    fontStyle: 'normal',
    fontWeight: 500,
    textShadow: '0 0 20px rgba(125, 249, 255, 0.5)',
  },
  unlockHint: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    padding: '2rem',
    background: 'rgba(2, 8, 18, 0.7)',
    backdropFilter: 'blur(20px)',
    zIndex: 100,
    cursor: 'pointer',
  },
  unlockTitle: {
    fontSize: 'clamp(1.6rem, 4vw, 2.8rem)',
    color: '#fff',
    marginBottom: '0.8rem',
  },
  unlockSub: {
    color: 'var(--ink-faint)',
    fontSize: '0.9rem',
    fontFamily: 'var(--font-mono)',
  },
  status: {
    position: 'absolute',
    bottom: '1.5rem',
    right: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    color: 'var(--ink-faint)',
    letterSpacing: '0.15em',
    textTransform: 'uppercase',
    zIndex: 10,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: 'var(--bio-aqua)',
    boxShadow: '0 0 8px var(--bio-aqua)',
    animation: 'pulse 2s ease-in-out infinite',
  },
  statusText: {},
}
