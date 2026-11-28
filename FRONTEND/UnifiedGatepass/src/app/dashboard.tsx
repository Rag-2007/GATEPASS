import { useSession } from '../auth/session';
import WardenDashboard from '../roles/warden/screens/Dashboard/DashboardScreen';
import CaretakerDashboard from '../roles/caretaker/screens/Dashboard/DashboardScreen';

export default function DashboardRoute() {
  const { session } = useSession();
  if (session?.role === 'WARDEN') return <WardenDashboard />;
  if (session?.role === 'CARETAKER') return <CaretakerDashboard />;
  return null;
}
