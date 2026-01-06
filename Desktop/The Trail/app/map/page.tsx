"use client"

import Link from "next/link"
import IndiaMap from "@/components/map/IndiaMap"
import { motion } from "framer-motion"

export default function MapPage() {
    return (
        <main className="relative w-screen h-screen overflow-hidden bg-black">
            <IndiaMap onLoad={() => console.log("Map Loaded")} />

            {/* Overlay Navigation / Title */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-6 left-6 z-10"
            >
                <h1 className="text-2xl font-bold tracking-tight text-white/90 drop-shadow-md">
                    <Link href="/" className="hover:text-white transition-colors cursor-pointer">
                        The Trail
                    </Link>
                </h1>
                <p className="text-sm text-zinc-400">India — 2024-2026</p>
            </motion.div>
        </main>
    )
}
