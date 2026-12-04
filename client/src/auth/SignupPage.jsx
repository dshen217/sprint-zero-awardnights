import { Link, useNavigate } from 'react-router-dom';
import { useSession } from './SessionProvider.jsx';
import AuthForm from './AuthForm.jsx';

export default function SignupPage() {
  const { signUp } = useSession();
  const navigate = useNavigate();

  return (
    <AuthForm
      title="Create your account"
      submitLabel="Sign up"
      submitTestId="signup-button"
      onSubmit={async (email, password) => {
        await signUp(email, password);
        navigate('/search');
      }}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" data-testid="go-to-login" className="text-indigo-600 font-medium">Log in</Link>
        </>
      }
    />
  );
}
