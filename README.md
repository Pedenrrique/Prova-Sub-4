# SafeExpenses

Gestão de despesas com Clean Architecture e Design System

Aplicação em Next.js e JavaScript para cadastrar, listar, editar e excluir despesas em reais. O login é uma simulação local. As despesas ficam no navegador e na origem em uso, sem sincronização entre dispositivos.

## Execução

Use Node.js 22.11 ou superior da linha 22 e npm. Na raiz, execute `npm ci` e `npm run dev`. Abra [localhost:3000](http://localhost:3000).

- `npm test` executa os testes de domínio, casos de uso, sessão e persistência com Vitest.
- `npm run build` gera a versão de produção. Use `npm start` para servi-la.
- Após o build, `node tests/browser.mjs` testa o cadastro, o login, a saída e a separação das despesas por conta com Playwright e Microsoft Edge instalado. O teste usa um perfil temporário e inicia seu próprio servidor.

## Login e cadastro local

Em [Entrar](http://localhost:3000/login), selecione uma **Conta de teste**, clique em **Preencher** e depois em **Entrar**. Os endereços abaixo são exemplos para uso exclusivo no SafeExpenses. O aplicativo não acessa o Gmail nem envia mensagens.

| Nome no cabeçalho | E-mail de exemplo | Senha de teste |
| --- | --- | --- |
| Ana | `ana.safeexpenses@gmail.com` | `teste1234` |
| Léo | `leo.safeexpenses@gmail.com` | `teste5678` |

Para [criar uma conta](http://localhost:3000/cadastro), clique em **Cadastre-se**, informe um nome ou apelido, um e-mail e confirme uma senha fictícia de 8 a 128 caracteres. Use localhost ou HTTPS. O cadastro abre o painel automaticamente. A aplicação ignora diferenças entre maiúsculas e minúsculas no e-mail e rejeita duplicatas.

O nome escolhido fica salvo no navegador e aparece ao lado de **Sair**. Se a conta foi criada antes da inclusão desse campo, use **Adicionar nome** no cabeçalho. A senha e as despesas permanecem as mesmas.

Use **Sair** para encerrar a sessão na aba. Para voltar à mesma lista, entre novamente na mesma origem e no mesmo perfil do navegador. A primeira conta de teste conserva as despesas da versão anterior.

## Arquitetura e decisões

| Diretório em src | Responsabilidade |
| --- | --- |
| domain | Expense valida a despesa. ExpenseRepository define o contrato de armazenamento. parseCredentials valida os campos de login e normaliza o e-mail. |
| application | createUseCases coordena as operações de despesas. createSessionUseCases usa AccountRepository para cadastrar e autenticar contas e SessionGateway para controlar a sessão. |
| infrastructure | localStorageRepository persiste a lista por conta. localAccounts gerencia contas de teste e cadastros. browserSession mantém o identificador da conta na aba. |
| composition | Conecta os adaptadores de despesas e sessão aos respectivos casos de uso. |
| presentation | LoginPage e ExpensesPage usam useSession para coordenar a navegação. useExpenses gerencia as ações, os erros e a lista. |
| app | O App Router define o painel em `/`, o login em `/login`, o cadastro em `/cadastro`, o idioma e o layout. |
| design-system | Componentes visuais e tokens compartilhados, sem regras de despesa. |

Ao salvar, o formulário envia os campos ao hook. O caso de uso converte o valor em centavos e cria a entidade. Se os dados forem válidos, o repositório grava a lista e a tela recebe o resultado. Erros mantêm o formulário preenchido.

O domínio e a aplicação funcionam sem React, Next.js ou navegador. O contrato síncrono com list e save permite substituir o localStorage por memória nos testes. Uma API remota exigiria adaptar o contrato e o fluxo para operações assíncronas. Salvar a lista inteira a cada alteração simplifica a persistência para pequenos volumes de dados. Edições simultâneas podem sobrescrever alterações.

## Design System

Os tokens em `src/design-system/tokens.css` centralizam cores, tipografia, espaçamento e raios. CSS Modules limita os estilos ao componente. Os controles têm foco visível e usam elementos HTML nativos.

| Componente | Uso |
| --- | --- |
| Button | A propriedade `variant` aceita `primary`, `ghost`, `danger` e `destructive`. A lixeira usa `danger` e o botão de confirmação da exclusão usa `destructive`. O tipo padrão é `button`. Ações com ícones recebem `aria-label`. |
| Input | label e name vinculam rótulo e campo. Com opções como filhos, renderiza select. Admite um ícone decorativo e uma ação, como revelar a senha. |
| ValidationMessage | Recebe name e error. Input associa a mensagem com aria-describedby e sinaliza aria-invalid. |
| Card | Agrupa formulário ou histórico em uma seção com título fornecido pelo consumidor. |
| Alert | Anuncia sucesso com status e falhas com alert. |
| ConfirmDialog | Exibe a descrição, a categoria e o valor da despesa antes de confirmar uma edição ou exclusão. Use **Tab** para navegar entre os botões e **Esc** para cancelar sem alterar o histórico. |
| Hint | Exibe a dica de um controle e associa o texto pelo atributo `aria-describedby`, preservando a mensagem de validação. |

### Dicas de uso

Passe o ponteiro sobre um controle, navegue com **Tab** ou mantenha o dedo pressionado para ler a dica. **Esc** fecha a dica sem tirar o foco do controle. Um toque curto continua executando a ação.

Em `Button` e `Input`, use a propriedade `hint` para explicar a ação ou o preenchimento. Para links e seletores independentes, use `Hint` com a propriedade `as`. O componente `HintEvents` no layout controla a exibição das dicas, inclusive nas despesas adicionadas depois de abrir a página.

```jsx
<Button type="submit" hint="Ao clicar, você entrará no SafeExpenses.">Entrar</Button>
<Hint as={Link} href="/cadastro" hint="Abre o formulário para criar uma conta.">Cadastre-se</Hint>
```

## Validação e segurança

- A descrição passa por normalização Unicode e remoção de espaços excedentes. São rejeitados campos vazios, mais de 100 caracteres, sinais de maior e menor e controles remanescentes. React renderiza os dados como texto, sem injeção de HTML.
- Valores aceitam vírgula ou ponto decimal e até duas casas, sem separador de milhar. O intervalo escolhido é de R$ 0,01 a R$ 9.999.999,99. Centavos inteiros evitam arredondamentos na soma. Categorias seguem uma lista fechada.
- O cadastro usa a API Web Crypto. O identificador é derivado do e-mail normalizado com SHA-256. Cada conta local armazena um valor aleatório próprio (salt) e um verificador de senha gerado com PBKDF2-HMAC-SHA-256 e 600.000 iterações. Veja a [referência da OWASP sobre armazenamento de senhas](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html#pbkdf2).
- O sessionStorage guarda apenas o identificador da conta. A separação de listas é uma simulação local. Quem tem acesso ao navegador pode alterar a sessão e ler as despesas. Use apenas dados fictícios e nunca reutilize a senha do seu e-mail.
- A chave `safeexpenses.v1` guarda as despesas da primeira conta de teste. As outras usam `safeexpenses.v1.<id>`. A leitura reconstrói entidades, rejeita IDs duplicados e interrompe a gravação se os dados estiverem inválidos.
- Scripts da mesma origem podem acessar o localStorage. Limpar os dados do site remove os registros. Nunca envie segredos ao cliente.

## 👥 Time de Desenvolvimento

- **Pedro Henrique** - RM367447

## 🎥 Vídeo demonstrativo

O vídeo apresenta as funcionalidades do SafeExpenses, a organização das pastas e a comunicação entre as camadas. Também mostra os componentes do Design System e as práticas de desenvolvimento seguro.

➡️ [Assistir à demonstração no YouTube](https://youtu.be/ivyu-pQGaOA)
