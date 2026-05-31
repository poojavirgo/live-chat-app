import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#1a73e8" },
    background: { default: "#e5e5e5", paper: "#ffffff" },
    text: { primary: "#1a1a1a", secondary: "#8a8a8a" },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif',
  },
  components: {
    /* Segmented Participants/Chat tab styling (matches the mockup). */
    MuiTab: {
      styleOverrides: {
        root: {
          minHeight: 0,
          paddingTop: 8,
          paddingBottom: 8,
          textTransform: "none",
          borderRadius: 12,
          fontWeight: 500,
          "&.Mui-selected": {
            backgroundColor: "#fff",
            color: "#1a73e8",
            boxShadow: "0 1px 2px rgba(0,0,0,0.1)",
          },
        },
      },
    },
  },
});
