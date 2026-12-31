"use client";

import { useState } from "react";
import {
  FiMessageCircle,
  FiX,
  FiSend,
} from "react-icons/fi";

export default function CaterProAssistant() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "Hello! I am CaterPro Assistant. Tell me your event type, guest count, budget and food preferences.",
    },
  ]);

  const send = async (e) => {
    e.preventDefault();

    if (!message.trim() || busy) return;

    const text = message.trim();
    const history = messages;

    setMessages((x) => [
      ...x,
      { role: "user", text },
    ]);

    setMessage("");
    setBusy(true);

    try {
      const r = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/ai/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: text,
            history,
          }),
        }
      );

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.message);
      }

      setMessages((x) => [
        ...x,
        { role: "model", text: d.answer },
      ]);
    } catch (err) {
      setMessages((x) => [
        ...x,
        {
          role: "model",
          text:
            err.message ||
            "Sorry, assistant is unavailable.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        aria-label="Open CaterPro Assistant"
        className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-700 text-white shadow-xl"
      >
        <FiMessageCircle size={25} />
      </button>

      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[min(600px,75vh)] w-[min(390px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-emerald-800 p-4 text-white">
            <div>
              <b>CaterPro Assistant</b>

              <p className="text-xs text-emerald-100">
                AI catering guide
              </p>
            </div>

            <button
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
            >
              <FiX size={22} />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[90%] whitespace-pre-wrap rounded-xl p-3 text-sm ${
                  m.role === "user"
                    ? "ml-auto bg-emerald-700 text-white"
                    : "bg-white text-slate-800 shadow-sm"
                }`}
              >
                {m.text}
              </div>
            ))}

            {busy && (
              <p className="text-sm text-slate-500">
                Assistant is typing...
              </p>
            )}
          </div>

          <form
            onSubmit={send}
            className="flex gap-2 border-t p-3"
          >
            <input
              className="input input-bordered min-w-0 flex-1"
              placeholder="Describe your event..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <button
              disabled={busy || !message.trim()}
              className="btn bg-emerald-700 text-white"
            >
              <FiSend />
            </button>
          </form>
        </div>
      )}
    </>
  );
}