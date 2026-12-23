import { useNavigate } from 'react-router-dom';
import { MASTER_DB } from '../data';
import { MasterLibraryView } from '../components/MasterLibraryView';

export function LibraryPage() {
  const navigate = useNavigate();
  return <MasterLibraryView library={MASTER_DB} onClose={() => navigate('/studio')} />;
}
