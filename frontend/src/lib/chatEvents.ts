// Lets the chat page tell the sidebar to reload its conversation list.
export const CONVERSATIONS_CHANGED = "cadence:conversations-changed";
export const notifyConversationsChanged = () => window.dispatchEvent(new Event(CONVERSATIONS_CHANGED));
