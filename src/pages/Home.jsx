import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <>
      <div className="abyss-bg" />
      <div className="particles" />
      <div className="grain" />

      <div className="layer" style={styles.layer}>
        <div style={styles.content}>
          <div className="label" style={styles.label}>Interactive Ocean Media</div>
          <h1 style={styles.title} className="title-display fade-in">
            아직 밝혀지지<br/>않은 심해
          </h1>
          <p style={styles.subtitle} className="fade-in">
            당신만이 알고 있는 미지의 생명체를 풀어주세요.<br/>
            이름을 짓고, 모습을 그리고, 그 울음을 들려주세요.
          </p>

          <div style={styles.buttons}>
            <Link to="/display" style={styles.linkBtn}>
              <div className="btn btn-primary" style={{ minWidth: 220 }}>
                <span>출력 화면</span>
              </div>
              <div style={styles.btnDesc}>
                심해 배경. 큰 모니터·프로젝터에서 띄우세요.
              </div>
            </Link>

            <div style={styles.divider}>
              <span style={styles.dividerLabel}>/</span>
            </div>

            <Link to="/input" style={styles.linkBtn}>
              <div className="btn" style={{ minWidth: 220 }}>
                <span>입력 화면</span>
              </div>
              <div style={styles.btnDesc}>
                태블릿·폰·노트북에서 생명체를 만드세요.
              </div>
            </Link>
          </div>

          <div style={styles.footer}>
            <span className="label">Tip</span>
            <span style={styles.tip}>두 화면은 Firebase로 자동 연결됩니다</span>
          </div>
        </div>
      </div>
    </>
  )
}

const styles = {
  layer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  content: {
    maxWidth: 720,
    width: '100%',
    textAlign: 'center',
  },
  label: {
    marginBottom: '2rem',
  },
  title: {
    fontSize: 'clamp(2.5rem, 8vw, 5rem)',
    lineHeight: 1.05,
    marginBottom: '1.5rem',
    color: '#fff',
    textShadow: '0 0 40px rgba(93, 217, 255, 0.3)',
  },
  subtitle: {
    fontSize: '1.05rem',
    lineHeight: 1.8,
    color: 'var(--ink-dim)',
    marginBottom: '4rem',
    animationDelay: '0.2s',
  },
  buttons: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.5rem',
  },
  linkBtn: {
    textDecoration: 'none',
    color: 'inherit',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.6rem',
  },
  btnDesc: {
    fontSize: '0.85rem',
    color: 'var(--ink-faint)',
    fontFamily: 'var(--font-body)',
  },
  divider: {
    fontFamily: 'var(--font-display)',
    fontSize: '1.5rem',
    color: 'var(--ink-faint)',
    fontStyle: 'italic',
  },
  dividerLabel: {},
  footer: {
    marginTop: '4rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
  },
  tip: {
    fontSize: '0.85rem',
    color: 'var(--ink-faint)',
    fontFamily: 'var(--font-mono)',
  },
}
