import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { cn } from '@/lib/utils';

type SheetProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

export function Sheet({ isOpen, onClose, title, children }: SheetProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <SheetBackdrop onClick={onClose} />
      <SheetContent>
        <SheetHeader title={title} onClose={onClose} />
        <SheetBody>{children}</SheetBody>
      </SheetContent>
    </div>
  );
}

type SheetBackdropProps = {
  onClick: () => void;
};

function SheetBackdrop({ onClick }: SheetBackdropProps) {
  return (
    <div
      className="absolute inset-0 bg-black/50 animate-in fade-in duration-300"
      onClick={onClick}
      aria-hidden="true"
    />
  );
}

function SheetContent({ children }: { children: ReactNode }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className={cn(
        'ml-auto relative w-full max-w-md bg-white shadow-xl',
        'flex flex-col h-full',
        'animate-in slide-in-from-right duration-300'
      )}
    >
      {children}
    </div>
  );
}

type SheetHeaderProps = {
  title: string;
  onClose: () => void;
};

function SheetHeader({ title, onClose }: SheetHeaderProps) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b">
      <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        className="p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100 transition-colors"
        aria-label="Fechar"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  );
}

function SheetBody({ children }: { children: ReactNode }) {
  return <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>;
}
