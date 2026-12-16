function evaluarPassword(password) {
    let puntos = 0;
    if (password.length >= 8) puntos++;
    if (/[A-Z]/.test(password)) puntos++;
    if (/[a-z]/.test(password)) puntos++;
    if (/[0-9]/.test(password)) puntos++;
    if (/[^A-Za-z0-9]/.test(password)) puntos++;

    if (puntos <= 2) return 'Débil';
    if (puntos <= 4) return 'Intermedia';
    return 'Fuerte';
}

module.exports = evaluarPassword;
