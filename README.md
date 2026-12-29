# Vozera

Plataforma de inteligência comercial e assistência a reuniões, com interface em português brasileiro.

## Arquitetura

- Interface estática em `dist/`, publicada na Netlify.
- API em Cloudflare Workers e persistência no Cloudflare D1.
- Autenticação por e-mail e senha, sessões revogáveis e isolamento por espaço e empresa.
- Administradores cadastram empresas e acessos em Configurações.
- A seleção de perfil preenche credenciais demonstrativas. Cada sessão de demonstração recebe um espaço isolado.
- Áudio enviado ou gravado permanece no navegador. Transcrições confirmadas e registros estruturados são enviados à API.
- Whisper e geração opcional de ata com Qwen são executados no dispositivo após download dos modelos. A qualidade e a velocidade dependem do dispositivo.
- Telefonia e conversas de exemplo são simuladas. Não há integração com a API do WhatsApp.

## Desenvolvimento

Requer Node.js 24.

```sh
npm ci
npm run build
npm run check
npm test
npm run worker-build
```

O build copia os componentes de voz da dependência instalada e gera os cabeçalhos de segurança. A Netlify executa o build e publica `dist/`. O CSP utiliza hash de integridade do módulo de entrada e `strict-dynamic`.

## API e banco

O código do Worker está em `infra/worker.mjs`. O bundle gerado fica em `infra/worker.bundle.mjs`. A migração inicial idempotente está em `infra/schema.sql`. O binding D1 deve se chamar `DB`. A API permite a origem de produção e origens locais de desenvolvimento.

As senhas são derivadas com PBKDF2 SHA-256 e salt individual. A sessão é armazenada por hash. Contas desativadas têm suas sessões revogadas. O cadastro público cria um espaço independente. Antes de uso com dados reais, configure verificação de e-mail, recuperação de senha, política de retenção e controles adicionais de abuso.

## Validação

Os testes usam SQLite em memória para verificar isolamento, permissões, autenticação, compartilhamento, persistência e fluxos da interface. Microfone e modelos locais exigem HTTPS, permissão do navegador, memória e conexão para o primeiro download.
