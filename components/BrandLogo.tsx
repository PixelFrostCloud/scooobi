export default function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <img
      src="/logo%20icon.png"
      alt=""
      aria-hidden="true"
      width={48}
      height={48}
      className={`shrink-0 rounded-md object-contain ${className}`}
    />
  );
}
