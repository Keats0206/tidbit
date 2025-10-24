"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

export type CreatorCardProps = {
  name: string;
  initials: string;
  bio: string;
  following?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  onFollowClick?: () => void;
  variant?: "list" | "sidebar";
  disabled?: boolean;
};

export function CreatorCard({
  name,
  initials,
  bio,
  following = false,
  isSelected = false,
  onClick,
  onFollowClick,
  variant = "list",
  disabled = false,
}: CreatorCardProps) {
  if (variant === "sidebar") {
    return (
      <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-all">
        <Avatar className="w-10 h-10 flex-shrink-0">
          <AvatarFallback className="text-sm">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-medium text-foreground">{name}</p>
          <p className="text-sm text-muted-foreground line-clamp-1">{bio}</p>
        </div>
        {onFollowClick && (
          <Button 
            variant="outline" 
            size="sm" 
            className="text-sm h-8 px-3 flex-shrink-0"
            onClick={onFollowClick}
            disabled={disabled}
          >
            {following ? "Following" : "Follow"}
          </Button>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full p-4 rounded-2xl text-left transition-all duration-300 ${
        isSelected
          ? "bg-primary/10 text-primary"
          : "bg-muted/30 hover:bg-muted/50"
      }`}
    >
      <div className="flex items-start gap-3">
        <Avatar className="w-12 h-12">
          <AvatarFallback className={`text-base font-medium ${isSelected ? "bg-primary/20 text-primary" : ""}`}>
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-medium text-base truncate">
              {name}
            </h3>
            {following && (
              <Check size={16} className={`flex-shrink-0  ${isSelected ? "text-primary" : ""}`} />
            )}
          </div>
          <p
            className={`text-sm truncate text-muted-foreground`}
          >
            {bio}
          </p>
        </div>
      </div>
    </button>
  );
}

