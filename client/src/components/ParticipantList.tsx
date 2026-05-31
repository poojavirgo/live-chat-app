import { memo } from "react";
import { List, ListItem, ListItemText, Typography, Box } from "@mui/material";

interface Props {
  peers: { id: string; name: string }[];
}

export const ParticipantList = memo(function ParticipantList({ peers }: Props) {
  if (peers.length === 0) {
    return (
      <Box
        sx={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography variant="body2" color="text.secondary">
          No one here yet
        </Typography>
      </Box>
    );
  }

  return (
    <List sx={{ flex: 1, overflowY: "auto", px: 1.5 }}>
      {peers.map((p) => (
        <ListItem key={p.id}>
          <ListItemText primary={p.name} />
        </ListItem>
      ))}
    </List>
  );
});
