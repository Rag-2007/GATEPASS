import { useSession } from '../auth/session';
import WardenStudents from '../roles/warden/screens/StudentDirectory/StudentDirectoryScreen';
import CaretakerStudents from '../roles/caretaker/screens/StudentDirectory/StudentDirectoryScreen';

export default function StudentsRoute() {
  const { session } = useSession();
  if (session?.role === 'WARDEN') return <WardenStudents />;
  if (session?.role === 'CARETAKER') return <CaretakerStudents />;
  return null;
}
