import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const tooltip = d3.select("#tooltip");
let furniture = [];
let selectedCategory = "All";
let scene, camera, renderer, controls, currentMesh;

function showTooltip(event, html) {
  tooltip.html(html).style("opacity", 1);
  const node = tooltip.node();
  const left = Math.min(event.clientX + 12, window.innerWidth - node.offsetWidth - 10);
  const top = Math.max(event.clientY - node.offsetHeight - 10, 8);
  tooltip.style("left", `${left}px`).style("top", `${top}px`);
}

function hideTooltip() {
  tooltip.style("opacity", 0);
}

async function init() {
  const meshes = await fetch("/api/meshes").then(r => r.json());
  const selector = document.getElementById("mesh-selector");
  meshes.forEach(mesh => {
    const option = document.createElement("option");
    option.value = mesh.model_id;
    option.textContent = `${mesh.model_id} · ${mesh.triangles.toLocaleString()} triangles`;
    selector.appendChild(option);
  });
  selector.addEventListener("change", () => loadMesh(selector.value));

  initViewer();
  await loadMesh(meshes[0].model_id);

  furniture = await fetch("/api/furniture").then(r => r.json());
  const categories = await fetch("/api/furniture/categories").then(r => r.json());
  const filter = document.getElementById("category-filter");
  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    filter.appendChild(option);
  });
  filter.addEventListener("change", () => {
    selectedCategory = filter.value;
    renderCharts();
  });
  renderCharts();

  const provenance = await fetch("/api/data/provenance").then(r => r.json());
  document.getElementById("cleaning-summary").textContent =
    `${provenance.ikea.row_count.toLocaleString()} source rows; no exact duplicate rows; ${provenance.ikea.unique_item_ids.toLocaleString()} unique item IDs. Missing dimensions remain blank. Invalid or negative prices were excluded. Prices are SAR; dimensions are cm.`;
}

function initViewer() {
  const host = document.getElementById("mesh-canvas");
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(35, host.clientWidth / host.clientHeight, 0.1, 5000);
  camera.position.set(42, 28, 55);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(host.clientWidth, host.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  host.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x557064, 2.2));
  const key = new THREE.DirectionalLight(0xffffff, 2.5);
  key.position.set(30, 50, 40);
  scene.add(key);

  new ResizeObserver(() => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }).observe(host);

  function animate() {
    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  animate();
}

async function loadMesh(modelId) {
  const loading = document.getElementById("canvas-loading");
  loading.textContent = "Loading actual chair geometry…";
  loading.style.display = "grid";
  const [metadata, geometry] = await Promise.all([
    fetch("/api/meshes").then(r => r.json()),
    fetch(`/api/meshes/${modelId}`).then(r => r.json())
  ]);
  const mesh = metadata.find(item => item.model_id === modelId);

  if (currentMesh) {
    scene.remove(currentMesh);
    currentMesh.geometry.dispose();
    currentMesh.material.dispose();
  }

  const positions = [];
  geometry.vertices.forEach(vertex => positions.push(vertex[0], vertex[1], vertex[2]));
  const geometry3d = new THREE.BufferGeometry();
  geometry3d.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry3d.setIndex(geometry.triangles.flat());
  geometry3d.computeVertexNormals();
  geometry3d.computeBoundingBox();

  const center = geometry3d.boundingBox.getCenter(new THREE.Vector3());
  geometry3d.translate(-center.x, -center.y, -center.z);
  geometry3d.computeBoundingBox();
  const size = geometry3d.boundingBox.getSize(new THREE.Vector3());
  const scale = 42 / Math.max(size.x, size.y, size.z);
  geometry3d.scale(scale, scale, scale);

  const material = new THREE.MeshStandardMaterial({
    color: 0x4d7569,
    roughness: 0.68,
    metalness: 0.02,
    side: THREE.DoubleSide
  });
  currentMesh = new THREE.Mesh(geometry3d, material);
  currentMesh.rotation.x = -0.08;
  scene.add(currentMesh);

  document.getElementById("selected-name").textContent = mesh.model_id;
  document.getElementById("metric-vertices").textContent = mesh.vertices.toLocaleString();
  document.getElementById("metric-triangles").textContent = mesh.triangles.toLocaleString();
  document.getElementById("metric-x").textContent = mesh.extent_x.toFixed(4);
  document.getElementById("metric-y").textContent = mesh.extent_y.toFixed(4);
  document.getElementById("metric-z").textContent = mesh.extent_z.toFixed(4);
  document.getElementById("metric-area").textContent = mesh.surface_area.toFixed(2);
  const watertight = document.getElementById("metric-watertight");
  watertight.textContent = mesh.watertight ? "Yes" : "No";
  watertight.style.background = mesh.watertight ? "#d8edca" : "#f3dfd3";
  document.getElementById("mesh-source").href = mesh.source_url;
  loading.style.display = "none";
}

async function renderCharts() {
  renderPriceChart();
  renderDimensionChart();
}

async function renderPriceChart() {
  const averages = await fetch("/api/furniture/category-averages").then(r => r.json());
  const data = selectedCategory === "All"
    ? averages
    : averages.filter(d => d.category === selectedCategory);

  const host = d3.select("#price-chart");
  host.selectAll("*").remove();
  const node = host.node();
  const width = node.clientWidth;
  const height = node.clientHeight;
  const margin = { top: 12, right: 18, bottom: 90, left: 72 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const svg = host.append("svg").attr("viewBox", `0 0 ${width} ${height}`);
  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
  const x = d3.scaleBand().domain(data.map(d => d.category)).range([0, innerWidth]).padding(.25);
  const y = d3.scaleLinear().domain([0, d3.max(data, d => d.average_price_sar) * 1.08]).nice().range([innerHeight, 0]);

  g.append("g").attr("transform", `translate(0,${innerHeight})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .attr("transform", "rotate(-38)")
    .style("text-anchor", "end")
    .attr("dx", "-.4em")
    .attr("dy", ".8em");
  g.append("g").call(d3.axisLeft(y).ticks(6).tickFormat(d3.format(",")));

  g.append("text").attr("x", innerWidth / 2).attr("y", innerHeight + 82)
    .attr("text-anchor", "middle").attr("class", "axis-label").text("Furniture category");
  g.append("text").attr("transform", "rotate(-90)").attr("x", -innerHeight / 2).attr("y", -54)
    .attr("text-anchor", "middle").attr("class", "axis-label").text("Average price (SAR)");

  g.selectAll(".bar").data(data).join("rect")
    .attr("class", "bar")
    .attr("x", d => x(d.category))
    .attr("y", d => y(d.average_price_sar))
    .attr("width", x.bandwidth())
    .attr("height", d => innerHeight - y(d.average_price_sar))
    .attr("rx", 3)
    .attr("fill", d => d.category === selectedCategory ? "#dc7d45" : "#245c51")
    .on("mousemove", (event, d) => showTooltip(event,
      `<strong>${d.category}</strong><br>${d.count.toLocaleString()} records<br>Average: ${d.average_price_sar.toLocaleString(undefined, {maximumFractionDigits: 0})} SAR<br>Median: ${d.median_price_sar.toLocaleString(undefined, {maximumFractionDigits: 0})} SAR`))
    .on("mouseleave", hideTooltip);
}

function renderDimensionChart() {
  const records = furniture.filter(d =>
    selectedCategory === "All" || d.category === selectedCategory
  ).filter(d =>
    Number.isFinite(Number(d.width_cm)) && Number(d.width_cm) > 0 &&
    Number.isFinite(Number(d.height_cm)) && Number(d.height_cm) > 0
  );

  const host = d3.select("#dimension-chart");
  host.selectAll("*").remove();
  const node = host.node();
  const width = node.clientWidth;
  const height = node.clientHeight;
  const margin = { top: 12, right: 18, bottom: 60, left: 72 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const svg = host.append("svg").attr("viewBox", `0 0 ${width} ${height}`);
  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
  const x = d3.scaleLinear().domain([0, d3.max(records, d => Number(d.width_cm)) * 1.05]).nice().range([0, innerWidth]);
  const y = d3.scaleLinear().domain([0, d3.max(records, d => Number(d.height_cm)) * 1.05]).nice().range([innerHeight, 0]);

  g.append("g").attr("transform", `translate(0,${innerHeight})`).call(d3.axisBottom(x).ticks(8));
  g.append("g").call(d3.axisLeft(y).ticks(8));
  g.append("text").attr("x", innerWidth / 2).attr("y", innerHeight + 48)
    .attr("text-anchor", "middle").attr("class", "axis-label").text("Width (cm)");
  g.append("text").attr("transform", "rotate(-90)").attr("x", -innerHeight / 2).attr("y", -54)
    .attr("text-anchor", "middle").attr("class", "axis-label").text("Height (cm)");

  g.selectAll("circle").data(records).join("circle")
    .attr("cx", d => x(Number(d.width_cm)))
    .attr("cy", d => y(Number(d.height_cm)))
    .attr("r", 3)
    .attr("fill", d => d.category === selectedCategory ? "#dc7d45" : "#88a89f")
    .attr("fill-opacity", .58)
    .on("mousemove", (event, d) => showTooltip(event,
      `<strong>${d.name || "IKEA product"}</strong><br>${d.category}<br>${Number(d.width_cm).toFixed(1)} cm wide × ${Number(d.height_cm).toFixed(1)} cm high<br>${Number(d.price_sar).toLocaleString()} SAR`))
    .on("mouseleave", hideTooltip);
}

init();
