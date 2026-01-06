"use client"

import React, { useMemo } from "react"
import { Source, Layer, type LineLayer } from "react-map-gl"
import { type Visit } from "@/lib/travel-data"

interface TravelTrailProps {
    visits: Visit[]
}

export function TravelTrail({ visits }: TravelTrailProps) {
    const geojson = useMemo(() => {
        // Enforce chronological order by explicit 'order' field
        const sortedVisits = [...visits].sort((a, b) => a.order - b.order);

        return {
            type: "Feature" as const,
            properties: {},
            geometry: {
                type: "LineString" as const,
                coordinates: sortedVisits.map(v => v.coordinates),
            },
        }
    }, [visits])

    const trailLayer: LineLayer = {
        id: "travel-trail",
        type: "line",
        source: "travel-trail-source",
        paint: {
            "line-color": "#e4e4e7", // Zinc 200 (Subtle)
            "line-width": 2,
            "line-opacity": 0.5,
            "line-dasharray": [2, 4], // Dashed line for flight/travel feel
            // Removed blur to keep it "calm" and "not technical" or overly glowing
        },
        layout: {
            "line-cap": "round",
            "line-join": "round"
        }
    }

    if (visits.length < 2) return null;

    return (
        <Source id="travel-trail-source" type="geojson" data={geojson}>
            <Layer {...trailLayer} />
        </Source>
    )
}
