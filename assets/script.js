const startBtn = document.getElementById("startBtn");
const statusEl = document.getElementById("status");
const pingEl = document.getElementById("ping");
const downloadEl = document.getElementById("downloadSpeed");
const uploadEl = document.getElementById("uploadSpeed");

const BASE = "https://speed.cloudflare.com";

function toMbps(bytes, ms) {
  return (bytes * 8) / (ms / 1000) / 1000000;
}

async function measureDownload() {
  const bytes = 10000000;
  const start = performance.now();
  const response = await fetch(BASE + "/__down?bytes=" + bytes + "&r=" + Math.random(), { cache: "no-store" });
  await response.arrayBuffer();
  const end = performance.now();
  return toMbps(bytes, end - start);
}

async function measureUpload() {
  const bytes = 5000000;
  const data = new Blob([new Uint8Array(bytes)]);
  const start = performance.now();
  await fetch(BASE + "/__up?r=" + Math.random(), {
    method: "POST",
    body: data,
    cache: "no-store"
  });
  const end = performance.now();
  return toMbps(bytes, end - start);
}

startBtn.addEventListener("click", async function () {
  startBtn.disabled = true;
  statusEl.textContent = "Testing ping...";
  pingEl.textContent = "N/A";
  downloadEl.textContent = "N/A";
  uploadEl.textContent = "N/A";
  const times = [];

  try {
    for (let i = 0; i < 5; i++) {
      const start = performance.now();
      await fetch(BASE + "/__down?bytes=0&r=" + Math.random(), { cache: "no-store" });
      const end = performance.now();
      times.push(end - start);
    }
    times.sort(function (a, b) { return a - b; });
    const median = times[Math.floor(times.length / 2)];
    pingEl.textContent = median.toFixed(0);

    statusEl.textContent = "Testing download...";
    const downSpeed = await measureDownload();
    downloadEl.textContent = downSpeed.toFixed(1);

    statusEl.textContent = "Testing upload...";
    const upSpeed = await measureUpload();
    uploadEl.textContent = upSpeed.toFixed(1);

    statusEl.textContent = "Done";
  } catch (err) {
    console.log("test failed:", err);
    statusEl.textContent = "Test failed. Check your connection.";
  }

  startBtn.disabled = false;
});