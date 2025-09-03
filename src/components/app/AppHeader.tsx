"use client";

import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { PanelLeftOpen } from "lucide-react";

interface AppHeaderProps {
  title: string;
}

export function AppHeader({ title }: AppHeaderProps) {
  const { toggleSidebar, isMobile } = useSidebar();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-md sm:px-6">
      {isMobile && (
         <Button variant="ghost" size="icon" onClick={toggleSidebar} className="md:hidden">
            <PanelLeftOpen className="h-6 w-6" />
            <span className="sr-only">Toggle Sidebar</span>
          </Button>
      )}
      {!isMobile && <SidebarTrigger className="hidden md:flex" />}
      <h1 className="text-xl font-semibold">{title}</h1>
    </header>
  );
}
