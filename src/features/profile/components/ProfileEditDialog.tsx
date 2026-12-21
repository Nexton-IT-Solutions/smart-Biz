import Dialog from '../../../components/ui/Dialog';
import LoadError from '../../../components/ui/LoadError';
import { useProfile } from '../hooks';
import ProfileForm from './ProfileForm';

export default function ProfileEditDialog({ onClose }: { onClose: () => void }) {
  const { profile, error, refetch } = useProfile();

  return (
    <Dialog title='Edit profile' onClose={onClose} showCloseButton>
      {profile ? (
        <ProfileForm profile={profile} onSaved={onClose} />
      ) : error ? (
        <LoadError message={error.message} onRetry={() => void refetch()} />
      ) : (
        <p className='mt-4 text-muted'>Loading your profile...</p>
      )}
    </Dialog>
  );
}
