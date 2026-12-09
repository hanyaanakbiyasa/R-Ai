# R Ai

Chatbot AI dengan fitur lengkap: chat, code blocks, preview HTML, generate gambar, generate video, web search, thinking mode, upload gambar/video, login/register, dan export ZIP.

## Fitur
- ✅ Login/Register (JWT + Upstash Redis)
- ✅ Chat dengan markdown & code blocks
- ✅ Preview HTML langsung di modal
- ✅ Copy / download code block
- ✅ Export percakapan sebagai ZIP
- ✅ Thinking mode (Claude)
- ✅ Web search (Tavily)
- ✅ Generate gambar (Pollinations, gratis)
- ✅ Generate video (client-side canvas + MediaRecorder)
- ✅ Upload gambar/video sebagai referensi

## Deploy

### 1. Daftar akun yang dibutuhkan (semua gratis)
- **OpenRouter** → https://openrouter.ai/keys (API key untuk AI)
- **Tavily** → https://tavily.com (API key web search, 1000 req/bulan gratis)
- **Upstash Redis** → https://console.upstash.com (untuk simpan user)

### 2. Clone & push ke GitHub
```bash
git clone <repo-kamu>
cd r-ai
