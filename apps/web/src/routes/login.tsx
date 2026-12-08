import { RedirectToLoginPage } from "@/features/auth/redirect-to-login";
import { CreateAccountRoleChooseScreen } from "@/features/create-account/role-choose-screen";
import { AdminLoginScreen } from "@/features/login/admin-login-screen";
import { GoogleCompleteScreen } from "@/features/login/google-complete-screen";
import { NenaLokaLoginScreen } from "@/features/login/screen";
import { ParentLoginScreen } from "@/features/login/parent-login-screen";

export function LoginPage() {
  return <CreateAccountRoleChooseScreen mode="login" />;
}

export function LoginStudentPage() {
  return <NenaLokaLoginScreen />;
}

export function LoginParentPage() {
  return <ParentLoginScreen />;
}

export function LoginTeacherPage() {
  return <NenaLokaLoginScreen role="teacher" />;
}

export function LoginAdminPage() {
  return <AdminLoginScreen />;
}

export function GoogleCompletePage() {
  return <GoogleCompleteScreen />;
}

export function SignupPage() {
  return <RedirectToLoginPage />;
}
