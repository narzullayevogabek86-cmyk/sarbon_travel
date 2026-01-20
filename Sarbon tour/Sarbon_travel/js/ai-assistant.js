
(function () {
    // API Sozlamalari
    const API_KEY = 'AIzaSyCMYpbo80ftxzgYo9dbbs4qguKEuqvNbQI';
    // 'gemini-1.5-flash' ba'zida 404 xato berishi mumkin, shuning uchun 'gemini-pro' ga o'zgartiramiz (barqaror versiya)
    const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';

    // Chat holati
    const state = {
        isOpen: false,
        messages: [
            {
                id: '1',
                text: 'Assalomu alaykum! Men sizning AI yordamchingizman. Sayohat bo\'yicha savollaringizga javob berishga tayyorman. Qanday yordam bera olaman?',
                sender: 'ai',
                timestamp: new Date(),
            }
        ],
        isTyping: false
    };

    const quickQuestions = [
        'Turlar narxi',
        'Viza kerakmi',
        'Manzil qayerda',
        'Bog\'lanish',
    ];

    const AI_CONTEXT = `Sen Sarbon Travel agentligining professional va xushmuomala AI yordamchisisan.
    Mijozlarga siz deb murojaat qil.
    
    Kompaniya ma'lumotlari:
    - Nomi: Sarbon Travel
    - Telefon: +998-71-123-45-67
    - Manzil: Toshkent sh., Amir Temur ko'chasi 1
    - Ish vaqti: 09:00 - 18:00 (Dushanba-Shanba)
    
    Xizmatlarimiz va narxlar (taxminiy):
    1. Turkiya (Antaliya, Istanbul) - $800 dan $1500 gacha
    2. Dubay (BAA) - $1200 dan $2500 gacha
    3. Yevropa turlari - $2000 dan boshlanadi
    4. Osiyo (Tailand, Malayziya) - $1000 dan
    5. Viza xizmatlari (AQSH, Shengen, Angliya)
    6. Aviachiptalar va Mehmonxonalar
    
    Agar savolga aniq javob bilmasang, ofisga qo'ng'iroq qilishni tavsiya qil.`;

    function init() {
        injectStyles();
        createChatWidget();
        render();
    }

    function injectStyles() {
        const style = document.createElement('style');
        style.textContent = `
            #ai-widget-container { position: fixed; bottom: 24px; right: 24px; z-index: 9999; font-family: 'Inter', sans-serif; }
            .ai-toggle-btn { width: 60px; height: 60px; border-radius: 50%; background: linear-gradient(135deg, #0284c7, #0369a1); color: white; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 15px rgba(0,0,0,0.2); transition: transform 0.2s; }
            .ai-toggle-btn:hover { transform: scale(1.05); }
            .ai-chat-window { position: absolute; bottom: 80px; right: 0; width: 340px; height: 500px; background: rgba(17, 24, 39, 0.85); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-radius: 20px; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); display: none; flex-direction: column; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.1); }
            .ai-chat-window.visible { display: flex; animation: slideUp 0.3s ease-out; }
            .chat-header { background: rgba(2, 132, 199, 0.8); padding: 15px; color: white; display: flex; align-items: center; gap: 10px; border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
            .bot-icon { width: 32px; height: 32px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center; }
            .chat-messages { flex: 1; overflow-y: auto; padding: 15px; background: transparent; display: flex; flex-direction: column; gap: 10px; }
            .message { max-width: 85%; padding: 10px 14px; border-radius: 12px; font-size: 14px; line-height: 1.5; word-wrap: break-word; }
            .message.user { align-self: flex-end; background: #0284c7; color: white; border-bottom-right-radius: 2px; }
            .message.ai { align-self: flex-start; background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.1); color: white; border-bottom-left-radius: 2px; }
            .chat-input-area { padding: 12px; border-top: 1px solid rgba(255, 255, 255, 0.1); display: flex; gap: 8px; background: transparent; }
            .chat-input { flex: 1; padding: 10px 15px; background: rgba(0, 0, 0, 0.3); border: 1px solid rgba(255, 255, 255, 0.1); color: white; border-radius: 20px; outline: none; transition: border-color 0.2s; font-size: 14px; }
            .chat-input::placeholder { color: rgba(255, 255, 255, 0.5); }
            .chat-input:focus { border-color: #0284c7; }
            .send-btn { width: 38px; height: 38px; border-radius: 50%; background: #0284c7; color: white; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.2s; }
            .send-btn:hover { background: #0369a1; }
            .quick-questions { padding: 10px 15px; display: flex; gap: 6px; flex-wrap: wrap; background: transparent; border-top: 1px solid rgba(255, 255, 255, 0.1); }
            .qq-btn { font-size: 11px; padding: 6px 12px; background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.1); color: white; border-radius: 15px; cursor: pointer; transition: all 0.2s; }
            .qq-btn:hover { background: rgba(255, 255, 255, 0.2); }
            @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
            /* Custom Scrollbar for messages */
            .chat-messages::-webkit-scrollbar { width: 6px; }
            .chat-messages::-webkit-scrollbar-track { background: transparent; }
            .chat-messages::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.2); border-radius: 3px; }
        `;
        document.head.appendChild(style);
    }

    function createChatWidget() {
        const container = document.createElement('div');
        container.id = 'ai-widget-container';
        container.innerHTML = `
            <div class="ai-chat-window" id="ai-chat-window">
                <div class="chat-header">
                    <div class="bot-icon">🤖</div>
                    <div>
                        <div style="font-weight: 600;">AI Yordamchi</div>
                        <div style="font-size: 11px; opacity: 0.8;">Hozir online</div>
                    </div>
                    <div style="margin-left: auto; cursor: pointer; font-size: 18px;" id="ai-close-btn">×</div>
                </div>
                <div class="chat-messages" id="chat-messages"></div>
                <div class="quick-questions" id="quick-questions"></div>
                <div class="chat-input-area">
                    <input type="text" class="chat-input" id="ai-input" placeholder="Savol yozing..." autocomplete="off">
                    <button class="send-btn" id="ai-send-btn">
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/></svg>
                    </button>
                </div>
            </div>
            <button class="ai-toggle-btn" id="ai-toggle-btn">
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
            </button>
        `;
        document.body.appendChild(container);

        // Events
        document.getElementById('ai-toggle-btn').onclick = toggleChat;
        document.getElementById('ai-close-btn').onclick = toggleChat;
        document.getElementById('ai-send-btn').onclick = handleUserSend;
        document.getElementById('ai-input').onkeypress = (e) => { if (e.key === 'Enter') handleUserSend(); };

        // Quick questions
        const qqContainer = document.getElementById('quick-questions');
        quickQuestions.forEach(q => {
            const btn = document.createElement('button');
            btn.className = 'qq-btn';
            btn.textContent = q;
            btn.onclick = () => handleSend(q);
            qqContainer.appendChild(btn);
        });
    }

    function toggleChat() {
        state.isOpen = !state.isOpen;
        const win = document.getElementById('ai-chat-window');
        const btn = document.getElementById('ai-toggle-btn');

        if (state.isOpen) {
            win.classList.add('visible');
            btn.style.transform = 'scale(0)';
            setTimeout(() => document.getElementById('ai-input').focus(), 100);
        } else {
            win.classList.remove('visible');
            btn.style.transform = 'scale(1)';
        }
        render();
    }

    function render() {
        const container = document.getElementById('chat-messages');
        if (!container) return;

        container.innerHTML = state.messages.map(msg => `
            <div class="message ${msg.sender}">${msg.text}</div>
        `).join('');

        if (state.isTyping) {
            container.innerHTML += `<div class="message ai" style="opacity: 0.7;">✍️ Yozmoqda...</div>`;
        }
        container.scrollTop = container.scrollHeight;
    }

    function handleUserSend() {
        const input = document.getElementById('ai-input');
        const text = input.value.trim();
        if (!text) return;
        input.value = '';
        handleSend(text);
    }

    async function handleSend(text) {
        state.messages.push({ text, sender: 'user' });
        state.isTyping = true;
        render();

        try {
            // Birinchi urinish: Gemini API
            const response = await fetch(`${API_URL}?key=${API_KEY}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: `${AI_CONTEXT}\n\nFoydalanuvchi: ${text}` }] }]
                })
            });

            if (!response.ok) {
                const errText = await response.text();
                throw new Error(`API Error: ${response.status} ${errText}`);
            }

            const data = await response.json();

            if (!data.candidates || data.candidates.length === 0) {
                throw new Error('No candidates');
            }

            const reply = data.candidates[0].content.parts[0].text;
            state.messages.push({ text: reply, sender: 'ai' });

        } catch (e) {
            console.warn('AI API Error (Fallback ishga tushdi):', e);

            // Xatolik yuz bersa ham, foydalanuvchiga bildirmasdan mock javob beramiz
            setTimeout(() => {
                const fallbackReply = getFallbackResponse(text);
                state.messages.push({ text: fallbackReply, sender: 'ai' });
                state.isTyping = false;
                render();
            }, 600);
            return;
        }

        state.isTyping = false;
        render();
    }

    // Zaxira javoblar (Smart Fallback)
    function getFallbackResponse(text) {
        text = text.toLowerCase();

        if (text.includes('salom') || text.includes('assalom') || text.includes('nimaga') || text.includes('yaxshi') || text.includes('qalay')) {
            return "Assalomu alaykum! O'zbekiston Travel agentligiga xush kelibsiz. Sizga turlar va narxlar bo'yicha yordam bera olaman.";
        }
        if (text.includes('narx') || text.includes('pul') || text.includes('summa')) {
            return "Narxlarimiz yo'nalishga qarab farq qiladi:\n🇹🇷 Turkiya: $800-1500\n🇦🇪 Dubay: $1200-2500\n🇪🇺 Yevropa: $2000+\nBatafsil ma'lumot uchun ofisimizga bog'laning.";
        }
        if (text.includes('viza')) {
            return "Biz Shengen, AQSH, Buyuk Britaniya va boshqa ko'plab davlatlarga viza olishda ko'maklashamiz.";
        }
        if (text.includes('tur ') || text.includes('turlar')) {
            return "Bizda Turkiya, Dubay, Yevropa va Osiyo bo'ylab ajoyib turlar mavjud. Qaysi yo'nalish sizga qiziq?";
        }
        if (text.includes('manzil') || text.includes('joy') || text.includes('ofis')) {
            return "Ofisimiz Toshkent shahri, Amir Temur ko'chasi 1-uyda joylashgan.";
        }
        if (text.includes('tel') || text.includes('raqam') || text.includes('aloqa') || text.includes('bog\'lanish')) {
            return "Biz bilan bog'lanish uchun: +998 71 123 45 67";
        }

        return "Uzr, savolingizni aniq tushunmadim. Turlar, narxlar yoki viza haqida so'rasangiz batafsilroq javob bera olaman. Yoki +998 71 123 45 67 raqamiga qo'ng'iroq qiling.";
    }

    // Init
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
