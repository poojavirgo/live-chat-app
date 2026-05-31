import { memo, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";
import {
  NAME_DIALOG_TITLE,
  NAME_DIALOG_SUBMIT,
  NAME_PLACEHOLDER,
} from "../lib/constants";

interface Props {
  open: boolean;
  onSubmit: (name: string) => void;
}

export const NameDialog = memo(function NameDialog({ open, onSubmit }: Props) {
  const [value, setValue] = useState("");

  const submit = () => {
    const name = value.trim() || "Guest";
    onSubmit(name);
  };

  return (
    <Dialog open={open} maxWidth="xs" fullWidth>
      <DialogTitle>{NAME_DIALOG_TITLE}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          variant="standard"
          placeholder={NAME_PLACEHOLDER}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          slotProps={{ input: { "aria-label": "Your name" } }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={submit} variant="contained">
          {NAME_DIALOG_SUBMIT}
        </Button>
      </DialogActions>
    </Dialog>
  );
});
