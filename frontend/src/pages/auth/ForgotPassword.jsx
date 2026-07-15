import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MailCheck } from 'lucide-react';
import AuthLayout from '@/components/layout/AuthLayout';
import FormField from '@/components/common/FormField';
import Spinner from '@/components/common/Spinner';
import { authApi } from '@/api/auth';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async ({ email }) => {
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch {
      toast.error('Something went wrong. Try again.');
    }
  };

  return (
    <AuthLayout
      title="Reset password"
      subtitle={sent ? undefined : 'Enter your email and we’ll send reset instructions.'}
      footer={
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div className="rounded-card bg-accent/10 p-6 text-center">
          <MailCheck className="mx-auto mb-3 text-accent" size={32} />
          <p className="text-sm text-slate-600 dark:text-slate-300">
            If an account exists for that email, reset instructions are on the way.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register('email', { required: 'Email is required' })}
          />
          <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
            {isSubmitting ? <Spinner /> : 'Send reset link'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
