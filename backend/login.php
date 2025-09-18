<?php
session_start();
include 'db.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
	$emailOrName = trim($_POST['username'] ?? '');
	$password = $_POST['password'] ?? '';

	if ($emailOrName === '' || $password === '') {
		echo "Missing credentials";
		exit;
	}

	// Use prepared statements to prevent SQL injection
	$stmt = $conn->prepare("SELECT id, name, email, password FROM customer WHERE email = ? OR name = ? LIMIT 1");
	$stmt->bind_param("ss", $emailOrName, $emailOrName);
	$stmt->execute();
	$result = $stmt->get_result();

	if ($result && $result->num_rows === 1) {
		$row = $result->fetch_assoc();
		if (password_verify($password, $row['password'])) {
			$_SESSION['user_id'] = $row['id'];
			$_SESSION['user_name'] = $row['name'];
            // Redirect to app home after login
            header("Location: ../frontend/index.php");
			exit;
		} else {
			echo "Invalid password!";
		}
	} else {
		echo "User not found!";
	}

	$stmt->close();
}
$conn->close();
?>
