import { CreateAccountRoleChooseScreen } from "@/features/create-account/role-choose-screen";
import { CreateAccountScreen } from "@/features/create-account/screen";
import { ParentCreateAccountScreen } from "@/features/create-account/parent-create-screen";

export function CreateAccountPage() {
  return <CreateAccountRoleChooseScreen />;
}

export function CreateAccountStudentPage() {
  return <CreateAccountScreen />;
}

export function CreateAccountParentPage() {
  return <ParentCreateAccountScreen />;
}
