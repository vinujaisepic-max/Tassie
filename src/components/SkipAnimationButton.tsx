export default function SkipAnimationButton({ onSkip }: { onSkip: () => void }) {
  return (
    <button type="button" className="skip-btn" onClick={onSkip}>
      Skip Animation
    </button>
  );
}
