import { memo } from "react";
import { Box, Typography, IconButton, TextField } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import InfoIcon from "@mui/icons-material/Info";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import { DELETED_MESSAGE_TEXT } from "../lib/constants";
import { useMessageItem } from "../hooks/useMessageItem";
import { formatTime } from "../utils/general";
import { linkify } from "../utils/linkify";
import type { ChatMessage } from "../lib/protocol";

interface Props {
  msg: ChatMessage;
  mine: boolean;
  showReadTick?: boolean;
  onEdit: (id: string, text: string) => void;
  onDelete: (id: string) => void;
}

export const MessageItem = memo(function MessageItem({
  msg,
  mine,
  showReadTick,
  onEdit,
  onDelete,
}: Props) {
  const { editing, draft, setDraft, start, save, cancel } = useMessageItem(
    msg.text,
    (text) => onEdit(msg.id, text),
  );

  if (msg.system) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          py: 0.5,
          color: "text.secondary",
        }}
      >
        <InfoIcon sx={{ fontSize: 16, color: "text.secondary" }} />
        <Typography variant="caption" sx={{ fontStyle: "italic", flex: 1 }}>
          {msg.text}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {formatTime(msg.ts)}
        </Typography>
      </Box>
    );
  }

  if (msg.deleted) {
    return (
      <Box sx={{ py: 0.4 }}>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ fontStyle: "italic", fontSize: 12 }}
        >
          {DELETED_MESSAGE_TEXT}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 1.25, "&:hover .msg-actions": { opacity: 1 } }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: 1,
        }}
      >
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            flex: 1,
            minWidth: 0,
            wordBreak: "break-word",
          }}
        >
          {msg.authorName}
        </Typography>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 0.5,
            flexShrink: 0,
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {formatTime(msg.ts)}
          </Typography>
          {showReadTick && (
            <DoneAllIcon sx={{ fontSize: 14, color: "primary.main" }} />
          )}
        </Box>
      </Box>

      {editing ? (
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 1,
            mt: 0.5,
          }}
        >
          <TextField
            size="small"
            fullWidth
            value={draft}
            autoFocus
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") save();
              if (e.key === "Escape") cancel();
            }}
          />
          <IconButton
            size="small"
            color="primary"
            onClick={save}
            aria-label="Save edit"
          >
            <CheckIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={cancel} aria-label="Cancel edit">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>
      ) : (
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 1,
            mt: 0.5,
          }}
        >
          <Typography
            variant="body2"
            sx={{ wordBreak: "break-word", flex: 1, minWidth: 0 }}
          >
            {linkify(msg.text)}{" "}
            {msg.edited && (
              <Typography
                component="span"
                variant="caption"
                color="text.secondary"
              >
                (edited)
              </Typography>
            )}
          </Typography>

          {mine && (
            <Box
              className="msg-actions"
              sx={{
                display: "flex",
                alignItems: "center",
                flexShrink: 0,
                opacity: 0,
                transition: "opacity .15s",
              }}
            >
              <IconButton
                size="small"
                onClick={start}
                aria-label="Edit message"
                sx={{ p: 0.25 }}
              >
                <EditIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <IconButton
                size="small"
                onClick={() => onDelete(msg.id)}
                aria-label="Delete message"
                sx={{ p: 0.25 }}
              >
                <DeleteIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          )}
        </Box>
      )}

      {/* Attachment: images preview inline; other files show a download card. */}
      {msg.file &&
        (msg.file.type.startsWith("image/") ? (
          <Box
            component="img"
            src={msg.file.dataUrl}
            alt={msg.file.name}
            sx={{
              mt: 1,
              maxWidth: "100%",
              maxHeight: 240,
              borderRadius: 1,
              display: "block",
            }}
          />
        ) : (
          <Box
            component="a"
            href={msg.file.dataUrl}
            download={msg.file.name}
            sx={{
              mt: 1,
              display: "flex",
              alignItems: "center",
              gap: 1,
              p: 1,
              border: 1,
              borderColor: "divider",
              borderRadius: 1,
              textDecoration: "none",
              color: "text.primary",
              maxWidth: 260,
            }}
          >
            <InsertDriveFileIcon fontSize="small" />
            <Typography
              variant="body2"
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {msg.file.name}
            </Typography>
          </Box>
        ))}
    </Box>
  );
});
