import { useSession } from '../auth/session';
import StudentProfile from '../roles/student/screens/Profile/ProfileScreen';
import WardenProfile from '../roles/warden/screens/Profile/ProfileScreen';
import CaretakerProfile from '../roles/caretaker/screens/Profile/ProfileScreen';

export default function ProfileRoute() {
  const { session } = useSession();
  if (session?.role === 'STUDENT') return <StudentProfile />;
  if (session?.role === 'WARDEN') return <WardenProfile />;
  if (session?.role === 'CARETAKER') return <CaretakerProfile />;
  return null;
}
