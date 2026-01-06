export type Memory = {
    id: string
    visitId: string
    title: string
    description?: string
    date?: string
    mood?: "calm" | "funny" | "chaotic" | "peaceful"
    image?: string // Placeholder for now
}

export const mockMemories: Memory[] = [
    // Chandigarh
    {
        id: "mem-chd-1",
        visitId: "chandigarh-2024",
        title: "Sunset at Sukhna Lake",
        description: "The water was barely moving. We sat there for hours just talking about everything and nothing.",
        date: "2024-12-02",
        mood: "peaceful",
        image: "https://images.unsplash.com/photo-1596484552993-86dd24750692?q=80&w=2938&auto=format&fit=crop"
    },
    {
        id: "mem-chd-2",
        visitId: "chandigarh-2024",
        title: "Lost in the Rock Garden",
        description: "It felt like a maze built by a mad genius. Every corner had something strange watching us.",
        date: "2024-12-03",
        mood: "calm"
    },
    {
        id: "mem-chd-3",
        visitId: "chandigarh-2024",
        title: "Late Night Sector 17",
        description: "The plaza was empty. The lights reflected off the wet pavement.",
        date: "2024-12-04",
        mood: "calm"
    },

    // Delhi
    {
        id: "mem-del-1",
        visitId: "delhi-2024",
        title: "Winter Fog at India Gate",
        description: "You couldn't see the top of the arch. The air smelled of winter and charcoal.",
        date: "2024-12-11",
        mood: "calm"
    },
    {
        id: "mem-del-2",
        visitId: "delhi-2024",
        title: "Traffic Symphony",
        description: "Chaos. Complete chaos. But we found that one quiet cafe.",
        date: "2024-12-11",
        mood: "chaotic"
    },

    // Kasauli
    {
        id: "mem-kas-1",
        visitId: "kasauli-2024",
        title: "The Gilbert Trail Walk",
        description: "Just pine trees and silence. The air was crisp.",
        date: "2024-12-14",
        mood: "peaceful",
        image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?q=80&w=2940&auto=format&fit=crop"
    },
    {
        id: "mem-kas-2",
        visitId: "kasauli-2024",
        title: "Old Church Bells",
        description: "We could hear them ringing from the valley below.",
        date: "2024-12-15",
        mood: "calm"
    }
]
