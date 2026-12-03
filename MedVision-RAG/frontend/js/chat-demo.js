/**
 * MedX AI — Rule-Based Demo Q&A Chatbot (Phase 3)
 * Clearly labeled: DEMO CHAT — NOT CONNECTED TO AN AI MODEL.
 */

const CHAT_ANSWERS = [
  {
    keywords: ['finding', 'mean', 'cardiomegaly', 'perihilar', 'observation'],
    reply:
      'In this demo, the sample findings illustrate how MedX AI pairs radiographic focus areas with plain-language definitions. For example, "perihilar prominence" refers to central lung markings looking slightly more noticeable, and "no focal consolidation" means no localized dense spot was noted in the sample report.',
  },
  {
    keywords: ['simple', 'english', 'plain', 'explain'],
    reply:
      'In simple English: this demonstration shows how complex radiology phrasing can be translated into everyday terms and matched with highlighted regions on a scan—strictly as an educational prototype, not a diagnosis.',
  },
  {
    keywords: ['grad-cam', 'gradcam', 'heatmap', 'attention', 'overlay'],
    reply:
      'Grad-CAM (Gradient-weighted Class Activation Mapping) is an explainability technique that highlights which image regions influenced a model’s prediction. In this demo, the colored overlay is illustrative only and does not confirm any medical condition.',
  },
  {
    keywords: ['confidence', 'score', '82', '94', '88', 'percent'],
    reply:
      'The confidence percentages shown here (such as 82% or 94%) are sample UI demonstration values. They are not probabilities of disease, diagnostic accuracy, or validated clinical measurements.',
  },
  {
    keywords: ['doctor', 'discuss', 'physician', 'appointment', 'questions'],
    reply:
      'Helpful questions to ask your doctor include: (1) What does the main impression on my report mean for my specific health? (2) Do these findings explain my symptoms? (3) Are any follow-up tests or precautions needed?',
  },
  {
    keywords: ['image evidence', 'report evidence', 'different', 'difference'],
    reply:
      'Image Evidence refers to visual patterns highlighted on the chest X-ray (such as Region A), while Report Evidence refers to statements extracted from the written radiology document. MedX AI connects both with educational medical context.',
  },
];

const UNSUPPORTED_REPLY =
  'I can answer a limited set of educational questions in this demo. This prototype is not connected to a medical AI model or a healthcare professional.';

export function initDemoChat() {
  const messagesEl = document.getElementById('chatMessages');
  const inputEl = document.getElementById('chatInput');
  const sendBtn = document.getElementById('chatSendBtn');
  const clearBtn = document.getElementById('chatClearBtn');

  if (!messagesEl || !inputEl || !sendBtn) return;

  const renderEmptyState = () => {
    messagesEl.innerHTML = `
      <div style="text-align: center; padding: var(--space-8) var(--space-4); color: var(--text-muted); font-size: var(--text-sm);">
        <strong>Demo Q&amp;A Ready</strong><br />
        Click a suggested question below or ask about the demo findings, Grad-CAM, or confidence scores.
      </div>
    `;
  };

  const appendBubble = (text, sender) => {
    if (messagesEl.querySelector('strong')?.textContent === 'Demo Q&A Ready') {
      messagesEl.innerHTML = '';
    }
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender === 'user' ? 'chat-bubble--user' : 'chat-bubble--bot'}`;
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    bubble.innerHTML = `
      <div>${escapeHtml(text)}</div>
      <div class="chat-bubble__time">${sender === 'bot' ? 'Demo AI Response • ' : ''}${time}</div>
    `;
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  };

  const getRuleBasedReply = (query) => {
    const q = query.toLowerCase();
    for (const item of CHAT_ANSWERS) {
      if (item.keywords.some((kw) => q.includes(kw))) {
        return item.reply;
      }
    }
    return UNSUPPORTED_REPLY;
  };

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    appendBubble(trimmed, 'user');
    inputEl.value = '';

    const typingEl = document.createElement('div');
    typingEl.className = 'chat-bubble chat-bubble--bot';
    typingEl.setAttribute('aria-label', 'Preparing demo response');
    typingEl.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';
    messagesEl.appendChild(typingEl);
    messagesEl.scrollTop = messagesEl.scrollHeight;

    setTimeout(() => {
      typingEl.remove();
      appendBubble(getRuleBasedReply(trimmed), 'bot');
    }, 450);
  };

  sendBtn.addEventListener('click', () => sendMessage(inputEl.value));
  inputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(inputEl.value);
    }
  });

  document.querySelectorAll('[data-chat-suggest]').forEach((btn) => {
    btn.addEventListener('click', () => sendMessage(btn.textContent || ''));
  });

  clearBtn?.addEventListener('click', renderEmptyState);

  renderEmptyState();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
