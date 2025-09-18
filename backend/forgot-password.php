<?php
include 'db.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $email = $conn->real_escape_string($_POST['email']);
    $sql = "SELECT * FROM customer WHERE email='$email'";
    $result = $conn->query($sql);

    if ($result->num_rows == 1) {
        echo "Reset link sent to $email (demo only). <a href='../frontend/index.php'>Go back</a>";
    } else {
        echo "Email not found!";
    }
}
$conn->close();
?>
