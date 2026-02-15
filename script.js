// Initialize map centered on Kenya
const map = L.map('map').setView([0.0236, 37.9062], 6);

// OpenStreetMap Base Layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Layer groups
const schoolsLayer = L.layerGroup().addTo(map);
const roadsLayer = L.layerGroup().addTo(map);
const boundariesLayer = L.layerGroup().addTo(map);

function generatePopupContent(properties, layerType) {

    let content = `<b>${layerType}</b><br><hr>`;

    for (let key in properties) {
        if (properties[key] !== null && properties[key] !== "") {
            content += `<b>${key}:</b> ${properties[key]}<br>`;
        }
    }

    return content;
}

// Load schools (Points)
fetch("data/schools.geojson")
    .then(res => res.json())
    .then(data => {
        L.geoJSON(data, {
            pointToLayer: function (feature, latlng) {
                return L.circleMarker(latlng, {
                    radius: 6,
                    fillColor: "#0057e7",
                    color: "#ffffff",
                    weight: 1,
                    fillOpacity: 0.9
                });
            },
            onEachFeature: function (feature, layer) {
                let name = feature.properties.name || "Unnamed schools";
                layer.bindPopup("<b>schools</b><br>" + name);
            }
        }).addTo(schoolsLayer);
    });

// Load Major Roads (Lines)
fetch("data/roads.geojson")
    .then(res => res.json())
    .then(data => {
        L.geoJSON(data, {
            style: {
                color: "#d7191c",
                weight: 2
            },
            onEachFeature: function (feature, layer) {
                let name = feature.properties.name || "Unnamed Road";
                let type = feature.properties.highway || "Major Road";
                layer.bindPopup("<b>Major Road</b><br>" +
                                name + "<br>Type: " + type);
            }
        }).addTo(roadsLayer);
    });

// Load Administrative Boundaries (Polygons)
fetch("boundaries.geojson")
    .then(res => res.json())
    .then(data => {
        L.geoJSON(data, {
            style: {
                color: "#2ca25f",
                weight: 2,
                fillOpacity: 0
            },
            onEachFeature: function (feature, layer) {
                let name = feature.properties.name || "Administrative Area";
                let level = feature.properties.admin_level || "";
                layer.bindPopup("<b>Administrative Boundary</b><br>" +
                                name + "<br>Admin Level: " + level);
            }
        }).addTo(boundariesLayer);
    });


// Layer Control
L.control.layers(null, {
    "school": schoolsLayer,
    "Major Roads": roadsLayer,
    "Administrative Boundaries": boundariesLayer
}).addTo(map);


// Legend
const legend = L.control({ position: "bottomright" });

legend.onAdd = function () {
    const div = L.DomUtil.create("div", "legend");

    div.innerHTML += "<b>Legend</b><br><br>";
    div.innerHTML +=
        '<i style="background:#0057e7;border-radius:50%;"></i> schools<br>';
    div.innerHTML +=
        '<i style="background:#d7191c;"></i> Major Roads<br>';
    div.innerHTML +=
        '<i style="background:#2ca25f;"></i> Administrative Boundaries<br>';

    return div;
};

legend.addTo(map);
