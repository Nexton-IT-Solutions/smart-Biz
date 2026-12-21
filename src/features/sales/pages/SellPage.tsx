import { XMarkIcon } from '@heroicons/react/24/outline';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import type { ApiError } from '../../../api/errors';
import BottomSheet from '../../../components/ui/BottomSheet';
import FilterChips, { type ChipOption } from '../../../components/ui/FilterChips';
import LoadError from '../../../components/ui/LoadError';
import Skeleton from '../../../components/ui/Skeleton';
import { customerKeys } from '../../customers/hooks';
import { productKeys } from '../../products/queryKeys';
import { useProductCategories } from '../../product-categories/hooks';
import { useProducts } from '../../products/hooks';
import { usePermissions, useProfile } from '../../profile/hooks';
import { createSale, type Sale } from '../api';
import CartBar from '../components/CartBar';
import CartPanel from '../components/CartPanel';
import CheckoutSheet from '../components/CheckoutSheet';
import ProductGrid from '../components/ProductGrid';
import SellHeader from '../components/SellHeader';
import { calculateDiscount } from '../cart';
import { useOnline } from '../../../lib/useOnline';
import { useCart } from '../hooks';

export default function SellPage() {
  const { products, error, refetch } = useProducts();
  const { categories } = useProductCategories();
  const { profile } = useProfile();
  const { isOwner } = usePermissions();
  const cart = useCart();
  const queryClient = useQueryClient();
  const offline = !useOnline();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [stockNotice, setStockNotice] = useState<string | null>(null);

  // searching waits a beat so typing does not refilter on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);

    return () => clearTimeout(timer);
  }, [search]);

  // a refetch (e.g. after a stock conflict) pulls cart quantities back in line
  useEffect(() => {
    if (products) cart.syncStock(products);
  }, [products, cart.syncStock]);

  // a discount belongs to the sale it was typed for
  useEffect(() => {
    if (cart.lines.length === 0) cart.setDiscount(null);
  }, [cart.lines.length, cart.setDiscount]);

  const available = useMemo(() => (products ?? []).filter((product) => product.active), [products]);

  const categoryOptions = useMemo<ChipOption[]>(
    () => [{ value: '', label: 'All' }, ...(categories ?? []).map((category) => ({ value: category.id, label: category.name }))],
    [categories],
  );

  const term = debouncedSearch.trim().toLowerCase();
  const shown = available.filter(
    (product) => product.name.toLowerCase().includes(term) && (!categoryId || product.categoryId === categoryId),
  );

  const effectiveDiscount = isOwner ? cart.discount : null;
  const total = cart.subtotal - calculateDiscount(cart.subtotal, effectiveDiscount);

  function openCheckout() {
    // one id per sale: generated here, reused by every retry until it lands
    // or the cart is cleared, then the next sale gets a fresh one
    if (!cart.transactionId) cart.setTransactionId(crypto.randomUUID());
    setCheckoutOpen(true);
  }

  function clearCart() {
    // clears lines, discount and the transaction id together
    cart.clear();
  }

  async function handleStockConflict(conflict: ApiError) {
    setCheckoutOpen(false);
    setMobileCartOpen(false);

    const result = await refetch().catch(() => null);
    const freshProducts = result?.data ?? products ?? [];

    // the server names the product it is short on ("Not enough stock for X")
    const named = conflict.message.replace(/^Not enough stock for\s+/i, '').trim().toLowerCase();
    const line = cart.lines.find((candidate) => candidate.product.name.toLowerCase() === named || (named !== '' && candidate.product.name.toLowerCase().includes(named)));
    const fresh = line ? freshProducts.find((product) => product.id === line.product.id) : undefined;

    setStockNotice(fresh ? `Only ${fresh.quantity} left. Update the quantity to continue.` : conflict.message);

    if (line) {
      setTimeout(() => document.getElementById(`product-${line.product.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
    }
  }

  function handleSaleRecorded(_sale: Sale) {
    setCheckoutOpen(false);
    clearCart();
    // the shelf, the sales list and any credit balances just changed
    queryClient.invalidateQueries({ queryKey: productKeys.all });
    queryClient.invalidateQueries({ queryKey: customerKeys.all });
    queryClient.invalidateQueries({ queryKey: ['sales'] });
    queryClient.invalidateQueries({ queryKey: ['debtors'] });
  }

  const cartPanel = (
    <CartPanel
      lines={cart.lines}
      discount={effectiveDiscount}
      onDiscountChange={cart.setDiscount}
      canDiscount={isOwner}
      offline={offline}
      onClear={clearCart}
      onQuantityChange={cart.setQuantity}
      onRemove={cart.remove}
      onCharge={() => {
        setMobileCartOpen(false);
        openCheckout();
      }}
    />
  );

  return (
    <main className='mx-auto max-w-6xl bg-notice lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start lg:gap-5 xl:grid-cols-[minmax(0,1fr)_380px]'>
      <section className='px-5 py-6 pb-28 lg:pb-6'>
        <SellHeader businessName={profile?.businessName} search={search} onSearchChange={setSearch} />

        <div className='mt-5'>
          <FilterChips scrollable ariaLabel='Filter by category' options={categoryOptions} value={categoryId} onChange={setCategoryId} />
        </div>

        {stockNotice && (
          <div role='alert' className='mt-4 flex items-center justify-between gap-3 rounded-xl bg-warn/10 px-4 py-3 font-semibold text-warn'>
            <span>{stockNotice}</span>
            <button
              type='button'
              onClick={() => setStockNotice(null)}
              aria-label='Dismiss'
              className='grid size-9 shrink-0 place-items-center rounded-lg transition hover:bg-warn/10 focus-visible:outline-2 focus-visible:outline-brand-900'
            >
              <XMarkIcon aria-hidden className='size-5' />
            </button>
          </div>
        )}

        {shown.length > 0 || products ? (
          <ProductGrid
            products={shown}
            quantities={cart.quantities}
            emptyMessage={available.length === 0 ? 'No products yet. Add a product first, then it can be sold here.' : 'No products match your search.'}
            onAdd={cart.add}
            onQuantityChange={(product, quantity) => (quantity <= 0 ? cart.remove(product.id) : cart.setQuantity(product.id, quantity))}
          />
        ) : error ? (
          <LoadError message={error.message} onRetry={() => refetch()} />
        ) : (
          <div role='status' className='mt-5'>
            <span className='sr-only'>Loading products…</span>
            <div aria-hidden className='grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-4'>
              {Array.from({ length: 8 }, (_, index) => (
                <Skeleton key={index} className='h-48 rounded-2xl' />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* persistent right-hand panel on tablet and desktop */}
      <aside aria-label='Cart' className='mr-5 mt-5 hidden h-[calc(100vh-2.5rem)] overflow-hidden rounded-2xl border border-line bg-surface lg:sticky lg:top-4 lg:block'>
        {cartPanel}
      </aside>

      {/* sticky bottom bar on a phone; expands into the cart sheet */}
      <CartBar count={cart.count} total={total} onOpen={() => setMobileCartOpen(true)} />
      {mobileCartOpen && (
        <BottomSheet title='Cart' onClose={() => setMobileCartOpen(false)}>
          <div className='h-[calc(88vh-4.4rem)]'>{cartPanel}</div>
        </BottomSheet>
      )}

      {checkoutOpen && cart.transactionId && cart.lines.length > 0 && (
        <CheckoutSheet
          lines={cart.lines}
          discount={effectiveDiscount}
          transactionId={cart.transactionId}
          onClose={() => setCheckoutOpen(false)}
          onConfirm={createSale}
          onStockConflict={handleStockConflict}
          onSaleRecorded={handleSaleRecorded}
        />
      )}
    </main>
  );
}
