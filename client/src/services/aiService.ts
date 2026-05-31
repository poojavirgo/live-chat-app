const API_URL = "http://localhost:5000/api/ai";

export const summarizeChat = async (messages: string[]) => {
  const res = await fetch(`${API_URL}/summarize`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Failed to summarize chat");
  }

  return data;
};

export const autocompleteMessage = async (text: string) => {
  const res = await fetch(`${API_URL}/autocomplete`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Failed to autocomplete message");
  }

  return data;
};

export const moderateMessage = async (text: string) => {
  const res = await fetch(`${API_URL}/moderate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ text }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || "Failed to moderate message");
  }

  return data;
};
