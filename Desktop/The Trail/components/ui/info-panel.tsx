"use client"

import React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, Calendar, MapPin as PinIcon, ArrowRight } from "lucide-react"
import { type Visit } from "@/lib/travel-data"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface InfoPanelProps {
    visit: Visit | null
    onClose: () => void
}

export function InfoPanel({ visit, onClose }: InfoPanelProps) {
    return (
        <AnimatePresence>
            {visit && (
                <motion.div
                    initial={{ x: "-100%", opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: "-100%", opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 200 }}
                    className="absolute top-0 left-0 bottom-0 z-30 w-full sm:w-[400px] bg-zinc-950/90 backdrop-blur-xl border-r border-white/10 p-6 shadow-2xl overflow-y-auto"
                >
                    {/* Header Actions */}
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-2 text-zinc-400 text-sm tracking-wider uppercase">
                            <PinIcon className="w-4 h-4" />
                            <span>Selected Location</span>
                        </div>

                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Cover Image Placeholder */}
                    <div className="aspect-video w-full rounded-lg bg-zinc-800 mb-6 overflow-hidden relative group">
                        {visit.coverImage ? (
                            // In real app use Next/Image
                            <div
                                className="w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                                style={{ backgroundImage: `url(${visit.coverImage})` }}
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-zinc-600">
                                No Image Available
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    </div>

                    {/* Content */}
                    <div className="space-y-6">
                        <div>
                            <motion.h2
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="text-4xl font-bold text-white mb-2"
                            >
                                {visit.city}
                            </motion.h2>
                            <p className="text-zinc-400 text-lg">{visit.state}</p>
                        </div>

                        <div className="flex items-center gap-3 text-zinc-300 bg-white/5 p-3 rounded-lg border border-white/5">
                            <Calendar className="w-4 h-4 text-sky-400" />
                            <span className="text-sm font-medium">
                                {visit.startDate}
                                {visit.endDate ? ` — ${visit.endDate}` : ""}
                            </span>
                        </div>

                        {/* Highlights */}
                        <div>
                            <h3 className="text-sm font-medium text-zinc-500 uppercase tracking-widest mb-3">Highlights</h3>
                            <div className="flex flex-wrap gap-2">
                                {visit.highlights.map((highlight, idx) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-sm text-zinc-300"
                                    >
                                        {highlight}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Action */}
                        <div className="pt-6 mt-6 border-t border-white/10">
                            <Link href={`/trips/${visit.id}`}>
                                <Button className="w-full h-12 rounded-lg bg-white text-black hover:bg-zinc-200 font-medium">
                                    View Trip Memories
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </div>

                </motion.div>
            )}
        </AnimatePresence>
    )
}
