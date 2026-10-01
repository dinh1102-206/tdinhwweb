import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { AlertTriangle, Trash2, CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ModalContext = createContext({
  confirm: async () => false,
  toast: () => {}
});

export function ModalProvider({ children }) {
  // Confirm modal state
  const [confirmDialog, setConfirmDialog] = useState(null);
  const resolverRef = useRef(null);

  // Toasts state
  const [toasts, setToasts] = useState([]);

  // Toast function
  const toast = useCallback((message, type = 'info', duration = 3500) => {
    if (!message) return;
    const id = Date.now() + Math.random().toString(36).substr(2, 5);
    const newToast = { id, message: String(message), type };
    
    setToasts((prev) => [...prev, newToast]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Confirm dialog function returning a Promise<boolean>
  const confirm = useCallback(({
    title = 'Xác Nhận Hành Động',
    message = 'Bạn có chắc chắn muốn tiếp tục thực hiện hành động này?',
    confirmText = 'Xác Nhận',
    cancelText = 'Huỷ Bỏ',
    danger = true
  } = {}) => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setConfirmDialog({
        title,
        message,
        confirmText,
        cancelText,
        danger
      });
    });
  }, []);

  const handleConfirmAction = (result) => {
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
    setConfirmDialog(null);
  };

  // Keyboard navigation for confirm dialog
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!confirmDialog) return;
      if (e.key === 'Escape') {
        handleConfirmAction(false);
      } else if (e.key === 'Enter') {
        handleConfirmAction(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [confirmDialog]);

  // Hook global window helpers & intercept native alert
  useEffect(() => {
    window.$confirm = confirm;
    window.$toast = toast;

    // Gracefully intercept native window.alert so ugly browser alert popups never appear
    const nativeAlert = window.alert;
    window.alert = (msg) => {
      if (msg === undefined || msg === null) return;
      const str = String(msg);
      const isErr = /lỗi|thất bại|fail|error|chưa|không thể|bắt buộc|tối đa|vui lòng/i.test(str);
      const isSucc = /thành công|success|đã lưu|đã thêm|đã copy|hoàn tất/i.test(str);
      const type = isErr ? 'error' : (isSucc ? 'success' : 'info');
      toast(str, type);
    };

    return () => {
      window.alert = nativeAlert;
    };
  }, [confirm, toast]);

  return (
    <ModalContext.Provider value={{ confirm, toast }}>
      {children}

      {/* Modern Glassmorphic Confirm Modal */}
      {confirmDialog && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999999,
            background: 'rgba(3, 7, 18, 0.78)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
            animation: 'fadeInOverlay 0.18s ease-out'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) handleConfirmAction(false);
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '430px',
              background: 'linear-gradient(145deg, rgba(20, 26, 38, 0.96) 0%, rgba(11, 15, 23, 0.98) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '20px',
              padding: '24px',
              boxShadow: confirmDialog.danger
                ? '0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 35px rgba(239, 68, 68, 0.18)'
                : '0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 35px rgba(168, 85, 247, 0.18)',
              animation: 'scaleInModal 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
              fontFamily: 'var(--font-sans)',
              position: 'relative'
            }}
          >
            {/* Top Icon Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '16px' }}>
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: confirmDialog.danger ? 'rgba(239, 68, 68, 0.14)' : 'rgba(168, 85, 247, 0.14)',
                  border: confirmDialog.danger ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid rgba(168, 85, 247, 0.3)',
                  boxShadow: confirmDialog.danger ? '0 0 15px rgba(239, 68, 68, 0.3)' : '0 0 15px rgba(168, 85, 247, 0.3)'
                }}
              >
                {confirmDialog.danger ? (
                  <Trash2 size={22} color="#f87171" />
                ) : (
                  <AlertTriangle size={22} color="#c084fc" />
                )}
              </div>
              <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#f8fafc', margin: 0, letterSpacing: '-0.02em' }}>
                  {confirmDialog.title}
                </h3>
              </div>
            </div>

            {/* Content Body */}
            <div
              style={{
                fontSize: '13.5px',
                color: '#94a3b8',
                lineHeight: 1.6,
                marginBottom: '24px',
                paddingLeft: '2px'
              }}
            >
              {confirmDialog.message}
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                type="button"
                onClick={() => handleConfirmAction(false)}
                style={{
                  padding: '10px 18px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#cbd5e1',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  fontFamily: 'var(--font-sans)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                  e.currentTarget.style.color = '#ffffff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                  e.currentTarget.style.color = '#cbd5e1';
                }}
              >
                {confirmDialog.cancelText}
              </button>

              <button
                type="button"
                onClick={() => handleConfirmAction(true)}
                style={{
                  padding: '10px 22px',
                  borderRadius: '12px',
                  background: confirmDialog.danger
                    ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                    : 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                  boxShadow: confirmDialog.danger
                    ? '0 4px 18px rgba(239, 68, 68, 0.45)'
                    : '0 4px 18px rgba(168, 85, 247, 0.45)',
                  transition: 'all 0.15s ease',
                  fontFamily: 'var(--font-sans)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = confirmDialog.danger
                    ? '0 6px 22px rgba(239, 68, 68, 0.6)'
                    : '0 6px 22px rgba(168, 85, 247, 0.6)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = confirmDialog.danger
                    ? '0 4px 18px rgba(239, 68, 68, 0.45)'
                    : '0 4px 18px rgba(168, 85, 247, 0.45)';
                }}
              >
                {confirmDialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Glassmorphic Toast Notifications Container */}
      <div
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 9999999,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          maxWidth: '400px',
          pointerEvents: 'none'
        }}
      >
        {toasts.map((t) => {
          let accentColor = '#38bdf8';
          let bgGlow = 'rgba(56, 189, 248, 0.18)';
          let IconComponent = Info;

          if (t.type === 'success') {
            accentColor = '#10b981';
            bgGlow = 'rgba(16, 185, 129, 0.2)';
            IconComponent = CheckCircle2;
          } else if (t.type === 'error') {
            accentColor = '#f43f5e';
            bgGlow = 'rgba(244, 63, 94, 0.22)';
            IconComponent = AlertCircle;
          } else if (t.type === 'warning') {
            accentColor = '#f59e0b';
            bgGlow = 'rgba(245, 158, 11, 0.2)';
            IconComponent = AlertTriangle;
          }

          return (
            <div
              key={t.id}
              style={{
                pointerEvents: 'auto',
                background: 'rgba(14, 18, 27, 0.94)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: `1px solid rgba(255, 255, 255, 0.1)`,
                borderLeft: `4px solid ${accentColor}`,
                borderRadius: '14px',
                padding: '12px 16px',
                boxShadow: `0 12px 36px rgba(0, 0, 0, 0.7), 0 0 20px ${bgGlow}`,
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontFamily: 'var(--font-sans)',
                animation: 'slideInToast 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                <IconComponent size={18} color={accentColor} />
              </div>
              <div
                style={{
                  fontSize: '13px',
                  color: '#f1f5f9',
                  fontWeight: 500,
                  lineHeight: 1.45,
                  flex: 1,
                  wordBreak: 'break-word'
                }}
              >
                {t.message}
              </div>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '6px',
                  transition: 'color 0.15s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#ffffff'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#64748b'; }}
              >
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ModalContext.Provider>
  );
}

export function useModal() {
  return useContext(ModalContext);
}
