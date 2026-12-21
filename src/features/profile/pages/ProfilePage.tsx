import { Link } from 'react-router-dom';
import { LINK_CLASS, PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { PATHS } from '../../../routes/paths';
import { useProfile } from '../hooks';
import ProfileForm from '../components/ProfileForm';

export default function ProfilePage() {
  const { profile, error, refetch } = useProfile();

  return (
    <main className='mx-auto max-w-md px-5 py-10'>
      <Link to={PATHS.dashboard} className={LINK_CLASS}>
        Back
      </Link>
      <h1 className='mt-6 text-[22px] font-extrabold'>Your profile</h1>

      {profile ? (
        <ProfileForm profile={profile} />
      ) : error ? (
        <div className='mt-4'>
          <p className='text-danger'>{error.message}</p>
          <button type='button' onClick={() => refetch()} className={`${PRIMARY_BUTTON_CLASS} mt-4`}>
            Try again
          </button>
        </div>
      ) : (
        <p className='mt-4 text-muted'>Loading...</p>
      )}
    </main>
  );
}
