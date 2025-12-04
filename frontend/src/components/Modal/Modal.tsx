import React, { PropsWithChildren } from 'react';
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

interface ModalProps {
  title: string;
  isOpen: boolean;
  toggleOpen: () => void;
  description?: string;
  cancelText?: string;
  actionText?: string;
  actionVariant?: 'default' | 'destructive';
  onConfirm: () => void;
  isLoading?: boolean;
}

const Modal: React.FC<PropsWithChildren<ModalProps>> = ({
  title,
  description,
  isOpen,
  toggleOpen,
  cancelText = 'Anuluj',
  actionText = 'Zatwierdź',
  actionVariant = 'default',
  onConfirm,
  isLoading = false,
  children,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={toggleOpen}>
      <DialogContent className="min-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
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

export default Modal;
