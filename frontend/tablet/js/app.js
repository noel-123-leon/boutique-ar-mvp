const API_URL = 'http://localhost:8000/api/dresses';
const WS_URL = 'ws://localhost:8000/ws/room?client=tablet';

let ws;

function initWebSocket() {
    ws = new WebSocket(WS_URL);
    const indicator = document.getElementById('ws-indicator');
    const text = document.getElementById('ws-text');

    ws.onopen = () => {
        indicator.classList.replace('bg-red-500', 'bg-green-500');
        text.innerText = "Room 101 - Connected";
    };

    ws.onclose = () => {
        indicator.classList.replace('bg-green-500', 'bg-red-500');
        text.innerText = "Disconnected. Retrying...";
        setTimeout(initWebSocket, 2000);
    };
}

async function fetchCatalog() {
    try {
        const response = await fetch(API_URL);
        const dresses = await response.json();
        renderCatalog(dresses);
    } catch (error) {
        console.error("Error fetching catalog:", error);
    }
}

function renderCatalog(dresses) {
    const catalog = document.getElementById('catalog');
    catalog.innerHTML = '';

    dresses.forEach(dress => {
        const card = document.createElement('div');
        card.className = 'glass rounded-2xl p-6 flex flex-col items-center hover:scale-105 transition-transform duration-300 cursor-pointer shadow-xl';
        
        // Placeholder image based on name
        const initial = dress.name.charAt(0);
        
        card.innerHTML = `
            <div class="w-full h-48 bg-white/5 rounded-xl mb-6 flex items-center justify-center border border-white/10">
                <span class="text-6xl text-white/20 font-bold">${initial}</span>
            </div>
            <h3 class="text-lg font-medium text-center mb-2">${dress.name}</h3>
            <p class="text-sm text-gray-400 mb-6 font-mono">${dress.sku} • $${dress.price}</p>
            <button class="w-full py-3 bg-white text-black font-semibold rounded-xl hover:bg-gray-200 transition-colors try-btn">
                Try On Now
            </button>
        `;

        const btn = card.querySelector('.try-btn');
        btn.addEventListener('click', () => {
            if (ws && ws.readyState === WebSocket.OPEN) {
                const event = {
                    event: "change_dress",
                    dress_id: dress.id,
                    asset_path: dress.asset_path,
                    name: dress.name
                };
                ws.send(JSON.stringify(event));
                
                // Visual feedback
                btn.innerText = "Sent to Mirror";
                btn.classList.add('bg-green-500', 'text-white');
                setTimeout(() => {
                    btn.innerText = "Try On Now";
                    btn.classList.remove('bg-green-500', 'text-white');
                }, 1500);
            } else {
                alert("WebSocket not connected!");
            }
        });

        catalog.appendChild(card);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initWebSocket();
    fetchCatalog();
});
