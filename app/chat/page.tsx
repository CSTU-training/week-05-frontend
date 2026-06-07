'use client'

import { useEffect, useRef, useState } from 'react'

type Mode = 'chat' | 'recommendations'
type Message = { role: 'user' | 'assistant'; content: string }

export default function ChatPage() {
  const [mode, setMode] = useState<Mode>('chat')
  const [allMessages, setAllMessages] = useState<Record<Mode, Message[]>>({ chat: [], recommendations: [] })
  const messages = allMessages[mode]
  const setMessages = (updater: Message[] | ((prev: Message[]) => Message[])) =>
    setAllMessages(prev => ({
      ...prev,
      [mode]: typeof updater === 'function' ? updater(prev[mode]) : updater,
    }))
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  function switchMode(next: Mode) {
    if (next === mode) return
    setMode(next)
  }

  async function send() {
    const text = input.trim()
    if (!text || loading) return

    const userMsg: Message = { role: 'user', content: text }
    const history = [...messages, userMsg]
    setMessages(history)
    setInput('')
    setLoading(true)
    textareaRef.current?.focus()

    try {
      const path = mode === 'chat' ? '/ai/chat' : '/ai/recommend'
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, conversation_history: messages }),
      })
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
      const data = await res.json()
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `Error: ${err instanceof Error ? err.message : 'Something went wrong'}`,
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <main className="flex flex-1 flex-col overflow-hidden px-4 py-6">
      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 min-h-0">

        {/* Mode toggle */}
        <div className="flex self-center overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
          {(['chat', 'recommendations'] as const).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`px-5 py-2 text-sm font-medium capitalize transition-colors ${
                mode === m
                  ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900'
                  : 'bg-white text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
              }`}
            >
              {m === 'chat' ? 'Chat' : 'Recommendations'}
            </button>
          ))}
        </div>

        {/* Message list */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900/50 min-h-0">
          {messages.length === 0 && !loading && (
            <p className="m-auto text-center text-sm text-zinc-400">
              {mode === 'chat'
                ? 'Ask me anything about books.'
                : "Describe what you're in the mood for and I'll recommend something."}
            </p>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] wrap-break-word rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'rounded-br-none bg-blue-600 text-white'
                    : 'rounded-bl-none border border-zinc-200 bg-white text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="flex gap-1 rounded-2xl rounded-bl-none border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-700 dark:bg-zinc-800">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="h-2 w-2 animate-bounce rounded-full bg-zinc-400"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div className="flex gap-2">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={
              mode === 'chat' ? 'Ask something… (Enter to send)' : 'Describe what you want to read…'
            }
            rows={2}
            disabled={loading}
            className="flex-1 resize-none rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
          />
          <button
            onClick={send}
            disabled={loading || !input.trim()}
            className="self-end rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-40 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Send
          </button>
        </div>

      </div>
    </main>
  )
}
