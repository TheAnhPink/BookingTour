import { useEffect } from 'react';
import { Trash2, Lock, CheckCircle2 } from 'lucide-react';

export default function ConfirmModal({
    open,
    title = 'Xác nhận thao tác',
    message,
    detail,
    confirmText = 'Xác nhận',
    cancelText = 'Hủy',
    variant = 'danger',
    icon,
    loading = false,
    onConfirm,
    onCancel,
}) {
    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape' && !loading) {
                onCancel?.();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, loading, onCancel]);

    if (!open) return null;

    const defaultIcon =
        variant === 'danger' ? (
            <Trash2 size={22} strokeWidth={2} />
        ) : variant === 'warning' ? (
            <Lock size={22} strokeWidth={2} />
        ) : (
            <CheckCircle2 size={22} strokeWidth={2} />
        );

    return (
        <div
            className="cm-backdrop"
            onClick={() => {
                if (!loading) onCancel?.();
            }}
        >
            <div className="cm-card" onClick={(e) => e.stopPropagation()}>
                <div className={`cm-icon cm-icon--${variant}`}>{icon || defaultIcon}</div>
                <h3 className="cm-title">{title}</h3>
                {message && <p className="cm-message">{message}</p>}
                {detail && <div className="cm-detail">{detail}</div>}

                <div className="cm-actions">
                    <button
                        type="button"
                        className="cm-btn cm-btn--cancel"
                        disabled={loading}
                        onClick={onCancel}
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        className={`cm-btn cm-btn--${variant}`}
                        disabled={loading}
                        onClick={onConfirm}
                    >
                        {loading ? 'Đang xử lý...' : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}
