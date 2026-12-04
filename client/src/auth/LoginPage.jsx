import { Link, useNavigate } from 'react-router-dom';
import { useSession } from './SessionProvider.jsx';
import AuthForm from './AuthForm.jsx';

export default function LoginPage() {
  const { signIn } = useSession();
  const navigate = useNavigate();

  return (
    <AuthForm
      title="Log in"
      submitLabel="Log in"
      submitTestId="login-button"
      onSubmit={async (email, password) => {
        await signIn(email, password);
        navigate('/search');
      }}
      footer={
        <>
          No account yet?{' '}
          <Link to="/signup" data-testid="go-to-signup" className="text-indigo-600 font-medium">Sign up</Link>
        </>
      }
    />
  );
}
