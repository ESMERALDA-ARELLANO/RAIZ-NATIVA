<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query("SELECT id, artesania, postor, oferta, creado_en FROM subastas ORDER BY oferta DESC, id DESC LIMIT 30");
    echo json_encode(['ok' => true, 'subastas' => $stmt->fetchAll()]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $datos = is_array($input) ? $input : $_POST;

    $artesania = trim($datos['artesania'] ?? '');
    $postor    = trim($datos['postor'] ?? ($_SESSION['usuario_nombre'] ?? ''));
    $oferta    = isset($datos['oferta']) ? (float)$datos['oferta'] : 0;

    if ($artesania === '' || $postor === '' || $oferta <= 0) {
        http_response_code(400);
        echo json_encode(['ok' => false, 'mensaje' => 'Selecciona una artesanía, tu nombre y un monto mayor a 0.']);
        exit;
    }

    $stmt = $pdo->prepare("INSERT INTO subastas (artesania, postor, oferta) VALUES (?, ?, ?)");
    $stmt->execute([$artesania, $postor, $oferta]);

    echo json_encode([
        'ok' => true,
        'mensaje' => '¡Oferta registrada en la subasta!',
        'dato' => [
            'id' => (int)$pdo->lastInsertId(),
            'artesania' => $artesania,
            'postor' => $postor,
            'oferta' => $oferta,
            'creado_en' => date('Y-m-d H:i:s')
        ]
    ]);
    exit;
}

http_response_code(405);
echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);