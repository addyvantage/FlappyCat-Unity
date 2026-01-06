export type Visit = {
    id: string
    order: number // Explicit chronological order
    city: string
    state: string
    coordinates: [number, number] // [lng, lat]
    startDate: string
    endDate?: string
    highlights: string[]
    coverImage?: string
}

export const mockVisits: Visit[] = [
    {
        id: "delhi-2024",
        order: 1,
        city: "New Delhi",
        state: "Delhi",
        coordinates: [77.2090, 28.6139] as [number, number],
        startDate: "2024-12-11",
        endDate: "2024-12-12",
        highlights: ["India Gate", "Connaught Place"],
        coverImage: "/images/delhi/cover.jpg"
    },
    {
        id: "chandigarh-2024",
        order: 2,
        city: "Chandigarh",
        state: "Chandigarh",
        coordinates: [76.7794, 30.7333] as [number, number],
        startDate: "2024-12-01",
        endDate: "2024-12-05",
        highlights: ["Rock Garden", "Sukhna Lake", "Sector 17"],
        coverImage: "/images/chandigarh/cover.jpg"
    },
    {
        id: "kasauli-2024",
        order: 3,
        city: "Kasauli",
        state: "Himachal Pradesh",
        coordinates: [76.9649, 30.9013] as [number, number],
        startDate: "2024-12-13",
        endDate: "2024-12-15",
        highlights: ["Monkey Point", "Gilbert Trail"],
        coverImage: "/images/kasauli/cover.jpg"
    }
].sort((a, b) => a.order - b.order);
