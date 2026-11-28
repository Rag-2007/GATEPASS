import { useSession } from '../auth/session';
import WardenApprovals from '../roles/warden/screens/Approvals/ApprovalsScreen';
import CaretakerApprovals from '../roles/caretaker/screens/Approvals/ApprovalsScreen';

export default function ApprovalsRoute() {
  const { session } = useSession();
  if (session?.role === 'WARDEN') return <WardenApprovals />;
  if (session?.role === 'CARETAKER') return <CaretakerApprovals />;
  return null;
}
