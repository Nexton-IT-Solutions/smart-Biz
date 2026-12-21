import { BanknotesIcon, CubeIcon, ExclamationTriangleIcon, PlusIcon, ShoppingCartIcon, TagIcon } from '@heroicons/react/24/outline';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../../../components/ui/StatCard';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { initialsOf } from '../../../lib/initials';
import { formatMoney, totalCost } from '../../../lib/money';
import { PATHS } from '../../../routes/paths';
import { useAuth } from '../../auth/useAuth';
import { useProducts } from '../../products/hooks';
import ProfileEditDialog from '../../profile/components/ProfileEditDialog';
import { usePermissions, useProfile } from '../../profile/hooks';
import { useSales } from '../../sales/hooks';
import { useStaff } from '../../staff/hooks';
import LowStockList from '../components/LowStockList';
import OnboardingChecklist from '../components/OnboardingChecklist';

function greeting() {
  const hour = new Date().getHours();

  return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
}

export default function DashboardPage() {
  const { session } = useAuth();
  const { profile } = useProfile();
  const { isOwner, canAddProducts } = usePermissions();
  const { products, error, refetch } = useProducts();
  const { sales } = useSales({});
  const { staff } = useStaff(isOwner);
  const [profileOpen, setProfileOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const profilePopoverRef = useRef<HTMLDivElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);

  const stats = useMemo(() => {
    const active = (products ?? []).filter((product) => product.active);
    const lowStock = active
      .filter((product) => product.minStockThreshold !== null && product.quantity < product.minStockThreshold)
      .sort((a, b) => a.quantity - b.quantity);

    const byCategory = new Map<string, { products: number; units: number }>();
    for (const product of active) {
      const name = product.categoryName ?? 'No category';
      const entry = byCategory.get(name) ?? { products: 0, units: 0 };
      entry.products += 1;
      entry.units += product.quantity;
      byCategory.set(name, entry);
    }

    return {
      active,
      lowStock,
      units: active.reduce((sum, product) => sum + product.quantity, 0),
      costValue: active.reduce((sum, product) => sum + totalCost(product.purchasePrice, product.quantity), 0),
      sellingValue: active.reduce((sum, product) => sum + totalCost(product.sellingPrice, product.quantity), 0),
      categories: [...byCategory]
        .map(([name, totals]) => ({ name, ...totals }))
        .sort((a, b) => b.products - a.products || a.name.localeCompare(b.name)),
    };
  }, [products]);

  const fullName = profile?.fullName ?? session?.fullName;
  const firstName = fullName?.split(/\s+/)[0];

  useEffect(() => {
    if (!profileOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !profilePopoverRef.current?.contains(event.target)) setProfileOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setProfileOpen(false);
        profileTriggerRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileOpen]);

  return (
    <main className='mx-auto max-w-6xl px-5 py-8'>
      <div className='flex items-start justify-between gap-4'>
        <div className='min-w-0'>
          <p className='text-sm text-muted'>{profile?.businessName}</p>
          <h1 className='mt-1 text-[22px] font-extrabold wrap-anywhere'>
            {greeting()}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <p className='mt-1 text-muted'>Here’s what’s happening in your shop today.</p>
        </div>
        <div ref={profilePopoverRef} className='relative shrink-0'>
          <button
            ref={profileTriggerRef}
            type='button'
            onClick={() => setProfileOpen((open) => !open)}
            aria-label='Toggle profile details'
            aria-expanded={profileOpen}
            aria-controls='dashboard-profile-popover'
            className='grid size-10 place-items-center rounded-full bg-brand-400 text-sm font-extrabold text-white transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-900'
          >
            {fullName ? initialsOf(fullName) : '?'}
          </button>
          {profileOpen && (
            <div
              id='dashboard-profile-popover'
              role='region'
              aria-label='Profile details'
              className='absolute right-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-2.5rem)] rounded-xl border border-line bg-surface p-4 text-left shadow-lg'
            >
              <p className='font-bold wrap-anywhere'>{fullName ?? 'Profile'}</p>
              <p className='mt-1 break-all text-sm text-muted'>{profile?.email ?? session?.email ?? 'Loading profile...'}</p>
              {profile?.businessName && <p className='mt-2 text-sm text-muted'>{profile.businessName}</p>}
              {profile?.phone && <p className='mt-1 text-sm text-muted'>{profile.phone}</p>}
              {profile?.location && <p className='mt-1 text-sm text-muted'>{profile.location}</p>}
              <button
                type='button'
                onClick={() => {
                  setProfileOpen(false);
                  setEditProfileOpen(true);
                }}
                className='mt-3 block rounded-lg bg-notice px-3 py-2 text-center text-sm font-semibold text-brand-900 transition hover:bg-brand-400/20 focus-visible:outline-2 focus-visible:outline-brand-900'
              >
                Edit profile
              </button>
            </div>
          )}
        </div>
      </div>

      <div className='mt-6 flex flex-wrap gap-3'>
        <Link to={PATHS.sell} className={`${PRIMARY_BUTTON_CLASS} sm:w-auto`}>
          <ShoppingCartIcon aria-hidden className='mr-2 size-5' /> Sell now
        </Link>
        {canAddProducts && (
          <Link to={PATHS.newProduct} className={`${SECONDARY_BUTTON_CLASS} sm:w-auto`}>
            <PlusIcon aria-hidden className='mr-2 size-5' /> Add product
          </Link>
        )}
      </div>

      {!products && error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : !products ? (
        <div role='status' className='mt-8'>
          <span className='sr-only'>Loading your dashboard…</span>
          <div aria-hidden className='grid grid-cols-2 gap-4 xl:grid-cols-4'>
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className='h-32 rounded-2xl' />
            ))}
          </div>
          <Skeleton className='mt-6 h-64 rounded-2xl' />
        </div>
      ) : (
        <>
          {isOwner && session?.userId && (
            <OnboardingChecklist
              userId={session.userId}
              steps={[
                {
                  id: 'product',
                  label: 'Add your first product',
                  detail: 'A photo, a price and how many you have.',
                  done: stats.active.length > 0,
                  href: PATHS.newProduct,
                  cta: 'Add product',
                },
                {
                  id: 'sale',
                  label: 'Make your first sale',
                  detail: 'Open Sell, tap a product and charge.',
                  done: sales.length > 0,
                  href: PATHS.sell,
                  cta: 'Start selling',
                },
                {
                  id: 'cashier',
                  label: 'Add a cashier',
                  detail: 'They get an email with a temporary password.',
                  done: (staff ?? []).some((member) => member.id !== session.userId),
                  href: PATHS.staff,
                  cta: 'Add cashier',
                },
              ]}
            />
          )}

          <div className='mt-8 grid grid-cols-2 gap-4 xl:grid-cols-4'>
            <StatCard to={PATHS.products} icon={CubeIcon} label='Products' value={String(stats.active.length)} detail={`${stats.units} units in stock`} />
            <StatCard
              to={PATHS.lowStock}
              icon={ExclamationTriangleIcon}
              label='Low stock'
              value={String(stats.lowStock.length)}
              detail={stats.lowStock.length > 0 ? 'Needs restocking' : 'All stocked up'}
              tone={stats.lowStock.length > 0 ? 'warn' : 'default'}
            />
            <StatCard icon={BanknotesIcon} label='Stock value' value={formatMoney(stats.costValue)} detail='What your stock cost you' />
            <StatCard icon={TagIcon} label='Selling value' value={formatMoney(stats.sellingValue)} detail='If everything sells' />
          </div>

          <div className='mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]'>
            <LowStockList products={stats.lowStock} />

            <section aria-label='Categories' className='rounded-2xl border border-line bg-surface p-5'>
              <div className='flex items-center justify-between gap-3'>
                <h2 className='font-extrabold'>Categories</h2>
                <Link to={PATHS.products} className='font-semibold text-brand-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-900'>
                  Products
                </Link>
              </div>

              {stats.categories.length === 0 ? (
                <p className='mt-4 text-muted'>No products yet. Add your first product to get started.</p>
              ) : (
                <ul className='mt-3 divide-y divide-line'>
                  {stats.categories.map((category) => (
                    <li key={category.name} className='flex items-center justify-between gap-3 py-3'>
                      <span className='font-semibold wrap-anywhere'>{category.name}</span>
                      <span className='shrink-0 text-sm text-muted'>
                        {category.products} {category.products === 1 ? 'product' : 'products'} · {category.units} units
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
      {editProfileOpen && <ProfileEditDialog onClose={() => setEditProfileOpen(false)} />}
    </main>
  );
}
