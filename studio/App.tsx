import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import {
  Clapperboard,
  Play,
  Pause,
  Repeat,
  SkipBack,
  Volume2,
  VolumeX,
  Move,
  Maximize,
  Minimize,
  ArrowUpRight,
  SquareDashed,
  ImagePlus,
  X,
  Monitor,
  Smartphone,
  ChevronRight,
  Layers2,
  SlidersHorizontal,
  StepBack,
  StepForward,
  Code2,
} from 'lucide-react'
import {
  Mark,
  Clip,
  isOverlay,
  preset,
  sat,
  range,
  positionAt,
  type ClipId,
  type ClipConfig,
  type PositionKey,
} from '../src'
import { catalog, groups } from './catalog'
import { Inspector, ExportDialog } from './Inspector'
const cuts = [
  [0, 'Forma'],
  [4, '运镜'],
  [7, '布光'],
  [11, '动态背景'],
  [16, '动态排版'],
  [22, '材质'],
  [24.5, '转场'],
  [27, '容器'],
  [36, '触感'],
  [40, '指针'],
  [44, '信息图形'],
  [50, '189 个组件'],
  [56, 'Forma'],
] as const
import './studio.css'

const base = import.meta.env.BASE_URL
const pad = (i: number) => ('0' + i).slice(-2)
const stamp = (s: number, fps = 60) =>
  pad(Math.floor(s / 60)) + ':' + pad(Math.floor(s) % 60) + ':' + pad(Math.floor(s * fps + 0.0001) % fps)
type Item = ClipId | 'launch'

function List({ id, select }: { id: Item; select: (id: Item) => void }) {
  return (
    <nav className="list">
      <button
        className={'preset launch ' + (id === 'launch' ? 'chosen' : '')}
        onClick={() => select('launch')}
      >
        <Clapperboard />
        发布片<small>01:00</small>
      </button>
      {groups.map((group) => (
        <div key={group.label}>
          <h4>
            {group.label}
            <span>{pad(group.items.length)}</span>
          </h4>
          {group.items.map((k) => {
            const [title, , Icon] = catalog[k]
            return (
              <button key={k} className={'preset ' + (id === k ? 'chosen' : '')} onClick={() => select(k)}>
                <Icon />
                {title}
                {id === k && (
                  <small>
                    <ChevronRight size={12} />
                  </small>
                )}
              </button>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

function Canvas({
  c,
  time,
  update,
  guide,
  bg,
  film,
  video,
  toggle,
  muted,
  onEnd,
  playing,
  loop,
  poster,
  videoBg,
}: {
  c: ClipConfig
  time: number
  update: (v: Partial<ClipConfig>) => void
  guide: boolean
  bg: string
  film: boolean
  video: RefObject<HTMLVideoElement | null>
  toggle: () => void
  muted: boolean
  onEnd: () => void
  playing: boolean
  loop: boolean
  poster: boolean
  videoBg: boolean
}) {
  const pane = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLVideoElement>(null)
  const [box, size] = useState([1, 1])
  const drag = useRef<number[] | null>(null)
  const vertical = !film && c.vertical
  const w = vertical ? 720 : 1280,
    h = vertical ? 1280 : 720
  const zoom = Math.min(box[0] / w, box[1] / h)
  useLayoutEffect(() => {
    const el = pane.current!
    const ob = new ResizeObserver(() => size([el.clientWidth, el.clientHeight]))
    ob.observe(el)
    return () => ob.disconnect()
  }, [])
  useEffect(() => {
    const v = back.current
    if (!v) return
    const target = time % (v.duration || Infinity)
    if (Math.abs(target - v.currentTime) > 0.12 || !playing) v.currentTime = target
    if (playing && v.paused) v.play().catch(() => {})
    if (!playing && !v.paused) v.pause()
  }, [time, bg, playing])
  return (
    <div className="canvas" ref={pane}>
      <div
        className={'frame ' + (film ? 'film' : 'editable')}
        style={{ width: w * zoom, height: h * zoom }}
        onPointerDown={(e) => {
          if (film || e.button !== 0) return
          if (playing && c.path?.length) toggle()
          drag.current = [e.clientX, e.clientY, ...positionAt(time, c.path, [c.x, c.y])]
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (!drag.current || film) return
          const [x, y, ox, oy] = drag.current
          update({
            x: Math.round(1000 * sat(ox + (e.clientX - x) / (w * zoom))) / 1000,
            y: Math.round(1000 * sat(oy + (e.clientY - y) / (h * zoom))) / 1000,
          })
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerUp={() => (drag.current = null)}
      >
        {film ? (
          <button className="screen" onClick={toggle} aria-label={playing ? '暂停发布片' : '播放发布片'}>
            <video
              src={base + 'launch.mp4'}
              playsInline
              preload="auto"
              ref={video}
              loop={loop}
              muted={muted}
              onEnded={onEnd}
            />
            {poster && <img className="cover" alt="" src={base + 'poster.jpg'} />}
            {!playing && (
              <span className="play-film">
                <Play size={15} fill="currentColor" />
                {poster ? '播放影片' : '继续播放'}
              </span>
            )}
          </button>
        ) : (
          <>
            {isOverlay(c.id) &&
              bg &&
              (videoBg ? (
                <video muted playsInline loop className="cover" ref={back} src={bg} />
              ) : (
                <img className="cover" alt="" src={bg} />
              ))}
            <div
              style={{
                width: w,
                height: h,
                transform: 'scale(' + zoom + ')',
                transformOrigin: '0 0',
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
              }}
            >
              <Clip width={w} height={h} t={time} config={c} />
            </div>
            {guide && <div className="guides" />}
          </>
        )}
      </div>
    </div>
  )
}
export function App() {
  const [id, choose] = useState<Item>('launch')
  const [configs, save] = useState<Partial<Record<ClipId, ClipConfig>>>({})
  const [vertical, orient] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(false)
  const [poster, setPoster] = useState(true)
  const [time, tick] = useState(0)
  const [muted, mute] = useState(false)
  const [guide, setGuide] = useState(false)
  const [bg, setBg] = useState(''),
    [videoBg, setVideoBg] = useState(false)
  const [dialog, show] = useState(false)
  const [full, setFull] = useState(false)
  const [menu, setMenu] = useState(false)
  const [panel, setPanel] = useState(false)
  const player = useRef<HTMLVideoElement>(null)
  const stage = useRef<HTMLElement>(null)
  const clock = useRef(0)
  const film = id === 'launch'
  const key = film ? 'alloy' : id
  const c = configs[key] ?? preset(key, vertical)
  const duration = film ? 60 : c.duration
  const fps = film ? 50 : 60
  const overlay = !film && isOverlay(key)
  const index = cuts.reduce<number>((n, [t], i) => (t <= time ? i : n), 0)
  const set = (v: Partial<ClipConfig>) => {
    if (c.path?.length && (v.x !== undefined || v.y !== undefined) && !('path' in v)) {
      if (playing) toggle()
      const [x, y] = positionAt(time, c.path, [c.x, c.y])
      const k = Math.round(time * 60) / 60
      const next: PositionKey = [k, v.x ?? x, v.y ?? y]
      v = { path: [...c.path.filter((p) => Math.abs(p[0] - k) > 0.00834), next].sort((a, b) => a[0] - b[0]) }
    }
    if (v.duration && c.path?.length && !('path' in v)) {
      v.path = c.path.map(([t, x, y]) => [(t * v.duration!) / c.duration, x, y])
    }
    save((prev) => ({ ...prev, [key]: { ...(prev[key] ?? c), ...v } }))
    if (v.duration && time >= v.duration) seek(0)
  }
  function seek(s: number) {
    const t = Math.max(0, Math.min(duration - 1 / fps, s))
    if (film && player.current) {
      player.current.currentTime = t
      setPoster(false)
    }
    clock.current = t
    tick(t)
  }
  function select(next: Item) {
    setMenu(false)
    setPanel(false)
    if (next === id) {
      seek(0)
      return
    }
    if (player.current) player.current.pause()
    setPoster(true)
    choose(next)
    clock.current = 0
    tick(0)
    setLoop(next !== 'launch')
    setPlaying(next !== 'launch')
  }
  function toggle() {
    if (film && player.current) {
      if (playing) player.current.pause()
      else {
        if (poster || time > duration - 0.04) player.current.currentTime = 0
        setPoster(false)
        player.current.play().catch(() => setPlaying(false))
      }
    } else if (!playing && time >= duration - 1 / fps) seek(0)
    setPlaying(!playing)
  }
  function jump(s: number) {
    seek(s)
    if (film && !playing) {
      player.current?.play().catch(() => setPlaying(false))
      setPlaying(true)
    }
  }
  function expand() {
    if (document.fullscreenElement) document.exitFullscreen()
    else if (full) setFull(false)
    else if (stage.current?.requestFullscreen) stage.current.requestFullscreen().catch(() => setFull(true))
    else setFull(true)
  }
  useEffect(() => {
    const fn = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', fn)
    return () => document.removeEventListener('fullscreenchange', fn)
  }, [])
  useEffect(
    () => () => {
      if (bg) URL.revokeObjectURL(bg)
    },
    [bg],
  )
  useEffect(() => {
    if (!playing) return
    let last = performance.now(),
      raf = 0
    function next(now: number) {
      let t = film && player.current ? player.current.currentTime : clock.current + (now - last) / 1000
      last = now
      if (t >= duration && !film) {
        if (loop) t %= duration
        else {
          setPlaying(false)
          t = duration - 1 / fps
        }
      }
      clock.current = t
      tick(t)
      raf = requestAnimationFrame(next)
    }
    raf = requestAnimationFrame(next)
    return () => cancelAnimationFrame(raf)
  }, [playing, duration, id, loop])
  useEffect(() => {
    function keydown(e: KeyboardEvent) {
      if (dialog || ['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return
      if (e.code === 'Space') {
        e.preventDefault()
        toggle()
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        if (playing) toggle()
        seek(time + (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 0.5 : 1 / fps))
      }
      if (e.key === 'Escape') {
        setMenu(false)
        setPanel(false)
        setFull(false)
      }
    }
    document.addEventListener('keydown', keydown)
    return () => document.removeEventListener('keydown', keydown)
  })
  const title = film ? 'Launch Film' : catalog[key][0]
  const changeRatio = (v: boolean) => {
    if (v === vertical) return
    const copy = { ...configs }
    for (const k of Object.keys(copy) as ClipId[]) {
      const p = preset(k, v),
        o = preset(k, !v),
        old = copy[k]!
      copy[k] = {
        ...old,
        vertical: v,
        x: old.x === o.x ? p.x : old.x,
        y: old.y === o.y ? p.y : old.y,
        scale: old.scale === o.scale ? p.scale : old.scale,
      }
    }
    save(copy)
    orient(v)
  }
  return (
    <div className={'app ' + (menu ? 'menu-open ' : '') + (panel ? 'panel-open' : '')}>
      <header>
        <div className="brand">
          <Mark size={32} />
          Forma
        </div>
        <span className="slash">/</span>
        <span className="product">Motion Studio</span>
        <div className="grow" />
        {film ? (
          <span className="edition">
            VOL. 01　<span>／</span>　18 PRESETS
          </span>
        ) : (
          <button
            className="primary"
            onClick={() => {
              if (playing) toggle()
              show(true)
            }}
          >
            <Code2 />
            代码与导出
            <ArrowUpRight />
          </button>
        )}
      </header>
      {(menu || panel) && (
        <div
          className="shade"
          onClick={() => {
            setMenu(false)
            setPanel(false)
          }}
        />
      )}
      <List id={id} select={select} />
      <main>
        <div className="toolbar">
          <button className="mobile-menu" onClick={() => setMenu(true)}>
            <Layers2 />
            组件
          </button>
          <h2>{title}</h2>
          <span className="eng">{film ? 'B-ROLL' : catalog[key][1]}</span>
          <div className="grow" />
          {!film && (
            <div className="seg">
              <button className={!vertical ? 'sel' : ''} onClick={() => changeRatio(false)}>
                <Monitor />
                16:9
              </button>
              <button className={vertical ? 'sel' : ''} onClick={() => changeRatio(true)}>
                <Smartphone />
                9:16
              </button>
            </div>
          )}
          {film && <span className="eng dim">16:9　／　01:00</span>}
          <button className="mobile-option" onClick={() => setPanel(true)}>
            <SlidersHorizontal />
          </button>
        </div>
        <section className={'stage ' + (full ? 'full' : '')} ref={stage}>
          <Canvas
            {...{ c, time, guide, bg, film, toggle, muted, playing, loop, poster, videoBg }}
            update={set}
            video={player}
            onEnd={() => {
              setPlaying(false)
              setPoster(true)
              tick(0)
            }}
          />
          <div className="transport">
            <div className="left">
              <button title="回到起点" onClick={() => seek(0)}>
                <SkipBack />
              </button>
              <button className="play" title={playing ? '暂停' : '播放'} onClick={toggle}>
                {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
              </button>
              <button title="循环" className={loop ? 'on' : ''} onClick={() => setLoop(!loop)}>
                <Repeat />
              </button>
            </div>
            <span className="clock">
              {stamp(time, fps)} <span> / {stamp(duration, fps)}</span>
            </span>
            <div className="right">
              {film ? (
                <button onClick={() => mute(!muted)} title="声音">
                  {muted ? <VolumeX /> : <Volume2 />}
                </button>
              ) : (
                <>
                  <button
                    title="上一帧"
                    onClick={() => {
                      if (playing) toggle()
                      seek(time - 1 / 60)
                    }}
                  >
                    <StepBack />
                  </button>
                  <button
                    title="下一帧"
                    onClick={() => {
                      if (playing) toggle()
                      seek(time + 1 / 60)
                    }}
                  >
                    <StepForward />
                  </button>
                </>
              )}
              <button title="全屏" onClick={expand}>
                {full ? <Minimize /> : <Maximize />}
              </button>
            </div>
          </div>
          <div className="timeline" style={{ '--at': sat(time / duration) * 100 + '%' } as CSSProperties}>
            <div className="scale">
              {range(9).map((i) => (
                <span key={i}>{((duration * i) / 8).toFixed(film ? 0 : 1)}s</span>
              ))}
            </div>
            <div className="strip">
              {film ? (
                cuts.map(([t], i) => (
                  <span
                    key={i}
                    style={{
                      width: (100 * ((cuts[i + 1]?.[0] ?? duration) - t)) / duration + '%',
                      backgroundImage: 'url(' + base + 'thumbs/' + i + '.jpg)',
                    }}
                  />
                ))
              ) : (
                <div className="clip-name">{catalog[key][1]}</div>
              )}
              {!film &&
                c.path?.map((p) => (
                  <i className="diamond" style={{ left: (p[0] / duration) * 100 + '%' }} key={p[0]} />
                ))}
              <div className="needle" />
            </div>
            <input
              type="range"
              min={0}
              max={duration}
              step={1 / fps}
              value={time}
              onChange={(e) => seek(+e.target.value)}
              aria-label="时间轴"
            />
          </div>
        </section>
        <footer>
          {film ? (
            <>
              <div className="shortcut">
                <kbd>Space</kbd> 播放 / 暂停
              </div>
              <div className="grow" />
              <span>预览版 · 50 fps</span>
            </>
          ) : (
            <>
              <div className="shortcut">
                <Move size={14} /> 拖动画面调整位置
              </div>
              <div className="grow" />
              {overlay && (
                <>
                  {bg && (
                    <button onClick={() => setBg('')} title="移除背景">
                      <X />
                    </button>
                  )}
                  <label className="upload">
                    <ImagePlus />
                    {bg ? '更换背景' : '试放底片'}
                    <input
                      type="file"
                      accept="image/*,video/*"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        if (f) {
                          setVideoBg(f.type.startsWith('video/'))
                          setBg(URL.createObjectURL(f))
                        }
                        e.target.value = ''
                      }}
                    />
                  </label>
                </>
              )}
              <button className={guide ? 'on' : ''} onClick={() => setGuide(!guide)}>
                <SquareDashed />
                安全区
              </button>
            </>
          )}
        </footer>
      </main>
      <aside>
        <button className="close-panel" onClick={() => setPanel(false)}>
          <X size={16} />
        </button>
        {film ? (
          <div className="chapters">
            <div className="panehead">
              <strong>镜头索引</strong>
              <span className="eng">{cuts.length} CUTS</span>
            </div>
            {cuts.map(([t, label], i) => (
              <button
                key={t}
                className={index === i && !poster ? 'current' : ''}
                onClick={() => {
                  jump(t)
                  setPanel(false)
                }}
              >
                <img src={base + 'thumbs/' + i + '.jpg'} alt="" />
                {label}
                <span>
                  {pad(Math.floor(t / 60))}:{pad(Math.floor(t))}
                  {t % 1 ? '.5' : ''}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <Inspector
            c={c}
            set={set}
            t={time}
            pauseAt={(s) => {
              if (playing) toggle()
              seek(s)
            }}
          />
        )}
      </aside>
      {dialog && <ExportDialog config={c} onClose={() => show(false)} />}
    </div>
  )
}
