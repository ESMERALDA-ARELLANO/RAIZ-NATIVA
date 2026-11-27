<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query("SELECT id, autor, mensaje, creado_en FROM mensajes ORDER BY id DESC LIMIT 40");
    echo json_encode(['ok' => true, 'mensajes' => $stmt->fetchAll()]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $datos = is_array($input) ? $input : $_POST;

    $autor   = trim($datos['autor'] ?? ($_SESSION['usuario_nombre'] ?? ''));
    $mensaje = trim($datos['mensaje'] ?? '');

    if ($autor === '' || $mensaje === '') {
        http_response_code(400);
        echo json_encode(['ok' => false, 'mensaje' => 'Escribe tu nombre y un mensaje.']);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO mensajes (autor, mensaje) VALUES (?, ?)");
    $stmt->execute([$autor, $mensaje]);

    echo json_encode([
        'ok' => true,
        'mensaje' => 'Mensaje publicado.',
        'dato' => [
            'id' => (int)$pdo->lastInsertId(),
            'autor' => $autor,
            'mensaje' => $mensaje,
            'creado_en' => date('Y-m-d H:i:s')
        ]
    ]);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);