const COGNITO_CONFIG = {
    UserPoolId: 'YOUR_USER_POOL_ID',
    ClientId: 'YOUR_CLIENT_ID',
    Region: 'us-east-1'
};

let userPool;
let cognitoUser = null;

function initCognito() {
    if (!COGNITO_CONFIG.UserPoolId || COGNITO_CONFIG.UserPoolId === 'YOUR_USER_POOL_ID') {
        console.warn('Cognito not configured - using demo mode');
        return;
    }
    
    const poolData = {
        UserPoolId: COGNITO_CONFIG.UserPoolId,
        ClientId: COGNITO_CONFIG.ClientId
    };
    userPool = new AmazonCognitoIdentity.CognitoUserPool(poolData);
    checkAuthStatus();
}

function checkAuthStatus() {
    if (!userPool) return;
    
    cognitoUser = userPool.getCurrentUser();
    
    if (cognitoUser) {
        cognitoUser.getSession((err, session) => {
            if (err || !session.isValid()) {
                updateAuthUI(false);
                return;
            }
            updateAuthUI(true, cognitoUser.getUsername());
        });
    } else {
        updateAuthUI(false);
    }
}

function updateAuthUI(isLoggedIn, username) {
    const loginLinks = document.querySelectorAll('a[href="login.html"]');
    loginLinks.forEach(link => {
        if (isLoggedIn) {
            link.textContent = `Logout (${username})`;
            link.onclick = (e) => {
                e.preventDefault();
                logout();
            };
        } else {
            link.textContent = 'Login';
            link.href = 'login.html';
        }
    });
}

function showSignup() {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('signup-form').style.display = 'block';
}

function showLogin() {
    document.getElementById('signup-form').style.display = 'none';
    document.getElementById('login-form').style.display = 'block';
}

function signUp() {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    
    if (!name || !email || !password) {
        showMessage('Please fill in all fields', 'error');
        return;
    }
    
    if (password.length < 8) {
        showMessage('Password must be at least 8 characters', 'error');
        return;
    }
    
    if (!userPool) {
        const demoUser = { email, name };
        localStorage.setItem('demoUser', JSON.stringify(demoUser));
        showMessage('Demo mode: Account created! You can now login.', 'success');
        setTimeout(() => showLogin(), 2000);
        return;
    }
    
    const attributeList = [
        new AmazonCognitoIdentity.CognitoUserAttribute({ Name: 'email', Value: email }),
        new AmazonCognitoIdentity.CognitoUserAttribute({ Name: 'name', Value: name })
    ];
    
    userPool.signUp(email, password, attributeList, null, (err, result) => {
        if (err) {
            showMessage(err.message || JSON.stringify(err), 'error');
            return;
        }
        showMessage('Sign up successful! Please check your email to verify.', 'success');
        setTimeout(() => showLogin(), 2000);
    });
}

function login() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        showMessage('Please enter email and password', 'error');
        return;
    }
    
    if (!userPool) {
        const demoUser = localStorage.getItem('demoUser');
        if (demoUser) {
            const user = JSON.parse(demoUser);
            localStorage.setItem('currentUser', JSON.stringify(user));
            showMessage('Demo mode: Login successful!', 'success');
            setTimeout(() => window.location.href = 'index.html', 1000);
        } else {
            showMessage('Demo mode: Please sign up first', 'error');
        }
        return;
    }
    
    const authenticationData = {
        Username: email,
        Password: password
    };
    
    const authenticationDetails = new AmazonCognitoIdentity.AuthenticationDetails(authenticationData);
    
    const userData = {
        Username: email,
        Pool: userPool
    };
    
    cognitoUser = new AmazonCognitoIdentity.CognitoUser(userData);
    
    cognitoUser.authenticateUser(authenticationDetails, {
        onSuccess: (result) => {
            showMessage('Login successful!', 'success');
            setTimeout(() => window.location.href = 'index.html', 1000);
        },
        onFailure: (err) => {
            showMessage(err.message || JSON.stringify(err), 'error');
        }
    });
}

function logout() {
    if (cognitoUser) {
        cognitoUser.signOut();
    }
    localStorage.removeItem('currentUser');
    localStorage.removeItem('beanByteCart');
    window.location.href = 'index.html';
}

function getAuthToken(callback) {
    if (!userPool) {
        callback(null);
        return;
    }
    
    cognitoUser = userPool.getCurrentUser();
    
    if (!cognitoUser) {
        callback(null);
        return;
    }
    
    cognitoUser.getSession((err, session) => {
        if (err || !session.isValid()) {
            callback(null);
            return;
        }
        callback(session.getIdToken().getJwtToken());
    });
}

function getCurrentUser() {
    if (userPool) {
        const user = userPool.getCurrentUser();
        if (user) {
            return user.getUsername();
        }
    }
    
    const demoUser = localStorage.getItem('currentUser');
    if (demoUser) {
        return JSON.parse(demoUser).email;
    }
    
    return null;
}

function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    if (!messageDiv) return;
    
    messageDiv.textContent = text;
    messageDiv.className = type;
    messageDiv.style.display = 'block';
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 5000);
}

document.addEventListener('DOMContentLoaded', initCognito);