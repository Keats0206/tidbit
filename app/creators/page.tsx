"use client";

import { useState, useEffect } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { UserPlus, Check } from "lucide-react";
import { supabase, type Profile, type Memory as DBMemory } from "@/lib/supabase";
import { CreatorCard } from "@/components/creator-card";

type Creator = {
  id: string;
  name: string;
  initials: string;
  bio: string;
  following: boolean;
  memories: Array<{
    id: string;
    content: string;
    tags: string[];
  }>;
};

export default function CreatorsPage() {
  const [creators, setCreators] = useState<Creator[]>([]);
  const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    loadCreators();
  }, []);

  const loadCreators = async () => {
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
      }

      // Fetch all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*');

      if (profilesError) throw profilesError;

      // Fetch all memories
      const { data: memories, error: memoriesError } = await supabase
        .from('memories')
        .select('*');

      if (memoriesError) throw memoriesError;

      // Fetch follows if user is logged in
      let followingIds: string[] = [];
      if (user) {
        const { data: follows, error: followsError } = await supabase
          .from('follows')
          .select('following_id')
          .eq('follower_id', user.id);

        if (followsError) throw followsError;
        followingIds = (follows || []).map(f => f.following_id);
      }

      // Combine data
      const creatorsData: Creator[] = (profiles || []).map((profile: Profile) => ({
        id: profile.id,
        name: profile.name,
        initials: profile.initials,
        bio: profile.bio || '',
        following: followingIds.includes(profile.id),
        memories: (memories || [])
          .filter((m: DBMemory) => m.user_id === profile.id)
          .map((m: DBMemory) => ({
            id: m.id,
            content: m.content,
            tags: m.tags,
          })),
      }));

      setCreators(creatorsData);
    } catch (error) {
      console.error('Error loading creators:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFollow = async (id: string) => {
    if (!currentUserId) return;

    const creator = creators.find(c => c.id === id);
    if (!creator) return;

    try {
      if (creator.following) {
        // Unfollow
        const { error } = await supabase
          .from('follows')
          .delete()
          .eq('follower_id', currentUserId)
          .eq('following_id', id);

        if (error) throw error;
      } else {
        // Follow
        const { error } = await supabase
          .from('follows')
          .insert({
            follower_id: currentUserId,
            following_id: id,
          });

        if (error) throw error;
      }

      // Update local state
      setCreators((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, following: !c.following } : c
        )
      );
      if (selectedCreator && selectedCreator.id === id) {
        setSelectedCreator({ ...selectedCreator, following: !selectedCreator.following });
      }
    } catch (error) {
      console.error('Error toggling follow:', error);
    }
  };

  return (
    <>
      <div className="flex-1 max-w-4xl w-full h-full bg-card rounded-2xl overflow-hidden shadow-xl border border-border/50 flex">
       
       {/* Creators List */}
        <div className="w-96 flex flex-col border-r border-border">
        <div className="p-6 border-b">
          <h2 className="text-3xl font-bold">Creators</h2>
          <p className="text-base text-muted-foreground">
            {creators.filter((c) => c.following).length} following
          </p>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-3">
            {loading ? (
              <div className="text-center text-muted-foreground p-8">
                <p>Loading creators...</p>
              </div>
            ) : creators.length === 0 ? (
              <div className="text-center text-muted-foreground p-8">
                <p>No creators found</p>
              </div>
            ) : (
              creators.map((creator) => (
                <CreatorCard
                  key={creator.id}
                  name={creator.name}
                  bio={creator.bio}
                  initials={creator.initials}
                  following={creator.following}
                  isSelected={selectedCreator?.id === creator.id}
                  onClick={() => setSelectedCreator(creator)}
                  variant="list"
                />
              ))
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Creator Profile */}
      <div className="flex-1 flex flex-col">
        {selectedCreator ? (
          <>
            <div className="p-6 border-b border-border">
              <div className="max-w-3xl mx-auto">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-20 h-20">
                      <AvatarFallback className="text-2xl font-medium">
                        {selectedCreator.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h2 className="text-3xl font-bold">
                        {selectedCreator.name}
                      </h2>
                      <p className="text-base text-muted-foreground">
                        {selectedCreator.bio}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => toggleFollow(selectedCreator.id)}
                    variant={selectedCreator.following ? "outline" : "default"}
                  >
                    {selectedCreator.following ? (
                      <>
                        <Check size={16} className="mr-2" />
                        Following
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} className="mr-2" />
                        Follow
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>

            <ScrollArea className="flex-1 p-6">
              <div className="max-w-3xl mx-auto">
                <h3 className="text-xl font-bold mb-6">Memories</h3>
                <div>
                  {selectedCreator.memories.map((memory, idx) => (
                    <div
                      key={memory.id}
                      className={`py-6 ${
                        idx !== selectedCreator.memories.length - 1 ? "border-b" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        {memory.tags.map((tag, tagIdx) => (
                          <span
                            key={tagIdx}
                            className="text-sm px-2.5 py-0.5 rounded-md bg-muted text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <p className="text-base leading-relaxed">{memory.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollArea>
            
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-muted-foreground">
            <div className="text-center">
              <p className="text-xl">Select a creator to view their profile</p>
            </div>
          </div>
        )}
      </div>
      </div>

      {/* Right sidebar - can be customized per page */}
      <div className="hidden xl:flex w-80 flex-col h-full bg-card rounded-2xl overflow-hidden shadow-xl border border-border/50">
        <div className="p-6 border-b border-border">
          <h3 className="font-semibold text-base text-foreground">Activity</h3>
        </div>
        <ScrollArea className="flex-1 p-4">
          <div className="text-sm text-muted-foreground">
            <p>Creator insights and activity will appear here</p>
          </div>
        </ScrollArea>
      </div>
    </>
  );
}

