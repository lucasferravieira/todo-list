// A URL base para a sua API Flask
const API_URL = 'http://127.0.0.1:5000';

// Elementos HTML que vamos manipular
const taskForm = document.getElementById('task-form');
const taskTitleInput = document.getElementById('task-title');
const taskDescriptionInput = document.getElementById('task-description');
const taskList = document.getElementById('task-list');
const weatherInfo = document.getElementById('weather-info');

// Função para buscar as tarefas do backend e renderizá-las
async function fetchTasks() {
    try {
        const response = await fetch(`${API_URL}/tarefas`);
        const tasks = await response.json();
        renderTasks(tasks);
    } catch (error) {
        console.error('Erro ao buscar as tarefas:', error);
    }
}

// Função para renderizar as tarefas na lista
function renderTasks(tasks) {
    taskList.innerHTML = '';
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.dataset.taskId = task.id;
        if (task.concluida) {
            li.classList.add('completed');
        }

        // Container para o texto (título e descrição)
        const taskTextContainer = document.createElement('div');
        taskTextContainer.classList.add('task-text');

        const taskTitle = document.createElement('span');
        taskTitle.textContent = task.titulo;
        
        taskTextContainer.appendChild(taskTitle);

        if (task.descricao) {
            const taskDescription = document.createElement('p');
            taskDescription.textContent = task.descricao;
            taskDescription.classList.add('task-description');
            taskTextContainer.appendChild(taskDescription);
        }
        
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Excluir';
        deleteButton.classList.add('delete-btn');

        li.appendChild(taskTextContainer);
        li.appendChild(deleteButton);
        
        taskList.appendChild(li);
    });
}

// Função para adicionar uma nova tarefa
async function addTask(event) {
    event.preventDefault(); // Impede o envio do formulário padrão

    const titulo = taskTitleInput.value;
    const descricao = taskDescriptionInput.value;
    
    if (titulo.trim() === '') {
        alert('O título da tarefa não pode estar vazio.');
        return;
    }

    try {
        await fetch(`${API_URL}/tarefas`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ titulo, descricao }),
        });
        
        taskTitleInput.value = '';
        taskDescriptionInput.value = '';
        fetchTasks(); // Atualiza a lista de tarefas
    } catch (error) {
        console.error('Erro ao adicionar a tarefa:', error);
    }
}

// Função para deletar ou marcar uma tarefa
async function handleTaskActions(event) {
    const target = event.target;
    const li = target.closest('li');
    if (!li) return;

    const taskId = li.dataset.taskId;

    if (target.classList.contains('delete-btn')) {
        // Ação de deletar
        try {
            await fetch(`${API_URL}/tarefas/${taskId}`, {
                method: 'DELETE',
            });
            fetchTasks(); // Atualiza a lista
        } catch (error) {
            console.error('Erro ao deletar a tarefa:', error);
        }
    } else {
        // Ação de marcar como concluída
        try {
            await fetch(`${API_URL}/tarefas/${taskId}`, {
                method: 'PUT',
            });
            fetchTasks(); // Atualiza a lista
        } catch (error) {
            console.error('Erro ao marcar a tarefa:', error);
        }
    }
}

// Função para buscar e exibir o clima com ícone
async function fetchWeather() {
    // Mapeamento das condições de clima em inglês para emojis
    const weatherIcons = {
        "Sunny": "☀️",
        "Clear": "☀️",
        "Partly cloudy": "🌤️",
        "Cloudy": "☁️",
        "Overcast": "☁️",
        "Mist": "🌫️",
        "Fog": "🌫️",
        "Patchy rain possible": "🌧️",
        "Light rain": "🌧️",
        "Moderate rain": "🌧️",
        "Heavy rain": "🌧️",
        "Rain": "🌧️",
        "Thunder": "⛈️",
        "Light drizzle": "🌧️",
        "Freezing drizzle": "🌧️",
        "Patchy snow possible": "🌨️",
        "Light snow": "🌨️",
        "Moderate snow": "🌨️",
        "Heavy snow": "🌨️",
        "Ice pellets": "🧊",
        // Adicione mais mapeamentos se precisar
    };

    try {
        const response = await fetch(`${API_URL}/clima`);
        const data = await response.json();
        
        if (response.ok) {
            const condition = data.condicao;
            const icon = weatherIcons[condition] || "🤷"; // Pega o ícone ou um padrão
            
            weatherInfo.innerHTML = `
                <div class="weather-content">
                    <span class="weather-icon">${weatherIcons[data.condicao]}</span>
                    <p class="weather-text">
                        ${data.temperatura}°C
                        <br>
                        ${data.cidade}
                    </p>
                </div>
            `;
        } else {
            weatherInfo.innerHTML = `<p>Erro: ${data.erro || 'Desconhecido'}</p>`;
        }
    } catch (error) {
        console.error('Erro ao buscar o clima:', error);
        weatherInfo.innerHTML = `<p>Não foi possível conectar ao serviço de clima.</p>`;
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    fetchTasks(); // Carrega as tarefas ao carregar a página
    fetchWeather(); // Carrega o clima ao carregar a página
});

taskForm.addEventListener('submit', addTask);
taskList.addEventListener('click', handleTaskActions);