"use client"

import React from "react"
import { motion } from "framer-motion"
import { MapPin } from "lucide-react"
import { cn } from "@/lib/utils"

interface ExpandMapProps {
    className?: string
    imageSrc?: string
    locationName?: string
    onClick?: () => void
}

export default function ExpandMap({
    className,
    imageSrc = "/images/india/default-map-preview.jpg", // Placeholder
    locationName = "View Map",
    onClick,
}: ExpandMapProps) {
    return (
        <motion.div
            className={cn(
                "relative overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl cursor-pointer group",
                className
            )}
            whileHover={{ scale: 1.02, rotateX: 5, rotateY: 5 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            onClick={onClick}
            style={{ perspective: 1000 }}
        >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />

            {/* Background Image / Map Placeholder */}
            <div className="absolute inset-0 bg-neutral-800">
                {/* In a real scenario, this might be a static map image or a small map instance */}
                <div className="w-full h-full opacity-50 bg-[url('/grid-pattern.svg')] bg-center" />
            </div>

            <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2">
                <div className="p-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white group-hover:bg-white/20 transition-colors">
                    <MapPin className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium text-white/90">{locationName}</span>
            </div>

            <div className="absolute inset-0 border-2 border-white/0 group-hover:border-white/10 rounded-xl transition-colors duration-300" />
        </motion.div>
    )
}
