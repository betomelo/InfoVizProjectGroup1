
/* ========================================
   HERO — MASSACHUSETTS CHARGING MAP
======================================== */

async function drawHeroMap() {

    const svg = d3.select("#hero-map-svg");

    const width = 1000;
    const height = 650;

    svg.attr("viewBox", `0 0 ${width} ${height}`)
       .attr("preserveAspectRatio", "xMidYMid meet");

    try {

        // Load geographic and charging station data

        const [massachusetts, rawStations] = await Promise.all([
            d3.json("assets/data/ma_counties.geojson"),
            d3.csv("assets/data/alt_fuel_stations.csv")
        ]);

        // Filter public, operational EV charging stations

        const stations = rawStations
            .filter(d =>
                d["Fuel Type Code"] === "ELEC" &&
                d["State"] === "MA" &&
                d["Access Code"] === "public" &&
                d["Status Code"] === "E" &&
                d["Latitude"]?.trim() &&
                d["Longitude"]?.trim() &&
                Number.isFinite(+d["Latitude"]) &&
                Number.isFinite(+d["Longitude"]) &&
                (
                    +d["EV Level2 EVSE Num"] > 0 ||
                    +d["EV DC Fast Count"] > 0
                )
            )
            .map(d => ({
                name: d["Station Name"],
                latitude: +d["Latitude"],
                longitude: +d["Longitude"],
                level2: +d["EV Level2 EVSE Num"] || 0,
                dcFast: +d["EV DC Fast Count"] || 0
            }));

        console.log("Public EV stations:", stations.length);

        // Geographic projection

        const projection = d3.geoMercator()
            .fitExtent(
                [[40, 60], [width - 40, height - 60]],
                massachusetts
            );

        const path = d3.geoPath().projection(projection);

        svg.selectAll("*").remove();

        // Glow effect

        const defs = svg.append("defs");

        const glow = defs.append("filter")
            .attr("id", "station-glow")
            .attr("x", "-100%")
            .attr("y", "-100%")
            .attr("width", "300%")
            .attr("height", "300%");

        glow.append("feGaussianBlur")
            .attr("stdDeviation", 2.5)
            .attr("result", "blur");

        const merge = glow.append("feMerge");

        merge.append("feMergeNode")
            .attr("in", "blur");

        merge.append("feMergeNode")
            .attr("in", "SourceGraphic");

        // Draw county boundaries

        const map = svg.append("g");

        map.selectAll("path")
            .data(massachusetts.features)
            .join("path")
            .attr("class", "map-county")
            .attr("d", path);

        // Project station coordinates

        stations.forEach(d => {
            const point = projection([
                d.longitude,
                d.latitude
            ]);

            d.x = point[0];
            d.y = point[1];
        });

        // Draw charging stations

        svg.append("g")
            .attr("class", "charging-stations")
            .selectAll("circle")
            .data(stations)
            .join("circle")
            .attr("class", d =>
                d.dcFast > 0
                    ? "station-dot fast-station"
                    : "station-dot level2-station"
            )
            .attr("cx", d => d.x)
            .attr("cy", d => d.y)
            .attr("r", d => d.dcFast > 0 ? 2.5 : 1.2);

        // Select a subset of fast charging stations
        // for the decorative pulse animation

        const pulseStations = stations
            .filter(d => d.dcFast > 0)
            .filter((d, i) => i % 15 === 0);

        svg.append("g")
            .attr("class", "station-pulses")
            .selectAll("circle")
            .data(pulseStations)
            .join("circle")
            .attr("class", "station-pulse")
            .attr("cx", d => d.x)
            .attr("cy", d => d.y)
            .attr("r", 3)
            .style("animation-delay",
                (d, i) => `${(i * 0.43) % 5}s`
            );

    } catch (error) {

        console.error("Unable to load hero map:", error);

    }
}

document.addEventListener("DOMContentLoaded", drawHeroMap);


/* ========================================
   RESPONSIVE VISUALIZATION FRAMES
   Charts have fixed widths, so on narrow screens
   scale each iframe down to fit its container.
======================================== */

const FRAME_DESIGN_WIDTH = 960;

function fitFrames() {
    document.querySelectorAll(".frame-wrap").forEach(wrap => {
        const frame = wrap.querySelector("iframe");
        if (!frame) return;

        if (!frame.dataset.height) {
            frame.dataset.height = parseInt(frame.style.height, 10);
        }

        const height = +frame.dataset.height;
        const available = wrap.clientWidth;

        if (available >= FRAME_DESIGN_WIDTH) {
            frame.style.width = "";
            frame.style.transform = "";
            wrap.style.height = "";
            return;
        }

        const scale = available / FRAME_DESIGN_WIDTH;
        frame.style.width = FRAME_DESIGN_WIDTH + "px";
        frame.style.transform = `scale(${scale})`;
        wrap.style.height = `${height * scale}px`;
    });
}

window.addEventListener("resize", fitFrames);
document.addEventListener("DOMContentLoaded", fitFrames);

/* ========================================
   NAVIGATION — HIGHLIGHT CURRENT SECTION
======================================== */

document.addEventListener("DOMContentLoaded", () => {
    const links = document.querySelectorAll(".nav-links a");

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            links.forEach(a => a.classList.toggle(
                "active",
                a.getAttribute("href") === `#${entry.target.id}`
            ));
        });
    }, { rootMargin: "-40% 0px -55% 0px" });

    links.forEach(a => {
        const section = document.querySelector(a.getAttribute("href"));
        if (section) observer.observe(section);
    });
});
