# Plásticos Laura

Portal web da Plásticos Laura feito com **Python (Flask)**.

Este guia mostra, passo a passo, como baixar o projeto do GitHub, rodar no computador (Windows) e entrar no portal com o usuário administrador.

---

## O que você precisa ter instalado

- **Python 3** (3.10 ou mais novo): https://www.python.org/downloads/

> ⚠️ Ao instalar o Python, marque a opção **"Add python.exe to PATH"** na primeira tela do instalador.

---

## 1. Baixar o projeto do GitHub

Escolha **uma** das opções:

**Opção A: baixar o ZIP**
1. Acesse https://github.com/juliacostasan/Plasticos-Laura
2. Clique no botão verde **Code** → **Download ZIP**.
3. Extraia o ZIP em uma pasta, por exemplo `Documentos\Plasticos-Laura`.

**Opção B: com Git**
```powershell
cd "$HOME\Documents"
git clone https://github.com/juliacostasan/Plasticos-Laura.git
```

---

## 2. Abrir a pasta do projeto no PowerShell

```powershell
cd "$HOME\Documents\Plasticos-Laura"
```

> Se você extraiu o ZIP em outro lugar, troque o caminho pela pasta onde está o arquivo `app.py`.

---

## 3. Criar e ativar o ambiente virtual

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

Depois disso, deve aparecer **`(venv)`** no começo da linha do PowerShell.

> **Erro "a execução de scripts foi desabilitada"?** Rode o comando abaixo, responda **S** e tente o `Activate.ps1` de novo:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
> ```

---

## 4. Instalar as dependências

```powershell
pip install -r requirements.txt
```

Isso instala o **Flask** e o **PyMySQL**.

---

## 5. Rodar o site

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

- **E-mail:** `admin@empresa.com.br`
- **Senha:** `Admin@12345`

Pronto! Você está dentro do portal. 🎉

---

## Problemas comuns

| Erro | Solução |
|---|---|
| `python não é reconhecido` | Reinstale o Python marcando **"Add python.exe to PATH"** e abra um novo PowerShell. |
| `.\venv\Scripts\Activate.ps1 não é reconhecido` | O ambiente virtual ainda não foi criado. Rode `python -m venv venv` antes (passo 3). |
| `ModuleNotFoundError: No module named 'pymysql'` (ou `flask`) | Faltou o passo 4. Com o `(venv)` ativo, rode `pip install -r requirements.txt`. |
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
