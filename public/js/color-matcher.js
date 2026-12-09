let data = null;
                    let lastStatus = "";

                    if (apiKey.startsWith("gsk_")) {
                        const gr = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
                        if (!gr.ok) {
                            const errBody = await gr.json().catch(() => ({}));
                            throw new Error(errBody?.error?.message || `HTTP_${gr.status}`);
                        }
                        const gd = await gr.json();
                        data = { candidates: [{ content: { parts: [{ text: gd.choices?.[0]?.message?.content || "" }] } }] };
                    } else {
                        const targets = apiKey.startsWith("AQ.")
                            ? [
                                `https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
                                `https://aiplatform.googleapis.com/v1beta1/publishers/google/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`
                              ]
                            : [
                                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
                                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`
                              ];

                        for (const endpoint of targets) {