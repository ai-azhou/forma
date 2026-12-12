import { type CSSProperties, useEffect, useState } from 'react'
import {
  Check,
  Copy as CopyIcon,
  RotateCcw,
  DiamondPlus,
  DiamondMinus,
  X,
  LoaderCircle,
  Clapperboard,
} from 'lucide-react'
import { isOverlay, preset, parseCaption, positionAt, type PositionKey, type ClipConfig } from '../src'
import { catalog } from './catalog'

type Change = (c: Partial<ClipConfig>) => void
function Slider({
  label,
  min,
  max,
  step = 1,
  value,
  unit = '',
  change,
}: {
  label: string
  min: number
  max: number
  step?: number
  value: number
  unit?: string
  change: (value: number) => void
}) {
  const v = Number(value.toFixed(2))
  return (
    <label className="slider">
      <span>{label}</span>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => change(+e.target.value)}
        style={{ '--pct': ((v - min) / (max - min)) * 100 + '%' } as CSSProperties}
      />
      <output>
        {v}
        {unit}
      </output>
    </label>
  )
}

function WordTimes({ c, set }: { c: ClipConfig; set: Change }) {
  const tokens = parseCaption(c.text)
  const starts = tokens.map((_, i) => c.starts?.[i] ?? (i * (c.duration - 0.3)) / tokens.length)
  return (
    <details className="word-times">
      <summary>逐词时间点 · 秒</summary>
      <div className="helper">用空格分词。时间从片段起点算起。</div>
      {tokens.map((word, i) => (
        <Slider
          key={i}
          label={word}
          min={0}
          max={c.duration}
          step={0.01}
          value={starts[i]}
          change={(v) => {
            starts[i] = Math.max(starts[i - 1] || 0, Math.min(starts[i + 1] ?? c.duration, v))
            set({ starts })
          }}
        />
      ))}
      <button onClick={() => set({ starts: undefined })}>
        <RotateCcw size={13} />
        平均分配
      </button>
    </details>
  )
}
export function Inspector({
  c,
  set,
  t,
  pauseAt,
}: {
  c: ClipConfig
  set: Change
  t: number
  pauseAt: (n: number) => void
}) {
  const { id, scale, speed, duration, rotation, dx, dy } = c
  const path = c.path || [],
    frame = Math.round(t * 60) / 60
  const [x, y] = positionAt(t, path, [c.x, c.y])
  const here = path.findIndex((p) => Math.abs(p[0] - frame) <= 0.00834)
  function mark() {
    pauseAt(frame)
    const key: PositionKey = [frame, x, y]
    set({ path: here >= 0 ? path.filter((_, i) => i !== here) : [...path, key].sort((a, b) => a[0] - b[0]) })
  }
  const overlay = isOverlay(id)
  const withText = overlay && !['wave', 'marker'].includes(id)
  const detail = ['chapter', 'lower', 'note', 'number', 'switch'].includes(id)
  return (
    <div className="settings">
      <div className="panehead">
        <strong>参数</strong>
        <button onClick={() => set({ ...preset(id, c.vertical), starts: undefined, path: undefined })}>
          <RotateCcw size={13} />
          重置
        </button>
      </div>
      <div className="fields">
        {withText && (
          <label className="field">
            {id === 'caption' ? '字幕 · 空格分词' : id === 'number' ? '数值' : '文字'}
            <input
              value={c.text}
              type={id === 'number' ? 'number' : 'text'}
              maxLength={96}
              onChange={(e) => set({ text: e.target.value, starts: undefined })}
            />
          </label>
        )}
        {detail && (
          <label className="field">
            {id === 'switch' ? '切换后' : id === 'number' ? '单位' : '副标题'}
            <input value={c.detail} maxLength={60} onChange={(e) => set({ detail: e.target.value })} />
          </label>
        )}
        {id === 'caption' && <WordTimes c={c} set={set} />}
        {id === 'type' && (
          <label className="field">
            动效
            <select value={c.mode} onChange={(e) => set({ mode: e.target.value as ClipConfig['mode'] })}>
              <option value="focus">柔焦入场</option>
              <option value="lift">错位上升</option>
              <option value="decode">字符解码</option>
              <option value="fold">翻折</option>
              <option value="echo">残影</option>
            </select>
          </label>
        )}
        {id === 'marker' && (
          <label className="field">
            笔迹
            <select
              value={c.stroke}
              onChange={(e) => set({ stroke: e.target.value as ClipConfig['stroke'] })}
            >
              <option value="circle">圈选</option>
              <option value="underline">下划线</option>
              <option value="arrow">箭头</option>
            </select>
          </label>
        )}
        <div className="color-field">
          主色
          <label className="hex">
            <input
              aria-label="自选颜色"
              type="color"
              value={c.color}
              onChange={(e) => set({ color: e.target.value })}
            />
            {c.color.toUpperCase()}
          </label>
        </div>
        <div className="swatches">
          {['#ff6132', '#ffa764', '#f7ec78', '#99f5cd', '#81c6ff', '#203df5', '#b896ff', '#ffffff'].map(
            (v) => (
              <button
                title={v}
                aria-label={v}
                key={v}
                className={v === c.color ? 'chosen' : ''}
                style={{ background: v }}
                onClick={() => set({ color: v })}
              />
            ),
          )}
        </div>
        {['punch', 'number', 'note'].includes(id) && (
          <div className="color-field">
            文字颜色
            <div className="seg">
              <button className={c.ink === '#ffffff' ? 'sel' : ''} onClick={() => set({ ink: '#ffffff' })}>
                浅色
              </button>
              <button className={c.ink === '#101116' ? 'sel' : ''} onClick={() => set({ ink: '#101116' })}>
                深色
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="fields">
        <div className="color-field">
          <h4>位置与尺寸</h4>
          <button className="mark-key" onClick={mark}>
            {here >= 0 ? <DiamondMinus /> : <DiamondPlus />}
            {here >= 0 ? '删除' : '添加'}关键帧
          </button>
        </div>
        {!!path.length && (
          <div className="keyframes">
            {path.map(([s], i) => (
              <button key={s} className={here === i ? 'on' : ''} onClick={() => pauseAt(s)}>
                {s.toFixed(2)}s
              </button>
            ))}
            <div className="helper">停在新时间点，拖动即可记录位置。</div>
          </div>
        )}
        <Slider
          label="缩放"
          min={20}
          max={240}
          value={scale * 100}
          unit="%"
          change={(v) => set({ scale: v / 100 })}
        />
        <Slider label="水平" min={0} max={100} value={x * 100} unit="%" change={(v) => set({ x: v / 100 })} />
        <Slider label="垂直" min={0} max={100} value={y * 100} unit="%" change={(v) => set({ y: v / 100 })} />
        <Slider
          label="旋转"
          min={-180}
          max={180}
          value={Math.round((rotation * 180) / Math.PI)}
          unit="°"
          change={(v) => set({ rotation: (v * Math.PI) / 180 })}
        />
        {id === 'note' && (
          <>
            <Slider label="线宽" min={-600} max={600} value={dx} change={(v) => set({ dx: v })} />
            <Slider label="线高" min={-360} max={360} value={dy} change={(v) => set({ dy: v })} />
          </>
        )}
      </div>
      <div className="fields">
        <h4>时间</h4>
        <Slider
          label="时长"
          min={1}
          max={12}
          step={0.25}
          unit="s"
          value={duration}
          change={(v) => set({ duration: v, starts: c.starts?.map((s) => (s * v) / duration) })}
        />
        {id !== 'caption' && (
          <Slider
            label="动速"
            min={0.25}
            max={2.5}
            step={0.05}
            value={speed}
            unit="×"
            change={(v) => set({ speed: v })}
          />
        )}
      </div>
    </div>
  )
}

function compact(c: ClipConfig) {
  const d = preset(c.id, c.vertical)
  const changes = Object.fromEntries(
    Object.entries(c).filter(([key, value]) => value !== d[key as keyof ClipConfig]),
  )
  return { id: c.id, ...(c.vertical ? { vertical: true } : {}), ...changes }
}
function Copy({ text, label }: { text: string; label: string }) {
  const [ok, done] = useState(false)
  return (
    <button
      className="soft"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
        } catch {
          const el = document.createElement('textarea')
          el.value = text
          document.body.append(el)
          el.select()
          const copied = document.execCommand('copy')
          el.remove()
          if (!copied) return
        }
        done(true)
        setTimeout(() => done(false), 1500)
      }}
    >
      {ok ? <Check /> : <CopyIcon />}
      {ok ? '已复制' : label}
    </button>
  )
}

export function ExportDialog({ config: c, onClose }: { config: ClipConfig; onClose: () => void }) {
  const [local, available] = useState(false)
  const [state, setState] = useState({ busy: false, file: '', error: '' })
  useEffect(() => {
    if (import.meta.env.DEV)
      fetch('/__forma/export')
        .then((r) => r.json())
        .then((r) => available(!!r.available))
        .catch(() => {})
  }, [])
  const data = compact(c)
  const json = JSON.stringify(data, null, 2)
  const code = `import { Clip } from 'forma-motion'
import 'forma-motion/fonts.css'

export function Take({ frame, fps = 60 }) {
  return <Clip t={frame / fps} config={${json.replaceAll('\n', '\n  ')}} />
}`
  const command =
    'npm run render -- --data ' +
    btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data))))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replaceAll('=', '')
  const mov = isOverlay(c.id)
  return (
    <div
      className="scrim"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !state.busy) onClose()
      }}
    >
      <section className="dialog" role="dialog" aria-modal="true">
        <div className="panehead">
          <h2>导出{catalog[c.id][0]}</h2>
          <button disabled={state.busy} onClick={onClose} aria-label="关闭">
            <X size={20} />
          </button>
        </div>
        <div className="spec">
          {mov ? '透明 MOV · ProRes 4444' : 'MP4 · H.264'}　{c.vertical ? '1080 × 1920' : '1920 × 1080'}　60
          fps　{c.duration} s
        </div>
        {local && (
          <button
            disabled={state.busy}
            className="primary"
            onClick={async () => {
              setState({ busy: true, file: '', error: '' })
              try {
                const res = await fetch('/__forma/export', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ...data, duration: c.duration }),
                })
                const result = await res.json()
                if (!res.ok) throw Error(result.message || '无法导出')
                setState({ busy: false, file: result.absolute, error: '' })
              } catch (e) {
                setState({ busy: false, file: '', error: String(e) })
              }
            }}
          >
            {state.busy ? <LoaderCircle className="spin" /> : <Clapperboard />}
            {state.busy ? '正在逐帧渲染…' : '渲染到本机'}
          </button>
        )}
        {state.file && <p className="saved">已保存到 {state.file}</p>}
        {state.error && <p>{state.error}</p>}
        <p>
          {local
            ? '导出只包含组件，预览底图和安全区会隐藏。'
            : '在 forma-motion 工程目录执行以下命令即可导出。双击工程内的「打开工作台」也可以直接渲染。'}
        </p>
        <div className="codebox">
          <pre>{command}</pre>
          <Copy text={command} label="复制命令" />
        </div>
        <div className="panehead">
          <h4>React 组件</h4>
          <Copy text={code} label="复制 JSX" />
        </div>
        <pre>{code}</pre>
      </section>
    </div>
  )
}
