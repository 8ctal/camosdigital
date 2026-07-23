/**
 * One channel for "open Flee's chat" so any surface — the mobile dock, a
 * speech bubble, a future in-scene poke — can trigger the panel without
 * prop-drilling. FleeAssistant owns the panel and listens for this event.
 */
export const FLEE_CHAT_OPEN = "flee:chat-open";

export function openFleeChat() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(FLEE_CHAT_OPEN));
  }
}
