import { useOptionalRouteParam } from "@/lib/route-params";
import { ParentChildDetailScreen } from "./child-detail-screen";
import { ParentFamilyOverviewScreen } from "./family-overview-screen";

/** Parent portal: family overview at /parent, child detail at /parent/child/:id. */
export function ParentDashboardScreen() {
  const studentId = useOptionalRouteParam("studentId");
  if (studentId) {
    return <ParentChildDetailScreen />;
  }
  return <ParentFamilyOverviewScreen />;
}
