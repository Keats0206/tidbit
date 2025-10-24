"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { CreatorCard } from "@/components/creator-card";

type Creator = {
  id: string;
  name: string;
  initials: string;
  bio: string;
};

type Tidbit = {
  content: string;
  tags: string[];
  similarity?: number;
  creator: string;
  isYou: boolean;
};

type Message = {
  id: string;
  content: string;
  role: "user" | "assistant";
  citedCreators?: Creator[];
  tidbits?: Tidbit[];
};

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      }
    };
    getCurrentUser();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      role: "user",
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Call the API route
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({
            role: m.role,
            content: m.content,
          })),
          userId: userId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.message,
        role: "assistant",
        citedCreators: data.citedCreators || [],
        tidbits: data.tidbits || [],
      };

      console.log('🎯 AI Response:', {
        message: data.message,
        tidbitCount: data.tidbits?.length || 0,
        tidbits: data.tidbits
      });

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I couldn't generate a response. Please check your API key and try again.",
        role: "assistant",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Main chat card */}
      <div className="flex-1 max-w-4xl w-full h-full bg-card rounded-2xl overflow-hidden shadow-xl border border-border/50 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-border flex-shrink-0">
          <h2 className="text-3xl font-semibold text-foreground">Home</h2>
          <p className="text-base text-muted-foreground">Search your world</p>
        </div>

          {/* Messages */}
          <ScrollArea className="flex-1 min-h-0 p-6">
            <div className="max-w-2xl mx-auto space-y-4">
              {messages.length === 0 ? (
                <div className="text-center mt-20">
                  <div className="text-muted-foreground mb-8">
                    <p className="text-2xl mb-2">Start a conversation</p>
                    <p className="text-base">Search through community memories</p>
                  </div>
                  
                  <div className="max-w-md mx-auto">
                    <p className="text-sm text-muted-foreground mb-4">Try asking about:</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {[
                        "Best coffee shops in SF",
                        "Design trends",
                        "Running tips",
                        "Coding resources",
                        "Restaurant recommendations",
                      ].map((suggestion, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setInput(suggestion);
                            // Focus the input
                            document.querySelector('input')?.focus();
                          }}
                          className="px-4 py-2 rounded-full bg-muted/50 hover:bg-muted text-sm text-foreground transition-all hover:scale-105"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex flex-col ${
                    message.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`px-5 py-3 rounded-3xl max-w-lg ${
                      message.role === "user"
                        ? "bg-primary/10 text-primary border border-primary/20"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    <div className="text-[15px] leading-relaxed">{message.content}</div>
                  </div>

                  {/* Show tidbits (individual memories) */}
                  {message.role === "assistant" && message.tidbits && message.tidbits.length > 0 && (
                    <div className="mt-3 space-y-2 w-full">
                      <p className="text-sm text-muted-foreground px-1">
                        {message.tidbits.length} {message.tidbits.length === 1 ? 'tidbit' : 'tidbits'}
                      </p>
                      {message.tidbits.map((tidbit, idx) => (
                        <div
                          key={idx}
                          className="p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-all border border-border/30"
                        >
                          <div className="flex items-start gap-3 mb-2.5">
                            <Avatar className="w-9 h-9 flex-shrink-0">
                              <AvatarFallback className="text-sm bg-muted text-foreground">
                                {tidbit.creator[0]?.toUpperCase() || '?'}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="text-[15px] font-medium text-foreground">
                                {tidbit.creator}
                                {tidbit.isYou && (
                                  <span className="ml-1.5 text-sm text-muted-foreground font-normal">(you)</span>
                                )}
                              </p>
                              {tidbit.similarity && (
                                <p className="text-sm text-muted-foreground">
                                  {Math.round(tidbit.similarity * 100)}% match
                                </p>
                              )}
                            </div>
                          </div>
                          <p className="text-[15px] leading-relaxed mb-2.5 text-foreground/90">
                            {tidbit.content}
                          </p>
                          {tidbit.tags && tidbit.tags.length > 0 && (
                            <div className="flex gap-1.5 flex-wrap">
                              {tidbit.tags.map((tag, tagIdx) => (
                                <span
                                  key={tagIdx}
                                  className="text-sm px-2 py-0.5 rounded-md bg-muted text-muted-foreground"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                ))
              )}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="px-5 py-3 rounded-3xl bg-muted">
                    <div className="text-[15px] text-muted-foreground">Thinking...</div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="p-4 border-t border-border flex-shrink-0">
            <form onSubmit={handleSubmit}>
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask me anything..."
                  className="flex-1"
                  disabled={isLoading}
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={isLoading}
                >
                  <Send size={18} />
                </Button>
              </div>
            </form>
        </div>
      </div>

      {/* Suggested creators card - separate */}
      <div className="hidden xl:flex w-80 flex-col h-full bg-card rounded-2xl overflow-hidden shadow-xl border border-border/50">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-base text-foreground">Suggested creators</h3>
        </div>
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-3">
            {[
              { name: 'Sarah Chen', bio: 'Coffee enthusiast & SF local', initials: 'SC' },
              { name: 'Alex Rodriguez', bio: 'Food blogger', initials: 'AR' },
              { name: 'Jamie Lee', bio: 'Designer & caffeine addict', initials: 'JL' },
              { name: 'Chris Park', bio: 'Tech & travel', initials: 'CP' },
              { name: 'Morgan Taylor', bio: 'Startup founder', initials: 'MT' },
            ].map((creator, idx) => (
              <CreatorCard
                key={idx}
                name={creator.name}
                bio={creator.bio}
                initials={creator.initials}
                variant="sidebar"
                onFollowClick={() => console.log(`Follow ${creator.name}`)}
              />
            ))}
          </div>
        </ScrollArea>
      </div>
    </>
  );
}
