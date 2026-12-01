import { useParams } from "@tanstack/react-router";
import { ParentChildDetailScreen } from "./child-detail-screen";
import { ParentFamilyOverviewScreen } from "./family-overview-screen";

/** Parent portal: family overview at /parent, child detail at /parent/child/:id. */
export function ParentDashboardScreen() {
  const { studentId } = useParams({ strict: false });
  if (studentId) {
    return <ParentChildDetailScreen />;
  }
  return <ParentFamilyOverviewScreen />;
}
