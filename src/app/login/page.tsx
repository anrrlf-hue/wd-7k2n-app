import { LoginCard } from "@/components/auth/login-card";
import {safeReturnPath} from '@/lib/commerce/return-path';

function safeNext(value: string | string[] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return safeReturnPath(raw,'/explore/my');
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <main className="journey-surface min-h-screen">
      <div className="journey-shell py-10">
        <LoginCard nextPath={safeNext(params.next)} />
      </div>
    </main>
  );
}
