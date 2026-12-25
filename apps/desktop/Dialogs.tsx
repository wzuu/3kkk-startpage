import { useEffect, useRef, useState } from "react";
import { GlassButton } from "../../packages/ui/liquid-glass/glass-button";
type Question = {
  title: string;
  message?: string;
  initial?: string;
  action: string;
  accept: (value: string) => void;
};
export function useDialogs() {
  const [question, ask] = useState<Question>();
  const [toast, setToast] = useState<{ message: string; undo?: () => void }>();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (question) dialog.current?.showModal();
  }, [question]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(undefined), 5000);
      return () => clearTimeout(t);
    }
  }, [toast]);
  function notify(message: string, undo?: () => void) {
    setToast({ message, undo });
  }
  function dismiss() {
    dialog.current?.close();
    ask(undefined);
  }
  const ui = (
    <>
      {question && (
        <dialog
          ref={dialog}
          aria-label={question.title}
          onCancel={dismiss}
          className="panel confirm"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const value = String(
                new FormData(e.currentTarget).get("name") || "",
              ).trim();
              if (question.initial !== undefined && !value) return;
              dismiss();
              question.accept(value);
            }}
          >
            <h2>{question.title}</h2>
            {question.message}
            {question.initial !== undefined && (
              <input
                name="name"
                aria-label="分组名称"
                placeholder="分组名称"
                maxLength={10}
                defaultValue={question.initial}
                autoFocus
              />
            )}
            <div className="actions">
              <button type="button" onClick={dismiss}>
                取消
              </button>
              <GlassButton
                material="tinted"
                type="submit"
                className={
                  question.initial !== undefined
                    ? "bg-amber-300 text-black"
                    : "bg-red-600 text-white"
                }
              >
                {question.action}
              </GlassButton>
            </div>
          </form>
        </dialog>
      )}
      {toast && (
        <div className="notice" role="status">
          {toast.message}
          {toast.undo && (
            <button
              onClick={() => {
                toast.undo?.();
                setToast(undefined);
              }}
            >
              撤销
            </button>
          )}
        </div>
      )}
    </>
  );
  return { ask, notify, ui, question };
}
