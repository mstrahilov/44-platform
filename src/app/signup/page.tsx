import { AuthExperience } from '@/components/AuthExperience';

export default function SignupPage() {
  return (
    <main className="login-page login-page-account page-scroll">
      <AuthExperience variant="account" authenticatedDestination={null} />
    </main>
  );
}
