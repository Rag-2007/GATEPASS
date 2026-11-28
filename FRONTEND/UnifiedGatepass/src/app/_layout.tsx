import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { SessionProvider, landingRoute, useSession } from '../auth/session';

const studentRoutes = new Set(['passes', 'apply', 'apply-form', 'active-pass', 'track-pass']);
const sharedRoutes = new Set(['profile']);
const wardenOnlyRoutes = new Set(['audit', 'blocked-students']);

function AuthGuard({ children }: { children: React.ReactNode }) {
  const { session } = useSession();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const route = segments[0] as string | undefined;
    const isLogin = !route || route === 'index' || route === 'auth';
    if (!session && !isLogin) {
      router.replace('/');
      return;
    }
    if (!session) return;
    if (isLogin) {
      router.replace(landingRoute(session.role) as never);
      return;
    }
    if (session.role === 'STUDENT' && !studentRoutes.has(route) && !sharedRoutes.has(route)) {
      router.replace('/passes');
      return;
    }
    if (session.role !== 'STUDENT' && studentRoutes.has(route)) {
      router.replace('/dashboard');
      return;
    }
    if (session.role !== 'WARDEN' && wardenOnlyRoutes.has(route)) {
      router.replace('/dashboard');
    }
  }, [router, segments, session]);

  return <>{children}</>;
}

export default function RootLayout() {
  return (
    <SessionProvider>
      <AuthGuard>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="auth" />
          <Stack.Screen name="passes" />
          <Stack.Screen name="apply" />
          <Stack.Screen name="apply-form" />
          <Stack.Screen name="active-pass" />
          <Stack.Screen name="track-pass" />
          <Stack.Screen name="dashboard" />
          <Stack.Screen name="approvals" />
          <Stack.Screen name="currently-out" />
          <Stack.Screen name="students" />
          <Stack.Screen name="profile" />
          <Stack.Screen name="audit" />
          <Stack.Screen name="blocked-students" />
        </Stack>
      </AuthGuard>
    </SessionProvider>
  );
}
