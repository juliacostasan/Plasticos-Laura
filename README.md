# Plásticos Laura

Portal web da Plásticos Laura feito com **Python (Flask)** e banco de dados **MySQL/MariaDB**.

Este guia mostra, passo a passo, como baixar o projeto do GitHub, rodar no seu computador (Windows) e entrar no portal com o usuário administrador.

---

## O que você precisa ter instalado

| Programa | Para que serve | Onde baixar |
|---|---|---|
| **Python 3** (3.10 ou mais novo) | Roda o site | https://www.python.org/downloads/ |
| **XAMPP** | Liga o banco de dados MySQL e o phpMyAdmin | https://www.apachefriends.org/ |
| **Git** *(opcional)* | Baixa o projeto pelo terminal | https://git-scm.com/downloads |

> ⚠️ Ao instalar o Python, marque a opção **"Add python.exe to PATH"** na primeira tela do instalador.

---

## 1. Baixar o projeto do GitHub

Escolha **uma** das opções:

**Opção A: baixar o ZIP (sem Git)**
1. Acesse https://github.com/juliacostasan/Plasticos-Laura
2. Clique no botão verde **Code** → **Download ZIP**.
3. Extraia o ZIP em uma pasta, por exemplo `Documentos\Plasticos-Laura`.

**Opção B: com Git**
```powershell
cd "$HOME\Documents"
git clone https://github.com/juliacostasan/Plasticos-Laura.git
```

---

## 2. Ligar o banco de dados (XAMPP)

1. Abra o **XAMPP Control Panel**.
2. Clique em **Start** no **Apache** e no **MySQL** (os dois devem ficar verdes).

---

## 3. Criar o banco e importar os dados

1. No navegador, acesse **http://localhost/phpmyadmin**
2. No menu da esquerda, clique em **Novo**.
3. Em *Nome do banco de dados*, digite **`Projeto`** (com **P** maiúsculo) e clique em **Criar**.
4. Com o banco `Projeto` selecionado, clique na aba **Importar**.
5. Em **Escolher arquivo**, selecione o arquivo do projeto:
   `public\base_banco\projeto.sql`
6. Role até o final e clique em **Importar**. Deve aparecer uma mensagem verde de sucesso.

> O site se conecta com o usuário `root` **sem senha** (padrão do XAMPP).
> Se o seu MySQL tiver senha, altere a linha `DB = dict(...)` no início do arquivo `app.py`.

---

## 4. Instalar as dependências do Python

Abra o **PowerShell** e entre na pasta do projeto:

```powershell
cd "$HOME\Documents\Plasticos-Laura"
```

Crie e ative o ambiente virtual e instale as bibliotecas (só precisa fazer isso **uma vez**):

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Depois do `Activate.ps1`, deve aparecer **`(venv)`** no começo da linha.

> **Erro "a execução de scripts foi desabilitada"?** Rode o comando abaixo, responda **S** e tente o `Activate.ps1` de novo:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
> ```

---

## 5. Rodar o site

Com o `(venv)` ativo, rode:

```powershell
python app.py
```

Deve aparecer algo assim:

```
 * Running on http://127.0.0.1:5000
```

> ⚠️ **Deixe essa janela do PowerShell aberta** enquanto usar o site. Para parar o servidor, aperte **Ctrl + C**.
> O aviso `WARNING: This is a development server` é normal.

---

## 6. Abrir o portal e entrar como administrador

1. No navegador, acesse **http://localhost:5000**
2. Na tela de login, entre com:

| Usuário | E-mail | Senha |
|---|---|---|
| **Administrador** | `admin@empresa.com.br` | `Admin@12345` |
| Cliente de exemplo | `exemplo@exemplo.com` | `Senha@123` |

Pronto! Você está dentro do portal. 🎉

---

## Da próxima vez

Depois que tudo já foi instalado uma vez, para abrir o site basta:

1. Abrir o XAMPP e dar **Start** no **MySQL**.
2. No PowerShell:
   ```powershell
   cd "$HOME\Documents\Plasticos-Laura"
   .\venv\Scripts\Activate.ps1
   python app.py
   ```
3. Acessar **http://localhost:5000**

---

## Problemas comuns

| Erro | Solução |
|---|---|
| `python não é reconhecido` | Reinstale o Python marcando **"Add python.exe to PATH"** e abra um novo PowerShell. |
| `ModuleNotFoundError: No module named 'pymysql'` (ou `flask`) | Faltou o passo 4. Ative o `venv` e rode `pip install -r requirements.txt`. |
| `.\venv\Scripts\Activate.ps1 não é reconhecido` | O ambiente virtual ainda não foi criado. Rode `python -m venv venv` antes. |
| Erro de conexão com o banco / `Can't connect to MySQL` | O MySQL não está ligado no XAMPP. Dê **Start** no MySQL. |
| `Unknown database 'Projeto'` | O banco não foi criado ou está com outro nome. Refaça o passo 3. |
| A página não abre em `localhost:5000` | Confira se o `python app.py` está rodando e se a janela do PowerShell continua aberta. |

---

## Estrutura do projeto

```
Plasticos-Laura/
├── app.py                  # servidor Flask (rotas, login, painel)
├── requirements.txt        # bibliotecas Python (flask, pymysql)
└── public/                 # páginas do site
    ├── index.html          # tela de login / cadastro
    ├── inicio.html, empresa.html, contato.html, feedback.html, ...
    ├── painel.html         # painel do administrador
    ├── css/style.css
    ├── js/                 # scripts das páginas
    └── base_banco/
        └── projeto.sql     # estrutura e dados de exemplo do banco
```

> 🔒 **Segurança:** a senha do admin e a `secret_key` estão fixas no `app.py` só para fins de estudo/demonstração. Se for colocar o site no ar de verdade, troque esses valores.
