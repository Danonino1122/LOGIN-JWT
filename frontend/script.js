const API_URL = 'http://localhost:3001/api/auth';
let currentToken = '';

// Sistema de pestañas
function openTab(tabName) {
    // Ocultar todos los tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-button').forEach(button => {
        button.classList.remove('active');
    });

    // Mostrar tab seleccionado
    document.getElementById(tabName).classList.add('active');
    event.currentTarget.classList.add('active');
}

// Registro de usuario
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value
    };

    try {
        const response = await fetch(`${API_URL}/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();
        const resultDiv = document.getElementById('registerResult');

        if (data.success) {
            resultDiv.className = 'result success';
            resultDiv.innerHTML = `
                <strong>✅ Registro exitoso!</strong><br>
                Usuario: ${data.user.name}<br>
                Email: ${data.user.email}
            `;
            
            // Guardar token y mostrar datos para Thunder Client
            currentToken = data.token;
            updateThunderData(data);
            
            // Limpiar formulario
            document.getElementById('registerForm').reset();
        } else {
            resultDiv.className = 'result error';
            resultDiv.innerHTML = `<strong>❌ Error:</strong> ${data.message}`;
        }
    } catch (error) {
        const resultDiv = document.getElementById('registerResult');
        resultDiv.className = 'result error';
        resultDiv.innerHTML = `<strong>❌ Error de conexión:</strong> ${error.message}`;
    }
});

// Login de usuario
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
    };

    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();
        const resultDiv = document.getElementById('loginResult');

        if (data.success) {
            resultDiv.className = 'result success';
            resultDiv.innerHTML = `
                <strong>✅ Login exitoso!</strong><br>
                Bienvenido: ${data.user.name}
            `;
            
            // Guardar token y mostrar datos para Thunder Client
            currentToken = data.token;
            updateThunderData(data);
            
            // Limpiar formulario
            document.getElementById('loginForm').reset();
        } else {
            resultDiv.className = 'result error';
            resultDiv.innerHTML = `<strong>❌ Error:</strong> ${data.message}`;
        }
    } catch (error) {
        const resultDiv = document.getElementById('loginResult');
        resultDiv.className = 'result error';
        resultDiv.innerHTML = `<strong>❌ Error de conexión:</strong> ${error.message}`;
    }
});

// Obtener perfil
async function getProfile() {
    if (!currentToken) {
        document.getElementById('profileResult').innerHTML = 
            '<div class="result error"><strong>❌ Error:</strong> Primero inicia sesión</div>';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/profile`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${currentToken}`
            }
        });

        const data = await response.json();
        const resultDiv = document.getElementById('profileResult');

        if (data.success) {
            resultDiv.className = 'result success';
            resultDiv.innerHTML = `
                <strong>✅ Perfil cargado!</strong><br>
                <div class="json-code">${JSON.stringify(data.user, null, 2)}</div>
            `;
            
            // Mostrar información del perfil
            document.getElementById('profileInfo').innerHTML = `
                <strong>👤 Información del usuario:</strong><br>
                ID: ${data.user.id}<br>
                Nombre: ${data.user.name}<br>
                Email: ${data.user.email}<br>
                Creado: ${new Date().toLocaleString()}
            `;
        } else {
            resultDiv.className = 'result error';
            resultDiv.innerHTML = `<strong>❌ Error:</strong> ${data.message}`;
        }
    } catch (error) {
        document.getElementById('profileResult').innerHTML = 
            `<div class="result error"><strong>❌ Error de conexión:</strong> ${error.message}</div>`;
    }
}

// Actualizar datos para Thunder Client
function updateThunderData(data) {
    const thunderData = document.getElementById('thunderData');
    
    const thunderInfo = `
🔐 TOKEN JWT:
${data.token}

👤 DATOS DEL USUARIO:
${JSON.stringify(data.user, null, 2)}

📋 PARA THUNDER CLIENT - PROFILE:
URL: GET http://localhost:3001/api/auth/profile
Headers:
  Authorization: Bearer ${data.token}

🧪 PARA THUNDER CLIENT - VERIFY:
URL: GET http://localhost:3001/api/auth/verify  
Headers:
  Authorization: Bearer ${data.token}
    `;
    
    thunderData.textContent = thunderInfo;
}

// Copiar datos para Thunder Client
function copyThunderData() {
    const thunderData = document.getElementById('thunderData').textContent;
    navigator.clipboard.writeText(thunderData).then(() => {
        alert('✅ Datos copiados para Thunder Client!');
    });
}

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Frontend de Login cargado');
});