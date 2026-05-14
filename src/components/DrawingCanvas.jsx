import { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react'

// 심해 생체발광 컨셉 팔레트
const COLORS = [
  { name: 'aqua', value: '#7df9ff' },
  { name: 'cyan', value: '#5dd9ff' },
  { name: 'violet', value: '#a48cff' },
  { name: 'magenta', value: '#ff5db4' },
  { name: 'warm', value: '#ffd66e' },
  { name: 'ink', value: '#0a2a4a' },
  { name: 'white', value: '#ffffff' },
]

const BRUSH_SIZES = [3, 6, 12, 20]

const DrawingCanvas = forwardRef(function DrawingCanvas(_, ref) {
  const canvasRef = useRef(null)
  const ctxRef = useRef(null)
  const drawingRef = useRef(false)
  const lastPointRef = useRef(null)
  const historyRef = useRef([])

  const [color, setColor] = useState(COLORS[0].value)
  const [size, setSize] = useState(BRUSH_SIZES[1])
  const [isEraser, setIsEraser] = useState(false)

  // 외부(부모)에서 캔버스를 가져갈 수 있도록 노출
  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
    hasContent: () => historyRef.current.length > 0,
  }))

  // 캔버스 초기 설정 - 컨테이너 크기에 맞춰 동적 사이징
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    function resize() {
      const parent = canvas.parentElement
      const rect = parent.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1

      // 이전 내용 보존을 위해 임시 캔버스에 복사
      const tmp = document.createElement('canvas')
      tmp.width = canvas.width
      tmp.height = canvas.height
      if (canvas.width > 0 && canvas.height > 0) {
        tmp.getContext('2d').drawImage(canvas, 0, 0)
      }

      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      canvas.style.width = rect.width + 'px'
      canvas.style.height = rect.height + 'px'

      const ctx = canvas.getContext('2d')
      ctx.scale(dpr, dpr)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctxRef.current = ctx

      // 이전 내용 복원
      if (tmp.width > 0) {
        ctx.save()
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.drawImage(tmp, 0, 0)
        ctx.restore()
      }
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  // 좌표 추출 헬퍼 (마우스/터치 통합)
  function getPoint(e) {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const touch = e.touches ? e.touches[0] : e
    return {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    }
  }

  function saveHistory() {
    const canvas = canvasRef.current
    historyRef.current.push(canvas.toDataURL())
    // 메모리 보호: 최대 20단계
    if (historyRef.current.length > 20) historyRef.current.shift()
  }

  function startDraw(e) {
    e.preventDefault()
    saveHistory()
    drawingRef.current = true
    lastPointRef.current = getPoint(e)
  }

  function draw(e) {
    if (!drawingRef.current) return
    e.preventDefault()
    const ctx = ctxRef.current
    if (!ctx) return

    const point = getPoint(e)
    const last = lastPointRef.current

    ctx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over'
    ctx.strokeStyle = color
    ctx.lineWidth = size
    ctx.beginPath()
    ctx.moveTo(last.x, last.y)
    ctx.lineTo(point.x, point.y)
    ctx.stroke()

    lastPointRef.current = point
  }

  function endDraw(e) {
    if (!drawingRef.current) return
    if (e) e.preventDefault()
    drawingRef.current = false
    lastPointRef.current = null
  }

  function handleClear() {
    saveHistory()
    const canvas = canvasRef.current
    const ctx = ctxRef.current
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.restore()
  }

  function handleUndo() {
    const history = historyRef.current
    if (history.length === 0) return
    const dataUrl = history.pop()
    const img = new Image()
    img.onload = () => {
      const canvas = canvasRef.current
      const ctx = ctxRef.current
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0)
      ctx.restore()
    }
    img.src = dataUrl
  }

  return (
    <div style={styles.wrap}>
      <div style={styles.canvasFrame}>
        <canvas
          ref={canvasRef}
          style={styles.canvas}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
      </div>

      <div style={styles.toolbar}>
        <div style={styles.toolGroup}>
          <span className="label" style={{ marginRight: '0.5rem' }}>색</span>
          {COLORS.map(c => (
            <button
              key={c.name}
              onClick={() => { setColor(c.value); setIsEraser(false) }}
              style={{
                ...styles.colorDot,
                background: c.value,
                outline: color === c.value && !isEraser ? '2px solid #fff' : 'none',
                outlineOffset: 2,
              }}
              aria-label={c.name}
            />
          ))}
        </div>

        <div style={styles.toolGroup}>
          <span className="label" style={{ marginRight: '0.5rem' }}>굵기</span>
          {BRUSH_SIZES.map(s => (
            <button
              key={s}
              onClick={() => setSize(s)}
              style={{
                ...styles.sizeDot,
                background: size === s ? 'var(--bio-aqua)' : 'rgba(125, 249, 255, 0.2)',
              }}
            >
              <span style={{
                ...styles.sizeInner,
                width: s,
                height: s,
                background: size === s ? '#000' : 'var(--bio-aqua)',
              }} />
            </button>
          ))}
        </div>

        <div style={styles.toolGroup}>
          <button
            onClick={() => setIsEraser(v => !v)}
            style={{
              ...styles.toolBtn,
              borderColor: isEraser ? 'var(--bio-aqua)' : 'rgba(125, 249, 255, 0.3)',
              color: isEraser ? 'var(--bio-aqua)' : 'var(--ink-dim)',
            }}
          >
            지우개
          </button>
          <button onClick={handleUndo} style={styles.toolBtn}>되돌리기</button>
          <button onClick={handleClear} style={{ ...styles.toolBtn, color: 'var(--bio-magenta)' }}>
            전체 지우기
          </button>
        </div>
      </div>
    </div>
  )
})

const styles = {
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    gap: '1rem',
  },
  canvasFrame: {
    position: 'relative',
    width: '100%',
    aspectRatio: '1 / 1',
    maxHeight: '60vh',
    background: 'rgba(230, 243, 255, 0.97)',
    borderRadius: '2px',
    overflow: 'hidden',
    boxShadow: '0 0 60px rgba(93, 217, 255, 0.15)',
    border: '1px solid rgba(125, 249, 255, 0.2)',
  },
  canvas: {
    display: 'block',
    width: '100%',
    height: '100%',
    cursor: 'crosshair',
    touchAction: 'none',
  },
  toolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1rem',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0.5rem',
  },
  toolGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  },
  colorDot: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    border: '1px solid rgba(255,255,255,0.2)',
    padding: 0,
  },
  sizeDot: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.2s',
  },
  sizeInner: {
    borderRadius: '50%',
    display: 'block',
  },
  toolBtn: {
    padding: '0.5rem 0.9rem',
    border: '1px solid rgba(125, 249, 255, 0.3)',
    color: 'var(--ink-dim)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    letterSpacing: '0.1em',
    background: 'rgba(93, 217, 255, 0.05)',
    borderRadius: 2,
  },
}

export default DrawingCanvas
