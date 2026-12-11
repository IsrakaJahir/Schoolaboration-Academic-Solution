<?php
require_once __DIR__ . '/db_connection.php';
session_start();


$conn = db();
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['submit'])) {
     
          
    // allow only letters, digits, spaces, dots, dashes and underscores (no "../" path traversal)
    $newFolderName = trim(preg_replace('/[^A-Za-z0-9 _.-]/', '', basename($_POST['folderName'] ?? '')), ' .');
    if ($newFolderName === '' || !isset($_SESSION['phone'])) {
        header("Location: note_storage.php");
        exit();
    }
    $filepath = 'Folders/' . $newFolderName;
    if (!is_dir($filepath)) {
        mkdir($filepath, 0755, true);
    }
    $stmt = mysqli_prepare($conn, "INSERT INTO folder (folder_name, user_phone, folder_path) VALUES (?, ?, ?)");
    mysqli_stmt_bind_param($stmt, "sss", $newFolderName, $_SESSION['phone'], $filepath);
    $upload = mysqli_stmt_execute($stmt);
         unset($_POST['submit']);

   
    header("Location: note_storage.php");
    exit(); // Important: Make sure to exit to prevent further script execution.
}
?>
