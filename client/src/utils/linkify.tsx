import type { ReactNode } from "react";
import { Link } from "@mui/material";

export const linkify = (text: string): ReactNode[] => {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <Link
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        sx={{ wordBreak: "break-all" }}
      >
        {part}
      </Link>
    ) : (
      part
    ),
  );
};
