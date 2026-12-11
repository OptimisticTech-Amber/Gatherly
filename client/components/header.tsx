"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building, Crown, Plus, Sparkles, Ticket } from "lucide-react";

import { Button } from "@/components/ui/button";
import Image from "next/image";

import { Badge } from "./ui/badge";

export default function Header() {
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 backdrop-blur-3xl bg-transparent z-20 border-b">
        <div className="max-w-7xl mx-auto px-6 py-2 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image
              src="/logo.png"
              alt="logo"
              width={1000}
              height={1000}
              className="w-full h-14"
              priority
            />
            <span className="text-primary text-xl font-bold">Gatherly*</span>
          </Link>

          {/* Search & Location - Desktop Only */}
          <div className="hidden md:flex flex-1 justify-center">
            {/* <SearchLocationBar /> */}
          </div>

          {/* Right Side Actions */}
          <div className="flex items-center">
            {/* Show Pro badge or Upgrade button */}

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowUpgradeModal(true)}
            >
              Pricing
            </Button>

            <Button variant="ghost" size="sm" className={"mr-2"}>
              <Link href="/explore">Explore</Link>
            </Button>

            {/* Create Event Button */}
            <Button
              size="sm"
              className="mr-4 gap-2 bg-[#C0FF02] text-[#171717] font-semibold
             hover:bg-[#aee600] hover:shadow-[0_0_18px_#C0FF0240]
             transition-all duration-200"
            >
              <Link href="/dashboard" className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:block">Create Event</span>
              </Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Onboarding Modal */}
    </>
  );
}
