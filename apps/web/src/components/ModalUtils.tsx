import { useState, useCallback, useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info as InfoIcon } from 'lucide-react';

// ═══════════════════════════════════════════════════════════
// Toast Notification System
// ═══════════════════════════════════════════════════════════

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

let toastListeners: ((toasts: ToastItem[]) => void)[] = [];
let toasts: ToastItem[] = [];
let nextId = 1;

function notifyListeners() {
  toastListeners.forEach(fn => fn([...toasts]));
}

export function showToast(message: string, type: ToastType = 'info') {
  const id = nextId++;
  toasts = [...toasts, { id, message, type }];
  notifyListeners();
  setTimeout(() => {
    toasts = toasts.filter(t => t.id !== id);
    notifyListeners();
  }, 3000);
}

const toastIconMap: Record<ToastType, typeof CheckCircle> = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: InfoIcon,
};

const toastColorMap: Record<ToastType, { bg: string; text: string; border: string }> = {
  success: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  error: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  warning: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
  info: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
};

export function ToastContainer() {
  const [toastList, setToastList] = useState<ToastItem[]>([]);

  useEffect(() => {
    const listener = (newToasts: ToastItem[]) => setToastList([...newToasts]);
    toastListeners.push(listener);
    setToastList([...toasts]);
    return () => {
      toastListeners = toastListeners.filter(fn => fn !== listener);
    };
  }, []);

  if (toastList.length === 0) return null;
  return (
    <div className="fixed top-6 right-6 z-[80] flex flex-col gap-2">
      {toastList.map(t => {
        const Icon = toastIconMap[t.type];
        const colors = toastColorMap[t.type];
        return (
          <div key={t.id} className={`flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg border ${colors.bg} ${colors.border} animate-in slide-in-from-right`}>
            <Icon className={`w-4 h-4 ${colors.text} shrink-0`} />
            <span className={`text-sm ${colors.text}`}>{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Confirm Modal
// ═══════════════════════════════════════════════════════════

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: 'red' | 'blue' | 'amber';
  icon?: 'warning' | 'danger' | 'info';
}

export function ConfirmModal({
  isOpen, onClose, onConfirm, options,
}: {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  options: ConfirmOptions;
}) {
  if (!isOpen) return null;

  const colorMap = {
    red: { btn: 'bg-red-500 hover:bg-red-600', icon: 'text-red-500 bg-red-50' },
    blue: { btn: 'bg-[#1a365d] hover:bg-[#2c5282]', icon: 'text-blue-500 bg-blue-50' },
    amber: { btn: 'bg-amber-500 hover:bg-amber-600', icon: 'text-amber-500 bg-amber-50' },
  };
  const c = colorMap[options.confirmColor || 'blue'];
  const IconComp = options.icon === 'warning' ? AlertTriangle : options.icon === 'danger' ? AlertCircle : InfoIcon;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl w-[400px] p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-start gap-3 mb-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.icon}`}>
            <IconComp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">{options.title}</h3>
            <p className="text-sm text-gray-500 mt-1">{options.message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">
            {options.cancelText || '取消'}
          </button>
          <button onClick={onConfirm} className={`px-4 py-2 rounded-lg text-sm font-medium text-white ${c.btn}`}>
            {options.confirmText || '确认'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// Hook for confirm modal
// ═══════════════════════════════════════════════════════════

export function useConfirmModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions>({ title: '', message: '' });
  const [onConfirmCallback, setOnConfirmCallback] = useState<(() => void) | null>(null);

  const confirm = useCallback((opts: ConfirmOptions): Promise<boolean> => {
    return new Promise(resolve => {
      setOptions(opts);
      setOnConfirmCallback(() => () => { setIsOpen(false); resolve(true); });
      setIsOpen(true);
    });
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  return { isOpen, options, onConfirm: onConfirmCallback, handleClose, confirm };
}
