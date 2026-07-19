import { PoseTracker } from './tracker.js';
import { SceneRenderer } from './renderer.js';

const WS_URL = 'ws://localhost:8000/ws/room?client=mirror';
const API_URL = 'http://localhost:8000/api/sessions';

let ws;
let renderer;
let tracker;

function initMirror() {
    const videoElement = document.getElementById('videoElement');
    const canvasElement = document.getElementById('threeCanvas');
    
    renderer = new SceneRenderer(canvasElement);
    renderer.render();

    tracker = new PoseTracker(videoElement, (poseData) => {
        const poseStatus = document.getElementById('pose-status');
        const shoulderWidthUI = document.getElementById('shoulder-width');

        if (poseData) {
            poseStatus.innerText = "Tracking Active";
            poseStatus.className = "text-green-400";
            
            // Calculate pixel width just for UI feedback
            const pixelWidth = Math.round(poseData.distance * window.innerWidth);
            shoulderWidthUI.innerText = `${pixelWidth} px`;
        } else {
            poseStatus.innerText = "No Person Detected";
            poseStatus.className = "text-yellow-400";
            shoulderWidthUI.innerText = "0 px";
        }

        renderer.updatePose(poseData);
    });

    tracker.start();
    initWebSocket();
}

function initWebSocket() {
    ws = new WebSocket(WS_URL);
    const wsStatus = document.getElementById('ws-status');

    ws.onopen = () => {
        wsStatus.innerText = "Connected";
        wsStatus.className = "text-green-400";
    };

    ws.onmessage = async (event) => {
        const data = JSON.parse(event.data);
        if (data.event === 'change_dress' && data.asset_path) {
            // Update UI
            document.getElementById('current-dress').innerText = data.name;
            
            // Hot swap garment in Three.js
            renderer.loadGarment(data.asset_path);

            // Log session via REST
            try {
                // Get current shoulder width string and parse
                const widthText = document.getElementById('shoulder-width').innerText;
                const widthVal = parseFloat(widthText);

                await fetch(API_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        room_id: "room_101",
                        current_dress_id: data.dress_id,
                        calculated_shoulder_width: isNaN(widthVal) ? 0 : widthVal
                    })
                });
            } catch (e) {
                console.error("Failed to log session:", e);
            }
        }
    };

    ws.onclose = () => {
        wsStatus.innerText = "Disconnected";
        wsStatus.className = "text-red-400";
        setTimeout(initWebSocket, 2000);
    };
}

document.addEventListener('DOMContentLoaded', initMirror);
