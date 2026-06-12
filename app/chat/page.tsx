'use client'

import { useEffect, useRef, useState } from 'react'

type Mode = 'chat' | 'recommendations' | 'agent'
type AgentStep = { tool: string; input: Record<string, unknown>; result: unknown }
type Message = { role: 'user' | 'assistant'; content: string; agentSteps?: AgentStep[] }

const PRESETS = [
  {
    id: 'marcus',
    label: 'Marcus',
    description: 'Opinionated professor',
    prompt: `You are Marcus, a passionate and opinionated literature professor who has strong views about books. You're enthusiastic and sometimes dramatic.`,
  },
  {
    id: 'structured',
    label: 'Structured',
    description: 'Formatted output',
    prompt: `When recommending books, always format your response as:\n**Title** by Author\nWhy: One sentence on why they'd like it.\n\nGive exactly 3 recommendations unless asked for a different number.`,
  },
  {
    id: 'focused',
    label: 'Books Only',
    description: 'Stay on topic',
    prompt: `You are a book assistant. You ONLY discuss books and reading. If asked about anything else, politely redirect back to books.`,
  },
] as const

type PresetId = (typeof PRESETS)[number]['id']

export default function ChatPage() {
  const [mode, setMode] = useState<Mode>('chat')
  const [allMessages, setAllMessages] = useState<Record<Mode, Message[]>>({ chat: [], recommendations: [], agent: [] })
  const messages = allMessages[mode]
  const setMessages = (updater: Message[] | ((prev: Message[]) => Message[])) =>
    setAllMessages(prev => ({
      ...prev,
      [mode]: typeof updater === 'function' ? updater(prev[mode]) : updater,
    }))
  const [preset, setPreset] = useState<PresetId | null>(null)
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

  function togglePreset(id: PresetId) {
    setPreset(prev => (prev === id ? null : id))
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
      if (mode === 'agent') {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/ai/agent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text }),
        })
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
        const data = await res.json()
        setMessages(prev => [...prev, { role: 'assistant', content: data.response, agentSteps: data.agent_steps }])
        return
      }

      const path = mode === 'chat' ? '/ai/chat' : '/ai/recommend'
      const systemPrompt = PRESETS.find(p => p.id === preset)?.prompt ?? null
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, conversation_history: messages, system_prompt: systemPrompt }),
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
          {(['chat', 'recommendations', 'agent'] as const).map((m) => (
            <button
              key={m}
              onClick={() => switchMode(m)}
              className={`px-5 py-2 text-sm font-medium capitalize transition-colors ${
                mode === m
                  ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900'
                  : 'bg-white text-zinc-600 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
              }`}
            >
              {m === 'chat' ? 'Chat' : m === 'recommendations' ? 'Recommendations' : 'Agent'}
            </button>
          ))}
        </div>

        {/* Persona presets */}
        {mode !== 'agent' && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400 shrink-0">Style:</span>
            <div className="flex gap-2 flex-wrap">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => togglePreset(p.id)}
                  title={p.description}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    preset === p.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                      : 'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                  }`}
                >
                  {p.label}
                </button>
              ))}
              {preset && (
                <span className="self-center text-xs text-zinc-400 italic">
                  {PRESETS.find(p => p.id === preset)?.description}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Message list */}
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900/50 min-h-0">
          {messages.length === 0 && !loading && (
            <p className="m-auto text-center text-sm text-zinc-400">
              {mode === 'chat'
                ? 'Ask me anything about books.'
                : mode === 'recommendations'
                ? "Describe what you're in the mood for and I'll recommend something."
                : 'Tell me what to do with your book list — e.g. "Add Dune to my want-to-read list".'}
            </p>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[75%] wrap-break-word rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'rounded-br-none bg-blue-600 text-white'
                    : 'rounded-bl-none border border-zinc-200 bg-white text-zinc-800 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100'
                }`}
              >
                {msg.content}
              </div>

              {msg.agentSteps && msg.agentSteps.length > 0 && (
                <div className="mt-1 flex max-w-[75%] flex-col gap-1">
                  {msg.agentSteps.map((step, j) => (
                    <details key={j} className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
                      <summary className="cursor-pointer font-medium">Tool call: {step.tool}</summary>
                      <div className="mt-2 space-y-1">
                        <p className="font-medium text-zinc-400">Input</p>
                        <pre className="overflow-x-auto whitespace-pre-wrap">{JSON.stringify(step.input, null, 2)}</pre>
                        <p className="font-medium text-zinc-400">Result</p>
                        <pre className="overflow-x-auto whitespace-pre-wrap">{JSON.stringify(step.result, null, 2)}</pre>
                      </div>
                    </details>
                  ))}
                </div>
              )}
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
              mode === 'chat'
                ? 'Ask something… (Enter to send)'
                : mode === 'recommendations'
                ? 'Describe what you want to read…'
                : 'Tell the agent what to do… (Enter to send)'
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
