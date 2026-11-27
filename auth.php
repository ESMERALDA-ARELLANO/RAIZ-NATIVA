<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$datos = is_array($input) ? $input : $_POST;

$accion   = trim($datos['accion'] ?? '');
$correo   = trim($datos['correo'] ?? '');
$password = (string)($datos['password'] ?? '');

if ($accion === 'registro') {
    $nombre = trim($datos['nombre'] ?? '');

    if ($nombre === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL) || strlen($password) < 4) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'mensaje' => 'Completa nombre, correo válido y contraseña de al menos 4 caracteres.']);
        exit;
    }

    try {
        $hash = password_hash($password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare("INSERT INTO usuarios (nombre, correo, password_hash) VALUES (?, ?, ?)");
        $stmt->execute([$nombre, $correo, $hash]);

        $_SESSION['usuario_id'] = (int)$pdo->lastInsertId();
        $_SESSION['usuario_nombre'] = $nombre;
        $_SESSION['usuario_correo'] = $correo;

        echo json_encode([
            'ok' => true,
            'usuario' => ['nombre' => $nombre, 'correo' => $correo],
            'mensaje' => '¡Cuenta creada e iniciada con éxito!'
        ]);
    } catch (PDOException $e) {
        http_response_code(409);
        echo json_encode(['ok' => false, 'mensaje' => 'Ese correo electrónico ya está registrado.']);
    }
    exit;
}

if ($accion === 'login') {
    if (!filter_var($correo, FILTER_VALIDATE_EMAIL) || $password === '') {
        http_response_code(400);
        echo json_encode(['ok' => false, 'mensaje' => 'Ingresa un correo válido y tu contraseña.']);
        exit;
    }

    $stmt = $pdo->prepare("SELECT id, nombre, correo, password_hash FROM usuarios WHERE correo = ?");
    $stmt->execute([$correo]);
    $usuario = $stmt->fetch();

    if (!$usuario || !password_verify($password, $usuario['password_hash'])) {
        http_response_code(401);
        echo json_encode(['ok' => false, 'mensaje' => 'Correo o contraseña incorrectos.']);
        exit;
    }

    $_SESSION['usuario_id'] = (int)$usuario['id'];
    $_SESSION['usuario_nombre'] = $usuario['nombre'];
    $_SESSION['usuario_correo'] = $usuario['correo'];

    echo json_encode([
        'ok' => true,
        'usuario' => ['nombre' => $usuario['nombre'], 'correo' => $usuario['correo']],
        'mensaje' => '¡Bienvenida de nuevo, ' . $usuario['nombre'] . '!'
    ]);
    exit;
}

http_response_code(400);
echo json_encode(['ok' => false, 'mensaje' => 'Acción no reconocida.']);