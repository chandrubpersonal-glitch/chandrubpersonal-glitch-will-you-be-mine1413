import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'

const PASSWORD = '1413'

const HINTS = [
  'hmm, are you sure?',
  'try again na 😏',
  "it's shy, keep trying",
  'getting closer... or not',
  "give up on 'No' already",
  'yes is right there waiting',
]

// ---------- Ambient background: aurora blobs, stars, floating hearts ----------
function Ambient() {
  const stars = useMemo(() => {
    return Array.from({ length: 55 }).map((_, i) => ({
      id: i,
      size: 1 + Math.random() * 2.2,
      left: Math.random() * 100,
      top: Math.random() * 70,
      duration: 2 + Math.random() * 3,
      delay: Math.random() * 3,
    }))
  }, [])

  const [hearts, setHearts] = useState([])
  const heartId = useRef(0)
  const symbols = ['❤', '💛', '💕', '✨']

  useEffect(() => {
    const spawn = () => {
      const id = heartId.current++
      const duration = 6 + Math.random() * 6
      setHearts((h) => [
        ...h,
        {
          id,
          left: Math.random() * 100,
          size: 14 + Math.random() * 18,
          duration,
          symbol: symbols[Math.floor(Math.random() * symbols.length)],
        },
      ])
      setTimeout(() => {
        setHearts((h) => h.filter((x) => x.id !== id))
      }, duration * 1000 + 500)
    }
    const interval = setInterval(spawn, 500)
    for (let i = 0; i < 8; i++) setTimeout(spawn, i * 300)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="aurora">
      <div className="blob b1" />
      <div className="blob b2" />
      <div className="blob b3" />
      {stars.map((s) => (
        <div
          key={s.id}
          className="star"
          style={{
            width: s.size,
            height: s.size,
            left: `${s.left}%`,
            top: `${s.top}%`,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
      {hearts.map((h) => (
        <div
          key={h.id}
          className="heart"
          style={{
            left: `${h.left}%`,
            fontSize: h.size,
            animationDuration: `${h.duration}s`,
          }}
        >
          {h.symbol}
        </div>
      ))}
    </div>
  )
}

// ---------- Password gate with OTP-style boxes ----------
function PasswordGate({ onUnlock }) {
  const [digits, setDigits] = useState(['', '', '', ''])
  const [shake, setShake] = useState(false)
  const [error, setError] = useState('')
  const inputsRef = useRef([])

  const handleChange = (idx, value) => {
    if (!/^[0-9]?$/.test(value)) return
    const next = [...digits]
    next[idx] = value
    setDigits(next)
    setError('')
    if (value && idx < 3) inputsRef.current[idx + 1]?.focus()
    if (next.every((d) => d !== '') && idx === 3) {
      checkPassword(next.join(''))
    }
  }

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus()
    }
    if (e.key === 'Enter') {
      checkPassword(digits.join(''))
    }
  }

  const checkPassword = (value) => {
    if (value === PASSWORD) {
      onUnlock()
    } else {
      setShake(true)
      setError('oops, try again da 🥲')
      setDigits(['', '', '', ''])
      inputsRef.current[0]?.focus()
      setTimeout(() => setShake(false), 450)
    }
  }

  useEffect(() => {
    inputsRef.current[0]?.focus()
  }, [])

  return (
    <div className="glass-panel gate">
      <div className="gate-icon">🔒💗</div>
      <h1>கொஞ்சம் காமம்... அதிகமான காதல்</h1>
      <p className="hint-text">enter the password, ajee chellam</p>
      <div className={`otp-row${shake ? ' shake' : ''}`}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (inputsRef.current[i] = el)}
            className="otp-box"
            type="password"
            inputMode="numeric"
            maxLength={1}
            value={d}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
          />
        ))}
      </div>
      <div className="error-text">{error}</div>
    </div>
  )
}

// ---------- Proposal screen with dodging No button ----------
function ProposalScreen({ onYes }) {
  const [noStyle, setNoStyle] = useState({})
  const [dodgeCount, setDodgeCount] = useState(0)
  const noRef = useRef(null)

  const dodge = useCallback(() => {
    const btn = noRef.current
    if (!btn) return
    const rect = btn.getBoundingClientRect()
    const maxX = window.innerWidth - rect.width - 20
    const maxY = window.innerHeight - rect.height - 20
    const x = Math.random() * Math.max(maxX, 0)
    const y = Math.random() * Math.max(maxY, 0)
    setNoStyle({ position: 'fixed', left: x, top: y, margin: 0 })
    setDodgeCount((c) => c + 1)
  }, [])

  const yesScale = Math.min(1 + dodgeCount * 0.06, 1.8)
  const hint = dodgeCount > 0 ? HINTS[Math.min(dodgeCount - 1, HINTS.length - 1)] : ''

  return (
    <div className="glass-panel proposal">
      <div className="eyebrow"> &middot; Just Us</div>
      <h1>Will you be mine?</h1>
      <div className="tamil-line">
        உன்னோடு நான் இருந்த ஒவ்வொரு மணித்துளியும்
        <br />
        மரண படுக்கையிலும் மறக்காது கண்மணியே 💫❤️💗
      </div>
      <div className="sub">one tiny question, one very big yes hopefully</div>

      <div className="btn-row">
        <button
          className="btn btn-gold"
          style={{ fontSize: 16 * yesScale, padding: `${15 * yesScale}px ${34 * yesScale}px` }}
          onClick={onYes}
        >
          Yes, always 💛
        </button>
        <button
          ref={noRef}
          className="btn btn-ghost"
          style={noStyle}
          onMouseEnter={dodge}
          onClick={(e) => {
            e.preventDefault()
            dodge()
          }}
          onTouchStart={(e) => {
            e.preventDefault()
            dodge()
          }}
        >
          No
        </button>
      </div>
      <div className="dodge-hint">{hint}</div>
    </div>
  )
}

// ---------- Confetti canvas ----------
function useConfetti(canvasRef) {
  const particlesRef = useRef([])
  const colors = ['#e8c07d', '#ff8fab', '#f5deb0', '#ffc9d9', '#ffffff']

  const drawHeart = (ctx, x, y, size, color, rotation) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate((rotation * Math.PI) / 180)
    ctx.fillStyle = color
    ctx.beginPath()
    const s = size / 2
    ctx.moveTo(0, s * 0.3)
    ctx.bezierCurveTo(0, 0, -s, 0, -s, s * 0.6)
    ctx.bezierCurveTo(-s, s * 1.2, 0, s * 1.4, 0, s * 1.8)
    ctx.bezierCurveTo(0, s * 1.4, s, s * 1.2, s, s * 0.6)
    ctx.bezierCurveTo(s, 0, 0, 0, 0, s * 0.3)
    ctx.fill()
    ctx.restore()
  }

  const animate = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    let alive = false
    particlesRef.current.forEach((p) => {
      p.life++
      p.x += p.vx
      p.y += p.vy
      p.vy += p.gravity
      p.vx *= 0.99
      p.rotation += p.rotSpeed
      if (p.y < canvas.height + 30) alive = true
      ctx.globalAlpha = Math.max(0, 1 - p.life / 220)
      if (p.shape === 'rect') {
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rotation * Math.PI) / 180)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6)
        ctx.restore()
      } else {
        drawHeart(ctx, p.x, p.y, p.size, p.color, p.rotation)
      }
    })
    ctx.globalAlpha = 1
    if (alive) requestAnimationFrame(animate)
    else ctx.clearRect(0, 0, canvas.width, canvas.height)
  }, [canvasRef])

  const burst = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    const particles = []
    for (let i = 0; i < 160; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 1.4) * 14,
        size: 4 + Math.random() * 6,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 12,
        shape: Math.random() > 0.5 ? 'rect' : 'heart',
        gravity: 0.35 + Math.random() * 0.15,
        life: 0,
      })
    }
    particlesRef.current = particles
    requestAnimationFrame(animate)
  }, [animate, canvasRef])

  return burst
}

// ---------- Final celebration screen ----------
function FinalScreen() {
  const canvasRef = useRef(null)
  const videoRef = useRef(null)
  const [soundHint, setSoundHint] = useState('tap the video if it\u2019s silent \ud83d\udd0a')
  const burst = useConfetti(canvasRef)

  useEffect(() => {
    const onResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth
        canvasRef.current.height = window.innerHeight
      }
    }
    window.addEventListener('resize', onResize)
    onResize()

    burst()
    setTimeout(burst, 500)
    setTimeout(burst, 1000)

    const vid = videoRef.current
    if (vid) {
      vid.currentTime = 0
      vid.muted = false
      const p = vid.play()
      if (p !== undefined) {
        p.then(() => setSoundHint(''))
          .catch(() => {
            vid.muted = true
            vid.play()
            setSoundHint('tap the video to turn sound on \ud83d\udd0a')
          })
      }
    }
    return () => window.removeEventListener('resize', onResize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggleVideo = () => {
    const vid = videoRef.current
    if (!vid) return
    if (vid.muted) {
      vid.muted = false
      vid.play()
      setSoundHint('')
    } else if (vid.paused) {
      vid.play()
    } else {
      vid.pause()
    }
  }

  return (
    <div className="final-overlay">
      <canvas ref={canvasRef} className="confetti" />
      <div className="glass-panel final-panel">
        <h2>Yay! 💖</h2>
        <p className="final-tamil">
          உன்னோடு நான் இருந்த ஒவ்வொரு மணித்துளியும்
          <br />
          மரண படுக்கையிலும் மறக்காது கண்மணியே 💫❤️💗
        </p>
        <p className="final-caption">Best decision you've made today.</p>

        <div className="media-gallery">
          <div className="polaroid tilt-left">
            <video ref={videoRef} src="/media/our_video.mp4" playsInline loop onClick={toggleVideo} />
            <div className="polaroid-caption">us, always 💫</div>
          </div>
          {soundHint && <div className="sound-hint">{soundHint}</div>}
          <div className="polaroid tilt-right">
            <img src="/media/our_photo.png" alt="us" />
            <div className="polaroid-caption">this moment, forever</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const [unlocked, setUnlocked] = useState(false)
  const [saidYes, setSaidYes] = useState(false)

  return (
    <div className="app">
      <Ambient />
      {!unlocked && <PasswordGate onUnlock={() => setUnlocked(true)} />}
      {unlocked && !saidYes && <ProposalScreen onYes={() => setSaidYes(true)} />}
      {saidYes && <FinalScreen />}
    </div>
  )
}
