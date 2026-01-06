"use client"

import React, { useMemo } from "react"
import { useParams } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Calendar, User, MapPin } from "lucide-react"
import Link from "next/link"
import { mockVisits } from "@/lib/travel-data"
import { mockMemories, type Memory } from "@/lib/memories-data"
import { cn } from "@/lib/utils"

function MemoryCard({ memory, index }: { memory: Memory, index: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index, duration: 0.8, ease: "easeOut" }}
            className="group relative flex flex-col gap-4 p-6 md:p-8 rounded-xl bg-zinc-900/50 border border-white/5 hover:bg-zinc-900 hover:border-white/10 transition-all duration-500"
        >
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-500 uppercase tracking-widest">
                <span>{memory.date}</span>
                {memory.mood && (
                    <>
                        <span>•</span>
                        <span className="text-zinc-400">{memory.mood}</span>
                    </>
                )}
            </div>

            <h3 className="text-xl md:text-2xl font-serif text-white/90 group-hover:text-white transition-colors">
                {memory.title}
            </h3>

            {memory.description && (
                <p className="text-zinc-400 font-light leading-relaxed text-base md:text-lg max-w-prose">
                    {memory.description}
                </p>
            )}

            {memory.image && (
                <div className="mt-4 overflow-hidden rounded-lg opacity-80 group-hover:opacity-100 transition-opacity duration-700">
                    {/* Placeholder for Next/Image */}
                    <img
                        src={memory.image}
                        alt={memory.title}
                        className="w-full h-auto object-cover grayscale group-hover:grayscale-0 transition-all duration-1000"
                    />
                </div>
            )}
        </motion.div>
    )
}

export default function TripPage() {
    // Unwrapping params safely as per Next.js 15+ patterns (or treating as standard params)
    // Using `React.use` would be future proof but sticking to standard hooks for now as scaffolding might be simpler
    const params = useParams()
    const visitId = params.slug as string // Folder was named [slug], so param is slug

    const visit = useMemo(() => mockVisits.find(v => v.id === visitId), [visitId])
    const memories = useMemo(() => mockMemories.filter(m => m.visitId === visitId), [visitId])

    if (!visit) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-500">
                <p>Trip not found.</p>
                <Link href="/map" className="ml-4 underline hover:text-white">Return to Map</Link>
            </div>
        )
    }

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-200 font-sans selection:bg-white/20">
            {/* Minimal Header */}
            <header className="sticky top-0 z-10 bg-zinc-950/80 backdrop-blur-xl border-b border-white/5">
                <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link
                        href="/map"
                        className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm uppercase tracking-widest"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Atlas</span>
                    </Link>
                    <div className="text-xs text-zinc-600 font-mono">THE TRAIL</div>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-6 py-12 md:py-20 space-y-16">
                {/* Intro Section */}
                <motion.section
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                    className="space-y-6 text-center md:text-left"
                >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs text-zinc-400 uppercase tracking-widest">
                        <MapPin className="w-3 h-3" />
                        {visit.state}
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-2">
                        {visit.city}
                    </h1>
                    <div className="flex flex-col md:flex-row md:items-center gap-4 text-zinc-400 font-light text-sm md:text-base">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-zinc-600" />
                            <span>{visit.startDate} — {visit.endDate || "Ongoing"}</span>
                        </div>
                        {/* Divider for desktop */}
                        <span className="hidden md:inline text-zinc-800">•</span>
                        <div className="flex items-center gap-2">
                            <span className="italic">Highlights:</span>
                            <span>{visit.highlights.join(", ")}</span>
                        </div>
                    </div>
                </motion.section>

                <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                {/* Memories List */}
                <section className="space-y-12">
                    <div className="flex items-center justify-center md:justify-start">
                        <h2 className="text-sm font-medium text-zinc-600 uppercase tracking-[0.2em]">Memories</h2>
                    </div>

                    {memories.length > 0 ? (
                        <div className="space-y-8">
                            {memories.map((memory, index) => (
                                <MemoryCard key={memory.id} memory={memory} index={index} />
                            ))}
                        </div>
                    ) : (
                        <div className="py-20 text-center text-zinc-600 font-light italic">
                            No memories recorded yet...
                        </div>
                    )}
                </section>

                {/* Footer / End of Journal */}
                <div className="pt-20 pb-12 flex justify-center">
                    <div className="w-2 h-2 rounded-full bg-zinc-800" />
                </div>
            </div>
        </main>
    )
}
