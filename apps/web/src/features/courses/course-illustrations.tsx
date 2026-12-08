interface CourseCoverProps {
  courseId: string;
  coverImageUrl?: string;
}

function coverInitial(courseId: string): string {
  const cleaned = courseId.replace(/[^a-zA-Z0-9]/g, "");
  return (cleaned.slice(0, 1) || "N").toUpperCase();
}

/** Cover image, or a calm brand-neutral placeholder (never subject-mismatched art). */
export function CourseCoverIllustration({
  courseId,
  coverImageUrl,
}: CourseCoverProps) {
  if (coverImageUrl) {
    return (
      <img
        src={coverImageUrl}
        alt=""
        className="block h-full w-full object-cover select-none"
      />
    );
  }

  return (
    <div
      className="flex h-full w-full select-none items-center justify-center bg-[var(--nl-olive)]"
      aria-hidden="true"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--nl-primary)]/12 text-xl font-extrabold text-[var(--nl-primary)] sm:h-14 sm:w-14 sm:text-2xl">
        {coverInitial(courseId)}
      </span>
    </div>
  );
}
