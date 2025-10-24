"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, X } from "lucide-react";
import { supabase, type Memory as DBMemory } from "@/lib/supabase";

type Memory = {
  id: string;
  content: string;
  tags: string[];
  date: string;
};

export default function ProfilePage() {
  const [memories, setMemories] = useState<Memory[]>([]);
  const [newMemory, setNewMemory] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    loadMemories();
  }, []);

  const loadMemories = async () => {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setLoading(false);
        return;
      }
      
      setCurrentUserId(user.id);

      // Fetch memories
      const { data, error } = await supabase
        .from('memories')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const formattedMemories: Memory[] = (data || []).map((m: DBMemory) => ({
        id: m.id,
        content: m.content,
        tags: m.tags,
        date: new Date(m.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      }));

      setMemories(formattedMemories);
    } catch (error) {
      console.error('Error loading memories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMemory = async () => {
    if (!newMemory.trim() || !currentUserId) return;

    // Simulate AI tagging with simple keyword detection
    const content = newMemory.toLowerCase();
    const mockTags: string[] = [];
    
    if (content.includes('coffee') || content.includes('cafe')) mockTags.push('#coffee');
    if (content.includes('design') || content.includes('ui')) mockTags.push('#design');
    if (content.includes('code') || content.includes('programming')) mockTags.push('#coding');
    if (content.includes('sf') || content.includes('san francisco')) mockTags.push('#sf');
    if (content.includes('run') || content.includes('fitness')) mockTags.push('#fitness');
    if (content.includes('learn') || content.includes('study')) mockTags.push('#learning');
    
    if (mockTags.length === 0) mockTags.push('#general');

    try {
      // Use the API to create memory with embeddings
      const response = await fetch('/api/memories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUserId,
          content: newMemory,
          tags: mockTags,
        }),
      });

      if (!response.ok) throw new Error('Failed to create memory');

      const { memory } = await response.json();

      const formattedMemory: Memory = {
        id: memory.id,
        content: memory.content,
        tags: memory.tags,
        date: new Date(memory.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      };

      setMemories((prev) => [formattedMemory, ...prev]);
      setNewMemory("");
    } catch (error) {
      console.error('Error adding memory:', error);
    }
  };

  const handleDeleteMemory = async (id: string) => {
    try {
      const { error } = await supabase
        .from('memories')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setMemories((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      console.error('Error deleting memory:', error);
    }
  };

  return (
    <>
      <div className="flex-1 max-w-4xl w-full h-full bg-card rounded-2xl overflow-hidden shadow-xl border border-border/50 flex flex-col">
        <div className="p-6 border-b border-border">
          <h2 className="text-3xl font-bold">Memories</h2>
          <p className="text-base text-muted-foreground">
            One-line memories tagged by AI
          </p>
        </div>

      <ScrollArea className="flex-1 p-6">
        <div className="max-w-3xl mx-auto">
          {loading ? (
            <div className="text-center text-muted-foreground mt-20">
              <p className="text-xl">Loading memories...</p>
            </div>
          ) : memories.length === 0 ? (
            <div className="text-center text-muted-foreground mt-20">
              <p className="text-xl">No memories yet. Add your first one below!</p>
            </div>
          ) : (
            memories.map((memory, idx) => (
            <div
              key={memory.id}
              className={`py-6 relative group ${
                idx !== memories.length - 1 ? "border-b" : ""
              }`}
            >
              <button
                onClick={() => handleDeleteMemory(memory.id)}
                className="absolute top-6 right-0 p-2 rounded-full hover:bg-accent/50 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={18} />
              </button>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-sm text-muted-foreground">
                  {memory.date}
                </span>
                {memory.tags.map((tag, tagIdx) => (
                  <span
                    key={tagIdx}
                    className="text-sm px-2.5 py-0.5 rounded-md bg-muted text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-base pr-10 leading-relaxed">{memory.content}</p>
            </div>
            ))
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-border flex-shrink-0">
        <div className="flex gap-2">
          <Input
            value={newMemory}
            onChange={(e) => setNewMemory(e.target.value)}
            placeholder="Add a new memory..."
            className="flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleAddMemory();
              }
            }}
          />
          <Button
            onClick={handleAddMemory}
            size="icon"
          >
            <Plus size={18} />
          </Button>
        </div>
      </div>
      </div>

      {/* Right sidebar - can be customized per page */}
      <div className="hidden xl:flex w-80 flex-col h-full bg-card rounded-2xl overflow-hidden shadow-xl border border-border/50">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-base text-foreground">Stats</h3>
        </div>
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-muted/30">
              <p className="text-sm text-muted-foreground">Total Memories</p>
              <p className="text-2xl font-semibold text-foreground">{memories.length}</p>
            </div>
            <div className="text-sm text-muted-foreground">
              <p>Memory insights and suggestions will appear here</p>
            </div>
          </div>
        </ScrollArea>
      </div>
    </>
  );
}

