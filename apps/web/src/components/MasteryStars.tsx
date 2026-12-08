interface MasteryStarsProps {
  streak: number;
}

export function MasteryStars({ streak }: MasteryStarsProps) {
  const clamped = Math.max(0, Math.min(3, Math.trunc(streak)));

  return (
    <div
      className="stars-container"
      style={{ display: 'flex', gap: '4px', alignItems: 'center', justifyContent: 'center' }}
      aria-label={`Mastery ${clamped} of 3`}
    >
      {[1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="icon-masked-not-absolute mask-star"
          style={{
            width: '16px',
            height: '16px',
            backgroundColor: idx <= clamped ? 'var(--green)' : 'rgba(255, 255, 255, 0.16)',
          }}
        />
      ))}
    </div>
  );
}
