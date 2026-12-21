import { Link } from 'react-router-dom';
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../../../components/ui/formStyles';
import { PATHS } from '../../../routes/paths';

// where a signed-out visitor lands first: create an account, or sign in
export default function WelcomePage() {
  return (
    <div className='mt-10'>
      <h1 className='text-[22px] font-extrabold'>Welcome to SmartBiz</h1>
      <p className='mt-1.5 text-muted'>Run your shop from one place — stock, sales, customers and expenses, without the spreadsheets.</p>

      <div className='mt-8 flex flex-col gap-3'>
        <Link to={PATHS.register} className={PRIMARY_BUTTON_CLASS}>
          Create your free account
        </Link>
        <Link to={PATHS.login} className={SECONDARY_BUTTON_CLASS}>
          Log in
        </Link>
      </div>

      <p className='mt-6 text-center text-xs text-muted'>14 days free — no card required. Set up in under 2 minutes.</p>
    </div>
  );
}
