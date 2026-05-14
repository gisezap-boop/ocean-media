import { useEffect, useRef, useState } from 'react'

// 생명체가 화면에 등장하는 시간 (ms)
const VISIBLE_MS = 10000
const FADE_OUT_MS = 2000

export default function Creature({ data, onExpire }) {
  const { id, name, imageUrl, position, drift } = data
  const audioRef = useRef(null)
  const [phase, setPhase] = useState('appearing') // appearing -> visible -> leaving

  useEffect(() => {
    // 등장 시 사운드 재생: 첫 재생 끝난 후 1초 뒤 두 번째 재생
    let timers = []
    let secondAudio = null

    if (data.soundData) {
      try {
        const audio = new Audio(data.soundData)
        audio.volume = 0.85
        audioRef.current = audio

        // 첫 번째 재생이 끝나면 1초 뒤 두 번째 재생
        audio.onended = () => {
          const t = setTimeout(() => {
            secondAudio = new Audio(data.soundData)
            secondAudio.volume = 0.85
            secondAudio.play().catch(() => {})
          }, 1000)
          timers.push(t)
        }

        audio.play().catch(err => {
          console.warn('audio play 실패 (자동재생 정책):', err)
          // play 실패 시에도 onended가 안 발생하므로 fallback 타이머
          const t = setTimeout(() => {
            secondAudio = new Audio(data.soundData)
            secondAudio.volume = 0.85
            secondAudio.play().catch(() => {})
          }, 4000)
          timers.push(t)
        })
      } catch (err) {
        console.warn('audio init 실패:', err)
      }
    }

    // 다음 프레임에서 visible 상태로 전환 → 페이드인 트리거
    const t1 = setTimeout(() => setPhase('visible'), 50)
    timers.push(t1)

    // 일정 시간 후 페이드아웃 시작
    const t3 = setTimeout(() => setPhase('leaving'), VISIBLE_MS)
    timers.push(t3)

    // 페이드아웃 후 제거
    const t4 = setTimeout(() => onExpire?.(id), VISIBLE_MS + FADE_OUT_MS)
    timers.push(t4)

    return () => {
      timers.forEach(clearTimeout)
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.onended = null
        audioRef.current = null
      }
      if (secondAudio) {
        secondAudio.pause()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const opacity = phase === 'appearing' ? 0 : phase === 'leaving' ? 0 : 1
  const scale = phase === 'appearing' ? 0.7 : 1

  return (
    <div
      style={{
        position: 'absolute',
        left: position.x + '%',
        top: position.y + '%',
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        transition: `opacity ${phase === 'leaving' ? FADE_OUT_MS : 1600}ms ease, transform 1.8s ease`,
        pointerEvents: 'none',
        willChange: 'opacity, transform',
      }}
    >
      <div
        style={{
          animation: `drift-${drift.id} ${drift.duration}s ease-in-out infinite alternate`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1rem',
        }}
      >
        <img
          src={imageUrl}
          alt={name}
          style={{
            maxWidth: 'min(360px, 32vw)',
            maxHeight: 'min(360px, 32vh)',
            filter: 'drop-shadow(0 0 30px rgba(93, 217, 255, 0.35)) drop-shadow(0 0 60px rgba(125, 249, 255, 0.15))',
            userSelect: 'none',
          }}
          draggable={false}
        />
        <div
          style={{
            padding: '0.4rem 1.2rem',
            background: 'rgba(2, 8, 18, 0.5)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(125, 249, 255, 0.25)',
            color: 'var(--bio-aqua)',
            fontFamily: 'var(--font-display)',
            fontSize: '1.4rem',
            fontStyle: 'italic',
            letterSpacing: '0.05em',
          }}
        >
          {name}
        </div>
      </div>

      {/* 개별 부유 애니메이션 키프레임 - 생명체마다 다르게 */}
      <style>{`
        @keyframes drift-${drift.id} {
          0% { transform: translate(${drift.x1}px, ${drift.y1}px) rotate(${drift.r1}deg); }
          100% { transform: translate(${drift.x2}px, ${drift.y2}px) rotate(${drift.r2}deg); }
        }
      `}</style>
    </div>
  )
}
