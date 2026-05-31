/**
 * App — top level. Gates the chat behind a name-entry dialog, then renders
 * the chat window (header, tabs, message list, composer) wired to useChat.
 */
import { useState, useEffect } from "react";
import { Box, Paper, Typography, IconButton, Tabs, Tab } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { ChatPanel } from "./components/ChatPanel";
import { ParticipantList } from "./components/ParticipantList";
import { Composer } from "./components/Composer";
import { NameDialog } from "./components/NameDialog";
import { useChat } from "./hooks/useChat";
import { summarizeChat } from "./services/aiService";
import { CHAT_TITLE, DEFAULT_ROOM } from "./lib/constants";

const ROOM = new URLSearchParams(location.search).get("room") ?? DEFAULT_ROOM;

type TabValue = "participants" | "chat";

const App = () => {
  const [name, setName] = useState<string | null>(() =>
    sessionStorage.getItem("name"),
  );

  const handleName = (n: string) => {
    sessionStorage.setItem("name", n);
    setName(n);
  };

  if (!name) return <NameDialog open onSubmit={handleName} />;
  return <ChatApp name={name} />;
};

const ChatApp = ({ name }: { name: string }) => {
  const {
    myId,
    messages,
    peers,
    typingPeers,
    seenByCount,
    send,
    edit,
    remove,
    setTyping,
    markRead,
  } = useChat(ROOM, name);
  const [tab, setTab] = useState<TabValue>("chat");
  const [summary, setSummary] = useState<string | null>(null);
  const [summarizing, setSummarizing] = useState(false);

  const handleTabChange = (_: React.SyntheticEvent, value: TabValue) =>
    setTab(value);

  useEffect(() => {
    if (tab !== "chat") return;
    const real = messages.filter((m) => !m.system);
    if (real.length) markRead(real[real.length - 1].ts);
  }, [tab, messages, markRead]);

  const handleSummarize = async () => {
    setSummarizing(true);
    setSummary(null);
    try {
      const text = messages
        .filter((m) => !m.system && m.text)
        .map((m) => `${m.authorName}: ${m.text}`);
      const data = await summarizeChat(text);
      setSummary(data.summary ?? "No summary returned.");
    } catch {
      setSummary("Summary unavailable right now.");
    } finally {
      setSummarizing(false);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        py: 5,
        px: 2,
        minHeight: "100vh",
      }}
    >
      <Paper
        elevation={3}
        sx={{
          width: 380,
          maxWidth: "100%",
          height: 720,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: 2.5,
            py: 2,
            borderBottom: 1,
            borderColor: "divider",
          }}
        >
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {CHAT_TITLE}
          </Typography>
          <Box>
            <IconButton
              size="small"
              onClick={handleSummarize}
              disabled={summarizing}
              aria-label="Summarize conversation"
            >
              <AutoAwesomeIcon fontSize="small" />
            </IconButton>
            <IconButton size="small" aria-label="Close">
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>

        {/* Segmented tab switcher (Tab styling lives in theme.ts) */}
        <Tabs
          value={tab}
          onChange={handleTabChange}
          variant="fullWidth"
          sx={{
            m: 1,
            minHeight: 0,
            backgroundColor: "#f1f3f4",
            borderRadius: 2,
            p: 0.5,
            "& .MuiTabs-indicator": { display: "none" },
          }}
        >
          <Tab value="participants" label={`Participants (${peers.length})`} />
          <Tab value="chat" label="Chat" />
        </Tabs>

        {tab === "participants" ? (
          <ParticipantList peers={peers} />
        ) : (
          <>
            {summarizing && (
              <Typography
                variant="caption"
                sx={{ mx: 2, mb: 1, fontStyle: "italic" }}
                color="text.secondary"
              >
                Summarizing…
              </Typography>
            )}
            {summary && (
              <Box
                sx={{
                  mx: 2,
                  mb: 1,
                  p: 1.5,
                  bgcolor: "#f1f3f4",
                  borderRadius: 1,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="caption" sx={{ fontWeight: 600 }}>
                    Summary
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() => setSummary(null)}
                    aria-label="Dismiss summary"
                  >
                    <CloseIcon sx={{ fontSize: 14 }} />
                  </IconButton>
                </Box>
                <Typography variant="body2" sx={{ whiteSpace: "pre-wrap" }}>
                  {summary}
                </Typography>
              </Box>
            )}

            <ChatPanel
              messages={messages}
              myId={myId}
              seenByCount={seenByCount}
              onEdit={edit}
              onDelete={remove}
            />

            {typingPeers.length > 0 && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ px: 2.5, pb: 0.5, fontStyle: "italic" }}
              >
                {typingPeers.length === 1
                  ? `${typingPeers[0]} is typing…`
                  : `${typingPeers.join(", ")} are typing…`}
              </Typography>
            )}

            <Composer onSend={send} onTyping={setTyping} />
          </>
        )}
      </Paper>
    </Box>
  );
};

export default App;
