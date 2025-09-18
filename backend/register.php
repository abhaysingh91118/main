<?php
session_start();
include 'db.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
	$name = trim($_POST['username'] ?? '');
	$email = trim($_POST['email'] ?? '');
	$password = $_POST['password'] ?? '';
	$confirm_password = $_POST['confirm_password'] ?? '';

	if ($name === '' || $email === '' || $password === '' || $confirm_password === '') {
		die("All fields are required!");
	}

	if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
		die("Invalid email format!");
	}

	if ($password !== $confirm_password) {
		die("Passwords do not match!");
	}

	$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

	// Check if email already exists using prepared statement
	$check = $conn->prepare("SELECT id FROM customer WHERE email = ? LIMIT 1");
	$check->bind_param("s", $email);
	$check->execute();
	$check->store_result();
	if ($check->num_rows > 0) {
		$check->close();
		die("Email already registered!");
	}
	$check->close();

    // Insert new user using prepared statement
    $stmt = $conn->prepare("INSERT INTO customer (name, email, password) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $name, $email, $hashedPassword);
    if ($stmt->execute()) {
        // Auto-login: set session and redirect to home page
        $newUserId = $conn->insert_id;
        $_SESSION['user_id'] = $newUserId;
        $_SESSION['user_name'] = $name;
        header("Location: ../frontend/index.php");
        exit;
    } else {
		echo "Error: " . $conn->error;
	}
	$stmt->close();
}
$conn->close();
?>
