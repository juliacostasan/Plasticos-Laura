import csv
import hmac
import io
import re
from datetime import date
from functools import wraps
from pathlib import Path

import pymysql
from flask import Flask, Response, jsonify, request, send_from_directory, session
from werkzeug.security import check_password_hash, generate_password_hash

# ====== AJUSTE AQUI ======
DB = dict(host="localhost", port=3306, user="root", password="",
          database="Projeto", charset="utf8mb4")
# =========================

# ====== ADMINISTRADOR (troque a senha!) ======
ADMIN_EMAIL = "admin@empresa.com.br"
ADMIN_SENHA = "Admin@12345"
LIMITE_LISTA = 6  # quantas linhas aparecem em cada tabela do painel
# =============================================

app = Flask(__name__, static_folder="public", static_url_path="")
app.secret_key = "troque-por-qualquer-texto-grande-e-secreto"


# ---- fotos do feedback ----
PASTA_FOTOS = Path(__file__).parent / "uploads"  # as fotos ficam nesta pasta, ao lado do app.py
PASTA_FOTOS.mkdir(exist_ok=True)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # fotos de até 5 MB


def tipo_imagem(dados):
    """Descobre o tipo da imagem pelo conteúdo do arquivo (e não pelo nome)."""
    if dados.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if dados.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if dados[:4] == b"RIFF" and dados[8:12] == b"WEBP":
        return "webp"
    return None


@app.errorhandler(413)
def arquivo_grande(_erro):
    return resposta(False, "A foto pode ter no máximo 5 MB.", 413)


def conectar():
    return pymysql.connect(**DB, cursorclass=pymysql.cursors.DictCursor)


def digitos(texto):
    return re.sub(r"\D", "", texto or "")


def formatar_cnpj(d):
    if len(d) != 14:
        return d
    return f"{d[:2]}.{d[2:5]}.{d[5:8]}/{d[8:12]}-{d[12:]}"


def resposta(ok, msg, status=200, **extra):
    return jsonify(ok=ok, msg=msg, **extra), status


@app.get("/")
def index():
    return send_from_directory("public", "index.html")


@app.post("/api/cadastro")
def cadastro():
    f = request.form
    nome = f.get("nome", "").strip()
    telefone = f.get("telefone", "").strip()
    email = f.get("email", "").strip().lower()
    senha = f.get("senha", "")
    d = digitos(f.get("cnpj"))

    if not nome or len(nome) > 150:
        return resposta(False, "Informe o nome ou razão social.", 400)
    if len(d) != 14:
        return resposta(False, "CNPJ inválido.", 400)
    if len(digitos(telefone)) < 10 or len(telefone) > 20:
        return resposta(False, "Telefone inválido.", 400)
    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email) or len(email) > 150:
        return resposta(False, "E-mail inválido.", 400)
    if len(senha) < 8:
        return resposta(False, "A senha precisa ter ao menos 8 caracteres.", 400)

    cnpj = formatar_cnpj(d)
    try:
        con = conectar()
        try:
            with con.cursor() as cur:
                # a tabela não tem UNIQUE, então conferimos antes de inserir
                cur.execute("SELECT id FROM cadastro WHERE email = %s OR cnpj = %s", (email, cnpj))
                if cur.fetchone():
                    return resposta(False, "E-mail ou CNPJ já cadastrado.", 409)
                cur.execute(
                    "INSERT INTO cadastro (nome, telefone, cnpj, email, senha) VALUES (%s, %s, %s, %s, %s)",
                    (nome, telefone, cnpj, email, generate_password_hash(senha, method="pbkdf2:sha256")),
                )
            con.commit()
        finally:
            con.close()
    except pymysql.MySQLError as e:
        print("Erro no banco:", e)
        return resposta(False, "Erro ao acessar o banco de dados.", 500)

    return resposta(True, "Cadastro realizado! Faça login para continuar.")


@app.post("/api/login")
def login():
    login_ = request.form.get("login", "").strip()
    senha = request.form.get("senha", "")
    if not login_ or not senha:
        return resposta(False, "Preencha e-mail ou CNPJ e a senha.", 400)

    # o administrador entra pela mesma tela de login e vai para o painel
    if login_.lower() == ADMIN_EMAIL and hmac.compare_digest(senha.encode(), ADMIN_SENHA.encode()):
        session.clear()
        session["admin"] = True
        return resposta(True, "Login realizado com sucesso!", nome="Gestor Técnico", admin=True)

    por_email = "@" in login_
    campo = "email" if por_email else "cnpj"
    valor = login_.lower() if por_email else formatar_cnpj(digitos(login_))

    try:
        con = conectar()
        try:
            with con.cursor() as cur:
                cur.execute(f"SELECT id, nome, senha FROM cadastro WHERE {campo} = %s", (valor,))
                usuario = cur.fetchone()
        finally:
            con.close()
    except pymysql.MySQLError as e:
        print("Erro no banco:", e)
        return resposta(False, "Erro ao acessar o banco de dados.", 500)

    if usuario and check_password_hash(usuario["senha"], senha):
        session.clear()
        session["cadastro_id"] = usuario["id"]  # use nas outras rotas para saber quem está logado
        session["usuario"] = usuario["nome"]
        return resposta(True, "Login realizado com sucesso!", nome=usuario["nome"])
    return resposta(False, "E-mail/CNPJ ou senha incorretos.", 401)


# ---------------- FEEDBACK ----------------
@app.get("/api/me")
def me():
    if not session.get("cadastro_id"):
        return resposta(False, "Faça login para continuar.", 401)
    return resposta(True, "ok", id=session["cadastro_id"], nome=session["usuario"])


@app.get("/api/feedback/resumo")
def feedback_resumo():
    try:
        con = conectar()
        try:
            with con.cursor() as cur:
                cur.execute("SELECT AVG(nota) AS media, COUNT(*) AS total FROM feedback")
                geral = cur.fetchone()
                cur.execute(
                    "SELECT nota, comentario, DATE_FORMAT(data_feedback, '%d/%m/%Y') AS data "
                    "FROM feedback WHERE comentario IS NOT NULL AND comentario <> '' "
                    "ORDER BY data_feedback DESC, id DESC LIMIT 2"
                )
                recentes = cur.fetchall()
        finally:
            con.close()
    except pymysql.MySQLError as e:
        print("Erro no banco:", e)
        return resposta(False, "Erro ao acessar o banco de dados.", 500)
    return resposta(True, "ok", media=float(geral["media"] or 0), total=geral["total"], recentes=recentes)


@app.post("/api/feedback")
def feedback():
    cadastro_id = session.get("cadastro_id")
    if not cadastro_id:
        return resposta(False, "Faça login para enviar seu feedback.", 401)

    try:
        nota = int(request.form.get("nota", ""))
    except ValueError:
        nota = 0
    comentario = request.form.get("comentario", "").strip()

    if nota not in range(1, 6):
        return resposta(False, "Escolha uma nota de 1 a 5.", 400)
    if len(comentario) > 500:
        return resposta(False, "O comentário pode ter no máximo 500 caracteres.", 400)

    # foto opcional
    dados_foto, extensao = None, None
    foto = request.files.get("foto")
    if foto and foto.filename:
        dados_foto = foto.read()
        extensao = tipo_imagem(dados_foto)
        if not extensao:
            return resposta(False, "Envie uma imagem JPG, PNG ou WEBP.", 400)

    try:
        con = conectar()
        try:
            with con.cursor() as cur:
                cur.execute("INSERT INTO feedback (cadastro_id, nota, comentario) VALUES (%s, %s, %s)",
                            (cadastro_id, nota, comentario or None))
                novo_id = cur.lastrowid
            con.commit()
        finally:
            con.close()
    except pymysql.MySQLError as e:
        print("Erro no banco:", e)
        return resposta(False, "Erro ao acessar o banco de dados.", 500)

    if dados_foto:
        try:  # o nome do arquivo liga a foto ao feedback: feedback_<id>.jpg
            (PASTA_FOTOS / f"feedback_{novo_id}.{extensao}").write_bytes(dados_foto)
        except OSError as e:
            print("Erro ao salvar a foto:", e)
            return resposta(True, "Feedback registrado, mas não foi possível salvar a foto.")
    return resposta(True, "Feedback registrado! Obrigado pela avaliação.")


@app.get("/api/feedback/foto")
def feedback_foto():
    """Devolve a foto mais recente enviada pela empresa que está logada."""
    cadastro_id = session.get("cadastro_id")
    if not cadastro_id:
        return resposta(False, "Faça login para continuar.", 401)
    try:
        ids = consultar("SELECT id FROM feedback WHERE cadastro_id = %s ORDER BY data_feedback DESC, id DESC LIMIT 50",
                        (cadastro_id,))
    except pymysql.MySQLError as e:
        print("Erro no banco:", e)
        return resposta(False, "Erro ao acessar o banco de dados.", 500)
    for linha in ids:
        for arquivo in PASTA_FOTOS.glob(f"feedback_{linha['id']}.*"):
            r = send_from_directory(PASTA_FOTOS, arquivo.name)
            r.headers["X-Content-Type-Options"] = "nosniff"
            r.headers["Cache-Control"] = "no-cache"
            return r
    return resposta(False, "Nenhuma foto enviada ainda.", 404)


# ---------------- CONTATO ----------------
@app.get("/api/contato/perfil")
def contato_perfil():
    cadastro_id = session.get("cadastro_id")
    if not cadastro_id:
        return resposta(False, "Faça login para continuar.", 401)
    try:
        c = consultar("SELECT nome, telefone, email FROM cadastro WHERE id = %s", (cadastro_id,), um=True)
    except pymysql.MySQLError as e:
        print("Erro no banco:", e)
        return resposta(False, "Erro ao acessar o banco de dados.", 500)
    if not c:
        return resposta(False, "Faça login para continuar.", 401)
    return resposta(True, "ok", **c)


@app.post("/api/contato")
def contato_enviar():
    cadastro_id = session.get("cadastro_id")
    if not cadastro_id:
        return resposta(False, "Faça login para enviar sua mensagem.", 401)
    assunto = request.form.get("assunto", "").strip()
    mensagem = request.form.get("mensagem", "").strip()
    if not assunto or len(assunto) > 150:
        return resposta(False, "Informe o assunto (até 150 caracteres).", 400)
    if not mensagem or len(mensagem) > 500:
        return resposta(False, "Escreva a mensagem (até 500 caracteres).", 400)
    try:
        # a mensagem vira um chamado, que aparece no painel do administrador
        executar("INSERT INTO atendimento_tecnico (cadastro_id, assunto, descricao, status) VALUES (%s, %s, %s, 'Aberto')",
                 (cadastro_id, assunto, mensagem))
    except pymysql.MySQLError as e:
        print("Erro no banco:", e)
        return resposta(False, "Erro ao acessar o banco de dados.", 500)
    return resposta(True, "Mensagem enviada! Nossa equipe entrará em contato.")


# ---------------- PAINEL ADMINISTRATIVO ----------------
STATUS = ("Aberto", "Em Andamento", "Concluído")


def so_admin(funcao):
    @wraps(funcao)
    def interna(*args, **kwargs):
        if not session.get("admin"):
            return resposta(False, "Acesso restrito ao administrador.", 401)
        return funcao(*args, **kwargs)
    return interna


def consultar(sql, args=None, um=False):
    con = conectar()
    try:
        with con.cursor() as cur:
            cur.execute(sql, args)
            return cur.fetchone() if um else cur.fetchall()
    finally:
        con.close()


def executar(sql, args):
    con = conectar()
    try:
        with con.cursor() as cur:
            cur.execute(sql, args)
        con.commit()
    finally:
        con.close()


@app.post("/api/logout")
def logout():
    session.clear()
    return resposta(True, "Até logo!")


@app.get("/api/admin/dados")
@so_admin
def admin_dados():
    try:
        ch = consultar("SELECT COUNT(*) AS total, SUM(status IN ('Aberto','Pendente')) AS abertos, "
                       "SUM(status = 'Concluído') AS concluidos FROM atendimento_tecnico", um=True)
        kg = consultar("SELECT COALESCE(SUM(quantidade_kg), 0) AS kg FROM indicadores_sustentabilidade", um=True)
        fb = consultar("SELECT AVG(nota) AS media, COUNT(*) AS total FROM feedback", um=True)
        emp = consultar("SELECT COUNT(*) AS total FROM cadastro", um=True)
        atend = consultar("SELECT a.id, a.cadastro_id, c.nome AS cliente, a.assunto, a.descricao, a.status "
                          "FROM atendimento_tecnico a JOIN cadastro c ON c.id = a.cadastro_id "
                          "ORDER BY a.id DESC LIMIT %s", (LIMITE_LISTA,))
        ind = consultar("SELECT id, projeto_id, material_reaproveitado AS material, quantidade_kg AS kg, "
                        "DATE_FORMAT(data_registro, '%%d/%%m/%%y') AS data FROM indicadores_sustentabilidade "
                        "ORDER BY data_registro DESC, id DESC LIMIT %s", (LIMITE_LISTA,))
        feeds = consultar("SELECT f.cadastro_id, c.nome AS cliente, f.nota, f.comentario, "
                          "DATE_FORMAT(f.data_feedback, '%%d/%%m') AS data FROM feedback f "
                          "JOIN cadastro c ON c.id = f.cadastro_id ORDER BY f.data_feedback DESC, f.id DESC LIMIT %s",
                          (LIMITE_LISTA,))
        clientes = consultar("SELECT id, nome FROM cadastro ORDER BY nome")
    except pymysql.MySQLError as e:
        print("Erro no banco:", e)
        return resposta(False, "Erro ao acessar o banco de dados.", 500)

    for i in ind:
        i["kg"] = float(i["kg"])
    kpis = dict(chamados=ch["total"], abertos=int(ch["abertos"] or 0), concluidos=int(ch["concluidos"] or 0),
                kg=float(kg["kg"]), media=float(fb["media"] or 0), total_feedbacks=fb["total"], empresas=emp["total"])
    return resposta(True, "ok", kpis=kpis, atendimentos=atend, indicadores=ind, feedbacks=feeds, clientes=clientes)


@app.post("/api/admin/atendimento")
@so_admin
def admin_atendimento():
    f = request.form
    assunto = f.get("assunto", "").strip()
    descricao = f.get("descricao", "").strip()
    status = f.get("status", "Aberto")
    if not assunto or len(assunto) > 150 or not descricao or len(descricao) > 500:
        return resposta(False, "Preencha o assunto (até 150) e a descrição (até 500 caracteres).", 400)
    if status not in STATUS:
        return resposta(False, "Status inválido.", 400)
    try:
        if f.get("id"):
            executar("UPDATE atendimento_tecnico SET assunto = %s, descricao = %s, status = %s WHERE id = %s",
                     (assunto, descricao, status, int(f["id"])))
        else:
            executar("INSERT INTO atendimento_tecnico (cadastro_id, assunto, descricao, status) VALUES (%s, %s, %s, %s)",
                     (int(f.get("cadastro_id", "")), assunto, descricao, status))
    except ValueError:
        return resposta(False, "Dados inválidos.", 400)
    except pymysql.MySQLError as e:
        print("Erro no banco:", e)
        return resposta(False, "Erro ao acessar o banco de dados.", 500)
    return resposta(True, "Atendimento salvo.")


@app.post("/api/admin/sustentabilidade")
@so_admin
def admin_sustentabilidade():
    f = request.form
    material = f.get("material", "").strip()
    try:
        projeto_id = int(f.get("projeto_id", ""))
        kg = float(f.get("kg", "").replace(",", "."))
        data = date.fromisoformat(f.get("data", ""))
    except ValueError:
        return resposta(False, "Confira o projeto, a quantidade e a data.", 400)
    if not material or len(material) > 150 or not 0 < kg < 100000000:
        return resposta(False, "Confira o material e a quantidade.", 400)
    try:
        executar("INSERT INTO indicadores_sustentabilidade (projeto_id, material_reaproveitado, quantidade_kg, data_registro) "
                 "VALUES (%s, %s, %s, %s)", (projeto_id, material, round(kg, 2), data))
    except pymysql.MySQLError as e:
        print("Erro no banco:", e)
        return resposta(False, "Erro ao acessar o banco de dados.", 500)
    return resposta(True, "Lançamento salvo.")


@app.get("/api/admin/feedbacks.csv")
@so_admin
def admin_csv():
    linhas = consultar("SELECT f.id, f.cadastro_id, c.nome, f.nota, f.comentario, f.data_feedback "
                       "FROM feedback f JOIN cadastro c ON c.id = f.cadastro_id ORDER BY f.data_feedback DESC")

    def seguro(v):  # evita que o Excel execute textos que começam com = + - @
        v = "" if v is None else str(v)
        return "'" + v if v and v[0] in "=+-@" else v

    buf = io.StringIO()
    w = csv.writer(buf, delimiter=";")
    w.writerow(["ID", "Cadastro", "Empresa", "Nota", "Comentario", "Data"])
    for l in linhas:
        w.writerow([l["id"], l["cadastro_id"], seguro(l["nome"]), l["nota"], seguro(l["comentario"]), l["data_feedback"]])
    return Response("\ufeff" + buf.getvalue(), content_type="text/csv; charset=utf-8",
                    headers={"Content-Disposition": "attachment; filename=relatorio_feedbacks.csv"})


if __name__ == "__main__":
    app.run(port=5000, debug=True)
