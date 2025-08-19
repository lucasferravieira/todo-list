import sqlite3
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS # Necessário para permitir a conexão do front-end

# --- Configurações da Aplicação ---
DATABASE = 'database.db'
app = Flask(__name__)
CORS(app) # Habilita CORS para permitir requisições do seu front-end

# --- Funções do Banco de Dados ---
def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS tarefas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            descricao TEXT,
            concluida INTEGER NOT NULL DEFAULT 0
        );
    ''')
    conn.commit()
    conn.close()

init_db()

# --- Rotas da API (Endpoints) ---

# Rota para obter todas as tarefas
@app.route('/tarefas', methods=['GET'])
def get_tarefas():
    conn = get_db_connection()
    tarefas = conn.execute('SELECT * FROM tarefas').fetchall()
    conn.close()
    return jsonify([dict(tarefa) for tarefa in tarefas])

# Rota para adicionar uma nova tarefa
@app.route('/tarefas', methods=['POST'])
def add_tarefa():
    tarefa_data = request.json
    titulo = tarefa_data['titulo']
    descricao = tarefa_data.get('descricao', '')
    
    conn = get_db_connection()
    conn.execute('INSERT INTO tarefas (titulo, descricao) VALUES (?, ?)', (titulo, descricao))
    conn.commit()
    conn.close()
    return jsonify({'mensagem': 'Tarefa adicionada com sucesso!'}), 201

# Rota para marcar uma tarefa como concluída
@app.route('/tarefas/<int:tarefa_id>', methods=['PUT'])
def toggle_concluida(tarefa_id):
    conn = get_db_connection()
    tarefa = conn.execute('SELECT * FROM tarefas WHERE id = ?', (tarefa_id,)).fetchone()
    
    if tarefa is None:
        conn.close()
        return jsonify({'erro': 'Tarefa não encontrada.'}), 404
    
    novo_status = 1 if tarefa['concluida'] == 0 else 0
    conn.execute('UPDATE tarefas SET concluida = ? WHERE id = ?', (novo_status, tarefa_id))
    conn.commit()
    conn.close()
    return jsonify({'mensagem': 'Tarefa atualizada com sucesso!'})

# Rota para deletar uma tarefa
@app.route('/tarefas/<int:tarefa_id>', methods=['DELETE'])
def delete_tarefa(tarefa_id):
    conn = get_db_connection()
    conn.execute('DELETE FROM tarefas WHERE id = ?', (tarefa_id,))
    conn.commit()
    conn.close()
    return jsonify({'mensagem': 'Tarefa deletada com sucesso!'})

# Rota para obter dados do clima
@app.route('/clima', methods=['GET'])
def get_clima():
    # Substitua a chave e a cidade
    api_key = 'fbd7505790e047f3a74162749251908' # Ex: 'a1b2c3d4e5f6...'
    cidade = 'Sao Paulo'
    url = f'http://api.weatherapi.com/v1/current.json?key={api_key}&q={cidade}'
    
    try:
        response = requests.get(url)
        data = response.json()
        
        # Verifique se a resposta foi um sucesso
        if response.status_code == 200:
            clima_data = {
                'cidade': data['location']['name'],
                'temperatura': data['current']['temp_c'],
                'condicao': data['current']['condition']['text']
            }
            return jsonify(clima_data)
        else:
            # Em caso de erro, retorne a mensagem da API
            erro_msg = data.get('error', {}).get('message', 'Erro desconhecido.')
            return jsonify({'erro': f'Erro ao obter dados do clima: {erro_msg}'}), response.status_code
            
    except requests.exceptions.RequestException:
        return jsonify({'erro': 'Erro na conexão com a API do clima.'}), 500

if __name__ == '__main__':
    app.run(debug=True)