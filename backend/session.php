<?php
session_start();
header('Content-Type: application/json');

$isAuthenticated = isset($_SESSION['user_id']);

$response = [
    'authenticated' => $isAuthenticated,
];

if ($isAuthenticated) {
    $response['user'] = [
        'id' => $_SESSION['user_id'],
        'name' => $_SESSION['user_name'] ?? 'User',
    ];
}

echo json_encode($response);
?>

