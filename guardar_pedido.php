<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$datos = is_array($input) ? $input : $_POST;

$nombre      = trim($datos['nombre'] ?? '');
$correo      = trim($datos['correo'] ?? '');
$telefono    = trim($datos['telefono'] ?? '');
$direccion   = trim($datos['direccion'] ?? '');
$descripcion = trim($datos['descripcion'] ?? '');

if ($nombre === '' || !filter_var($correo, FILTER_VALIDATE_EMAIL) || !preg_match('/^[0-9+\s-]{7,20}$/', $telefono) || $direccion === '' || $descripcion === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensaje' => 'Revisa todos los campos: nombre, correo válido, teléfono numérico, dirección y descripción.']);
    exit;
}

try {
    $stmt = $pdo->prepare(
        "INSERT INTO pedidos (nombre, correo, telefono, direccion, descripcion) VALUES (?, ?, ?, ?, ?)"
    );
    $stmt->execute([$nombre, $correo, $telefono, $direccion, $descripcion]);

    echo json_encode([
        'ok' => true,
        'id' => (int)$pdo->lastInsertId(),
        'mensaje' => '¡Tu pedido personalizado se guardó en la base de datos!'
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => 'No se pudo guardar el pedido.']);
}
    