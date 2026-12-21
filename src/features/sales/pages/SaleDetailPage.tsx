import { ArrowLeftIcon, PrinterIcon, ShareIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../../../api/errors';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { LINK_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { formatMoney } from '../../../lib/money';
import { PATHS } from '../../../routes/paths';
import { usePermissions, useProfile } from '../../profile/hooks';
import SaleReceipt from '../components/SaleReceipt';
import VoidSaleSheet from '../components/VoidSaleSheet';
import { useSale, useVoidSale } from '../hooks';
import toast from 'react-hot-toast';

export default function SaleDetailPage() {
  const { id = '' } = useParams();
  const { profile } = useProfile();
  const { isOwner } = usePermissions();
  const { sale, error, isLoading, refetch } = useSale(id);
  const { voidThisSale, isVoiding, error: voidError } = useVoidSale(id);
  const [voidOpen, setVoidOpen] = useState(false);

  async function share() {
    if (!sale) return;

    const text = `${sale.receiptNumber ? `Receipt ${sale.receiptNumber} · ` : ''}${formatMoney(sale.totalAmount ?? 0)}${sale.voided ? ' (VOIDED)' : ''}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: 'SmartBiz sale', text });
      } catch {
        // the user closed the share sheet: nothing to do
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      toast.success('Sale details copied');
    } catch {
      toast.error('Could not copy the sale details');
    }
  }

  function confirmVoid(reason: string) {
    voidThisSale(reason, {
      onSuccess: () => setVoidOpen(false),
      onError: (failure) => {
        // already voided: the hook refreshes the sale, so the sheet closes
        // onto the voided receipt instead of showing an error
        if (failure instanceof ApiError && failure.status === 409) setVoidOpen(false);
      },
    });
  }

  const voidFailure =
    voidError && !(voidError instanceof ApiError && voidError.status === 409) ? voidError.message : null;

  return (
    <main className='mx-auto max-w-xl px-5 py-8'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <Link to={PATHS.sales} className={`inline-flex min-h-11 items-center gap-2 ${LINK_CLASS}`}>
          <ArrowLeftIcon aria-hidden className='size-5' /> Sales
        </Link>

        {sale && (
          <div className='flex gap-2'>
            <button type='button' onClick={share} className={`${SECONDARY_BUTTON_CLASS} w-auto px-4`}>
              <ShareIcon aria-hidden className='mr-2 size-5' /> Share
            </button>
            <button type='button' onClick={() => window.print()} className={`${SECONDARY_BUTTON_CLASS} w-auto px-4`}>
              <PrinterIcon aria-hidden className='mr-2 size-5' /> Print
            </button>
          </div>
        )}
      </div>

      <h1 className='mt-3 text-[22px] font-extrabold'>Sale detail</h1>

      {isLoading ? (
        <div role='status' className='mt-4'>
          <span className='sr-only'>Loading sale…</span>
          <Skeleton className='h-96 rounded-2xl' />
        </div>
      ) : error ? (
        <LoadError message={error.message} onRetry={() => refetch()} />
      ) : sale ? (
        <>
          <div className='mt-4'>
            <SaleReceipt sale={sale} businessName={profile?.businessName} />
          </div>

          {isOwner && !sale.voided && (
            <button
              type='button'
              onClick={() => setVoidOpen(true)}
              className='mt-5 inline-flex min-h-11 items-center font-semibold text-danger underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-brand-900'
            >
              Void sale
            </button>
          )}
        </>
      ) : null}

      {voidOpen && (
        <VoidSaleSheet isVoiding={isVoiding} error={voidFailure} onClose={() => setVoidOpen(false)} onConfirm={confirmVoid} />
      )}
    </main>
  );
}
