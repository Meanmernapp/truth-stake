import { useEffect, useState } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Loader2 } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { PaymentForm } from './payment-form';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
// This key will be replaced with the environment variable when available
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

interface PaymentModalProps {
  amount: number;
  userId: number;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  metadata?: Record<string, string>;
}

export function PaymentModal({
  amount,
  userId,
  isOpen,
  onClose,
  onSuccess,
  metadata = {},
}: PaymentModalProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && amount > 0) {
      const createPaymentIntent = async () => {
        setIsLoading(true);
        try {
          const response = await apiRequest('POST', '/api/payments/create-intent', {
            amount,
            metadata: {
              userId: userId.toString(),
              ...metadata,
            },
          });
          
          const data = await response.json();
          setClientSecret(data.clientSecret);
        } catch (error: any) {
          console.error('Error creating payment intent:', error);
          toast({
            variant: 'destructive',
            title: 'Payment error',
            description: error.message || 'Could not initialize payment system',
          });
          onClose();
        } finally {
          setIsLoading(false);
        }
      };

      createPaymentIntent();
    }
  }, [isOpen, amount, userId, toast, onClose, metadata]);

  const handlePaymentSuccess = async (paymentIntentId: string) => {
    try {
      await apiRequest('POST', '/api/payments/add-funds', {
        userId,
        amount,
        paymentIntentId,
      });
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error adding funds:', error);
      toast({
        variant: 'destructive',
        title: 'Error updating account',
        description: 'Payment was processed but your account was not updated. Please contact support.',
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Funds</DialogTitle>
          <DialogDescription>
            Add funds to your account to participate in debates
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2">Preparing payment...</span>
          </div>
        ) : clientSecret ? (
          <Elements
            stripe={stripePromise}
            options={{
              clientSecret,
              appearance: {
                theme: 'stripe',
              },
            }}
          >
            <PaymentForm
              amount={amount}
              onSuccess={handlePaymentSuccess}
              onCancel={onClose}
            />
          </Elements>
        ) : (
          <div className="text-center py-8 text-red-500">
            Could not initialize payment system. Please try again later.
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}