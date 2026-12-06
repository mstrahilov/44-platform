import { AuthExperience } from '@/components/AuthExperience';

function safeReturnPath(value: string | undefined) {
  return value?.startsWith('/') && !value.startsWith('//') ? value : '/';
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string; source?: string }>;
}) {
  const params = await searchParams;
  const authenticatedDestination = params.source === 'account' ? '/you' : safeReturnPath(params.returnTo);

  return (
    <main className="login-page page-scroll">
      <AuthExperience variant="standalone" authenticatedDestination={authenticatedDestination} />
    </main>
  );
}
