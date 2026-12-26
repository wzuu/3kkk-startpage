import { Modal, Button } from "../../packages/ui/core";
import { useEffect, useState } from "react";
import { GlassButton } from "./ProgressiveGlass";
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
    ask(undefined);
  }
  const ui = (
    <>
      {question && (
        <Modal
          aria-label={question.title}
          dismiss={dismiss}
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
              <Button onClick={dismiss}>取消</Button>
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
        </Modal>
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
