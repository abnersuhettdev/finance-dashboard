# Backend Fastify Prisma

## Como configurar

1. **Tenha o Node.js na versão >= 20**  
   Confirme que você tem o Node.js 20 ou mais recente instalado.

2. **Instale as dependências**  
   Rode o comando:
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**  
   Crie um arquivo `.env` baseado no `.env.example`.  
   Aqui estão as variáveis que você precisa configurar:
   ```
   DATABASE_URL="file:./dev.db"
   PORT=3333
   JWT_SECRET="your_jwt_secret"
   ```

4. **Gere o cliente do Prisma**  
   Rode:
   ```bash
   npx prisma generate
   ```

5. **Inicie o servidor**  
   Use:
   ```bash
   npm run dev
   ```

6. **Acesse a API**  
   O servidor vai estar rodando, é só acessar: `http://localhost:3333` (ou a porta que você configurou).

7. **Schema do banco de dados**  
   O esquema do banco de dados está no arquivo `prisma/schema.prisma`. Você pode usar o Prisma Studio para visualizar os dados:
   ```bash
   npx prisma studio
   ```
   Isso vai abrir uma interface gráfica no seu navegador para você ver e editar os dados.

8. **Diagrama do banco de dados**  
   O diagrama do banco de dados:  
   ![Diagrama do Banco de Dados](./prisma/prisma-erd.png)