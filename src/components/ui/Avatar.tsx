"use client";

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: number;
  className?: string;
  online?: boolean;
}

export default function Avatar({ src, name, size = 40, className = "", online }: AvatarProps) {
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: size, height: size }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name || "avatar"}
          width={size}
          height={size}
          className="h-full w-full rounded-full object-cover ring-2 ring-white/10"
        />
      ) : (
        <div
          className="grid h-full w-full place-items-center rounded-full bg-gradient-to-br from-blue-500 to-sky-400 font-semibold text-white"
          style={{ fontSize: size * 0.4 }}
        >
          {initial}
        </div>
      )}
      {online && (
        <span
          className="absolute bottom-0 right-0 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900"
          style={{ width: size * 0.28, height: size * 0.28 }}
        />
      )}
    </div>
  );
}
