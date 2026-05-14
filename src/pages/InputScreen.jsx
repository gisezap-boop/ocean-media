import { useRef, useState } from 'react'
import DrawingCanvas from '../components/DrawingCanvas.jsx'
import AudioRecorder from '../components/AudioRecorder.jsx'
import { submitCreature } from '../lib/firebase.js'
import { uploadToImgbb } from '../lib/imgbb.js'
import {
  removeWhiteBackground,
  trimCanvas,
  resizeCanvas,
} from '../lib/imageProcessing.js'

const STEPS = ['welcome', 'name', 'draw', 'sound', 'review', 'done']

export default function InputScreen() {
  const [step, setStep] = useState('welcome')
  const [name, setName] = useState('')
  const [drawingDataUrl, setDrawingDataUrl] = useState(null)
  const [soundData, setSoundData] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const canvasRef = useRef(null)

  const stepIndex = STEPS.indexOf(step)

  function reset() {
    setName('')
    setDrawingDataUrl(null)
    setSoundData(null)
    setError('')
    setStep('welcome')
  }

  // 그리기 단계 → 소리 단계로 넘어갈 때 캔버스를 즉시 처리해서 저장
  function handleDrawNext() {
    if (!canvasRef.current?.hasContent()) {
      if (!confirm('아직 그림을 그리지 않았어요. 그래도 진행할까요?')) return
    }
    try {
      const sourceCanvas = canvasRef.current?.getCanvas()
      if (!sourceCanvas) {
        // 빈 그림이라도 다음 단계로
        setStep('sound')
        return
      }
      const copy = document.createElement('canvas')
      copy.width = sourceCanvas.width
      copy.height = sourceCanvas.height
      copy.getContext('2d').drawImage(sourceCanvas, 0, 0)

      const transparent = removeWhiteBackground(copy)
      const trimmed = trimCanvas(transparent)
      const resized = resizeCanvas(trimmed, 500)
      const dataUrl = resized.toDataURL('image/png')
      setDrawingDataUrl(dataUrl)
      setStep('sound')
    } catch (err) {
      console.error(err)
      setError('이미지 처리 중 오류: ' + err.message)
    }
  }

  async function handleSubmit() {
    if (!name.trim() || !soundData || !drawingDataUrl) {
      setError('이름과 그림, 소리가 모두 필요합니다.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      // imgbb 업로드
      const imageUrl = await uploadToImgbb(drawingDataUrl)

      // Firebase에 저장
      await submitCreature({
        name: name.trim(),
        imageUrl,
        soundData,
      })

      setStep('done')
    } catch (err) {
      console.error(err)
      setError('제출 중 오류가 발생했습니다: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="abyss-bg" />
      <div className="particles" />
      <div className="grain" />

      <div className="layer" style={styles.layer}>
        <header style={styles.header}>
          <div className="label">Input Terminal</div>
          {stepIndex > 0 && stepIndex < 5 && (
            <div style={styles.progress}>
              {STEPS.slice(1, 5).map((s, i) => (
                <span
                  key={s}
                  style={{
                    ...styles.dot,
                    background: i < stepIndex ? 'var(--bio-aqua)' : 'rgba(125, 249, 255, 0.2)',
                  }}
                />
              ))}
            </div>
          )}
        </header>

        <main style={styles.main}>
          {step === 'welcome' && (
            <div style={styles.center} className="fade-in">
              <h2 style={styles.heading} className="title-display">
                미지의 생명체를<br/>풀어주세요
              </h2>
              <p style={styles.intro}>
                이름 → 그림 → 울음소리 순서로 만들면<br/>
                심해 화면에 당신의 생명체가 나타납니다.
              </p>
              <button className="btn btn-primary" onClick={() => setStep('name')}>
                시작하기
              </button>
            </div>
          )}

          {step === 'name' && (
            <div style={styles.center} className="fade-in">
              <div className="label">Step 1 / 3</div>
              <h2 style={styles.heading} className="title-display">
                이름을 지어주세요
              </h2>
              <input
                className="field"
                autoFocus
                maxLength={20}
                placeholder="예: 무명, 가, 빛을먹는것"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && name.trim()) setStep('draw')
                }}
              />
              <div style={styles.actions}>
                <button className="btn btn-ghost" onClick={() => setStep('welcome')}>이전</button>
                <button
                  className="btn btn-primary"
                  disabled={!name.trim()}
                  onClick={() => setStep('draw')}
                >
                  다음
                </button>
              </div>
            </div>
          )}

          {step === 'draw' && (
            <div style={styles.fullStep} className="fade-in">
              <div style={styles.stepHeader}>
                <div className="label">Step 2 / 3 — "{name}"의 모습</div>
                <p style={styles.stepHint}>
                  심해 속 모습을 그려주세요. 흰 부분은 자동으로 투명하게 처리됩니다.
                </p>
              </div>
              <DrawingCanvas ref={canvasRef} />
              <div style={styles.actions}>
                <button className="btn btn-ghost" onClick={() => setStep('name')}>이전</button>
                <button
                  className="btn btn-primary"
                  onClick={handleDrawNext}
                >
                  다음
                </button>
              </div>
            </div>
          )}

          {step === 'sound' && (
            <div style={styles.center} className="fade-in">
              <div className="label">Step 3 / 3</div>
              <h2 style={styles.heading} className="title-display">
                "{name}"의 울음소리
              </h2>
              <p style={styles.intro}>
                이 생명체는 어떤 소리로 울까요?<br/>
                마이크에 대고 3초간 들려주세요.
              </p>
              <AudioRecorder onChange={setSoundData} />
              <div style={styles.actions}>
                <button className="btn btn-ghost" onClick={() => setStep('draw')}>이전</button>
                <button
                  className="btn btn-primary"
                  disabled={!soundData}
                  onClick={() => setStep('review')}
                >
                  확인
                </button>
              </div>
            </div>
          )}

          {step === 'review' && (
            <div style={styles.center} className="fade-in">
              <h2 style={styles.heading} className="title-display">
                준비되셨나요?
              </h2>
              <div style={styles.reviewBox}>
                <div style={styles.reviewItem}>
                  <span className="label">이름</span>
                  <span style={styles.reviewValue}>{name}</span>
                </div>
                <div style={styles.reviewItem}>
                  <span className="label">그림</span>
                  <span style={styles.reviewValue}>준비됨</span>
                </div>
                <div style={styles.reviewItem}>
                  <span className="label">소리</span>
                  <span style={styles.reviewValue}>준비됨 (3초)</span>
                </div>
              </div>
              <p style={styles.intro}>
                제출하면 심해 화면에 "{name}"이(가) 나타납니다.
              </p>
              {error && <p style={styles.error}>{error}</p>}
              <div style={styles.actions}>
                <button className="btn btn-ghost" onClick={() => setStep('sound')} disabled={submitting}>
                  이전
                </button>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
                  {submitting ? '풀어주는 중...' : '심해로 풀어주기'}
                </button>
              </div>
            </div>
          )}

          {step === 'done' && (
            <div style={styles.center} className="fade-in">
              <div style={styles.doneCheck}>
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="36" fill="none" stroke="var(--bio-aqua)" strokeWidth="1.5" />
                  <path d="M26 41 L36 51 L56 31" stroke="var(--bio-aqua)" strokeWidth="2"
                    fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <h2 style={styles.heading} className="title-display">
                "{name}"이(가)<br/>심해로 떠났습니다
              </h2>
              <p style={styles.intro}>
                출력 화면을 확인해보세요.
              </p>
              <button className="btn btn-primary" onClick={reset}>
                또 다른 생명체 만들기
              </button>
            </div>
          )}
        </main>
      </div>
    </>
  )
}

const styles = {
  layer: {
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.5rem 2rem',
    flexShrink: 0,
  },
  progress: {
    display: 'flex',
    gap: '0.5rem',
  },
  dot: {
    width: 24,
    height: 2,
    background: 'rgba(125, 249, 255, 0.2)',
    transition: 'background 0.3s',
  },
  main: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem 1.5rem 3rem',
    minHeight: 0,
  },
  center: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.5rem',
    maxWidth: 540,
    width: '100%',
    textAlign: 'center',
  },
  fullStep: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.2rem',
    maxWidth: 720,
    width: '100%',
  },
  stepHeader: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  stepHint: {
    fontSize: '0.9rem',
    color: 'var(--ink-dim)',
  },
  heading: {
    fontSize: 'clamp(2rem, 5vw, 3rem)',
    lineHeight: 1.15,
    color: '#fff',
    margin: '0.5rem 0',
  },
  intro: {
    fontSize: '0.95rem',
    lineHeight: 1.8,
    color: 'var(--ink-dim)',
  },
  actions: {
    display: 'flex',
    gap: '1rem',
    marginTop: '1rem',
  },
  reviewBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    padding: '1.5rem 2rem',
    border: '1px solid rgba(125, 249, 255, 0.2)',
    background: 'rgba(93, 217, 255, 0.04)',
    width: '100%',
  },
  reviewItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '2rem',
  },
  reviewValue: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.4rem',
    color: 'var(--bio-aqua)',
  },
  error: {
    color: 'var(--bio-magenta)',
    fontSize: '0.85rem',
    fontFamily: 'var(--font-mono)',
  },
  doneCheck: {},
}
