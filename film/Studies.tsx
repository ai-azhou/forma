import { Particles, Fold, LightField } from '../src'
export const studies = [
  'alloy',
  'nova',
  'silk',
  'cobalt',
  'petal',
  'dust',
  'tone',
  'sun',
  'halo',
  'coral',
] as const
export function Study({ id, width, height }: { id: string; width: number; height: number }) {
  const res = { width, height }
  switch (id) {
    case 'alloy':
      return (
        <Fold
          {...res}
          t={2.1}
          yaw={0.52}
          pitch={0.87}
          roll={-0.5}
          zoom={1.45}
          ribs={0.4}
          center={[0.6, 0.44]}
        />
      )
    case 'nova':
      return <LightField {...res} t={4.3} zoom={0.87} roll={-0.43} color="#ff5722" />
    case 'silk':
      return <LightField {...res} t={6.5} zoom={1.4} roll={1.4} color="#47fed9" exposure={2.2} />
    case 'cobalt':
      return <Fold {...res} t={2.1} yaw={0.23} metal={0} background="paper" color="#152cff" zoom={0.68} />
    case 'petal':
      return (
        <Fold
          {...res}
          t={2.3}
          roll={0.25}
          pitch={0.3}
          color="#ffd0ab"
          background="paper"
          zoom={1.7}
          metal={0.08}
        />
      )
    case 'dust':
      return <Particles {...res} t={2.3} roll={0.41} pitch={0.23} color="#ecf2ff" exposure={1.2} />
    case 'tone':
      return <LightField {...res} t={2.65} zoom={1.75} roll={-0.85} color="#fb4793" exposure={1.8} />
    case 'sun':
      return <LightField {...res} mode="pulse" t={0.7} color="#ff421c" zoom={2.1} exposure={2} />
    case 'halo':
      return <Particles {...res} t={1.9} mode="knot" roll={0.36} pitch={0.23} color="#ffa16d" zoom={0.66} />
    default:
      return (
        <Fold
          {...res}
          t={3.1}
          yaw={0.29}
          metal={0}
          color="#ff3708"
          background="paper"
          zoom={1.15}
          pitch={0.26}
        />
      )
  }
}
