# SafeExpenses

Prova substitutiva da Fase 4 • Front-end

Aplicação em Next.js e JavaScript para cadastrar, listar, editar e excluir despesas em reais. Os dados pertencem ao navegador e à origem em uso. Não há conta, API ou sincronização entre dispositivos.

## Execução

Use Node.js 22.11 ou superior da linha 22 e npm. Na raiz, execute `npm ci` e `npm run dev`. Abra [localhost:3000](http://localhost:3000).

- `npm test` executa os testes de domínio, casos de uso e persistência com Vitest.
- `npm run build` gera a versão de produção. Use `npm start` para servi-la.
- Após o build, `node tests/browser.mjs` testa o fluxo completo com Playwright e Microsoft Edge instalado. O teste usa um perfil temporário e inicia seu próprio servidor.

## Arquitetura e decisões

| Diretório em src | Responsabilidade |
| --- | --- |
| domain | Expense normaliza a descrição e valida categoria e centavos. ExpenseRepository define o contrato em JSDoc. |
| application | createUseCases recebe o repositório e o gerador de IDs. Expõe createExpense, listExpenses, updateExpense e deleteExpense. |
| infrastructure | localStorageRepository converte JSON em entidades e persiste a lista. |
| composition | Conecta o adaptador e o gerador de UUID aos casos de uso. |
| presentation | ExpensesPage renderiza a tela. useExpenses coordena ações, erros e atualizações da lista. |
| app | O App Router define a rota inicial, o idioma e o layout. |
| design-system | Componentes visuais e tokens compartilhados, sem regras de despesa. |

Ao salvar, o formulário envia os campos ao hook. O caso de uso converte o valor em centavos e cria a entidade. Se os dados forem válidos, o repositório grava a lista e a tela recebe o resultado. Erros mantêm o formulário preenchido.

O domínio e a aplicação funcionam sem React, Next.js ou navegador. O contrato síncrono com list e save permite substituir o localStorage por memória nos testes. Uma API remota exigiria adaptar o contrato e o fluxo para operações assíncronas. O armazenamento da lista inteira atende ao pequeno volume da prova. Edições simultâneas podem sobrescrever alterações.

## Design System

Os tokens em `src/design-system/tokens.css` centralizam cores, tipografia, espaçamento e raios. CSS Modules limita os estilos ao componente. Os controles têm foco visível e usam elementos HTML nativos.

| Componente em components.jsx | Uso |
| --- | --- |
| Button | variant aceita primary, ghost ou danger. O tipo padrão é button. Ações com ícones recebem aria-label. |
| Input | label e name vinculam rótulo e campo. Com opções como filhos, renderiza select. |
| ValidationMessage | Recebe name e error. Input associa a mensagem com aria-describedby e sinaliza aria-invalid. |
| Card | Agrupa formulário ou histórico em uma seção com título fornecido pelo consumidor. |
| Alert | Anuncia sucesso com status e falhas com alert. |

## Validação e segurança

- A descrição passa por normalização Unicode e remoção de espaços excedentes. São rejeitados campos vazios, mais de 100 caracteres, sinais de maior e menor e controles remanescentes. React renderiza os dados como texto, sem injeção de HTML.
- Valores aceitam vírgula ou ponto decimal e até duas casas, sem separador de milhar. O intervalo escolhido é de R$ 0,01 a R$ 9.999.999,99. Centavos inteiros evitam arredondamentos na soma. Categorias seguem uma lista fechada.
- A chave `safeexpenses.v1` guarda id, description, cents e category. A leitura reconstrói entidades, rejeita IDs duplicados e interrompe a gravação se os dados estiverem inválidos.
- Use dados fictícios. Scripts da mesma origem podem acessar o localStorage. Limpar os dados do site remove os registros. O projeto dispensa credenciais. Nunca envie segredos ao cliente.

## Roteiro sugerido para o vídeo

1. **0–2 min** — Apresente o problema e mostre as pastas.
2. **2–5 min** — Siga o cadastro do formulário até o repositório. Mostre o contrato, a injeção de dependências e o teste em memória.
3. **5–8 min** — Cadastre duas despesas, recarregue, edite uma e exclua a outra. Confira o total.
4. **8–10 min** — Mostre tokens, componentes, navegação por teclado e mensagens de validação.
5. **10–13 min** — Demonstre valor inválido e texto com sinais de HTML. Explique a leitura do storage e rode os testes. Encerre antes do limite de 15 minutos.
