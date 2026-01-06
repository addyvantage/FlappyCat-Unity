"use client"

import React, { useMemo } from "react"
import { Map, Source, Layer, type FillLayer } from "react-map-gl"
import mapboxgl, { type LngLatBoundsLike } from "mapbox-gl"
import "mapbox-gl/dist/mapbox-gl.css"
import { mapConfig } from "@/lib/map-config"
import { mockVisits, type Visit } from "@/lib/travel-data"
import { getWorldMask, CITY_BOUNDARIES } from "@/lib/city-boundaries"
import { MapPin } from "./MapPin"
import { TravelTrail } from "./TravelTrail"
import { InfoPanel } from "../ui/info-panel"

// Fix: Explicitly set access token for mapbox-gl to avoid "API access token is required" error
// This redundancy ensures the token is available both to react-map-gl and the underlying mapbox-gl instance
if (typeof window !== "undefined") {
    mapboxgl.accessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN as string
}

interface IndiaMapProps {
    onLoad?: () => void
}

export default function IndiaMap({ onLoad }: IndiaMapProps) {
    const [selectedVisitId, setSelectedVisitId] = React.useState<string | null>(null)
    const [visits] = React.useState<Visit[]>(mockVisits) // In real app, fetch from DB
    const mapRef = React.useRef<any>(null) // To access Map instance for flyTo

    const selectedVisit = useMemo(() =>
        visits.find(v => v.id === selectedVisitId) || null
        , [visits, selectedVisitId])

    // Temporal Filtering: If a visit is selected, show only visits up to that point in time.
    const visibleVisits = useMemo(() => {
        if (!selectedVisit) return visits;
        return visits.filter(v => v.order <= selectedVisit.order);
    }, [visits, selectedVisit])

    // Mask Logic & City Geometry:
    // We keep the last valid data to ensure smooth transitions on deselect.
    const [maskData, setMaskData] = React.useState<any>(null)
    const [cityData, setCityData] = React.useState<any>(null)

    React.useEffect(() => {
        if (selectedVisitId) {
            const mData = getWorldMask(selectedVisitId)
            if (mData) {
                setMaskData(mData)
                // Extract inner polygon for the city layer
                // Structure from getWorldMask is [World, CityHole]
                // We need just City for the positive shape
                if (mData.features[0].geometry.coordinates[1]) {
                    setCityData({
                        type: "Feature",
                        geometry: {
                            type: "Polygon",
                            coordinates: [mData.features[0].geometry.coordinates[1]]
                        }
                    })
                }
            }
        }
    }, [selectedVisitId])

    const maskLayer: FillLayer = {
        id: "spatial-focus-mask",
        type: "fill",
        source: "mask-source",
        paint: {
            "fill-color": "#000000",
            "fill-opacity": selectedVisitId ? 0.75 : 0, // Increased opacity as requested
            "fill-opacity-transition": { duration: 800 } // Smooth fade
        }
    }

    // Inner city fill (very light tint)
    const cityFillLayer: FillLayer = {
        id: "city-fill",
        type: "fill",
        source: "city-source",
        paint: {
            "fill-color": "#ffffff",
            "fill-opacity": selectedVisitId ? 0.1 : 0,
            "fill-opacity-transition": { duration: 800 }
        }
    }

    // City boundary outline
    const cityOutlineLayer: import("react-map-gl").LineLayer = {
        id: "city-outline",
        type: "line",
        source: "city-source",
        paint: {
            "line-color": "#ffffff",
            "line-width": 1.5,
            "line-opacity": selectedVisitId ? 0.8 : 0,
            "line-opacity-transition": { duration: 800 }
        }
    }

    const handlePinClick = (visit: Visit) => {
        setSelectedVisitId(visit.id)

        const boundary = CITY_BOUNDARIES[visit.id]

        if (boundary) {
            // Compute bounds [minLng, minLat, maxLng, maxLat]
            const bounds = boundary.reduce((acc, coord) => {
                return [
                    Math.min(acc[0], coord[0]),
                    Math.min(acc[1], coord[1]),
                    Math.max(acc[2], coord[0]),
                    Math.max(acc[3], coord[1])
                ]
            }, [180, 90, -180, -90]) as [number, number, number, number]

            // Calculate adaptive padding based on size
            const dLat = bounds[3] - bounds[1]
            const dLng = bounds[2] - bounds[0]
            const maxDim = Math.max(dLat, dLng)

            let padding = 90 // Default for large cities (Delhi)

            if (maxDim < 0.05) {
                // Very small town (Kasauli is ~0.04)
                padding = 40
            } else if (maxDim < 0.2) {
                // Medium city (Chandigarh is ~0.1)
                padding = 70
            }

            // Fit bounds with dynamic padding
            mapRef.current?.fitBounds(
                bounds as LngLatBoundsLike,
                {
                    padding: 80, // Fixed 80px as per requirements
                    duration: 1200,
                    essential: true
                }
            )
        } else {
            // Fallback to flyTo if no boundary exists
            mapRef.current?.flyTo({
                center: visit.coordinates,
                zoom: 11, // User suggested 10-11
                duration: 2000,
                essential: true
            })
        }
    }

    if (!process.env.NEXT_PUBLIC_MAPBOX_TOKEN) {
        return (
            <div className="w-full h-full flex items-center justify-center bg-zinc-950 text-white p-6 text-center">
                <div className="max-w-md space-y-4">
                    <h2 className="text-xl font-bold text-red-500">Map Configuration Missing</h2>
                    <p className="text-zinc-400">
                        Please add your Mapbox Access Token to <code className="bg-zinc-900 px-1 py-0.5 rounded text-zinc-300">.env.local</code>
                    </p>
                    <pre className="bg-zinc-900 p-4 rounded text-xs text-left overflow-x-auto border border-zinc-800 text-emerald-400">
                        NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_token_here
                    </pre>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full h-full relative bg-zinc-950 font-sans">
            {/* Info Panel Overlay */}
            <InfoPanel
                visit={selectedVisit}
                onClose={() => {
                    setSelectedVisitId(null)
                    // Reset view to initial state on close
                    mapRef.current?.flyTo({
                        zoom: mapConfig.initialViewState.zoom,
                        center: [mapConfig.initialViewState.longitude, mapConfig.initialViewState.latitude],
                        duration: 2000
                    })
                }}
            />

            <Map
                ref={mapRef}
                mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
                initialViewState={mapConfig.initialViewState}
                style={{ width: "100%", height: "100%" }}
                mapStyle={mapConfig.style}
                onLoad={onLoad}
                attributionControl={false}
                dragPan={true}
                onClick={() => {
                    if (selectedVisitId) {
                        setSelectedVisitId(null)
                        // Gentle return to full view
                        mapRef.current?.flyTo({
                            zoom: mapConfig.initialViewState.zoom,
                            center: [mapConfig.initialViewState.longitude, mapConfig.initialViewState.latitude],
                            duration: 2000
                        })
                    }
                }}
            >
                {/* 0. Spatial Focus Mask (Darken Outside) */}
                {maskData && (
                    <Source id="mask-source" type="geojson" data={maskData}>
                        <Layer {...maskLayer} beforeId="waterway-label" />
                    </Source>
                )}

                {/* 0.5. City Focus (Highlight Inside) */}
                {cityData && (
                    <Source id="city-source" type="geojson" data={cityData}>
                        <Layer {...cityFillLayer} beforeId="waterway-label" />
                        <Layer {...cityOutlineLayer} beforeId="waterway-label" />
                    </Source>
                )}

                {/* 1. The Travel Trail (Context Layer) - Only visible segments */}
                <TravelTrail visits={visibleVisits} />

                {/* 2. City Pins (Interactive Layer) */}
                {visibleVisits.map(visit => (
                    <MapPin
                        key={visit.id}
                        visit={visit}
                        isSelected={selectedVisitId === visit.id}
                        isPast={selectedVisitId ? visit.id !== selectedVisitId : false}
                        onClick={handlePinClick}
                    />
                ))}
            </Map>
            <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/40 via-transparent to-transparent z-10" />
        </div>
    )
}
