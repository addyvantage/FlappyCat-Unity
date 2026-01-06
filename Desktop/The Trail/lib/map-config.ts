// export const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN; // Deprecated: Use process.env directly in components

export const INDIA_BOUNDS = {
    longitude: 78.9629,
    latitude: 20.5937,
    zoom: 4
};

export const MAP_STYLE = "mapbox://styles/mapbox/dark-v11";

export const mapConfig = {
    initialViewState: {
        ...INDIA_BOUNDS,
        pitch: 0,
        bearing: 0
    },
    style: MAP_STYLE
};
