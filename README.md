# ⚡ Resenha Caótica — PWA Jogo de Festa

Web App PWA mobile-first 100% offline de jogos de festa com tema escuro neon/balada, cartas animadas 3D, vibração (Haptic Feedback) e efeitos sonoros sintetizados via Web Audio API.

## 🎮 Recursos
- **2 a 15 jogadores** com avatares emoji e substituição automática de `{JOGADOR_1}` e `{JOGADOR_2}`
- **3 níveis de intensidade**: Esquenta, Sem Filtro e Caos Extremo
- **6 modos de jogo**:
  1. Verdade ou Desafio Intenso (com Pular/Arregar +2 penalidades e prenda rápida)
  2. Roleta de Prendas & Regras (8 fatias animadas em canvas neon)
  3. Eu Nunca (Sem Limites)
  4. Quem é Mais Provável (com contagem 3-2-1 e votação)
  5. Bomba Relógio (timer oculto de 15–45s acelerando)
  6. Modo Caos Total (mistura os 5 modos)
- **Sistema Anti-Repetição**, **Criador de Cartas Personalizadas** e **Placar em Tempo Real**

## 🚀 Deploy no Railway
1. Conecte este repositório no [Railway](https://railway.app).
2. O Railway detecta automaticamente `package.json` + `railway.json` e inicia `node server.js`.
3. Gere um domínio público em **Settings → Networking → Generate Domain** para acessar via HTTPS e instalar como PWA no celular!
