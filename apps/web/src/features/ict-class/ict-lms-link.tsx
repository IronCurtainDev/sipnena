import { Link } from "@tanstack/react-router";
import { useAppConfig } from "@/lib/api/config";

interface IctLmsLinkProps {
  className: string;
  openLabel: string;
  soonLabel: string;
  testId?: string;
  onNavigate?: () => void;
}

/** Points at login when LMS is open; otherwise the pre-launch coming-soon page. */
export function IctLmsLink({
  className,
  openLabel,
  soonLabel,
  testId,
  onNavigate,
}: IctLmsLinkProps) {
  const config = useAppConfig();
  const open = config.data?.lmsEnabled !== false;
  return (
    <Link
      to={open ? "/login" : "/coming-soon"}
      className={className}
      data-testid={testId}
      onClick={onNavigate}
    >
      {open ? openLabel : soonLabel}
    </Link>
  );
}
