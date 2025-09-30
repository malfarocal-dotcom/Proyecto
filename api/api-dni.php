<?php
// Si llega por POST, respondemos JSON (endpoint)
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['dni'])) {
    header('Content-Type: application/json; charset=utf-8');

    $dni = $_POST["dni"] ?? '';

    // Validar: 8 dígitos numéricos
    if (strlen($dni) !== 8 || !ctype_digit($dni)) {
        echo json_encode(['error' => 'El DNI ingresado no es válido']);
        exit;
    }

    // Configuración de la API
    $url   = 'https://apiperu.dev/api/dni';
    $token = '502b898fcd714a6925264001e2c50f6e8432cd9a57c6ca0fa5845ef5d1790bd4'; // <-- usa tu token

    // Parámetros
    $params = json_encode(['dni' => $dni]);

    // cURL
    $curl = curl_init();
    curl_setopt_array($curl, [
        CURLOPT_URL => $url,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CUSTOMREQUEST => "POST",
        CURLOPT_SSL_VERIFYPEER => false, // si tu hosting tiene CA correcta, ponlo en true
        CURLOPT_POSTFIELDS => $params,
        CURLOPT_HTTPHEADER => [
            'Accept: application/json',
            'Content-Type: application/json',
            'Authorization: Bearer ' . $token,
        ],
        CURLOPT_TIMEOUT => 20,
    ]);

    $response = curl_exec($curl);
    $err = curl_error($curl);
    curl_close($curl);

    if ($err) {
        echo json_encode(['error' => "Error en la solicitud: $err"]);
        exit;
    }

    $responseData = json_decode($response, true);

    if (isset($responseData['data'])) {
        $nombres = $responseData['data']['nombres'] ?? '';
        $apPat   = $responseData['data']['apellido_paterno'] ?? '';
        $apMat   = $responseData['data']['apellido_materno'] ?? '';

        echo json_encode([
            'nombreCompleto' => trim("$nombres $apPat $apMat")
        ]);
    } else {
        echo json_encode(['error' => 'No se encontraron datos para el DNI proporcionado']);
    }
    exit;
}
?>
