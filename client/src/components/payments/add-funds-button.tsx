import { useState } from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { PaymentModal } from './payment-modal';
import { queryClient } from '@/lib/queryClient';

interface AddFundsButtonProps extends ButtonProps {
  userId: number;
  amount?: number;
  label?: string;
  onSuccess?: () => void;
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'link' | 'destructive';
}

export function AddFundsButton({
  userId,
  amount = 10,
  label = 'Add Funds',
  onSuccess,
  variant = 'default',
  ...buttonProps
}: AddFundsButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSuccess = () => {
    // Invalidate user data to refresh balance
    queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}`] });
    
    // Call onSuccess callback if provided
    onSuccess?.();
  };

  return (
    <>
      <Button
        onClick={() => setIsModalOpen(true)}
        variant={variant}
        {...buttonProps}
      >
        <Plus className="mr-2 h-4 w-4" />
        {label}
      </Button>

      <PaymentModal
        amount={amount}
        userId={userId}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSuccess}
      />
    </>
  );
}