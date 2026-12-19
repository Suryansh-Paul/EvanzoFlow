import ParticleBackground from './ParticleBackground';

// Graphite base + restrained monochrome lighting + particle field. Always behind content.
export default function Atmosphere({ intensity = 'subtle', glow = 'soft' }) {
  const strength = glow === 'strong' ? 0.075 : 0.045;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 bg-[#050505]">
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(60% 45% at 50% -8%, rgba(255,255,255,${strength}), transparent 70%),
                       radial-gradient(40% 35% at 100% 100%, rgba(255,255,255,${strength * 0.5}), transparent 70%)`,
        }}
      />
      <ParticleBackground intensity={intensity} />
    </div>
  );
}
