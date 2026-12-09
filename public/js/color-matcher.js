"use strict";
(function () {
    const COLOR_LIST = [
        { name: "Negro", hex: "#1a1a1a", neutral: true },
        { name: "Blanco", hex: "#f5f5f3", neutral: true },
        { name: "Gris", hex: "#9e9e9e", neutral: true },
        { name: "Gris claro", hex: "#d3d3d3", neutral: true },
        { name: "Gris oscuro", hex: "#4a4a4a", neutral: true },
        { name: "Beige", hex: "#e8dcc4", neutral: true },
        { name: "Crema", hex: "#f2ead6", neutral: true },
        { name: "Camel", hex: "#c19a6b", neutral: true },
        { name: "Marrón", hex: "#6f4e37", neutral: true },
        { name: "Café oscuro", hex: "#3e2723", neutral: true },
        { name: "Azul marino", hex: "#1a2744", neutral: true },
        { name: "Dorado", hex: "#cba135", neutral: true },
        { name: "Plateado", hex: "#c0c0c2", neutral: true },
        { name: "Rojo", hex: "#d32f2f", neutral: false },
        { name: "Vinotinto", hex: "#6d1b2f", neutral: false },
        { name: "Rosa", hex: "#f48fb1", neutral: false },
        { name: "Rosa palo", hex: "#eccdd4", neutral: false },
        { name: "Fucsia", hex: "#e91e8c", neutral: false },
        { name: "Naranja", hex: "#f57c00", neutral: false },
        { name: "Coral", hex: "#ff7f6b", neutral: false },
        { name: "Amarillo", hex: "#fdd835", neutral: false },
        { name: "Mostaza", hex: "#d4ac2b", neutral: false },
        { name: "Verde", hex: "#43a047", neutral: false },
        { name: "Verde oliva", hex: "#6b6e2e", neutral: false },
        { name: "Verde esmeralda", hex: "#0f9960", neutral: false },
        { name: "Verde menta", hex: "#98e8c1", neutral: false },
        { name: "Turquesa", hex: "#26c6da", neutral: false },
        { name: "Azul", hex: "#1e88e5", neutral: false },
        { name: "Azul cielo", hex: "#90caf9", neutral: false },
        { name: "Índigo", hex: "#3949ab", neutral: false },
        { name: "Morado", hex: "#7b1fa2", neutral: false },
        { name: "Violeta", hex: "#9575cd", neutral: false },
        { name: "Lavanda", hex: "#d6c8f0", neutral: false },
    ];
    function hexToRgb(hex) {
        const clean = hex.replace("#", "");
        return [
            parseInt(clean.substring(0, 2), 16),
            parseInt(clean.substring(2, 4), 16),
            parseInt(clean.substring(4, 6), 16),
        ];
    }
    function rgbToHex(r, g, b) {
        const toHex = (n) => n.toString(16).padStart(2, "0");
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
    }
    function rgbToHsl(r, g, b) {
        const rn = r / 255, gn = g / 255, bn = b / 255;
        const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
        const l = (max + min) / 2;
        let h = 0, s = 0;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
                case gn: h = (bn - rn) / d + 2; break;
                default: h = (rn - gn) / d + 4;
            }
            h *= 60;
        }
        return { h, s: s * 100, l: l * 100 };
    }
    function colorDistance(a, b) {
        const rMean = (a[0] + b[0]) / 2;
        const dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
        return Math.sqrt((2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db);
    }
    function findClosestColor(rgb) {
        let closest = COLOR_LIST[0];
        let best = Infinity;
        for (const candidate of COLOR_LIST) {
            const distance = colorDistance(rgb, hexToRgb(candidate.hex));
            if (distance < best) { best = distance; closest = candidate; }
        }
        return closest;
    }
    function circularHueDiff(h1, h2) {
        const diff = Math.abs(h1 - h2) % 360;
        return diff > 180 ? 360 - diff : diff;
    }
    const VERDICT_ICON = { bien: "✓", precaucion: "⚠", evitar: "✕" };
    function evaluateCombination(baseHsl, baseIsNeutral, candidate) {
        const candidateHsl = rgbToHsl(...hexToRgb(candidate.hex));
        if (candidate.neutral || baseIsNeutral) {
            return { color: candidate, verdict: "bien", icon: VERDICT_ICON.bien, description: "Los tonos neutros combinan con prácticamente cualquier color." };
        }
        const hueDiff = circularHueDiff(baseHsl.h, candidateHsl.h);
        const avgSat = (baseHsl.s + candidateHsl.s) / 2;
        if (hueDiff < 20) return { color: candidate, verdict: "bien", icon: VERDICT_ICON.bien, description: "Tonos análogos: combinación armoniosa y segura." };
        if (hueDiff < 55) return { color: candidate, verdict: "bien", icon: VERDICT_ICON.bien, description: "Tonos cercanos en la rueda cromática: combinan con naturalidad." };
        if (hueDiff < 100) return { color: candidate, verdict: "precaucion", icon: VERDICT_ICON.precaucion, description: "Contraste medio: combina si equilibras las proporciones." };
        if (hueDiff < 150) {
            if (avgSat > 50) return { color: candidate, verdict: "evitar", icon: VERDICT_ICON.evitar, description: "Dos tonos muy saturados y en tensión: evita usarlos en partes iguales." };
            return { color: candidate, verdict: "precaucion", icon: VERDICT_ICON.precaucion, description: "Contraste marcado: funciona si uno de los dos es un tono suave." };
        }
        if (avgSat > 50) return { color: candidate, verdict: "precaucion", icon: VERDICT_ICON.precaucion, description: "Colores complementarios: combinación audaz, úsala con moderación." };
        return { color: candidate, verdict: "bien", icon: VERDICT_ICON.bien, description: "Opuestos en tono suave: producen un contraste agradable y sutil." };
    }
    function buildGuide(rgb) {
        const baseHsl = rgbToHsl(...rgb);
        const baseIsNeutral = baseHsl.s < 12 || baseHsl.l < 10 || baseHsl.l > 92;
        const evaluated = COLOR_LIST.map((c) => evaluateCombination(baseHsl, baseIsNeutral, c));
        return [
            ...evaluated.filter((e) => e.verdict === "bien").slice(0, 6),
            ...evaluated.filter((e) => e.verdict === "precaucion").slice(0, 3),
            ...evaluated.filter((e) => e.verdict === "evitar").slice(0, 3),
        ];
    }

    function getApiKey() {
        return sessionStorage.getItem("pb_gemini_api_key") || window.__GEMINI_API_KEY__ || "";
    }

    function init() {
        const fileInput = document.getElementById("prenda-input");
        const cameraBtn = document.getElementById("camara-btn");
        const captureBtn = document.getElementById("captura-btn");
        const analyzeBtn = document.getElementById("analizar-prenda-btn");
        const configApiBtn = document.getElementById("config-api-btn");
        const video = document.getElementById("prenda-video");
        const canvas = document.getElementById("prenda-canvas");
        const dropZone = document.getElementById("prenda-dropzone");
        const placeholder = document.getElementById("prenda-placeholder");
        const resultPanel = document.getElementById("color-resultado");
        const swatchEl = document.getElementById("color-swatch");
        const nameEl = document.getElementById("color-nombre");
        const valuesEl = document.getElementById("color-valores");
        const guideBody = document.getElementById("guia-combinaciones");
        const instructions = document.getElementById("prenda-instrucciones");

        if (!(fileInput instanceof HTMLInputElement) || !(canvas instanceof HTMLCanvasElement) || !(dropZone instanceof HTMLElement)) {
            return;
        }
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) return;

        const oldTopBtn = document.getElementById("limpiar-seleccion-btn");
        if (oldTopBtn && oldTopBtn.parentElement !== resultPanel) oldTopBtn.remove();

        resultPanel.style.display = resultPanel.hidden ? "none" : "flex";
        resultPanel.style.alignItems = "center";
        resultPanel.style.justifyContent = "space-between";
        resultPanel.style.gap = "1rem";

        let clearBtn = document.getElementById("limpiar-seleccion-btn");
        if (!clearBtn) {
            clearBtn = document.createElement("button");
            clearBtn.type = "button";
            clearBtn.id = "limpiar-seleccion-btn";
            clearBtn.className = "btn btn--small btn--outline";
            clearBtn.textContent = "Limpiar selección";
            clearBtn.style.marginLeft = "auto";
            clearBtn.style.flexShrink = "0";
            resultPanel.appendChild(clearBtn);
        }

        let errorBanner = document.getElementById("prenda-error-aviso");
        if (!errorBanner) {
            errorBanner = document.createElement("p");
            errorBanner.id = "prenda-error-aviso";
            errorBanner.setAttribute("role", "alert");
            errorBanner.hidden = true;
            errorBanner.style.cssText = "margin-top: 1rem; padding: 0.85rem 1rem; border-radius: 8px; background: #fee2e2; color: #991b1b; font-weight: 600; text-align: center; border: 1px solid #fca5a5;";
            dropZone.after(errorBanner);
        }

        let stream = null;
        let backgroundSamples = [];

        if (configApiBtn) {
            configApiBtn.addEventListener("click", () => {
                const current = getApiKey();
                const inputKey = window.prompt("Ingresa tu API Key de Google Gemini (se guarda solo en esta sesión del navegador):", current);
                if (inputKey !== null) {
                    const trimmed = inputKey.trim();
                    if (trimmed) {
                        sessionStorage.setItem("pb_gemini_api_key", trimmed);
                        window.alert("API Key guardada en la sesión actual.");
                    } else {
                        sessionStorage.removeItem("pb_gemini_api_key");
                    }
                }
            });
        }

        function showError(msg) {
            errorBanner.textContent = msg;
            errorBanner.hidden = false;
        }

        function sampleImageBackground() {
            const w = canvas.width, h = canvas.height;
            if (w < 10 || h < 10) return;
            const points = [[3, 3], [w - 4, 3], [3, h - 4], [w - 4, h - 4], [Math.floor(w / 2), 3], [3, Math.floor(h / 2)], [w - 4, Math.floor(h / 2)]];
            backgroundSamples = points.map(([px, py]) => {
                const d = ctx.getImageData(px, py, 1, 1).data;
                return [d[0], d[1], d[2]];
            });
        }

        function setResultVisible(visible) {
            resultPanel.hidden = !visible;
            resultPanel.style.display = visible ? "flex" : "none";
        }

        function clearSelectionKeepPhoto() {
            errorBanner.hidden = true;
            setResultVisible(false);
            swatchEl.style.backgroundColor = "transparent";
            nameEl.textContent = "—";
            valuesEl.textContent = "—";
            guideBody.innerHTML = '<tr><td colspan="3">Presiona "Analizar prenda completa" o toca una parte de la tela para ver sugerencias.</td></tr>';
        }

        clearBtn.addEventListener("click", clearSelectionKeepPhoto);

        function stopStream() {
            if (stream) {
                stream.getTracks().forEach((t) => t.stop());
                stream = null;
            }
            if (video) video.hidden = true;
            if (captureBtn) captureBtn.hidden = true;
        }

        function showCanvas() {
            canvas.hidden = false;
            errorBanner.hidden = true;
            if (placeholder) placeholder.hidden = true;
            if (instructions) {
                instructions.textContent = 'Presiona "Analizar prenda completa" para evaluarla con IA, o toca sobre la tela para detectar un tono puntual.';
                instructions.hidden = false;
            }
            if (analyzeBtn) analyzeBtn.hidden = false;
        }

        function drawImageToCanvas(source, width, height) {
            const maxSide = 800;
            const scale = Math.min(1, maxSide / Math.max(width, height));
            canvas.width = Math.round(width * scale);
            canvas.height = Math.round(height * scale);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
            sampleImageBackground();
            clearSelectionKeepPhoto();
            showCanvas();
        }

        function loadImageFile(file) {
            const img = new Image();
            img.onload = () => {
                drawImageToCanvas(img, img.naturalWidth, img.naturalHeight);
                URL.revokeObjectURL(img.src);
            };
            img.src = URL.createObjectURL(file);
        }

        fileInput.addEventListener("change", () => {
            const file = fileInput.files && fileInput.files[0];
            if (file) { stopStream(); loadImageFile(file); }
        });

        dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("prenda-dropzone--activa"); });
        dropZone.addEventListener("dragleave", () => dropZone.classList.remove("prenda-dropzone--activa"));
        dropZone.addEventListener("drop", (e) => {
            e.preventDefault();
            dropZone.classList.remove("prenda-dropzone--activa");
            const file = e.dataTransfer && e.dataTransfer.files[0];
            if (file && file.type.startsWith("image/")) { stopStream(); loadImageFile(file); }
        });

        if (cameraBtn && video) {
            cameraBtn.addEventListener("click", async () => {
                try {
                    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
                    video.srcObject = stream;
                    video.hidden = false;
                    errorBanner.hidden = true;
                    if (placeholder) placeholder.hidden = true;
                    canvas.hidden = true;
                    if (analyzeBtn) analyzeBtn.hidden = true;
                    await video.play();
                    if (captureBtn) captureBtn.hidden = false;
                } catch {
                    showError("No se pudo acceder a la cámara. Sube una foto de la prenda en su lugar.");
                }
            });
        }

        if (captureBtn && video) {
            captureBtn.addEventListener("click", () => {
                drawImageToCanvas(video, video.videoWidth, video.videoHeight);
                stopStream();
            });
        }

        // Análisis multimodal de la prenda completa con Gemini API
        if (analyzeBtn) {
            analyzeBtn.addEventListener("click", async () => {
                if (canvas.hidden) {
                    showError("Primero sube o captura la foto de una prenda.");
                    return;
                }

                let apiKey = getApiKey();
                if (!apiKey) {
                    const prompted = window.prompt("Ingresa tu API Key de Google Gemini para analizar la prenda:");
                    if (!prompted || !prompted.trim()) {
                        showError("Configura tu API Key de Gemini para realizar el análisis inteligente.");
                        return;
                    }
                    apiKey = prompted.trim();
                    sessionStorage.setItem("pb_gemini_api_key", apiKey);
                }

                errorBanner.hidden = true;
                analyzeBtn.disabled = true;
                const originalLabel = analyzeBtn.textContent;
                analyzeBtn.textContent = "Analizando prenda...";
                guideBody.innerHTML = '<tr><td colspan="3">Consultando al asistente de moda Purple Bloom IA...</td></tr>';

                try {
                    if (!navigator.onLine) {
                        throw new Error("OFFLINE");
                    }

                    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
                    const base64Data = dataUrl.split(",")[1];

                    const promptText = [
                        "Eres el asesor de moda de la tienda femenina Purple Bloom.",
                        "Analiza toda la prenda visible en la imagen (tipo de prenda, corte, tela, estilo y color principal).",
                        "Responde ÚNICAMENTE con un objeto JSON válido con esta estructura exacta (sin bloques markdown):",
                        '{"prenda":"nombre corto de la prenda y color principal","hex":"#HEX_PRINCIPAL","estilo":"descripción breve del corte y estilo","combinaciones":[{"color":"Nombre del tono","hex":"#HEX","veredicto":"Combina bien","razon":"Por qué combina con esta prenda específica"},{"color":"...","hex":"#HEX","veredicto":"Combina bien","razon":"..."},{"color":"...","hex":"#HEX","veredicto":"Con precaución","razon":"..."},{"color":"...","hex":"#HEX","veredicto":"Evitar","razon":"..."}]}'
                    ].join(" ");

                    let data = null;
let lastStatus = "";

if (apiKey.startsWith("gsk_")) {
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
            model: "meta-llama/llama-4-scout-17b-16e-instruct",
            messages: [{
                role: "user",
                content: [
                    { type: "text", text: promptText },
                    { type: "image_url", image_url: { url: `data:image/jpeg;base64,${base64Data}` } }
                ]
            }],
            temperature: 0.2
        })
    });
    if (!groqRes.ok) {
        const errBody = await groqRes.json().catch(() => ({}));
        throw new Error(errBody?.error?.message || `HTTP_${groqRes.status}`);
    }
    const groqData = await groqRes.json();
    const content = groqData.choices?.[0]?.message?.content || "";
    data = { candidates: [{ content: { parts: [{ text: content }] } }] };
}
const targets = apiKey.startsWith("AQ.")
    ? [
        `https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`
      ]
    : [
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`
      ];
                    let data = null;
                    let lastStatus = "";

                    if (apiKey.startsWith("gsk_")) { const gr = await fetch("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` }, body: JSON.stringify({ model: "meta-llama/llama-4-scout-17b-16e-instruct", messages: [{ role: "user", content: [{ type: "text", text: promptText }, { type: "image_url", image_url: { url: `data:image/jpeg;base64,${base64Data}` } }] }] }) }); if (!gr.ok) throw new Error(`HTTP_${gr.status}`); const gd = await gr.json(); data = { candidates: [{ content: { parts: [{ text: gd.choices[0].message.content }] } }] }; } else for (const endpoint of targets) {
                        const response = await fetch(endpoint, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                contents: [{
                                    role: "user",
                                    parts: [
                                        { text: promptText },
                                        { inline_data: { mime_type: "image/jpeg", data: base64Data } }
                                    ]
                                }],
                                generationConfig: { temperature: 0.4 }
                            })
                        });

                        if (response.ok) {
                            data = await response.json();
                            break;
                        }
                        lastStatus = `${response.status}`;
                        if (response.status === 400) {
                            const errBody = await response.json().catch(() => ({}));
                            throw new Error(errBody?.error?.message || `HTTP_${response.status}`);
                        }
                    }

                    if (!data) {
                        throw new Error(`HTTP_${lastStatus}`);
                    }

                    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
                    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
                    if (!jsonMatch) {
                        throw new Error("Respuesta sin JSON válido");
                    }
                    const parsed = JSON.parse(jsonMatch[0]);

                    setResultVisible(true);
                    swatchEl.style.backgroundColor = parsed.hex || "#7b1fa2";
                    nameEl.textContent = parsed.prenda || "Prenda analizada";
                    valuesEl.textContent = `${parsed.estilo || "Análisis completo"} · ${parsed.hex || ""}`;

                    const rows = Array.isArray(parsed.combinaciones) ? parsed.combinaciones : [];
                    guideBody.innerHTML = rows.map((item) => {
                        const isAvoid = (item.veredicto || "").toLowerCase().includes("evitar");
                        const isWarn = (item.veredicto || "").toLowerCase().includes("precau");
                        const rowClass = isAvoid ? "evitar" : isWarn ? "precaucion" : "bien";
                        const icon = isAvoid ? "✕" : isWarn ? "⚠" : "✓";
                        return `
                        <tr class="guia-combinaciones__fila guia-combinaciones__fila--${rowClass}">
                          <td class="guia-combinaciones__muestra">
                            <span class="guia-combinaciones__chip" style="background-color:${item.hex || "#cccccc"}" aria-hidden="true"></span>
                            ${item.color}
                          </td>
                          <td class="guia-combinaciones__veredicto">
                            <span class="guia-combinaciones__icono" aria-hidden="true">${icon}</span>
                            ${item.veredicto}
                          </td>
                          <td>${item.razon}</td>
                        </tr>`;
                    }).join("");

                    resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
                } catch (err) {
                    console.error("[Purple Bloom IA] Error controlado:", err);
                    setResultVisible(false);
                    guideBody.innerHTML = '<tr><td colspan="3">No se pudo completar el análisis inteligente en este momento.</td></tr>';
                    showError(`Error de conexión con el asistente de IA (${err.message || "sin red"}): verifica tu conexión a internet o la validez de tu API Key e inténtalo de nuevo.`);
                } finally {
                    analyzeBtn.disabled = false;
                    analyzeBtn.textContent = originalLabel;
                }
            });
        }

        function isOutsideGarment(x, y, pixel) {
            const [r, g, b, alpha] = pixel;
            if (alpha < 50) return true;
            const sampleX = Math.min(Math.max(x - 2, 0), canvas.width - 5);
            const sampleY = Math.min(Math.max(y - 2, 0), canvas.height - 5);
            const block = ctx.getImageData(sampleX, sampleY, 5, 5).data;
            let maxDiff = 0;
            for (let i = 0; i < block.length; i += 4) {
                const diff = Math.abs(block[i] - r) + Math.abs(block[i + 1] - g) + Math.abs(block[i + 2] - b);
                if (diff > maxDiff) maxDiff = diff;
            }
            if (r >= 225 && g >= 225 && b >= 225 && maxDiff < 14) return true;
            if (maxDiff < 14 && backgroundSamples.length > 0) {
                if (backgroundSamples.some((bg) => colorDistance([r, g, b], bg) < 28)) return true;
            }
            return false;
        }

        function renderResult(rgb) {
            errorBanner.hidden = true;
            const hex = rgbToHex(...rgb);
            const closest = findClosestColor(rgb);
            setResultVisible(true);
            swatchEl.style.backgroundColor = hex;
            nameEl.textContent = closest.name;
            valuesEl.textContent = `RGB(${rgb[0]}, ${rgb[1]}, ${rgb[2]}) · ${hex}`;
            const guide = buildGuide(rgb);
            guideBody.innerHTML = guide.map((item) => {
                const verdictText = item.verdict === "bien" ? "Combina bien" : item.verdict === "precaucion" ? "Con precaución" : "Evitar";
                return `
                <tr class="guia-combinaciones__fila guia-combinaciones__fila--${item.verdict}">
                  <td class="guia-combinaciones__muestra">
                    <span class="guia-combinaciones__chip" style="background-color:${item.color.hex}" aria-hidden="true"></span>
                    ${item.color.name}
                  </td>
                  <td class="guia-combinaciones__veredicto">
                    <span class="guia-combinaciones__icono" aria-hidden="true">${item.icon}</span>
                    ${verdictText}
                  </td>
                  <td>${item.description}</td>
                </tr>`;
            }).join("");
            resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }

        canvas.addEventListener("click", (event) => {
            const rect = canvas.getBoundingClientRect();
            const scaleX = canvas.width / rect.width;
            const scaleY = canvas.height / rect.height;
            const x = Math.min(Math.max(Math.round((event.clientX - rect.left) * scaleX), 0), canvas.width - 1);
            const y = Math.min(Math.max(Math.round((event.clientY - rect.top) * scaleY), 0), canvas.height - 1);
            const pixel = ctx.getImageData(x, y, 1, 1).data;
            if (isOutsideGarment(x, y, pixel)) {
                showError("No se encuentra la blusa o prenda");
                return;
            }
            renderResult([pixel[0], pixel[1], pixel[2]]);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();









