import { CreateAccountRoleChooseScreen } from "@/features/create-account/role-choose-screen";
import { SipNenaLoginScreen } from "@/features/login/screen";
import { ParentLoginScreen } from "@/features/login/parent-login-screen";
import { SipNenaSignupScreen } from "@/features/signup/screen";

export function LoginPage() {
  return <CreateAccountRoleChooseScreen mode="login" />;
}

export function LoginStudentPage() {
  return <SipNenaLoginScreen />;
}

export function LoginParentPage() {
  return <ParentLoginScreen />;
}

export function SignupPage() {
  return <SipNenaSignupScreen />;
}
