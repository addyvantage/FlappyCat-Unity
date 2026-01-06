"use client"

import ExpandMap from "@/components/ui/expand-map"
import { motion } from "framer-motion"

export default function DemoPage() {
    return (
        <main className="min-h-screen bg-zinc-950 p-12 text-zinc-200">
            <header className="mb-12">
                <h1 className="text-4xl font-bold mb-4">Component Showcase</h1>
                <p className="text-zinc-500">UI Primitives and Interactive Elements</p>
            </header>

            <section className="space-y-8">
                <h2 className="text-2xl font-semibold border-b border-zinc-900 pb-2">Expand Map</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <ExpandMap locationName="Chandigarh" />
                    <ExpandMap locationName="Kerala" />
                    <ExpandMap locationName="Jaipur" />
                </div>
            </section>
        </main>
    )
}
