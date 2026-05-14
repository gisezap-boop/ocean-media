import { useState, useRef, useEffect } from 'react'

const RECORD_DURATION_MS = 3000

export default function AudioRecorder({ onChange }) {
  const [state, setState] = useState('idle') // idle | recording | recorded
  const [progress, setProgress] = useState(0)
  const [audioUrl, setAudioUrl] = useState(null)
  const [error, setError] = useState('')

  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const streamRef = useRef(null)
  const timerRef = useRef(null)
  const startTimeRef = useRef(0)
  const rafRef = useRef(null)

  // 컴포넌트 정리
  useEffect(() => {
    return () => {
      cleanup()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function cleanup() {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
  }

  async function startRecording() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      // 브라우저 호환 mimeType 자동 선택
      const mimeType = pickMimeType()
      const mr = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      mediaRecorderRef.current = mr
      chunksRef.current = []

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      mr.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' })
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)

        // base64 변환 -> 부모에게 전달
        const base64 = await blobToBase64(blob)
        onChange?.(base64)
        cleanup()
        setState('recorded')
      }

      mr.start()
      startTimeRef.current = performance.now()
      setState('recording')
      setProgress(0)

      // 진행률 업데이트
      const tick = () => {
        const elapsed = performance.now() - startTimeRef.current
        const p = Math.min(elapsed / RECORD_DURATION_MS, 1)
        setProgress(p)
        if (p < 1) {
          rafRef.current = requestAnimationFrame(tick)
        }
      }
      rafRef.current = requestAnimationFrame(tick)

      // 3초 후 자동 정지
      timerRef.current = setTimeout(() => {
        if (mr.state === 'recording') mr.stop()
      }, RECORD_DURATION_MS)
    } catch (err) {
      console.error(err)
      setError('마이크 접근 권한이 필요합니다. 브라우저 설정을 확인해주세요.')
      setState('idle')
    }
  }

  function reRecord() {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(null)
    onChange?.(null)
    setState('idle')
    setProgress(0)
  }

  return (
    <div style={styles.wrap}>
      {state === 'idle' && (
        <div style={styles.center}>
          <button onClick={startRecording} style={styles.recordBtn}>
            <div style={styles.recordDot} />
            <span style={styles.recordText}>녹음 시작</span>
          </button>
          <p style={styles.hint}>버튼을 누르고 3초간 울음소리를 녹음하세요</p>
        </div>
      )}

      {state === 'recording' && (
        <div style={styles.center}>
          <div style={styles.recordingVisual}>
            <svg width="160" height="160" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="72" fill="none"
                stroke="rgba(255, 93, 180, 0.2)" strokeWidth="2" />
              <circle cx="80" cy="80" r="72" fill="none"
                stroke="#ff5db4" strokeWidth="2"
                strokeDasharray={`${2 * Math.PI * 72}`}
                strokeDashoffset={`${2 * Math.PI * 72 * (1 - progress)}`}
                transform="rotate(-90 80 80)"
                style={{ transition: 'stroke-dashoffset 0.05s linear' }}
              />
              <circle cx="80" cy="80" r="20" fill="#ff5db4">
                <animate attributeName="r" values="18;24;18" dur="1s" repeatCount="indefinite" />
              </circle>
            </svg>
          </div>
          <p style={styles.recordingText}>
            녹음 중... {((1 - progress) * 3).toFixed(1)}초 남음
          </p>
        </div>
      )}

      {state === 'recorded' && (
        <div style={styles.center}>
          <div style={styles.recordedVisual}>
            <svg width="120" height="120" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="56" fill="none" stroke="var(--bio-aqua)" strokeWidth="2" />
              <path d="M40 60 L55 75 L82 45" stroke="var(--bio-aqua)" strokeWidth="3"
                fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <audio src={audioUrl} controls style={styles.audio} />
          <div style={styles.actions}>
            <button onClick={reRecord} className="btn btn-ghost">
              다시 녹음
            </button>
          </div>
        </div>
      )}

      {error && <p style={styles.error}>{error}</p>}
    </div>
  )
}

function pickMimeType() {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
  ]
  for (const t of candidates) {
    if (window.MediaRecorder && MediaRecorder.isTypeSupported(t)) return t
  }
  return ''
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result) // data:audio/webm;base64,...
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

const styles = {
  wrap: {
    width: '100%',
    minHeight: 280,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.5rem',
  },
  recordBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.8rem',
    padding: '1rem 2.4rem',
    border: '1px solid var(--bio-magenta)',
    background: 'rgba(255, 93, 180, 0.08)',
    color: 'var(--bio-magenta)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.9rem',
    letterSpacing: '0.15em',
    textTransform: 'uppercase',
    transition: 'all 0.3s',
  },
  recordDot: {
    width: 12,
    height: 12,
    borderRadius: '50%',
    background: 'var(--bio-magenta)',
    boxShadow: '0 0 12px var(--bio-magenta)',
  },
  recordText: {},
  hint: {
    fontSize: '0.85rem',
    color: 'var(--ink-faint)',
  },
  recordingVisual: {},
  recordingText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.9rem',
    color: 'var(--bio-magenta)',
    letterSpacing: '0.15em',
  },
  recordedVisual: {},
  audio: {
    width: 280,
    maxWidth: '90vw',
    filter: 'invert(0.9) hue-rotate(180deg)',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
  },
  error: {
    color: 'var(--bio-magenta)',
    fontSize: '0.85rem',
    textAlign: 'center',
    marginTop: '1rem',
  },
}
