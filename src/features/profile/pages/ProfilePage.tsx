import { zodResolver } from '@hookform/resolvers/zod';
import { DevicePhoneMobileIcon, MapPinIcon, UserIcon } from '@heroicons/react/24/outline';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { ApiError } from '../../../api/errors';
import TextField from '../../../components/form/TextField';
import { LINK_CLASS, PRIMARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { cleanPhone, isGhanaPhone } from '../../../lib/phone';
import { PATHS } from '../../../routes/paths';
import type { Profile } from '../api';
import { useProfile, useUpdateProfile } from '../hooks';

const profileSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your full name.').max(255, 'Use 255 characters or fewer.'),
  location: z.string().trim().max(255, 'Use 255 characters or fewer.'),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || isGhanaPhone(value), 'Enter a Ghana number, like 024 412 3456.'),
});

type ProfileFormInputs = z.infer<typeof profileSchema>;

const FIELD_NAMES = Object.keys(profileSchema.shape) as (keyof ProfileFormInputs)[];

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

function ProfileForm({ profile }: { profile: Profile }) {
  const { save, isLoading } = useUpdateProfile();
  const isOwner = profile.role === 'OWNER';
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProfileFormInputs>({
    resolver: zodResolver(profileSchema),
    // a save replaces everything, so start from what is stored
    defaultValues: { fullName: profile.fullName, location: profile.location ?? '', phone: profile.phone ?? '' },
  });

  function onSubmit(data: ProfileFormInputs) {
    save(
      { fullName: data.fullName, location: isOwner ? data.location || undefined : undefined, phone: data.phone ? cleanPhone(data.phone) : null },
      {
        onSuccess: () => toast.success('Profile saved'),
        onError: (failure) => {
          if (!(failure instanceof ApiError)) return toast.error(failure.message);
          if (failure.status === 409) return setError('phone', { message: failure.message });
          const known = FIELD_NAMES.filter((name) => failure.fieldErrors[name] && (isOwner || name !== 'location'));
          known.forEach((name) => setError(name, { message: failure.fieldErrors[name] }));
          // an error for a hidden field has nowhere else to show
          if (known.length === 0) toast.error(failure.fieldErrors.location ?? failure.message);
        },
      },
    );
  }

  return (
    <>
      <p className='mt-2 text-muted wrap-anywhere'>
        {profile.email}
        {profile.businessName && ` · ${profile.businessName}`}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className='mt-8'>
        <fieldset disabled={isLoading} className='flex min-w-0 flex-col gap-5'>
          <TextField id='fullName' label='Full name' icon={UserIcon} autoComplete='name' error={errors.fullName?.message} {...register('fullName')} />
          <TextField id='phone' label='Phone' type='tel' icon={DevicePhoneMobileIcon} placeholder='024 XXX XXXX' autoComplete='tel' error={errors.phone?.message} {...register('phone')} />
          {isOwner && (
            <TextField id='location' label='Business location' icon={MapPinIcon} placeholder='Kumasi, Adum' error={errors.location?.message} {...register('location')} />
          )}
          <button type='submit' className={PRIMARY_BUTTON_CLASS}>
            {isLoading ? 'Saving...' : 'Save changes'}
          </button>
        </fieldset>
      </form>
    </>
  );
}
