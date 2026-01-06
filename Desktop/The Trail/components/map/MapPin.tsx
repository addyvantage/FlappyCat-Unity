"use client"

import React from "react"
import { MapPin as PinIcon } from "lucide-react"
import { Marker } from "react-map-gl"
import { motion } from "framer-motion"
import { type Visit } from "@/lib/travel-data"
import { cn } from "@/lib/utils"

interface MapPinProps {
    visit: Visit
    onClick?: (visit: Visit) => void
    isSelected?: boolean
    isPast?: boolean
}

export function MapPin({ visit, onClick, isSelected, isPast }: MapPinProps) {
    const [longitude, latitude] = visit.coordinates

    return (
        <Marker
            longitude={longitude}
            latitude={latitude}
            anchor="bottom"
            style={{ cursor: 'pointer', zIndex: isSelected ? 50 : 10 }}
            onClick={(e) => {
                e.originalEvent.stopPropagation()
                onClick?.(visit)
            }}
        >
            <motion.div
                className="group flex flex-col items-center"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{
                    scale: isSelected ? 1.2 : (isPast ? 0.9 : 1),
                    opacity: isPast ? 0.6 : 1
                }}
                whileHover={{ scale: 1.3, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
                <div className={cn(
                    "relative p-2 rounded-full border border-white/20 backdrop-blur-md transition-all duration-300",
                    isSelected ? "bg-white/30 shadow-[0_0_20px_rgba(255,255,255,0.6)] border-white/40" : "bg-white/10 shadow-[0_0_15px_rgba(255,255,255,0.3)] hover:bg-white/20"
                )}>
                    <PinIcon
                        className={cn(
                            "w-5 h-5 transition-colors",
                            isSelected ? "text-white" : "text-sky-200"
                        )}
                        fill="currentColor"
                        fillOpacity={isSelected ? 0.4 : 0.2}
                    />
                </div>

                {/* City Label - Visible on hover or selection */}
                <motion.div
                    className="absolute -top-8 px-2 py-1 bg-black/80 backdrop-blur-sm rounded-md border border-white/10 pointer-events-none"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: isSelected ? 1 : 0, y: isSelected ? 0 : 5 }}
                    whileHover={{ opacity: 1, y: 0 }}
                >
                    <span className="text-xs font-medium text-white whitespace-nowrap">{visit.city}</span>
                </motion.div>
            </motion.div>
        </Marker>
    )
}
