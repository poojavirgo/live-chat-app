/**
 * Composer — message input with file attach, emoji picker, and AI suggest.
 * Sends on Enter or the send button; runs moderation in the background.
 */
import { memo, useRef, useState } from "react";
import { Box, TextField, IconButton, Popover, Button } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import AddIcon from "@mui/icons-material/Add";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import EmojiPicker, { type EmojiClickData } from "emoji-picker-react";
import type { ChatFile } from "../lib/protocol";
import { MAX_FILE_BYTES } from "../lib/constants";
import { autocompleteMessage, moderateMessage } from "../services/aiService";

interface Props {
  onSend: (text: string, file?: ChatFile) => void;
  onTyping: (isTyping: boolean) => void;
}

export const Composer = memo(function Composer({ onSend, onTyping }: Props) {
  const [text, setText] = useState("");
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setText(value);
    onTyping(value.trim().length > 0);
  };

  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setText("");
    onTyping(false);
    onSend(trimmed);
    moderateMessage(trimmed)
      .then((m) => {
        if (m?.flagged) console.warn("Message flagged by moderation:", trimmed);
      })
      .catch((err) => console.warn("Moderation unavailable:", err));
  };

  const handleAISuggest = async () => {
    const trimmed = text.trim();
    if (!trimmed) {
      alert("Type something first so AI can complete it.");
      return;
    }
    try {
      setLoadingSuggest(true);
      const data = await autocompleteMessage(trimmed);
      setText(data.suggestion);
      onTyping(data.suggestion.trim().length > 0);
    } catch (error) {
      console.error(error);
      alert("Could not generate AI suggestion.");
    } finally {
      setLoadingSuggest(false);
    }
  };

  const addEmoji = (emoji: EmojiClickData) => {
    setText((prev) => {
      const next = prev + emoji.emoji;
      onTyping(next.trim().length > 0);
      return next;
    });
    setAnchorEl(null);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      alert("File is too large (max 1MB).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onSend(text.trim(), {
        name: file.name,
        type: file.type,
        dataUrl: reader.result as string,
      });
      setText("");
      onTyping(false);
    };
    reader.readAsDataURL(file);
  };

  return (
    <Box
      sx={{
        m: 2,
        p: 1,
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        bgcolor: "background.paper",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <IconButton
          onClick={() => fileInputRef.current?.click()}
          aria-label="Attach file"
        >
          <AddIcon />
        </IconButton>
        <input ref={fileInputRef} type="file" hidden onChange={handleFile} />

        <IconButton
          onClick={(e) => setAnchorEl(e.currentTarget)}
          aria-label="Add emoji"
        >
          <EmojiEmotionsIcon />
        </IconButton>

        <Popover
          open={Boolean(anchorEl)}
          anchorEl={anchorEl}
          onClose={() => setAnchorEl(null)}
          anchorOrigin={{ vertical: "top", horizontal: "left" }}
          transformOrigin={{ vertical: "bottom", horizontal: "left" }}
        >
          <EmojiPicker onEmojiClick={addEmoji} />
        </Popover>

        <TextField
          variant="standard"
          fullWidth
          placeholder="Write to everyone"
          value={text}
          onChange={handleChange}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          slotProps={{
            input: { disableUnderline: true, "aria-label": "Message" },
          }}
          sx={{ px: 1 }}
        />

        <IconButton
          color="primary"
          onClick={submit}
          disabled={!text.trim()}
          aria-label="Send message"
        >
          <SendIcon />
        </IconButton>
      </Box>

      <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 0.5, pr: 1 }}>
        <Button
          size="small"
          variant="text"
          onClick={handleAISuggest}
          disabled={!text.trim() || loadingSuggest}
          sx={{ textTransform: "none", fontSize: 12, minWidth: "auto" }}
        >
          {loadingSuggest ? "Thinking..." : "✨ AI Suggest"}
        </Button>
      </Box>
    </Box>
  );
});
