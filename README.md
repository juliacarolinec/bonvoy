# BonVoy

O BonVoy é uma aplicação web para divulgação e gerenciamento de pacotes de viagem. Os clientes encontram destinos, comparam preços e promoções e salvam seus pacotes favoritos, enquanto a equipe mantém o catálogo atualizado.

## Tecnologias

- Angular 20 
- TypeScript
- JSON-Server
- Bootstrap 5

## Funcionalidades

**Para todos os visitantes**

- Página inicial com pacotes em destaque e vitrine de promoções
- Listagem dos pacotes com busca por destino e filtros por região e faixa de preço
- Detalhes de cada pacote
- Promoções com preço promocional, selo e data de validade
- Parcelamento exibido em cada pacote (veja a regra abaixo)
- Cadastro de conta e login

**Para clientes**

- Salvar e remover pacotes dos favoritos
- Perfil com a lista de pacotes salvos, mostrando o preço promocional e a data de validade quando o pacote está em promoção

**Para a equipe BonVoy**

- Cadastro e edição de pacotes, incluindo a promoção (preço e data de validade)
- Exclusão de pacotes com confirmação

## Promoções

Cada pacote pode ter uma promoção com o preço promocional e a data limite (`ate`). A promoção só vale se o preço promocional for menor que o preço original e a data ainda não tiver passado. Depois da data, o pacote volta ao preço normal automaticamente.

## Parcelamento

O número máximo de parcelas depende do valor do pacote. Quando há promoção ativa, vale o preço promocional.

| Valor do pacote | Parcelas |
| --- | --- |
| acima de R$ 6.000 | até 10x |
| acima de R$ 4.000 | até 8x |
| acima de R$ 2.000 | até 5x |
| R$ 2.000 ou menos | até 3x |

## Como executar

É necessário ter Node.js e npm instalados. Na primeira vez, abra o terminal na pasta do projeto e instale as dependências:

```
npm install
```

Inicie a API em um terminal:

```
npm run api
```

Deixe esse terminal aberto. Em outro terminal, ainda na pasta do projeto, inicie o Angular:

```
ng serve -o
```

A aplicação será aberta em `http://localhost:4200`. A API do JSON-Server fica em `http://localhost:3000`.

## Dados de demonstração

Os dados ficam no arquivo `db.json`, com três coleções:

- `pacotes`: `http://localhost:3000/pacotes`
- `usuarios`: contas de clientes e da equipe
- `pacotesSalvos`: relação entre cada cliente e os pacotes que ele salvou

O `db.json` já traz uma conta de equipe (`demo@bonvoy.com`) e contas de cliente (por exemplo, `cliente@gmail.com`). As senhas estão no próprio arquivo.

## Campos dos pacotes

Cada pacote possui `id`, `titulo`, `destino`, `regiao`, `descricao`, `imagem`, `preco`, `promocao`, `duracao`, `hospedagem` e `transporte`.

O campo `promocao` é `null` quando não há promoção, ou um objeto no formato:

```json
{ "preco": 1319.9, "ate": "2026-12-11" }
```

## Equipe

Desenvolvido por Júlia Caroline, Ana Paula Rodrigues e Mariana Fuchs.