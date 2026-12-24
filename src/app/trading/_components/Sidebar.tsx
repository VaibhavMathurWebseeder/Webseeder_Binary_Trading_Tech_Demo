"use client";

import {
  ChartCandlestick,
  Wallet,
  History,
  CircleHelp,
} from "lucide-react";

interface SidebarProps {
  onNavigate: (section: string) => void;
}

const items = [
  {
    label: "Trading",
    icon: ChartCandlestick,
    section: "trading",
  },
  {
    label: "Wallet",
    icon: Wallet,
    section: "wallet",
  },
  {
    label: "History",
    icon: History,
    section: "history",
  },
  {
    label: "Help",
    icon: CircleHelp,
    section: "help",
  },
];

export default function Sidebar({
  onNavigate,
}: SidebarProps) {
  return (
    <aside className="flex w-16 shrink-0 flex-col items-center gap-5 border-r border-slate-700 bg-[#192230] py-5">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <button
            key={item.section}
            title={item.label}
            aria-label={item.label}
            onClick={() => onNavigate(item.section)}
            className="flex w-full flex-col items-center gap-1 py-2 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <Icon size={22} />

            <span className="text-[10px]">
              {item.label}
            </span>
          </button>
        );
      })}
    </aside>
  );
}