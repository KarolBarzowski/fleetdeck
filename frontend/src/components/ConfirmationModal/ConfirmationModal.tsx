import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@components/ui/dialog';
import { Button } from '@components/ui/button';

interface ConfirmationModalProps {
  title: string;
  description: string;
  isOpen: boolean;
  toggleOpen: () => void;
  cancelText?: string;
  actionText?: string;
  actionVariant?: 'default' | 'destructive';
  onConfirm: () => void;
  isLoading?: boolean;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  title,
  description,
  isOpen,
  toggleOpen,
  cancelText = 'Anuluj',
  actionText = 'Zatwierdź',
  actionVariant = 'default',
  onConfirm,
  isLoading = false,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={toggleOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild onClick={toggleOpen}>
            <Button variant="secondary" onClick={toggleOpen}>
              {cancelText}
            </Button>
          </DialogClose>
          <Button variant={actionVariant} onClick={onConfirm} isLoading={isLoading}>
            {actionText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmationModal;
