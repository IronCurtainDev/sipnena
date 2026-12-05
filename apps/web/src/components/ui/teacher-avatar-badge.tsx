interface TeacherAvatarBadgeProps {
  name: string;
  avatarInitials: string;
  avatarUrl?: string;
  className?: string;
}

/** Render a teacher's uploaded photo or fall back to their initials. */
export function TeacherAvatarBadge({
  name,
  avatarInitials,
  avatarUrl,
  className = "h-10 w-10 bg-[var(--sn-primary)] text-xs font-extrabold text-white",
}: TeacherAvatarBadgeProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`}
    >
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={name}
          className="h-full w-full object-cover"
        />
      ) : (
        <span aria-hidden="true">{avatarInitials}</span>
      )}
    </span>
  );
}
