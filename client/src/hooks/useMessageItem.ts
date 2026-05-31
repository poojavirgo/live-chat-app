import { useState } from "react";

export const useMessageItem = (
  originalText: string,
  onEdit: (text: string) => void,
) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(originalText);

  const start = () => {
    setDraft(originalText);
    setEditing(true);
  };

  const save = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== originalText) onEdit(trimmed);
    setEditing(false);
  };

  const cancel = () => {
    setDraft(originalText);
    setEditing(false);
  };

  return { editing, draft, setDraft, start, save, cancel };
};
