import { useSession } from '../auth/session';
import WardenCurrentlyOut from '../roles/warden/screens/CurrentlyOut/CurrentlyOutScreen';
import CaretakerCurrentlyOut from '../roles/caretaker/screens/CurrentlyOut/CurrentlyOutScreen';

export default function CurrentlyOutRoute() {
  const { session } = useSession();
  if (session?.role === 'WARDEN') return <WardenCurrentlyOut />;
  if (session?.role === 'CARETAKER') return <CaretakerCurrentlyOut />;
  return null;
}
