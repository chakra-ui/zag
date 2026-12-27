export const scrollAreaChatData = [
  { author: "Maya", text: "Checkout errors are up since the 14:00 deploy." },
  { author: "Leo", text: "Looking. The payment service is timing out on card auth." },
  { author: "Maya", text: "Only on EU traffic, from what I can see." },
  { author: "Priya", text: "The new connection pool limit went out in that deploy." },
  { author: "Leo", text: "That fits. Rolling the limit back now." },
  { author: "Sam", text: "Support has 23 tickets so far. Want me to post a status update?" },
  { author: "Maya", text: "Yes please, say we're on it and payments may fail to go through." },
  { author: "Leo", text: "Rollback is out. Error rate is dropping." },
  { author: "Priya", text: "EU auth latency is back under 300ms." },
  { author: "Sam", text: "Status page updated." },
  { author: "Maya", text: "Let's keep watching for 15 minutes before we close it." },
  { author: "Leo", text: "I'll write up the timeline for the postmortem." },
]

export interface ChatMessage {
  id: number
  author: string
  text: string
}

/** Cycles through the chat; ids below 0 are older messages loaded above. */
export function createChatMessage(id: number): ChatMessage {
  const length = scrollAreaChatData.length
  return { id, ...scrollAreaChatData[((id % length) + length) % length] }
}
